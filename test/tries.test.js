import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { MISSED, endingOf, goalsOf, outcomeOf, publicTries } from '../src/tries.js';
import { openVite } from './vite.js';

const TRIES = fileURLToPath(new URL('../tries', import.meta.url));
const real = JSON.parse(readFileSync(new URL('../data/recordings.json', import.meta.url), 'utf8'));

// Stands in for Bazel: a buggy example fails with its proofs on, and builds a program that crashes with them off.
const BAZEL = `#!/bin/sh
for last; do :; done
name=\${last#//}
echo "INFO: a line from Bazel"
case $name in *buggy_on) echo "$PWD/$name/src/main.rt: STAND-IN message"; exit 1 ;; esac
mkdir -p "bazel-bin/$name"
case $name in *buggy_off) program=crashes ;; *) program=works ;; esac
ln -sf "$(dirname "$0")/$program" "bazel-bin/$name/$name"
`;
// What it builds. Every example links to one of these two, since macOS takes a while over each new program.
const PROGRAMS = { works: '#!/bin/sh\necho STAND-IN output\n', crashes: '#!/bin/sh\necho STAND-IN output\nkill -SEGV $$\n' };

let folder;
let recorded;
let vite;
let Try;
before(async () => {
  folder = mkdtempSync(join(tmpdir(), 'tries-'));
  mkdirSync(join(folder, 'bin'));
  for (const [name, text] of Object.entries({ bazel: BAZEL, ...PROGRAMS })) {
    writeFileSync(join(folder, 'bin', name), text);
    chmodSync(join(folder, 'bin', name), 0o755);
  }
  const env = { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}`, TRIES, TRIES_WORK: join(folder, 'work'), TRIES_OUTPUT: join(folder, 'out') };
  execFileSync('python3', ['-I', join(TRIES, 'record.py')], { env, stdio: 'pipe' });
  recorded = JSON.parse(readFileSync(join(folder, 'out/recordings.json'), 'utf8'));
  vite = await openVite();
  Try = await vite.load('/src/pages/Try.jsx');
});
after(async () => {
  await vite?.close();
  rmSync(folder, { recursive: true, force: true });
});

const open = (location) => renderToString(createElement(StaticRouter, { location }, createElement(Try, { tries: publicTries(recorded) }))).replaceAll('<!-- -->', '');

test('the recorder keeps what each version did', () => {
  const { buggy, correct } = recorded.examples.withdraw;
  assert.deepEqual({ ...buggy.on, seconds: 0 }, { built: false, seconds: 0, messages: 'withdraw_buggy_on/src/main.rt: STAND-IN message' });
  assert.deepEqual({ ...buggy.off, seconds: 0 }, { built: true, seconds: 0, messages: '', ending: 'SIGSEGV', printed: 'STAND-IN output' });
  assert.equal(correct.on.ending, '0');
  assert.equal(buggy.source, readFileSync(join(TRIES, 'withdraw/buggy.rt'), 'utf8'));
});

test('every folder of code has a place on the page', () => {
  const folders = readdirSync(TRIES, { withFileTypes: true }).filter((it) => it.isDirectory()).map((it) => it.name);
  assert.deepEqual(publicTries(recorded).examples.map((it) => it.id).sort(), folders.sort());
});

test('an example without a full recording is left out', () => {
  assert.deepEqual(publicTries({}).examples, []);
  const draft = { correct: { source: 'a' }, buggy: { source: 'b' } };
  assert.deepEqual(publicTries({}, { last: draft }).examples.map((it) => it.versions), [draft]);
  assert.equal(outcomeOf('buggy', 'on', undefined).label, 'Not recorded yet');
  const { last, share } = recorded.examples;
  assert.deepEqual(publicTries({ examples: { last, share: { correct: share.correct } } }).examples.map((it) => it.id), ['last']);
});

test('the list opens at the example that is on the page', () => {
  const page = open('/try?example=elevator');
  assert.match(page, /aria-expanded="true">Things with rules <span>13<\/span>/);
  assert.equal(page.match(/class="group" aria-expanded="false"/g).length, 8);
  assert.match(page, /aria-current="true">Elevator</);
  assert.match(page, /Search 100 examples/);
});

test('shows the definitions and proofs that belong to an example', () => {
  const page = open('/try?example=contains');
  assert.match(page, /The definition in the promise<\/summary><pre[^>]*>from Prim/);
  assert.match(page, /What the proof needs to know/);
  assert.doesNotMatch(page, /CRATE/);
  assert.doesNotMatch(open('/try?example=share'), /The definition in the promise|What the proof needs to know|The part proved by hand/);
});

test('the page shows the version that its address asks for', () => {
  const stopped = open('/try?example=share&code=buggy&proofs=on');
  assert.match(stopped, /Stopped by the proofs/);
  assert.match(stopped, /share_buggy_on\/src\/main\.rt: STAND-IN message/);
  assert.doesNotMatch(stopped, /The program printed/);
  const crashed = open('/try?example=nonsense&code=1&proofs=2');
  assert.match(crashed, /Built without proofs/);
  assert.match(crashed, /It crashed with a memory error \(SIGSEGV\)/);
  assert.match(crashed, /aria-current="true">Bank withdrawal/);
});

test('says only what was recorded', () => {
  assert.equal(outcomeOf('buggy', 'on', { built: true }).tone, 'passed');
  assert.equal(outcomeOf('correct', 'off', { built: false }).label, 'Didn’t build');
  assert.equal(endingOf({ ending: '0' }), null);
  const goals = (goal, source = '', name = 'a-b') => goalsOf({ messages: `error: x\n    goal ${name}, line 5 : ${goal}\n  more` }, source).map(({ line, ...it }) => [line, it.words ?? it.code]);
  assert.deepEqual(goals('0 < args.people'), [['5', '0 < people']]);
  assert.deepEqual(goals('InRange (int_sort i8) (args.celsius *ℤ (pos 9))'), [['5', 'celsius * 9 fits in i8']]);
  assert.deepEqual(goals('⟦result ≤ paid⟧ where paid = args.paid, result = args.asked'), [['5', 'result ≤ paid']]);
  assert.deepEqual(goals('Lift-invariant-as-written { floor = if-a.b; }', 'struct Lift {\n    floor: u32,\n    ghost inside: { floor ≤ 9 },\n}'), [['5', 'floor ≤ 9']]);
  assert.deepEqual(goals('f.loop-i { i = 0; }', '', 'loop-i-init'), [['5', 'What the proof says about the loop is true when it starts.']]);
  assert.deepEqual(goalsOf({ messages: 'error: something else' }, ''), []);
  assert.equal(endingOf({ ending: '101' }), 'It ended with an error (101).');
});

test('every example is recorded, and its code hasn’t changed since', () => {
  const examples = publicTries(real).examples;
  assert.equal(examples.length, 100);
  for (const { id, group, versions, extras } of examples) {
    for (const version of ['correct', 'buggy']) {
      assert.equal(versions[version].source, readFileSync(join(TRIES, id, `${version}.rt`), 'utf8'), `${id} changed, so record it again`);
      assert.equal(versions[version].off.built, true, `${id} ${version} doesn't compile`);
    }
    for (const part of ['specs', 'invariants', 'proofs', 'correct_proofs']) {
      const file = join(TRIES, id, `${part}.antt`);
      assert.equal(extras[part], existsSync(file) ? readFileSync(file, 'utf8').replaceAll('CRATE', id) : undefined, `${id}'s ${part} changed, so record it again`);
    }
    assert.equal(versions.correct.on.built, true, `${id} should pass its proofs`);
    assert.equal(versions.correct.on.ending, '0', `${id} should end normally`);
    assert.equal(versions.correct.on.printed, versions.correct.off.printed, `${id} should print the same with and without proofs`);
    assert.equal(versions.buggy.on.built, group === MISSED, `${id}'s bug should ${group === MISSED ? 'get past' : 'fail'} its proofs`);
    if (!versions.buggy.on.built) {
      const goals = goalsOf(versions.buggy.on, versions.buggy.source);
      assert.ok(goals.length, `${id} should fail on a proof, and not on something else`);
      for (const it of goals) assert.doesNotMatch(it.words ?? it.code, /undefined|[⟦⟧]|int_sort|float_|this-call|-as-written/, `${id} has a goal that nobody could read`);
    }
    assert.notDeepEqual([versions.buggy.off.printed, versions.buggy.off.ending], [versions.correct.off.printed, versions.correct.off.ending], `${id}'s bug should show`);
  }
  assert.doesNotMatch(JSON.stringify(real), /STAND-IN/);
});
