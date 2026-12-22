// What the "Check yours" page tells people to run. docs/check-yours.md has the same commands, and a test compares them.
export const IMAGE = 'ghcr.io/rattlerun/checker';
const run = (folder, end = '') => `docker run --rm -t --platform linux/amd64 --network none -v "${folder}:/src:ro" ${IMAGE}${end}`;

export const COMMANDS = {
  pull: `docker pull --platform linux/amd64 ${IMAGE}`,
  unix: run('$PWD'),
  windows: run('${PWD}'),
  strict: run('$PWD', ' --strict'),
};

/** The smallest project that promises something. These are the files in example/. */
export const EXAMPLE = [
  { path: 'BUILD.bazel', language: 'python' },
  { path: 'src/main.rt', language: 'rattle' },
  { path: 'proofs/Lib.antt', language: 'antt' },
];
