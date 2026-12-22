import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { PATHS, fillIn } from '../server/pages.js';
import { CATEGORIES, LESSONS } from '../src/guide.js';
import { readLine, readText } from '../src/text.js';
import { EXAMPLES, goalsOf } from '../src/tries.js';
import { openVite } from './vite.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const TEMPLATE = read('index.html');
const { examples } = JSON.parse(read('data/guide.json'));
const textOf = (id) => read(`lessons/${id}/text.md`);

let vite;
let pages;
before(async () => {
  vite = await openVite();
  const App = await vite.load('/src/App.jsx');
  pages = Object.fromEntries(await Promise.all(PATHS.map(async (path) => [path, (await fillIn(TEMPLATE, App, path)).replaceAll('<!-- -->', '')])));
});
after(() => vite.close());

test('every example has a folder, an address of its own and links that lead somewhere', () => {
  assert.deepEqual(readdirSync(new URL('../lessons', import.meta.url)).filter((it) => !it.startsWith('.')).sort(), LESSONS.map((it) => it.id).sort());
  assert.equal(new Set(LESSONS.map((it) => it.slug)).size, LESSONS.length);
  for (const { slug } of [...CATEGORIES, ...LESSONS]) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  for (const { id, more = [] } of LESSONS) {
    for (const it of more) assert.ok(EXAMPLES.some((example) => example.id === it), `${it} isn't an example`);
    for (const [, to] of textOf(id).matchAll(/\]\(([^)]+)\)/g)) assert.ok(PATHS.includes(to), `${id} links to ${to}`);
  }
});

test('every example is recorded, and its code hasn’t changed since', () => {
  for (const { id, versions, alwaysProved } of LESSONS) {
    const { extras, ...recorded } = examples[id];
    const files = readdirSync(new URL(`../lessons/${id}`, import.meta.url));
    assert.deepEqual(Object.keys(recorded).map((it) => `${it}.rt`).sort(), files.filter((it) => it.endsWith('.rt')).sort(), id);
    for (const [version, { source }] of Object.entries(recorded)) assert.equal(source, read(`lessons/${id}/${version}.rt`), `${id} changed, so record it again`);
    for (const [part, text] of Object.entries(extras)) assert.equal(text, read(`lessons/${id}/${part}.antt`).replaceAll('CRATE', id), `${id} changed, so record it again`);
    assert.equal(recorded.correct.on.built, true, id);
    if (versions) assert.deepEqual(Object.keys(versions).sort(), Object.keys(recorded).sort(), id);
    // Without a proofs switch, readers never see what happens with proofs off, so that can't be part of the lesson.
    if (alwaysProved) assert.ok(!recorded.buggy.on.built && (!recorded.buggy.off.built || recorded.buggy.off.printed === recorded.correct.off.printed), id);
  }
});

test('each page is complete without running any code', () => {
  for (const [path, page] of Object.entries(pages)) {
    assert.equal(page.match(/<title>/g).length, 1, path);
    assert.equal(page.match(/<meta name="description"/g).length, 1, path);
    assert.equal(page.match(/<script/g).length, TEMPLATE.match(/<script/g).length, path);
    assert.match(page, /Unofficial community site, not affiliated with Anthropic/);
    assert.doesNotMatch(page, /Loading the examples|didn’t load|No page here|CRATE|Not recorded yet/, path);
    assert.ok(page.indexOf('<title>') < page.indexOf('</head>'), path);
  }
  const page = pages['/learn/basics/hello-world'];
  assert.match(page, /<title>Hello world: learn Rattle by example<\/title>/);
  assert.match(page, /It printed<\/h2><pre>Hello, world!<\/pre>/);
  assert.doesNotMatch(page, /type="radio"/);
});

test('the switches fit the example', () => {
  const radios = (path) => [...pages[path].matchAll(/type="radio"[^>]*value="(\w+)"/g)].map((it) => it[1]);
  assert.deepEqual(radios('/learn/built-in-checks/overflow'), ['buggy', 'correct', 'off', 'on']);
  assert.deepEqual(radios('/learn/what-proofs-miss/weak-promises'), ['buggy', 'stronger', 'correct', 'off', 'on']);
  assert.deepEqual(radios('/learn/owning-and-borrowing/borrowing'), ['buggy', 'correct']);
  assert.match(pages['/learn/owning-and-borrowing/borrowing'], /Didn’t build<\/h2><p>This breaks a rule of the language/);
  assert.match(pages['/learn/writing-proofs/induction'], /Without the proof/);
});

