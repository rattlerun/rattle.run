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

const SITE = 'https://rattle.run';

/** The guide's pages. */
export const PATHS = ['/learn', ...CATEGORIES.map((it) => it.path), ...LESSONS.map((it) => it.path)];

/** Every page of the site. Each gets a file of its own, so that search engines and link previews can read it. */
export const allPaths = (entries) => ['/', '/try', '/how', '/check-yours', ...entries.map((it) => `/${it.repo}`), ...PATHS];

/** The try it page shows the example that its address names, which a file can't know. So its file has no text, only its title and so on. */
const EMPTY = ['/try'];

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
    .replace('<div id="root"></div>', (root) => (EMPTY.includes(path) ? root : `<div id="root">${body}</div>`));
}

const sitemap = (paths) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((it) => `  <url><loc>${SITE}${it}</loc></url>\n`).join('')}</urlset>\n`;

async function writePages(folder) {
  const cacheDir = await mkdtemp(join(tmpdir(), 'pages-'));
  const vite = await createServer({ root: ROOT, cacheDir, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    const [{ default: App }, { default: entries }] = await Promise.all(['/src/App.jsx', 'virtual:entries'].map((it) => vite.ssrLoadModule(it)));
    const template = await readFile(join(folder, 'index.html'), 'utf8');
    if (!template.includes('<div id="root"></div>')) throw new Error('These pages are written already. Run npm run build.');
    await writeFile(join(folder, '404.html'), template);
    const listed = [];
    for (const path of allPaths(entries)) {
      const file = join(folder, path === '/' ? 'index.html' : `${path}.html`);
      await mkdir(dirname(file), { recursive: true });
      const page = await fillIn(template, App, path);
      await writeFile(file, page);
      // A category shows its first example, so only the example itself is listed.
      if (page.includes(`<link rel="canonical" href="${SITE}${path}"`)) listed.push(path);
    }
    await writeFile(join(folder, 'sitemap.xml'), sitemap(listed));
    console.log(`Wrote ${allPaths(entries).length} pages, and listed ${listed.length} in the sitemap.`);
  } finally {
    await vite.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
}

if (import.meta.main) await writePages(process.argv[2] ?? join(ROOT, 'dist'));
