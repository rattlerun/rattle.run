import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { answerBadge } from '../server/badges.js';
import { publicEntries } from '../src/entries.js';
import { openVite } from './vite.js';

const target = { name: ':a', kind: 'program', proofs: true, axioms: [], unprovedModules: [] };
const project = (repo) => ({ repo, about: '<script>alert(1)</script>', commit: 'a'.repeat(40), scan: { targets: [target, { ...target, name: ':b', proofs: false }], contracts: 0 } });
const result = (reviewed) => ({ commit: 'b'.repeat(40), checkedAt: '2026-12-21', reviewed, verdict: 'proved', reasons: ['SECRET'], targets: [{ ...target, outcome: 'passed' }] });
const entries = publicEntries([project('One/done'), project('two/waiting'), project('three/new')], { 'One/done': result(true), 'two/waiting': result(false) });

let vite;
let App;
let Project;
let Home;
before(async () => {
  vite = await openVite();
  [App, Project, Home] = await Promise.all(['/src/App.jsx', '/src/pages/Project.jsx', '/src/pages/Home.jsx'].map(vite.load));
});
after(() => vite.close());

const render = (element, location = '/') => renderToString(createElement(StaticRouter, { location }, element)).replaceAll('<!-- -->', '');
const open = (location) => render(createElement(App), location);

test('results that nobody has reviewed never leave the server', () => {
  assert.equal(entries[0].result.verdict, 'proved');
  assert.deepEqual(entries.slice(1).map((it) => it.result), [null, null]);
  assert.equal(JSON.stringify(entries.slice(1)).includes('SECRET'), false);
});

test('badges show reviewed results only, whatever the case of the name', async () => {
  const badge = async (path) => (await answerBadge(path, entries)?.text()) ?? null;
  assert.match(await badge('/badge/one/DONE.svg'), /rattle\.run: proved/);
  for (const path of ['/badge/two/waiting.svg', '/badge/some/body.svg']) assert.match(await badge(path), /not checked yet/);
  for (const path of ['/', '/badge/x.svg', '/badge/a/b.png', '/badge/a/%3Cb%3E.svg']) assert.equal(await badge(path), null);
});

test('a project page shows its result, or what its build files say', () => {
  const done = render(createElement(Project, { entry: entries[0] }));
  assert.match(done, /class="status proved">Proved</);
  assert.match(done, />Passed</);
  const waiting = render(createElement(Project, { entry: entries[1] }));
  assert.match(waiting, /class="status pending">Not checked yet</);
  assert.match(waiting, /switch proofs off for 1 of 2 parts/);
  assert.doesNotMatch(waiting, /<script>/);
});

test('the home page lists every project', () => {
  const page = render(createElement(Home, { entries }));
  assert.match(page, /Proved, or just compiled\?/);
  assert.match(page, /3 projects, 1 checked/);
  for (const { repo } of entries) assert.ok(page.includes(`href="/${repo}"`), repo);
});

test('every page opens and says that it is unofficial', () => {
  const pages = { '/': 'Proved, or just compiled?', '/how': 'What the results mean', '/benelog/keratine': 'What a proof would cover', '/BENELOG/keratine': 'What a proof would cover', '/some/body': 'on the list yet', '/a/b/c': 'No page here', '/a/%3Cb%3E': 'No page here' };
  for (const [path, text] of Object.entries(pages)) {
    const page = open(path);
    assert.ok(page.includes(text), `${path} should say ${text}`);
    assert.match(page, /Unofficial community site, not affiliated with Anthropic/);
  }
});
