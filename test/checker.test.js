import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { cleanFacts, dockerArguments, limitsFor, readFacts, readLibraries } from '../checker/check.js';

const INSIDE = fileURLToPath(new URL('../checker/inside.py', import.meta.url));

// Stands in for Bazel: `query` prints the rules in rules.jsonl, and `build` acts on the target's name.
const BAZEL = `#!/bin/sh
echo "$@" >> "$STUB/calls"
echo "$USE_BAZEL_VERSION $BAZELISK_SKIP_WRAPPER" >> "$STUB/environment"
for last; do case "$last" in --build_event_json_file=*) events=$(echo "$last" | cut -d= -f2) ;; esac; done
failed() { printf '{"started":{}}\\n{"action":{"exitCode":%s,"type":"%s"}}\\n' "$1" "$2" > "$events"; exit 1; }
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

const rule = (name, ruleClass = '_binary', attribute = []) => JSON.stringify({ type: 'RULE', rule: { name, ruleClass, attribute } });
const off = { name: 'proved', type: 'BOOLEAN', booleanValue: false };

function check(files, rattle = '') {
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
    const done = spawnSync('python3', ['-I', INSIDE], {
      encoding: 'utf8',
      env: {
        PATH: `${join(folder, 'bin')}:${process.env.PATH}`, STUB: folder,
        CHECK_SOURCE: join(folder, 'src'), CHECK_OUTPUT: join(folder, 'out'), CHECK_WORK: join(folder, 'work'), CHECK_RATTLE: join(folder, 'rattle'),
        CHECK_MEMORY_EVENTS: join(folder, 'memory'), CHECK_EVENTS: join(folder, 'events'), CHECK_PART_SECONDS: '1',
      },
    });
    assert.equal(done.status, 0, done.stderr);
    const read = (name) => { try { return readFileSync(join(folder, name), 'utf8'); } catch { return ''; } };
    return { ...cleanFacts(JSON.parse(read('out/facts.json'))), calls: read('calls'), environment: read('environment') };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const outcomes = ({ targets }) => Object.fromEntries(targets.map((it) => [it.name, it.outcome]));

test('reports what happened to each part', () => {
  const found = check({
    'MODULE.bazel': 'module(name = "app")',
    'rules.jsonl': [
      rule('//:good'), rule('//:broken'), rule('//:crash'), rule('//:hungry'), rule('//:slow'), rule('//:unloadable'), rule('//:no_tool'), rule('//:killed'),
      rule('//:fast', '_binary', [off]), rule('//:hosted', '_hosted_binary'),
      rule('//:lib', '_library', [{ name: 'axioms', stringListValue: ['Prim.Axiom.lem'] }]),
      rule('//:broken_example', '_binary', [{ name: 'tags', stringListValue: ['manual'] }]),
      rule('//:my_harness', '_binary', [off, { name: 'generator_name', stringValue: 'my_harness' }]),
      rule('//:good.tests', '_library'), rule('//:t_harness', '_binary', [{ name: 'generator_name', stringValue: 't' }]), rule('//:other', 'genrule'),
    ].join('\n'),
  });
  assert.deepEqual(outcomes(found), {
    '//:good': 'passed', '//:broken': 'failed', '//:crash': 'blocked', '//:hungry': 'blocked', '//:slow': 'timeout', '//:unloadable': 'blocked', '//:no_tool': 'blocked', '//:killed': 'blocked',
    '//:fast': 'off', '//:hosted': 'off', '//:lib': 'passed', '//:broken_example': 'failed', '//:my_harness': 'off',
  });
  assert.deepEqual(found.targets.at(-3).axioms, ['Prim.Axiom.lem']);
  assert.deepEqual(found.targets.filter((it) => it.manual).map((it) => it.name), ['//:broken_example']);
});

test("never uses a project's own settings or its own Bazel", () => {
  const { calls, environment } = check({ 'MODULE.bazel': '', '.bazelrc': 'build --define checked=take', '.bazelversion': '1.0', 'rules.jsonl': rule('//:good') });
  for (const call of calls.trim().split('\n')) assert.match(call, /^--nosystem_rc --nohome_rc --noworkspace_rc --bazelrc=\/check\/bazelrc /);
  assert.equal(new Set(environment.trim().split('\n')).size, 1);
  assert.match(environment, /^9\.3\.1 1$/m);
});

test('adds a module file only when there is none', () => {
  assert.deepEqual(outcomes(check({ 'rules.jsonl': rule('//:good') })), { '//:good': 'passed' });
});

test('builds the proof checker only with the Rust compiler that Rattle names', () => {
  const rust = 'rust.toolchain(\n    versions = ["nightly/1"], # ours\n)\n';
  const all = 'register_toolchains("@rust_toolchains//:all")\n';
  const using = (module) => check({ 'MODULE.bazel': module, 'rules.jsonl': rule('//:good') }, `${rust}register_toolchains(\n    "@rust_toolchains//:all",\n    dev_dependency = True,\n)\n`);
  assert.match(using(rust + all).calls, /build --@@rules_rust\+\/\/rust\/toolchain\/channel=nightly --build_event_json_file=\S+ \/\/:good/);
  assert.doesNotMatch(using('bazel_dep(name = "rattle")').calls, /channel/);
  for (const other of [rust.replace('nightly/1', 'nightly/2') + all, rust + all + rust, `${rust}${all}register_toolchains("//:mine")\n`, 'x.toolchain(\n    urls = ["file:///src"],\n)\n']) assert.match(using(other).blocked[0], /its own Rust compiler/);
});

test('leaves what it can\'t trust or load to a person', () => {
  assert.match(check({ 'MODULE.bazel': '' }).blocked[0], /didn't load/);
  const forged = check({ 'MODULE.bazel': '', 'rules.jsonl': rule('//:good'), 'fake.bzl': '_binary = rule(implementation = x)' });
  assert.match(forged.blocked[0], /own build rules/);
  assert.equal(forged.targets.length, 0);
});

test('names the code that no part uses', () => {
  const found = check({
    'MODULE.bazel': '', 'rules.jsonl': rule('//app:good'), sources: '//app:src/main.rt\n//:lib.rt\n',
    'app/src/main.rt': '', 'lib.rt': '', 'extra/fast.rattle': '', 'app/src/old.rt': '', 'third_party/x/src/lib.rt': '', 'README.md': '',
  });
  assert.deepEqual(found.unusedCode, ['app/src/old.rt', 'extra/fast.rattle']);
});

test('looks inside folders, but skips a copy of Rattle', () => {
  const found = check({
    'app/MODULE.bazel': 'module(\n    name = "app",\n)', 'app/rules.jsonl': rule('//:good'),
    'rattle/MODULE.bazel': 'module(name = "rattle")', 'rattle/rules.jsonl': rule('//:broken'),
  });
  assert.deepEqual(outcomes(found), { 'app//:good': 'passed' });
});

test('the container has no network and no extra powers', () => {
  const words = dockerArguments('c', { source: '/s', libraries: '/l', output: '/o' }, limitsFor(32 * 2 ** 30, 12)).join(' ');
  for (const wanted of ['--network none', '--cap-drop ALL', 'no-new-privileges', '--memory 30g', '--memory-swap 30g', '--cpus 12', 'target=/src,readonly', '--rm']) assert.ok(words.includes(wanted), wanted);
});

test('fetches only libraries that come from GitHub at an exact commit', () => {
  const from = (name, commit, remote) => `git_override(\n    module_name = "${name}",\n    commit = "${commit}", # pinned\n    remote = "${remote}",\n)\n`;
  const commit = 'a'.repeat(40);
  assert.deepEqual(readLibraries(from('lib', commit, 'https://github.com/me/lib.git')), [{ name: 'lib', commit, repo: 'me/lib' }]);
  for (const [name, at, remote] of [['rattle', commit, 'https://github.com/me/lib'], ['../lib', commit, 'https://github.com/me/lib'], ['lib', 'main', 'https://github.com/me/lib'], ['lib', commit, 'https://example.com/me/lib'], ['lib', commit, 'file:///etc']]) {
    assert.deepEqual(readLibraries(from(name, at, remote)), [], `${name} ${at} ${remote}`);
  }
});

