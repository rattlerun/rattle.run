import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { answerBadge } from './server/badges.js';
import { highlight } from './server/highlight.js';
import { projectImage, siteImage, toPng } from './server/shareImages.js';
import { publicEntries } from './src/entries.js';
import { LESSONS } from './src/guide.js';
import { COMMANDS, EXAMPLE } from './src/localGuide.js';
import { readText } from './src/text.js';
import { publicTries } from './src/tries.js';

const inData = (name) => fileURLToPath(new URL(`./data/${name}.json`, import.meta.url));
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const PROJECTS = [inData('projects'), inData('results')];
const RECORDINGS = process.env.RECORDINGS_FILE ?? inData('recordings');
const TRIES = fileURLToPath(new URL('./tries/', import.meta.url));
const GUIDE = inData('guide');
const SCREENS = inData('screens');
const exampleFile = (path) => fileURLToPath(new URL(`./example/${path}`, import.meta.url));
const textOf = ({ id }) => fileURLToPath(new URL(`./lessons/${id}/text.md`, import.meta.url));
const readEntries = async () => publicEntries(...(await Promise.all(PROJECTS.map(readJson))));

const eachValue = async (object, change) => Object.fromEntries(await Promise.all(Object.entries(object).map(async ([key, it]) => [key, await change(it)])));

/** Adds the colors of an example's code, and of the files beside it. */
async function withColors({ versions, extras, ...rest }) {
  return {
    ...rest,
    versions: await eachValue(versions, async (it) => ({ ...it, colors: await highlight(it.source, 'rattle') })),
    ...(extras && { extras, extraColors: await eachValue(extras, (it) => highlight(it, 'antt')) }),
  };
}

/** The code of every example, for seeing the try it page before its results are recorded. */
async function readDrafts() {
  const folders = (await readdir(TRIES, { withFileTypes: true })).filter((it) => it.isDirectory());
  const source = async (id, version) => ({ source: await readFile(`${TRIES}${id}/${version}.rt`, 'utf8') });
  return Object.fromEntries(await Promise.all(folders.map(async ({ name }) => [name, { correct: await source(name, 'correct'), buggy: await source(name, 'buggy') }])));
}

/** Joins the guide's examples with their recordings and their text. */
async function readLessons() {
  const { rattle, recordedAt, examples } = await readJson(GUIDE);
  const lessons = await Promise.all(LESSONS.map(async (it) => {
    const { extras, ...versions } = examples[it.id];
    const text = await Promise.all(readText(await readFile(textOf(it), 'utf8')).map(async (block) => (block.type === 'code' ? { ...block, colors: await highlight(block.text, 'antt') } : block)));
    return [it.id, { ...(await withColors({ versions, extras })), id: it.id, text }];
  }));
  return { rattle, recordedAt, lessons: Object.fromEntries(lessons) };
}

async function readTries(developing) {
  const { examples, ...rest } = publicTries(await readJson(RECORDINGS), developing ? await readDrafts() : {});
  return { ...rest, examples: await Promise.all(examples.map(withColors)) };
}

/** The commands and files that the "Check yours" page shows, and what the checker printed for each of its screens. */
async function readLocal() {
  const { screens, ...rest } = await readJson(SCREENS);
  return {
    ...rest,
    screens,
    commands: await eachValue(COMMANDS, async (code) => ({ code, colors: await highlight(code, 'shellscript') })),
    files: await Promise.all(EXAMPLE.map(async ({ path, language }) => {
      const code = (await readFile(exampleFile(path), 'utf8')).trimEnd();
      return { path, code, colors: await highlight(code, language) };
    })),
  };
}

// What the pages import, with the files that each comes from.
const MODULES = {
  'virtual:entries': { files: PROJECTS, read: readEntries },
  'virtual:lessons': { files: [GUIDE, ...LESSONS.map(textOf)], read: readLessons },
  'virtual:local': { files: [SCREENS, ...EXAMPLE.map((it) => exampleFile(it.path))], read: readLocal },
  'virtual:tries': { files: [RECORDINGS], read: readTries },
};

/** Gives the site its data, badges and share images. In development, badges are answered live and share images are left out. */
function registry() {
  let developing = false;
  return {
    name: 'registry',
    configResolved({ command }) { developing = command === 'serve'; },
    resolveId: (id) => (MODULES[id] ? `\0${id}` : null),
    async load(id) {
      const module = id.startsWith('\0') && MODULES[id.slice(1)];
      if (!module) return null;
      module.files.forEach((file) => this.addWatchFile(file));
      return `export default ${JSON.stringify(await module.read(developing))}`;
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const answer = answerBadge(new URL(request.url, 'http://localhost').pathname, await readEntries());
        if (!answer) return next();
        response.writeHead(answer.status, Object.fromEntries(answer.headers));
        response.end(await answer.text());
      });
    },
    async generateBundle() {
      const entries = await readEntries();
      this.emitFile({ type: 'asset', fileName: 'share/rattle-run.png', source: toPng(siteImage(entries)) });
      for (const entry of entries) {
        const { repo } = entry;
        this.emitFile({ type: 'asset', fileName: `share/${repo}.png`, source: toPng(projectImage(entry)) });
        const fileName = `badge/${repo}.svg`;
        this.emitFile({ type: 'asset', fileName, source: await answerBadge(`/${fileName}`, entries).text() });
      }
    },
  };
}

export default defineConfig({ plugins: [react(), registry()], server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' } });