const PATHS_OF_LESSONS = LESSONS.map((it) => it.path);
const selected = (page) => page.match(/<a [^>]*aria-current="page"[^>]*>/g).map((it) => /href="([^"]+)"/.exec(it)[1]).filter((it) => PATHS_OF_LESSONS.includes(it));
const main = (page) => /<link rel="canonical" href="https:\/\/rattle\.run([^"]+)"/.exec(page)[1];

test('the guide and each category open at their first example', () => {
  assert.deepEqual(selected(pages['/learn']), [LESSONS[0].path]);
  assert.equal(main(pages['/learn']), '/learn');
  assert.match(pages['/learn'], /<title>Learn Rattle by example<\/title>/);
  for (const { path, lessons } of CATEGORIES) {
    assert.deepEqual(selected(pages[path]), [lessons[0].path]);
    assert.equal(main(pages[path]), lessons[0].path);
  }
});

test('every page has the whole guide in its menu, and leads to the next example', () => {
  for (const page of Object.values(pages)) for (const path of PATHS) assert.ok(page.includes(`href="${path}"`), path);
  for (const [i, { path }] of LESSONS.entries()) {
    assert.deepEqual(selected(pages[path]), [path]);
    assert.equal(main(pages[path]), path);
    assert.ok(pages[path].includes(`class="next" href="${LESSONS[i + 1]?.path ?? '/try'}"`), path);
  }
});

test('reads the text of a page', () => {
  assert.deepEqual(readText('One `two`.\n\n[example]\n\n## Three\n\n- `a: b`, `c`: Four: five.\n\n```\nsix\n```\n'), [
    { type: 'paragraph', text: 'One `two`.' },
    { type: 'example' },
    { type: 'heading', text: 'Three' },
    { type: 'terms', items: [['`a: b`, `c`', 'Four: five.']] },
    { type: 'code', text: 'six' },
  ]);
  assert.deepEqual(readLine('See [this](/a), **that** and `x`.').map((it) => it.type), ['plain', 'link', 'plain', 'name', 'plain', 'code', 'plain']);
  for (const { id } of LESSONS) assert.equal(readText(textOf(id)).filter((it) => it.type === 'example').length, 1, id);
});

test('code, lines and files that a text mentions are really in its example', () => {
  // What a text mentions on purpose, though its example doesn't have it.
  const ELSEWHERE = {
    if_and_else: ['return', '==', '&&', '||', '!'], loops: ['1..=4', '+=', '*='], moving_values: ['Vec'], using_values_up: ['#[derive(Drop)]'],
    overflow: ['*'], dividing: ['%'], converting_numbers: ['as u32', 'wrapping_add'], checking_as_you_run: ['-', '*'], before_and_after: ['.now'],
    your_first_promise: ['=='], generics: ['< >'], starting_threads: ['move'], maps: ['HashMap'], starting_from_rust: ['#[unconfined]'],
  };
  const LABELS = { specs: 'The definition in the promise', invariants: 'What the proof needs to know', correct_proofs: 'The part proved by hand' };
  const missing = [];
  for (const { id } of LESSONS) {
    const { extras, ...versions } = examples[id];
    const all = [...Object.values(versions).flatMap((it) => [it.source, it.on.messages, it.on.printed, it.off.printed]), ...Object.values(extras)].join('\n').replace(/\s+/g, ' ');
    for (const block of readText(textOf(id))) {
      const lines = block.type === 'terms' ? block.items.flat() : block.type === 'code' ? block.text.split('\n').map((it) => `\`${it}\``) : [block.text ?? ''];
      for (const { type, text } of lines.flatMap(readLine)) {
        if (type === 'name') assert.ok(Object.entries(LABELS).some(([part, label]) => label === text && extras[part]), `${id} has no part called ${text}`);
        if (type === 'code' && !ELSEWHERE[id]?.includes(text) && !text.split('…').every((it) => all.includes(it.trim()))) missing.push(`${id}: ${text}`);
      }
    }
    const known = Object.values(versions).flatMap((it) => (it.on.built ? [] : goalsOf(it.on, it.source).map((goal) => goal.line)));
    for (const [, line] of textOf(id).matchAll(/\bline (\d+)/g)) assert.ok(known.includes(line), `${id} mentions line ${line}`);
  }
  assert.deepEqual(missing, []);
});