test('limits fit a small server', () => {
  assert.deepEqual(limitsFor(15.6 * 2 ** 30, 4), { memory: '13g', cpus: '4' });
  assert.deepEqual(limitsFor(30.6 * 2 ** 30, 16, 4), { memory: '7g', cpus: '4' });
  assert.deepEqual(limitsFor(15.6 * 2 ** 30, 2, 4), { memory: '3g', cpus: '1' });
});

test('reads a result only from a plain file', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'facts-'));
  const at = (name) => join(folder, name);
  try {
    writeFileSync(at('good'), '{"blocked":["x"]}');
    writeFileSync(at('huge'), ' '.repeat(1_000_001));
    symlinkSync(at('good'), at('link'));
    execFileSync('mkfifo', [at('pipe')]);
    assert.deepEqual(await readFacts(at('good')), { targets: [], blocked: ['x'], unusedCode: [] });
    for (const name of ['link', 'pipe', 'huge', 'missing']) await assert.rejects(readFacts(at(name)), name);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('refuses results that a check would not write', () => {
  assert.throws(() => cleanFacts({ targets: [{ name: 'a', kind: 'program', outcome: 'perfect' }] }));
  assert.deepEqual(cleanFacts({ blocked: [1, 'x'], extra: 1 }), { targets: [], blocked: ['x'], unusedCode: [] });
});
