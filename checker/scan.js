// Reads a project's build files without running them. This finds which parts have proofs on, and proves nothing.

const STRING = /"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g;
const STRING_OR_COMMENT = new RegExp(`(${STRING.source})|#[^\\n]*`, 'g');

function argumentsAt(masked, open) {
  let depth = 0;
  for (let i = open; i < masked.length; i++) {
    if ('([{'.includes(masked[i])) depth++;
    else if (')]}'.includes(masked[i]) && --depth === 0) return i;
  }
  return masked.length;
}

function strings(body, key) {
  const list = body.match(new RegExp(`\\b${key}\\s*=\\s*\\[([^\\]]*)\\]`))?.[1] ?? '';
  return [...list.matchAll(/["']([^"']+)["']/g)].map((it) => it[1]);
}

export function scanBuildFile(path, text) {
  const code = text.replace(STRING_OR_COMMENT, (_, string) => string ?? '');
  // The same length as `code`, so that a bracket or a name inside a string can't mislead us.
  const masked = code.replace(STRING, (it) => '_'.repeat(it.length));
  const folder = path.split('/').slice(0, -1).join('/');

  return [...masked.matchAll(/\brattle_(binary|library)\s*\(/g)].map((call) => {
    const open = call.index + call[0].length - 1;
    const close = argumentsAt(masked, open);
    const body = code.slice(open, close);
    const name = body.match(/\bname\s*=\s*["']([^"']+)["']/)?.[1] ?? 'unnamed';
    return {
      name: `${folder}:${name}`,
      kind: call[1] === 'binary' ? 'program' : 'library',
      proofs: !/\bproved\s*=\s*False\b/.test(masked.slice(open, close)),
      axioms: strings(body, 'axioms'),
      unprovedModules: strings(body, 'unproved'),
    };
  });
}

/** Counts the promises about results that a source file makes. */
export function countContracts(text) {
  const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
  // A promise can have a name, as in `ensures origin { … }`.
  return (code.match(/\bensures\*?(?:\s+[\w-]+)?\s*\{/g) ?? []).length;
}
