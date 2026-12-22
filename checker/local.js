// What the image runs by default: checks the project in /src, and says what happened in words.
//   docker run --rm -t --platform linux/amd64 --network none -v "$PWD:/src:ro" ghcr.io/rattlerun/checker
import { spawn } from 'node:child_process';
import { access, constants, readFile, readdir } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';
import { VERDICTS, decideVerdict } from '../src/policy.js';

const RATTLE = '3237c14';
const [SOURCE, OUTPUT] = [process.env.CHECK_SOURCE ?? '/src', process.env.CHECK_OUTPUT ?? '/out'];
const INSIDE = process.env.CHECK_INSIDE ?? '/check/inside.py';
const NOT_ALLOWED = 'The checker isn\'t allowed to read your project. Let other users read everything in it: chmod -R o+rX .';
const LONGEST = 40; // How many lines of Rattle's messages to show for each part.

const HELP = `Checks a Rattle project with its proofs on, the way rattle.run does.

Start it in your project's folder:
  docker run --rm -t --platform linux/amd64 --network none -v "$PWD:/src:ro" ghcr.io/rattlerun/checker

Options, which go at the end:
  --strict    Fail unless the result is "Proved"
  --json      Print the result as JSON
  --verbose   Print everything that the build says
  --help      Print this

It exits with 0 if nothing failed, 1 if a proof failed, and 2 if it couldn't check.`;

const LOOKS = { passed: ['✓', 'Passed', 32], failed: ['✗', 'Failed', 31], off: ['○', 'Proofs off', 90], timeout: ['?', 'Out of time', 33], blocked: ['?', 'Couldn\'t build', 33] };
const TONES = { proved: 32, partial: 33, failed: 31 };

const paint = (color) => (code, text) => (color && code ? `\x1b[${code}m${text}\x1b[0m` : text);

