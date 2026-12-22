import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countContracts, scanBuildFile } from '../checker/scan.js';
import { parseRepo } from '../src/repo.js';

test('finds each part and whether its proofs are on', () => {
  const found = scanBuildFile('app/BUILD.bazel', `
load("@rattle//bazel:rules.bzl", "rattle_binary", "rattle_library")
rattle_library(name = "core", deps = [":x(y"], unproved = ["slow"])
rattle_binary(
    name = "app",  # proved = False
    axioms = ["Prim.Axiom.lem"],
)
rattle_binary(name = "fast", proved = False)
# rattle_binary(name = "old")
`);
  assert.deepEqual(found.map((it) => [it.name, it.kind, it.proofs]), [
    ['app:core', 'library', true],
    ['app:app', 'program', true],
    ['app:fast', 'program', false],
  ]);
  assert.deepEqual(found[0].unprovedModules, ['slow']);
  assert.deepEqual(found[1].axioms, ['Prim.Axiom.lem']);
});

test('text that only mentions a setting does not count', () => {
  const [found] = scanBuildFile('BUILD', 'rattle_binary(name = "a", note = "proved = False")');
  assert.equal(found.proofs, true);
  assert.equal(found.name, ':a');
});

test('counts promises, but not in comments', () => {
  assert.equal(countContracts('fn a() ensures { x } {}\n// ensures { y }\nfn b() ensures* { z } {}'), 2);
  assert.equal(countContracts('fn a()\n    ensures origin { x }\n    ensures in-range\n    { y }\n{ let ensures = 1; }'), 2);
});

test('reads project names and links, and refuses the rest', () => {
  assert.equal(parseRepo('https://github.com/a-b/c.d.git'), 'a-b/c.d');
  assert.equal(parseRepo('github.com/a/b/tree/main?x=1'), 'a/b');
  assert.equal(parseRepo(' a/b '), 'a/b');
  for (const bad of ['', 'a', 'a/', '/b', 'a/..', '-a/b', 'a/<b>', 'https://evil.com/a/b', null]) assert.equal(parseRepo(bad), null, String(bad));
});
