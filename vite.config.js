import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { answerBadge } from './server/badges.js';
import { publicEntries } from './src/entries.js';
import { LESSONS } from './src/guide.js';
import { readText } from './src/text.js';
import { publicTries } from './src/tries.js';

const inData = (name) => fileURLToPath(new URL(`./data/${name}.json`, import.meta.url));
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const PROJECTS = [inData('projects'), inData('results')];
const RECORDINGS = process.env.RECORDINGS_FILE ?? inData('recordings');
const TRIES = fileURLToPath(new URL('./tries/', import.meta.url));
const GUIDE = inData('guide');
const textOf = ({ id }) => fileURLToPath(new URL(`./lessons/${id}/text.md`, import.meta.url));
const readEntries = async () => publicEntries(...(await Promise.all(PROJECTS.map(readJson))));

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
    return [it.id, { id: it.id, versions, extras, text: readText(await readFile(textOf(it), 'utf8')) }];
  }));
  return { rattle, recordedAt, lessons: Object.fromEntries(lessons) };
}

// What the pages import, with the files that each comes from.
const MODULES = {
  'virtual:entries': { files: PROJECTS, read: readEntries },
  'virtual:lessons': { files: [GUIDE, ...LESSONS.map(textOf)], read: readLessons },
  'virtual:tries': { files: [RECORDINGS], read: async (developing) => publicTries(await readJson(RECORDINGS), developing ? await readDrafts() : {}) },
};

/** Gives the site its data. Badges are answered live in development, and written as files by the build. */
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
      for (const { repo } of entries) {
        const fileName = `badge/${repo}.svg`;
        this.emitFile({ type: 'asset', fileName, source: await answerBadge(`/${fileName}`, entries).text() });
      }
    },
  };
}

export default defineConfig({ plugins: [react(), registry()], server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' } });
