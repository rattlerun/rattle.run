#!/bin/bash
# Fills the caches again, for projects that build the proof checker with the Rust compiler that Rattle's own MODULE.bazel names.
# It needs the internet, and runs only Rattle's own code.
set -euo pipefail
rattle=/opt/rattle/rattle
folder=$rattle/tests/pinned
rm -rf "$folder" && cp -r "$rattle/tests/outside" "$folder" && rm -f "$folder/.bazelrc" "$folder/MODULE.bazel.lock"
python3 -I - "$rattle/MODULE.bazel" "$folder/MODULE.bazel" <<'PY'
import re, sys
text = open(sys.argv[1]).read()
rules = re.search(r'^bazel_dep\(name = "rules_rust".*\)$', text, re.M)[0]
rust = text[text.index("rust = use_extension("):text.index('use_repo(rust, "rust_toolchains")')]
# keratine links SQLite, and nothing can be downloaded during a check. The sum is the one in its MODULE.bazel.
sqlite = '''http_archive = use_repo_rule("@bazel_tools//tools/build_defs/repo:http.bzl", "http_archive")
http_archive(
    name = "sqlite",
    build_file_content = "",
    sha256 = "c3408626159420e3096ff78825648787eb92e3e1250ecbae1ea096cfeb1fd782",
    strip_prefix = "sqlite-amalgamation-3550000",
    urls = ["https://sqlite.org/2026/sqlite-amalgamation-3550000.zip"],
)
'''
with open(sys.argv[2], "w") as file:
    file.write(f'bazel_dep(name = "rattle")\n{rules}\n{rust}use_repo(rust, "rust_toolchains")\nregister_toolchains("@rust_toolchains//:all")\n{sqlite}')
PY
cd "$folder"
export USE_BAZEL_VERSION=9.3.1
options=(--nosystem_rc --nohome_rc --noworkspace_rc --bazelrc=/check/bazelrc)
bazel "${options[@]}" build --@@rules_rust+//rust/toolchain/channel=nightly :program
bazel "${options[@]}" fetch --repo=@sqlite
bazel "${options[@]}" shutdown
rm -rf "$folder"
