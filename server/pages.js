import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import { createServer } from 'vite';
import { CATEGORIES, LESSONS } from '../src/guide.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** The pages that get a file of their own, so that search engines and link previews can read them. */
export const PATHS = ['/learn', ...CATEGORIES.map((it) => it.path), ...LESSONS.map((it) => it.path)];

/** Puts a page's text into the built index.html, with its own title and description in place of the usual ones. */
export async function fillIn(template, App, path) {
  // Without this limit, React would leave long parts out and add them with a script.
  const { prelude } = await prerender(createElement(StaticRouter, { location: path }, createElement(App)), { progressiveChunkSize: Infinity });
  const about = [];
  const body = (await new Response(prelude).text()).replace(/<title>[^<]*<\/title>|<meta [^>]*>|<link rel="canonical"[^>]*>/g, (tag) => { about.push(tag); return ''; });
  // The replacements are functions because a $ in the text would mean something in a string.
  return template
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/<title>[^<]*<\/title>/, () => about.join('\n    '))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

async function writePages(folder) {
  const cacheDir = await mkdtemp(join(tmpdir(), 'pages-'));
  const vite = await createServer({ root: ROOT, cacheDir, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
    const template = await readFile(join(folder, 'index.html'), 'utf8');
    for (const path of PATHS) {
      const file = join(folder, `${path}.html`);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, await fillIn(template, App, path));
    }
  } finally {
    await vite.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
  console.log(`Wrote ${PATHS.length} pages of the guide.`);
}

if (import.meta.main) await writePages(process.argv[2] ?? join(ROOT, 'dist'));
