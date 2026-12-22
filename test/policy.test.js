import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decideVerdict } from '../src/policy.js';

const part = (outcome, more = {}) => ({ name: 'app:app', kind: 'program', outcome, axioms: [], unprovedModules: [], ...more });
const verdict = (targets, blocked) => decideVerdict({ targets, blocked }).verdict;

test('a program that passes with nothing assumed is proved', () => {
  assert.equal(verdict([part('passed')]), 'proved');
  assert.equal(verdict([part('passed'), part('passed', { kind: 'library' })]), 'proved');
});

test('one failure outweighs everything else', () => {
  assert.equal(verdict([part('passed'), part('failed'), part('off'), part('timeout')], ['x']), 'failed');
});

test('a part that the normal build leaves out may fail, but not go unmentioned', () => {
  const extra = part('failed', { name: 'bad:bad', manual: true });
  assert.equal(verdict([part('passed'), extra]), 'partial');
  assert.match(decideVerdict({ targets: [part('passed'), extra] }).reasons[0], /leaves out didn't build: bad:bad/);
  assert.equal(verdict([part('passed'), part('failed'), extra]), 'failed');
  assert.equal(verdict([extra]), 'failed');
});

test('code that no part uses is named', () => {
  const found = decideVerdict({ targets: [part('passed')], unusedCode: ['fast.rattle'] });
  assert.equal(found.verdict, 'partial');
  assert.match(found.reasons[0], /1 file of its code isn't in any part .* check it: fast\.rattle\./);
});

test('anything left out caps it at partly proved', () => {
  assert.equal(verdict([part('passed'), part('off')]), 'partial');
  assert.equal(verdict([part('passed', { unprovedModules: ['parser'] })]), 'partial');
  assert.equal(verdict([part('passed', { axioms: ['app::ffi::read'] })]), 'partial');
});

test('a library alone is not enough', () => {
  assert.equal(verdict([part('passed', { kind: 'library' })]), 'partial');
});

test('proofs off everywhere means no proofs', () => {
  assert.equal(verdict([part('off'), part('off')]), 'none');
});

test('our own limits never count against a project', () => {
  assert.equal(verdict([part('passed'), part('timeout')]), 'unknown');
  assert.equal(verdict([part('passed'), part('blocked')]), 'unknown');
  assert.equal(verdict([part('passed')], ['It needs a download.']), 'unknown');
  assert.equal(verdict([]), 'unknown');
});

test('every verdict explains itself', () => {
  for (const outcome of ['passed', 'failed', 'off', 'timeout', 'blocked']) {
    assert.ok(decideVerdict({ targets: [part(outcome)] }).reasons[0].length > 10);
  }
});
