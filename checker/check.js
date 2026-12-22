// Checks one project from the list, in a throwaway container with no network. Run it on the Linux server.
//   npm run check -- owner/repo
import { spawn } from 'node:child_process';
import { constants } from 'node:fs';
import { chmod, mkdir, mkdtemp, open, readFile, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir, totalmem } from 'node:os';
import { join } from 'node:path';
import { decideVerdict } from '../src/policy.js';
import { parseRepo } from '../src/repo.js';

const data = (name) => new URL(`../data/${name}`, import.meta.url);
const RESULTS = process.env.RESULTS_FILE ?? data('results.json');
const IMAGE = process.env.CHECKER_IMAGE ?? 'rattle-checker';
const RUNTIME = process.env.CHECKER_RUNTIME; // `runsc` runs the container in gVisor, away from the server's own kernel.
const AT_ONCE = Number(process.env.CHECKER_AT_ONCE ?? 1); // How many checks share this server.
const KINDS = ['program', 'library'];
const OUTCOMES = ['passed', 'failed', 'off', 'timeout', 'blocked'];

/** Leaves 2 GiB for the server itself, and shares the rest. Docker refuses to start a container with more CPUs than there are. */
export function limitsFor(memory, cpus, atOnce = 1) {
  return { memory: `${Math.floor((Math.floor(memory / 2 ** 30) - 2) / atOnce)}g`, cpus: String(Math.max(1, Math.floor(Math.min(cpus, 16) / atOnce))) };
}

export function dockerArguments(name, { source, libraries, output }, { memory, cpus } = limitsFor(totalmem(), availableParallelism(), AT_ONCE)) {
  return [
    'run', '--rm', '--name', name,
    ...(RUNTIME ? ['--runtime', RUNTIME] : []),
    '--network', 'none',
    '--memory', memory, '--memory-swap', memory, '--cpus', cpus, '--pids-limit', '4096',
    '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '--mount', `type=bind,source=${source},target=/src,readonly`,
    '--mount', `type=bind,source=${libraries},target=/libraries,readonly`,
    '--mount', `type=bind,source=${output},target=/out`,
    // Without this, the image checks one project for a person. See local.js.
    '--entrypoint', 'python3', IMAGE, '-I', '/check/inside.py',
  ];
}

/** The libraries that a project takes straight from GitHub at an exact commit. Checks run offline, so they're fetched first, as plain files. */
export function readLibraries(module) {
  return [...module.replace(/#.*/g, '').matchAll(/^git_override\(([^)]*)\)/gm)].flatMap(([, body]) => {
    const value = (key) => new RegExp(`\\b${key}\\s*=\\s*"([^"]+)"`).exec(body)?.[1] ?? '';
    const [name, commit, repo] = [value('module_name'), value('commit'), /^https:\/\/github\.com\//.test(value('remote')) && parseRepo(value('remote'))];
    return /^[a-z][a-z0-9_]{0,60}$/.test(name) && !/^(rattle|antt|rules_|bazel_|platforms$)/.test(name) && /^([0-9a-f]{40}|[0-9a-f]{64})$/.test(commit) && repo ? [{ name, commit, repo }] : [];
  });
}

/** Keeps only what we expect, since a hostile build could write anything here. */
export function cleanFacts(raw) {
  const words = (list) => (Array.isArray(list) ? list : []).filter((it) => typeof it === 'string').slice(0, 200).map((it) => it.slice(0, 200));
  const targets = (Array.isArray(raw?.targets) ? raw.targets : []).slice(0, 1000).map((it) => {
    if (typeof it?.name !== 'string' || !KINDS.includes(it.kind) || !OUTCOMES.includes(it.outcome)) throw new Error('The check wrote a result that we can\'t read.');
    return { name: it.name.slice(0, 200), kind: it.kind, outcome: it.outcome, axioms: words(it.axioms), unprovedModules: words(it.unprovedModules), ...(it.manual === true && { manual: true }) };
  });
  return { targets, blocked: words(raw?.blocked), unusedCode: words(raw?.unusedCode) };
}

/** Someone else's file could be a link to one of the server's files, or a pipe that never ends. */
async function readPlainFile(path) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const about = await file.stat();
    const { size } = about;
    if (!about.isFile() || size > 1_000_000) throw new Error(`We can't read ${path}, because it isn't a plain file or it's too large.`);
    const { buffer, bytesRead } = await file.read(Buffer.alloc(size), 0, size, 0);
    return buffer.toString('utf8', 0, bytesRead);
  } finally {
    await file.close();
  }
}

export async function readFacts(path) {
  return cleanFacts(JSON.parse(await readPlainFile(path)));
}

function run(command, args, { seconds = 300, ...options } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', timeout: seconds * 1000, ...options });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${command} ${args[0]} stopped with ${code ?? 'a timeout'}`))));
  });
}

async function download(repo, commit, folder) {
  await mkdir(folder, { recursive: true });
  const git = (...args) => run('git', ['-C', folder, ...args], { env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_LFS_SKIP_SMUDGE: '1' } });
  // Some projects use Git's newer format, whose commit ids are longer.
  await git('init', '-q', `--object-format=${commit.length === 64 ? 'sha256' : 'sha1'}`);
  await git('fetch', '-q', '--depth', '1', `https://github.com/${repo}`, commit);
  await git('checkout', '-q', 'FETCH_HEAD');
}

async function check(repo, commit) {
  const folder = await mkdtemp(join(tmpdir(), 'rattle-check-'));
  const [source, libraries, output] = ['src', 'libraries', 'out'].map((it) => join(folder, it));
  const container = `rattle-check-${process.pid}`;
  try {
    for (const it of [source, libraries, output]) await mkdir(it);
    await chmod(folder, 0o755);
    await chmod(output, 0o777); // The container runs as another user.
    await download(repo, commit, source);
    const module = await readPlainFile(join(source, 'MODULE.bazel')).catch(() => '');
    for (const it of readLibraries(module)) await download(it.repo, it.commit, join(libraries, it.name));
    await run('docker', dockerArguments(container, { source, libraries, output }), { seconds: 5 * 3600 });

    return await readFacts(join(output, 'facts.json'));
  } finally {
    // Stopping the `docker` command doesn't stop its container.
    await run('docker', ['rm', '--force', container], { stdio: 'ignore' }).catch(() => {});
    await rm(folder, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const repo = parseRepo(process.argv[2]);
  const projects = JSON.parse(await readFile(data('projects.json'), 'utf8'));
  const project = projects.find((it) => it.repo.toLowerCase() === repo?.toLowerCase());
  if (!project) {
    console.error(repo ? `${repo} isn't on the list. Add it first: npm run add -- ${repo} "What it is"` : 'Usage: npm run check -- owner/repo');
    process.exit(1);
  }

  const facts = await check(project.repo, project.commit);
  const result = { commit: project.commit, checkedAt: new Date().toISOString().slice(0, 10), reviewed: false, ...decideVerdict(facts), ...facts };
  const results = JSON.parse(await readFile(RESULTS, 'utf8'));
  results[project.repo] = result;
  await writeFile(RESULTS, `${JSON.stringify(results, null, 2)}\n`);
  console.log(`${project.repo}: ${result.verdict}\n${result.reasons.join('\n')}\nThe site shows this once you set "reviewed" to true in data/results.json.`);
}