/** Leaves out Bazel's own lines, which are about the build and not about the code. */
export function messagesIn(lines) {
  const theirs = /^(INFO|DEBUG|Loading|Analyzing|Computing|Starting local|Target |Use --|ERROR: Build did NOT|ERROR: .*BUILD(\.bazel)?:\d+:\d+:? .* failed: \(Exit |FAILED:|\[[\d,]+ \/ [\d,]+\]|\$ bazel| *no actions running|\s*$)/;
  return lines.filter((it) => !theirs.test(it)).map((it) => it.replaceAll('/tmp/work/', ''));
}

/** Follows what inside.py prints. Calls `started` and `finished` for each part, and keeps what was said about each, in the order that inside.py lists them. */
export function follower({ started = () => {}, finished = () => {} } = {}) {
  const said = [];
  let lines = [];
  let label = null;
  return {
    said,
    read(line) {
      const next = /^\$ bazel build --nobuild (?:.* )?(\S+)$/.exec(line) ?? /^\$ bazel build .*--nobuild (\S+)$/.exec(line);
      const end = /^(\S*\/\/\S*) (passed|failed|off|timeout|blocked)$/.exec(line);
      if (next) {
        [label, lines] = [next[1], []];
        started(label);
      } else if (end) {
        said.push(messagesIn(lines));
        lines = [];
        finished(end[1], end[2]);
      } else {
        lines.push(line);
      }
    },
  };
}

const took = (seconds) => (seconds < 60 ? `${Math.max(1, Math.round(seconds))}s` : `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`);

export function partLine(name, outcome, seconds, color) {
  const [mark, word, code] = LOOKS[outcome];
  return `  ${paint(color)(code, `${mark} ${word.padEnd(14)}`)} ${name}${seconds === undefined ? '' : paint(color)(90, `  ${took(seconds)}`)}`;
}

/** The end of the report: what Rattle said about each part that didn't build, then the result and the reasons for it. */
export function summary({ verdict, reasons, targets }, said, color) {
  const say = paint(color);
  const details = targets.flatMap((it, i) => {
    const lines = said[i] ?? [];
    if (!lines.length || !['failed', 'blocked'].includes(it.outcome)) return [];
    const more = lines.length - LONGEST;
    return ['', say(1, `What the build said about ${it.name}`), ...lines.slice(0, LONGEST).map((line) => (line ? `  ${line}` : line)), ...(more > 0 ? [say(90, `  … and ${more} more lines. Add --verbose to see them all.`)] : [])];
  });
  return [...details, '', say(`1;${TONES[verdict] ?? 90}`, VERDICTS[verdict].label), ...reasons.map((it) => `  ${it.replace('our machine', 'this machine')}`), ...(verdict === 'unknown' ? ['', say(90, 'To see everything the build said, run it again with --verbose.')] : [])].join('\n');
}

export function exitCode(verdict, strict) {
  if (verdict === 'failed') return 1;
  if (verdict === 'unknown') return 2;
  return strict && verdict !== 'proved' ? 1 : 0;
}

/** Says what's wrong with the folder, or returns null if there's a project in it. */
async function problemWith(folder) {
  const entries = await readdir(folder).catch((error) => error.code);
  if (entries === 'EACCES') return NOT_ALLOWED;
  if (!Array.isArray(entries) || !entries.length) return `There's no project here to check.\n\n${HELP}`;
  return access(folder, constants.R_OK | constants.X_OK).then(() => null, () => NOT_ALLOWED);
}

async function main() {
  const { values } = parseArgs({ options: { strict: { type: 'boolean' }, json: { type: 'boolean' }, verbose: { type: 'boolean' }, help: { type: 'boolean' } } });
  if (values.help) return console.log(HELP);
  const problem = await problemWith(SOURCE);
  if (problem) {
    console.error(problem);
    process.exitCode = 2;
    return;
  }

  const live = process.stdout.isTTY && !values.json && !values.verbose;
  const color = process.stdout.isTTY && !process.env.NO_COLOR && !values.json;
  const print = values.json ? () => {} : console.log;
  print(`${paint(color)(1, 'rattle.run checker')}  ${paint(color)(90, `Rattle ${RATTLE}`)}\nBuilding each part with its proofs on.`);

  let began = Date.now();
  let now = null;
  let listed = false;
  const list = () => { if (!listed) print(''); listed = true; };
  const show = () => live && process.stdout.write(now ? `\r\x1b[K${paint(color)(90, `  · Checking        ${now}  ${took((Date.now() - began) / 1000)}`)}` : '\r\x1b[K');
  const clock = live && setInterval(show, 1000);
  const { said, read } = follower({
    started(name) { list(); [began, now] = [Date.now(), name]; show(); },
    finished(name, outcome) {
      now = null;
      show();
      list();
      print(partLine(name, outcome, outcome === 'off' ? undefined : (Date.now() - began) / 1000, color));
    },
  });

  const child = spawn('python3', ['-I', INSIDE], { stdio: ['ignore', 'inherit', 'pipe'] });
  let denied = false; // The checker copies the project first, which stops at the first file that it can't read.
  createInterface({ input: child.stderr }).on('line', (line) => {
    denied ||= line.includes(`Permission denied: '${SOURCE}`);
    if (values.verbose) console.error(line);
    read(line);
  });
  // The first process in a container ignores these unless it says what to do, so Ctrl+C wouldn't work.
  for (const it of ['SIGINT', 'SIGTERM']) process.on(it, () => { child.kill('SIGKILL'); process.exit(130); });
  const code = await new Promise((resolve) => { child.on('close', resolve); });
  clearInterval(clock);
  show();
  if (code !== 0) {
    console.error(denied ? NOT_ALLOWED : values.verbose ? 'The checker stopped before it finished.' : 'The checker stopped before it finished. Run it again with --verbose to see why.');
    process.exitCode = 2;
    return;
  }

  const facts = JSON.parse(await readFile(`${OUTPUT}/facts.json`, 'utf8'));
  const result = { ...decideVerdict(facts), ...facts };
  console.log(values.json ? JSON.stringify(result, null, 2) : summary(result, said, color));
  process.exitCode = exitCode(result.verdict, values.strict);
}

if (import.meta.main) await main();
