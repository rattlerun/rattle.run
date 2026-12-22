import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const INSIDE = fileURLToPath(new URL('../checker/inside.py', import.meta.url));

// Stands in for Bazel: `query` prints the rules in rules.jsonl, and `build` acts on the target's name.
const BAZEL = `#!/bin/sh
echo "$@" >> "$STUB/calls"
echo "$USE_BAZEL_VERSION $BAZELISK_SKIP_WRAPPER" >> "$STUB/environment"
for last; do case "$last" in --build_event_json_file=*) events=$(echo "$last" | cut -d= -f2) ;; esac; done
failed() { printf '{"started":{}}\\n{"action":{"exitCode":%s,"type":"%s"}}\\n' "$1" "$2" > "$events"; echo "INFO: a line from Bazel" >&2; echo "error: STAND-IN message" >&2; exit 1; }
case " $* " in
  *"source file"*) [ -f sources ] && cat sources ;;
  *" query "*) [ -f rules.jsonl ] && cat rules.jsonl || exit 7 ;;
  *" --nobuild "*) case "$last" in *unloadable*) exit 1 ;; esac ;;
  *" shutdown "*) ;;
  *) case "$last" in
    *broken*) failed 1 RattleTheorem ;;
    *no_tool*) failed 127 Genrule ;;
    *killed*) failed 137 RattleTheorem ;;
    *crash*) exit 37 ;;
    *hungry*) echo "oom_kill 1" > "$STUB/memory"; failed 1 RattleTheorem ;;
    *slow*) exec sleep 5 ;;
  esac ;;
esac
`;

export const rule = (name, ruleClass = '_binary', attribute = []) => JSON.stringify({ type: 'RULE', rule: { name, ruleClass, attribute } });
export const off = { name: 'proved', type: 'BOOLEAN', booleanValue: false };

/** Runs the checker on some files, with the stand-in in place of Bazel. Returns how it went, and a way to read what it wrote. */
export function runChecker(files, { rattle = '', command = ['python3', '-I', INSIDE] } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'inside-'));
  try {
    for (const name of ['src', 'out', 'bin', 'rattle']) mkdirSync(join(folder, name));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(folder, 'src', path)), { recursive: true });
      writeFileSync(join(folder, 'src', path), text);
    }
    writeFileSync(join(folder, 'rattle/MODULE.bazel'), rattle);
    writeFileSync(join(folder, 'bin/bazel'), BAZEL);
    chmodSync(join(folder, 'bin/bazel'), 0o755);
    writeFileSync(join(folder, 'memory'), 'oom_kill 0\n');
    const done = spawnSync(command[0], command.slice(1), {
      encoding: 'utf8',
      env: {
        PATH: `${join(folder, 'bin')}:${process.env.PATH}`, STUB: folder, CHECK_INSIDE: INSIDE,
        CHECK_SOURCE: join(folder, 'src'), CHECK_OUTPUT: join(folder, 'out'), CHECK_WORK: join(folder, 'work'), CHECK_RATTLE: join(folder, 'rattle'),
        CHECK_MEMORY_EVENTS: join(folder, 'memory'), CHECK_EVENTS: join(folder, 'events'), CHECK_PART_SECONDS: '1',
      },
    });
    const wrote = Object.fromEntries(['out/facts.json', 'calls', 'environment'].map((name) => { try { return [name, readFileSync(join(folder, name), 'utf8')]; } catch { return [name, '']; } }));
    return { ...done, wrote };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
