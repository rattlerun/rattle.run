"""Runs inside the throwaway container. Builds each part of /src with proofs on, and writes what happened to /out/facts.json."""

import json
import os
import re
import shutil
import subprocess
import sys
import time

SOURCE = os.environ.get("CHECK_SOURCE", "/src")
OUTPUT = os.environ.get("CHECK_OUTPUT", "/out")
LIBRARIES = os.environ.get("CHECK_LIBRARIES", "/libraries")
WORK = os.environ.get("CHECK_WORK", "/tmp/work")
PART_SECONDS = int(os.environ.get("CHECK_PART_SECONDS", "3600"))
TOTAL_SECONDS = int(os.environ.get("CHECK_TOTAL_SECONDS", "14400"))
RATTLE = os.environ.get("CHECK_RATTLE", "/opt/rattle/rattle")
EVENTS = os.environ.get("CHECK_EVENTS", "/tmp/events.json")
MEMORY_EVENTS = os.environ.get("CHECK_MEMORY_EVENTS", "/sys/fs/cgroup/memory.events")

BAZEL = ["bazel", "--nosystem_rc", "--nohome_rc", "--noworkspace_rc", "--bazelrc=/check/bazelrc"]
# The libraries that check.js fetched for this project.
FETCHED = {it: os.path.join(LIBRARIES, it) for it in (sorted(os.listdir(LIBRARIES)) if os.path.isdir(LIBRARIES) else [])}
OVERRIDES = [f"--override_module={name}={path}" for name, path in FETCHED.items()]
# A project could otherwise pick its own Bazel, or replace it with a script in tools/bazel.
ENVIRONMENT = os.environ | {"USE_BAZEL_VERSION": "9.3.1", "BAZELISK_SKIP_WRAPPER": "1"}

# The rules behind `rattle_binary` and `rattle_library`. A hosted binary links foreign code and has no proof.
KINDS = {"_binary": "program", "_conditional_binary": "program", "_hosted_binary": "program", "_library": "library"}
# The targets that those macros add for tests, editing and linking.
HELPER = re.compile(r"(\.tests|\.dev|\.crate|_harness)$")

started = time.monotonic()


def log(*words):
    print(*words, file=sys.stderr, flush=True)


def bazel(folder, *arguments):
    """Returns Bazel's exit status and output, or None for the status if it ran out of time."""
    seconds = min(PART_SECONDS, TOTAL_SECONDS - (time.monotonic() - started))
    if seconds <= 0:
        return None, ""
    log("$ bazel", *arguments)
    try:
        done = subprocess.run([*BAZEL, arguments[0], *OVERRIDES, *arguments[1:]], cwd=folder, env=ENVIRONMENT, stdout=subprocess.PIPE, timeout=seconds)
    except subprocess.TimeoutExpired:
        subprocess.run(BAZEL + ["shutdown"], cwd=folder, env=ENVIRONMENT, stdout=subprocess.DEVNULL, timeout=60)
        return None, ""
    return done.returncode, done.stdout.decode("utf-8", "replace")


def memory_kills():
    try:
        with open(MEMORY_EVENTS) as file:
            return sum(int(line.split()[1]) for line in file if line.startswith("oom_kill "))
    except OSError:
        return 0


def modules():
    """The folders that are Bazel modules, apart from a copy of Rattle itself."""
    for folder, folders, files in os.walk(WORK):
        folders[:] = sorted(it for it in folders if it not in (".git", "third_party", "vendor"))
        if "MODULE.bazel" in files:
            with open(os.path.join(folder, "MODULE.bazel"), errors="replace") as file:
                name = re.search(r"^\s*module\(\s*(?:[^)]*?\bname\s*=\s*)?[\"']([^\"']+)", file.read(), re.M)
            if name and name[1] in ("rattle", "antt"):
                folders.clear()
            else:
                yield folder


def rust_settings(path):
    """The Rust compilers that a MODULE.bazel picks, without comments or spaces."""
    with open(path, errors="replace") as file:
        text = re.sub(r"#.*", "", file.read())
    return sorted(re.sub(r"\s+", "", it) for it in re.findall(r"^\w+\.toolchain\(.*?^\)|^register_toolchains\(.*?\)", text, re.M | re.S) if "dev_dependency" not in it)


def build_settings(folder):
    """The settings that a module's own Rust compiler needs, or None if it isn't the one that Rattle names. That compiler builds the proof checker."""
    chosen = rust_settings(os.path.join(folder, "MODULE.bazel"))
    if not chosen:
        return []
    ours = [*rust_settings(os.path.join(RATTLE, "MODULE.bazel")), 'register_toolchains("@rust_toolchains//:all")']
    return ["--@@rules_rust+//rust/toolchain/channel=nightly"] if chosen == sorted(ours) else None


