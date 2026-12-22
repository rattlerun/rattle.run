"""Builds every version of every example, with proofs on and off, runs what was built, and writes what happened to /out/recordings.json.

    docker run --rm --network none -v "$PWD/tries:/tries:ro" -v "$PWD/out:/out" --entrypoint python3 rattle-checker -I /tries/record.py

Name some examples at the end to record only those. The guide's examples are recorded the same way, with lessons/ in place of tries/:

    docker run --rm --network none -v "$PWD/lessons:/tries:ro" -v "$PWD/tries/record.py:/record.py:ro" -v "$PWD/tries/proofs.antt:/proofs.antt:ro" -v "$PWD/out:/out" --entrypoint python3 rattle-checker -I /record.py
"""

import datetime
import json
import os
import pathlib
import re
import signal
import subprocess
import sys
import tempfile
import time

TRIES = pathlib.Path(os.environ.get("TRIES", "/tries"))
OUTPUT = pathlib.Path(os.environ.get("TRIES_OUTPUT", "/out"))
WORK = pathlib.Path(os.environ.get("TRIES_WORK", "/tmp/tries")).resolve()
SHARED = (pathlib.Path(__file__).parent / "proofs.antt").read_text()
RATTLE = os.environ.get("RATTLE_COMMIT", "3237c1496bb7566637d2bacf51c67d8c984d4e56")

# The same settings as a real check, so that these examples are built the way that projects are.
BAZEL = ["bazel", "--nosystem_rc", "--nohome_rc", "--noworkspace_rc", "--bazelrc=/check/bazelrc"]
QUIET = ["--color=no", "--curses=no", "--noshow_progress", "--show_result=0"]
ENVIRONMENT = os.environ | {"USE_BAZEL_VERSION": "9.3.1", "BAZELISK_SKIP_WRAPPER": "1"}

BUILD = """load("@rattle//bazel:rules.bzl", "rattle_binary")

rattle_binary(
    name = "{name}",
    deps = ["@rattle//library/std"],{proved}
)
"""

# An example with tests is a library, and running its tests is what runs it.
TESTED = """load("@rattle//bazel:rules.bzl", "rattle_library", "rattle_test")

rattle_library(
    name = "{name}",
    deps = ["@rattle//library/std"],{proved}
)

rattle_test(
    name = "{name}_test",
    size = "small",
    crate = ":{name}",{proved}
)
"""


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def add(name, source, proved):
    folder = WORK / name
    has_tests = "#[test]" in source
    write(folder / ("src/lib.rt" if has_tests else "src/main.rt"), source)
    write(folder / "proofs/Lib.antt", SHARED)
    write(folder / "BUILD.bazel", (TESTED if has_tests else BUILD).format(name=name, proved="" if proved else "\n    proved = False,"))


# What an example can have beside its code. `correct_proofs` is for a proof that only fits the correct version.
PLACES = {"specs": "specs/Lib.antt", "invariants": "proofs/Invariants.antt", "proofs": "proofs/Lib.antt", "correct_proofs": "proofs/Lib.antt"}


def extras(folder):
    return {part: (folder / f"{part}.antt").read_text().replace("CRATE", folder.name) for part in PLACES if (folder / f"{part}.antt").exists()}


def versions(folder):
    """Most examples have a correct version and a buggy one, but one in the guide can have only the first, or others too."""
    return sorted((it.stem for it in folder.glob("*.rt")), reverse=True)


def prepare(folder, version, name, proved):
    """Writes one version as a crate. Beside the code, an example may have definitions that its promises use, and a proof."""
    add(name, (folder / f"{version}.rt").read_text(), proved)
    for part, text in extras(folder).items():
        if part == "correct_proofs" and version != "correct":
            continue
        write(WORK / name / PLACES[part], text.replace(f"Rattle.{folder.name}.", f"Rattle.{name}."))


def is_tested(name):
    return (WORK / name / "src/lib.rt").exists()


def target(name):
    return f"//{name}:{name}_test" if is_tested(name) else f"//{name}"


def program(name):
    return WORK / "bazel-bin" / name / (f"{name}_test.sh" if is_tested(name) else name)


def build(name):
    """Returns whether it was built, what the build said, and how long it took."""
    began = time.monotonic()
    done = subprocess.run([*BAZEL, "build", *QUIET, target(name)], cwd=WORK, env=ENVIRONMENT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=3600)
    return done.returncode == 0, done.stdout.decode("utf-8", "replace"), round(time.monotonic() - began, 1)


def messages(text):
    """Leaves out Bazel's own lines, which are about the build and not about the code."""
    ours = [it for it in text.splitlines() if not re.match(r"(INFO|DEBUG|Loading|Analyzing|Computing|Starting local|Target |Use --|ERROR: Build did NOT|ERROR: .*BUILD\.bazel:\d+:\d+: .* failed: \(Exit |FAILED:|\s*$)", it)]
    return "\n".join(ours).replace(str(WORK) + "/", "").strip()


def run(name):
    # Bazel puts the files that a test needs in a folder of their own, and starts it there.
    where = f"{program(name)}.runfiles/_main" if is_tested(name) else tempfile.mkdtemp()
    try:
        done = subprocess.run([program(name)], capture_output=True, timeout=10, cwd=where)
    except subprocess.TimeoutExpired:
        return {"ending": "timeout", "printed": ""}
    ending = signal.Signals(-done.returncode).name if done.returncode < 0 else str(done.returncode)
    # What a failed test prints as it stops isn't part of the test's report.
    printed = done.stdout if is_tested(name) else done.stdout + done.stderr
    text = printed.decode("utf-8", "replace").rstrip()
    # Rattle puts the program's name in front of its files and tests. That name is only ours, so readers wouldn't know it.
    return {"ending": ending, "printed": text.replace(f"{name}::", "").replace(f"{name}/", "")}


def start():
    write(WORK / "MODULE.bazel", 'module(name = "tries")\nbazel_dep(name = "rattle")\n')


def record():
    start()
    # The first build of each kind also builds the standard library, so do that before timing anything.
    for name, proved in (("warm_on", True), ("warm_off", False)):
        add(name, "#[unconfined]\nfn main() {\n    println!(\"ready\");\n}\n", proved)
        built, text, seconds = build(name)
        print(name, built, seconds, flush=True)
        if not built:
            raise SystemExit(text)

    examples = {}
    only = sys.argv[1:]
    for folder in sorted(it for it in TRIES.iterdir() if it.is_dir() and (not only or it.name in only)):
        examples[folder.name] = {"extras": extras(folder)}
        for version in versions(folder):
            source = (folder / f"{version}.rt").read_text()
            recording = {"source": source}
            for setting in ("on", "off"):
                name = f"{folder.name}_{version}_{setting}"
                prepare(folder, version, name, setting == "on")
                built, text, seconds = build(name)
                write(OUTPUT / "raw" / f"{name}.txt", text)
                recording[setting] = {"built": built, "seconds": seconds, "messages": messages(text)} | (run(name) if built else {})
                print(name, {key: it for key, it in recording[setting].items() if key != "messages"}, flush=True)
            examples[folder.name][version] = recording
    return {"rattle": RATTLE, "recordedAt": datetime.date.today().isoformat(), "examples": examples}


if __name__ == "__main__":
    write(OUTPUT / "recordings.json", json.dumps(record(), indent=2, ensure_ascii=False) + "\n")
