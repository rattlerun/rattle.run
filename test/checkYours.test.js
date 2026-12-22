import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { colorLines } from '../src/components/colorLines.js';
import { readAnsi } from '../src/ansi.js';
import { COMMANDS, EXAMPLE } from '../src/localGuide.js';
import { VERDICTS } from '../src/policy.js';
import { highlight } from '../server/highlight.js';
import { wrap } from '../server/terminalImages.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { screens } = JSON.parse(read('data/screens.json'));
const plain = (text) => readAnsi(text).map((line) => line.map((it) => it.text).join('')).join('\n');

test('the docs and the checker’s own help have the same commands as the page', () => {
  const docs = read('docs/check-yours.md');
  for (const name of ['pull', 'unix', 'windows']) assert.ok(docs.includes(`\n${COMMANDS[name]}\n`), name);
  assert.ok(read('checker/local.js').includes(COMMANDS.unix));
  assert.ok(plain(screens.empty.text).includes(COMMANDS.unix));
  for (const [, file] of docs.matchAll(/\]\((images\/[^)]+)\)/g)) assert.ok(existsSync(new URL(`../docs/${file}`, import.meta.url)), file);
});

test('every screen shows the result that the page says it does', () => {
  const ends = { proved: ['proved', 0], failed: ['failed', 1], partly: ['partial', 0], download: ['unknown', 2] };
  for (const [name, [verdict, exit]] of Object.entries(ends)) {
    assert.ok(plain(screens[name].text).includes(`\n${VERDICTS[verdict].label}\n`), name);
    assert.equal(screens[name].exit, exit, name);
  }
  assert.equal(JSON.parse(plain(screens.json.text)).verdict, 'proved');
  // The page explains these lines of it.
  for (const line of ['--> src/main.rt:2:1', 'goal overflow_sub-balance, line 5 : args.amount ≤ args.balance.old', '`known.args.balance.old` = `0`, `known.args.amount` = `1`']) assert.ok(plain(screens.failed.text).includes(line), line);
  assert.doesNotMatch(JSON.stringify(screens), /STAND-IN|\\r/);
});

test('reads colors from a recording, and wraps long lines without losing any of them', () => {
  assert.deepEqual(readAnsi('a\x1b[1;31mb\x1b[0m\nc'), [[{ text: 'a', tones: [] }, { text: 'b', tones: ['strong', 'bad'] }], [{ text: 'c', tones: [] }]]);
  const [line] = readAnsi(`${'x'.repeat(9)}⦃${'y'.repeat(9)}`);
  const rows = wrap(line, 8);
  assert.deepEqual(rows.map((row) => row.map((it) => it.text).join('')), ['xxxxxxxx', 'x⦃yyyyyy', 'yyy']);
});

test('colors code without changing it, and knows a promise from a comment about one', async () => {
  const code = '// ensures { x }\nfn f(x: u8)\n    ensures { result ≡ x }\n{ let s = "requires { }"; }\n';
  const lines = colorLines(code, await highlight(code, 'rattle'));
  assert.equal(lines.map((line) => line.map((it) => it.text).join('')).join('\n'), code);
  assert.deepEqual(lines.flat().filter((it) => it.kind === 'p').map((it) => it.text), ['ensures']);
  for (const { path, language } of EXAMPLE) {
    const text = read(`example/${path}`);
    assert.equal(colorLines(text, await highlight(text, language)).map((line) => line.map((it) => it.text).join('')).join('\n'), text);
  }
});
