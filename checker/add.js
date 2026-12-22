// Adds projects to the list, or updates them to their latest commit.
//   npm run add -- owner/repo "What it is, in a few words"
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { parseRepo } from '../src/repo.js';
import { countContracts, scanBuildFile } from './scan.js';

const FILE = new URL('../data/projects.json', import.meta.url);
const HEADERS = { 'user-agent': 'proof-checker' };
const run = promisify(execFile);

async function get(url, as) {
  const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response[as]();
}

async function inBatches(items, size, work) {
  const results = [];
  for (let i = 0; i < items.length; i += size) results.push(...(await Promise.all(items.slice(i, i + size).map(work))));
  return results;
}

async function read(repo) {
  const { stdout } = await run('git', ['ls-remote', `https://github.com/${repo}`, 'HEAD'], { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  const commit = stdout.split(/\s/)[0];
  const tree = await get(`https://api.github.com/repos/${repo}/git/trees/${commit}?recursive=1`, 'json');
  if (tree.truncated) throw new Error('has too many files to list');

  const paths = tree.tree.filter((it) => it.type === 'blob' && !/(^|\/)(third_party|vendor)\//.test(it.path)).map((it) => it.path);
  const text = (path) => get(`https://raw.githubusercontent.com/${repo}/${commit}/${path.split('/').map(encodeURIComponent).join('/')}`, 'text');
  const builds = paths.filter((it) => /(^|\/)BUILD(\.bazel)?$/.test(it));
  const sources = paths.filter((it) => it.endsWith('.rt'));

  const targets = (await inBatches(builds, 16, async (path) => scanBuildFile(path, await text(path)))).flat();
  const contracts = (await inBatches(sources, 16, async (path) => countContracts(await text(path)))).reduce((a, b) => a + b, 0);
  return { commit, scan: { targets, contracts } };
}

const wanted = process.argv.slice(2);
if (!wanted.length) {
  console.error('Usage: npm run add -- owner/repo "What it is" [owner/repo "What it is" ...]');
  process.exit(1);
}

const projects = JSON.parse(await readFile(FILE, 'utf8').catch(() => '[]'));
const pairs = [];
for (let i = 0; i < wanted.length; i += 2) pairs.push([parseRepo(wanted[i]), wanted[i + 1]]);

await inBatches(pairs, 5, async ([repo, about]) => {
  try {
    if (!repo) throw new Error('is not a GitHub project');
    const found = await read(repo);
    if (!found.scan.targets.length) throw new Error('has no Rattle build targets');
    const old = projects.find((it) => it.repo.toLowerCase() === repo.toLowerCase());
    const entry = { repo, about: about ?? old?.about ?? '', ...found };
    if (old) Object.assign(old, entry);
    else projects.push(entry);
    console.log(`${repo}: ${found.scan.targets.length} parts, ${found.scan.targets.filter((it) => !it.proofs).length} with proofs off, ${found.scan.contracts} contracts`);
  } catch (error) {
    console.error(`${repo}: skipped, ${error.message}`);
    process.exitCode = 1;
  }
});
projects.sort((a, b) => a.repo.localeCompare(b.repo, 'en', { sensitivity: 'base' }));
await writeFile(FILE, `${JSON.stringify(projects, null, 2)}\n`);
