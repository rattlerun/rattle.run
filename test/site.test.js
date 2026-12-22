import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { answerBadge } from '../server/badges.js';
import { allPaths, fillIn } from '../server/pages.js';
import { projectImage, siteImage, toPng } from '../server/shareImages.js';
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
  const pages = { '/': 'Proved, or just compiled?', '/how': 'What the results mean', '/check-yours': 'Before you start', '/benelog/keratine': 'What a proof would cover', '/BENELOG/keratine': 'What a proof would cover', '/some/body': 'on the list yet', '/a/b/c': 'No page here', '/a/%3Cb%3E': 'No page here' };
  for (const [path, text] of Object.entries(pages)) {
    const page = open(path);
    assert.ok(page.includes(text), `${path} should say ${text}`);
    assert.match(page, /Unofficial community site, not affiliated with Anthropic/);
  }
});

test('every page tells search engines and social sites what it is', async () => {
  const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const listed = await vite.load('virtual:entries');
  const titles = new Set();
  for (const path of allPaths(listed).filter((it) => !it.startsWith('/learn/'))) {
    const page = await fillIn(template, App, path);
    const head = page.slice(0, page.indexOf('</head>'));
    const only = (pattern) => {
      const found = [...head.matchAll(pattern)];
      assert.equal(found.length, 1, `${path} ${pattern}`);
      return found[0][1];
    };
    titles.add(only(/<title>([^<]+)</g));
    const about = only(/<meta name="description" content="([^"]+)"/g);
    assert.ok(about.length > 60 && about.length < 260, `${path}: ${about}`);
    assert.equal(only(/<link rel="canonical" href="https:\/\/rattle\.run([^"]+)"/g), path);
    assert.equal(only(/<meta property="og:url" content="https:\/\/rattle\.run([^"]+)"/g), path);
    const image = only(/<meta property="og:image" content="https:\/\/rattle\.run([^"?]+)[^"]*"/g);
    assert.equal(image, listed.some((it) => `/${it.repo}` === path) ? `/share${path}.png` : '/share/rattle-run.png');
    only(/<meta name="twitter:card" content="(summary_large_image)"/g);
  }
  assert.equal(titles.size, listed.length + 5);
  for (const [, file] of template.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)" href="([^"]+)"/g)) assert.ok(existsSync(new URL(`../public${file}`, import.meta.url)), file);
});

test('share images have the size that social sites expect, and show reviewed results only', () => {
  const [done, waiting] = entries;
  assert.match(projectImage(done), />Proved</);
  assert.match(projectImage(waiting), />Not checked yet</);
  assert.doesNotMatch(projectImage(waiting), /SECRET|<script>/);
  const long = projectImage({ ...waiting, repo: `${'a'.repeat(39)}/${'b'.repeat(100)}` });
  assert.match(long, />b{20,40}…</);
  for (const svg of [siteImage(entries), projectImage(done), long]) {
    const png = Buffer.from(toPng(svg));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  }
});