def defines_rules(folder):
    for parent, folders, files in os.walk(folder):
        folders[:] = [it for it in folders if it != ".git"]
        for name in files:
            path = os.path.join(parent, name)
            if name.endswith(".bzl") and not os.path.islink(path):
                with open(path, errors="replace") as file:
                    if re.search(r"\b(repository_rule|module_extension|rule)\s*\(", file.read()):
                        return True
    return False


def read_targets(text):
    for line in text.splitlines():
        rule = json.loads(line).get("rule") if line.strip() else None
        if not rule or rule.get("ruleClass") not in KINDS:
            continue
        attributes = {it["name"]: it for it in rule.get("attribute", [])}
        # A project's own part can have a name like a helper's. Bazel says which name a helper was made for.
        made_for = attributes.get("generator_name", {}).get("stringValue")
        if HELPER.search(rule["name"]) and made_for != rule["name"].split(":")[-1]:
            continue
        proved = attributes.get("proved", {}).get("booleanValue", True) and rule["ruleClass"] != "_hosted_binary"
        yield {
            "name": rule["name"],
            "kind": KINDS[rule["ruleClass"]],
            "axioms": attributes.get("axioms", {}).get("stringListValue", []),
            "unprovedModules": attributes.get("unproved", {}).get("stringListValue", []),
            # Bazel leaves these out when it builds everything. Some are meant to fail.
            "manual": "manual" in attributes.get("tags", {}).get("stringListValue", []),
        }, proved


def unused_code(folder):
    """Rattle code that nothing in the build files names, so that no part covers it."""
    status, text = bazel(folder, "query", 'kind("source file", //...:*)')
    used = {label.removeprefix("//").replace(":", "/", 1).lstrip("/") for label in text.split()} if status == 0 else set()
    for parent, folders, files in os.walk(folder):
        folders[:] = sorted(it for it in folders if it not in (".git", "third_party", "vendor") and not os.path.exists(os.path.join(parent, it, "MODULE.bazel")))
        for name in sorted(files):
            path = os.path.relpath(os.path.join(parent, name), folder)
            if name.endswith((".rt", ".rattle")) and path not in used:
                yield path


def rattle_refused():
    """Whether one of Rattle's own steps failed in the last build, and not a tool that our machine lacks."""
    with open(EVENTS, errors="replace") as file:
        steps = [json.loads(line).get("action") for line in file if line.strip()]
    return any(it and it.get("exitCode") == 1 and it.get("type", "").startswith(("Rattle", "Antt")) for it in steps)


def build(folder, settings, label):
    status, _ = bazel(folder, "build", *settings, "--nobuild", label)
    if status != 0:
        return "timeout" if status is None else "blocked"
    kills = memory_kills()
    # Go by the exit status alone: after a failure, the last good executable can still be there.
    status, _ = bazel(folder, "build", *settings, f"--build_event_json_file={EVENTS}", label)
    if status is None:
        return "timeout"
    if status == 0:
        return "passed"
    return "failed" if status == 1 and memory_kills() == kills and rattle_refused() else "blocked"


def check():
    shutil.copytree(SOURCE, WORK, symlinks=True)
    targets, blocked, unused = [], [], []
    found = list(modules())
    if not found and not os.path.lexists(os.path.join(WORK, "MODULE.bazel")):
        # Its build files expect to be copied into a module that has Rattle, so make the smallest one.
        with open(os.path.join(WORK, "MODULE.bazel"), "w") as file:
            file.write('bazel_dep(name = "rattle")\n')
        found = [WORK]
    for folder in found:
        inner = os.path.relpath(folder, WORK)
        prefix = "" if inner == "." else inner
        if defines_rules(folder) or any(map(defines_rules, FETCHED.values())):
            blocked.append("It defines its own build rules, which need a person to review.")
            continue
        settings = build_settings(folder)
        if settings is None:
            blocked.append("It picks its own Rust compiler, which needs a person to review.")
            continue
        status, text = bazel(folder, "query", 'kind("^_(binary|conditional_binary|hosted_binary|library) rule$", //...)', "--output=streamed_jsonproto")
        if status != 0:
            blocked.append("Its build files didn't load on our machine. It may need a download, and checks run offline.")
            continue
        for target, proved in read_targets(text):
            outcome = build(folder, settings, target["name"]) if proved else "off"
            log(target["name"], outcome)
            targets.append(target | {"name": prefix + target["name"], "outcome": outcome})
        unused += [os.path.join(prefix, it) for it in unused_code(folder)]
    return {"targets": targets, "blocked": sorted(set(blocked)), "unusedCode": unused}


facts = check()
with open(os.path.join(OUTPUT, "facts.json"), "w") as file:
    json.dump(facts, file)
