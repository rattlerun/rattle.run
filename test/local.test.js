import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { exitCode, messagesIn, summary } from '../checker/local.js';
import { off, rule, runChecker } from './bazel.js';

const LOCAL = fileURLToPath(new URL('../checker/local.js', import.meta.url));
const MODULE = { 'MODULE.bazel': 'module(name = "app")' };
const local = (rules, ...options) => runChecker(rules ? { ...MODULE, 'rules.jsonl': rules.join('\n') } : {}, { command: [process.execPath, LOCAL, ...options] });

test('says what happened to each part, and what the build said about the ones that failed', () => {
  const { stdout, status } = local([rule('//:good'), rule('//:broken'), rule('//:fast', '_binary', [off])]);
  assert.match(stdout, /✓ Passed +\/\/:good/);
  assert.match(stdout, /✗ Failed +\/\/:broken/);
  assert.match(stdout, /○ Proofs off +\/\/:fast\n/);
  assert.match(stdout, /What the build said about \/\/:broken\n {2}error: STAND-IN message\n/);
  assert.doesNotMatch(stdout, /a line from Bazel|\x1b/);
  assert.match(stdout, /\nFailed\n {2}1 part didn't build with proofs on: \/\/:broken\.\n$/);
  assert.equal(status, 1);
});

test('its exit code says how it went', () => {
  assert.equal(local([rule('//:good')]).status, 0);
  assert.equal(local([rule('//:good')], '--strict').status, 0);
  assert.equal(local([rule('//:good'), rule('//:fast', '_binary', [off])]).status, 0);
  assert.equal(local([rule('//:good'), rule('//:fast', '_binary', [off])], '--strict').status, 1);
  const missing = local([rule('//:no_tool')]);
  assert.equal(missing.status, 2);
  assert.match(missing.stdout, /Couldn't check\n {2}1 part couldn't be built on this machine\.\n\nTo see everything the build said, run it again with --verbose\./);
  assert.deepEqual(['proved', 'partial', 'none', 'failed', 'unknown'].map((it) => [exitCode(it), exitCode(it, true)]), [[0, 0], [0, 1], [0, 1], [1, 1], [2, 2]]);
});

test('explains an empty folder, and prints help', () => {
  const empty = local(null);
  assert.equal(empty.status, 2);
  assert.match(empty.stderr, /^There's no project here to check\.\n\nChecks a Rattle project/);
  const help = local(null, '--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--strict/);
});

test('says so when it may not read a file', () => {
  const { stderr, status } = runChecker({ 'src/main.rt': '' }, { command: ['sh', '-c', `chmod 000 "$CHECK_SOURCE/src/main.rt"; exec "${process.execPath}" "${LOCAL}"`] });
  assert.equal(status, 2);
  assert.match(stderr, /^The checker isn't allowed to read your project\. .*chmod -R o\+rX \./);
});

test('prints JSON and nothing else', () => {
  const { stdout } = local([rule('//:good')], '--json');
  const result = JSON.parse(stdout);
  assert.equal(result.verdict, 'proved');
  assert.equal(result.targets[0].outcome, 'passed');
});

test('leaves out what Bazel says about itself, and cuts a very long message', () => {
  const lines = ['INFO: Analyzed target', '[12 / 40] Building', 'error: a goal', ' --> /tmp/work/src/main.rt:2:1', 'ERROR: /tmp/work/BUILD.bazel:3:15 Checking the theorem of //:a failed: (Exit 1): rattle failed', 'ERROR: Build did NOT complete successfully', ''];
  assert.deepEqual(messagesIn(lines), ['error: a goal', ' --> src/main.rt:2:1']);
  const long = summary({ verdict: 'failed', reasons: ['x'], targets: [{ name: '//:a', outcome: 'failed' }] }, [Array(50).fill('line')], false);
  assert.match(long, /… and 10 more lines\. Add --verbose to see them all\./);
});
