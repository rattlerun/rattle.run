/** Splits code into lines of colored pieces. `colors` comes from server/highlight.js. */
export function colorLines(code, colors = '') {
  const lines = [[]];
  let at = 0;
  const add = (kind, text) => text.split('\n').forEach((it, i) => {
    if (i) lines.push([]);
    if (it) lines.at(-1).push({ kind, text: it });
  });
  for (const [, kind, length] of colors.matchAll(/([a-z-])(\d+)/g)) {
    add(kind, code.slice(at, at + Number(length)));
    at += Number(length);
  }
  if (at < code.length) add('-', code.slice(at));
  return lines;
}
