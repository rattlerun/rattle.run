import { readFile } from 'node:fs/promises';
import { createHighlighter } from 'shiki';

// Colors the code while the site is built, so that visitors don't download a highlighter.
// antt.tmLanguage.json is Rattle's own grammar for its proof language, from antt/editors/ in its repository.

/** Rattle is Rust with promises, which can be anywhere in it. What a promise says is in the proof language. */
const RATTLE = {
  name: 'rattle',
  scopeName: 'source.rattle',
  embeddedLangs: ['rust', 'antt'],
  patterns: [{ include: 'source.rust' }],
  injections: {
    'L:source.rattle -comment -string -meta.clause': {
      patterns: [
        { name: 'meta.clause.rattle', begin: '\\b(ensures|requires|decreases)\\b(\\*?)(?:\\s+[\\w-]+)?\\s*(\\{)', end: '\\}', beginCaptures: { 1: { name: 'promise.rattle' }, 2: { name: 'promise.rattle' } }, patterns: [{ include: '#clause' }] },
        { name: 'meta.clause.rattle', begin: '\\b(ghost)\\b(?:\\s+\\w+\\s*[:=])?\\s*(\\{)', end: '\\}', beginCaptures: { 1: { name: 'promise.rattle' } }, patterns: [{ include: '#clause' }] },
      ],
    },
  },
  repository: { clause: { patterns: [{ begin: '\\{', end: '\\}', patterns: [{ include: '#clause' }] }, { include: 'source.antt' }] } },
};

// The first that fits wins. src/style.css has a color for each letter, and "-" is plain text.
const KINDS = [
  ['c', /^comment/],
  ['p', /^promise/],
  ['a', /^(meta\.attribute|punctuation\.brackets\.attribute)/],
  ['t', /^(variable\.other\.normal|punctuation\.definition\.variable\.shell)/],
  ['s', /^(string\.quoted|constant\.character)/],
  ['n', /^constant\.(numeric|language)/],
  ['t', /^(storage\.type\.numeric|entity\.name\.type|support\.type|storage\.class)/],
  ['k', /^(keyword\.(control|other)|storage\.(type|modifier)|constant\.other\.option)/],
  ['f', /^(entity\.name\.(function|command)|support\.function)/],
];
const kindOf = (scopes) => KINDS.find(([, pattern]) => scopes.some((it) => pattern.test(it.scopeName)))?.[0] ?? '-';

let ready;
const start = async () => createHighlighter({
  themes: ['github-light'],
  langs: ['rust', 'python', 'shellscript', { ...JSON.parse(await readFile(new URL('./antt.tmLanguage.json', import.meta.url), 'utf8')), name: 'antt' }, RATTLE],
});

/**
 * Returns the colors of some code, as a letter and a length for each stretch of it, such as "k2-1f8".
 * That is much shorter than the code in pieces, and src/components/Highlighted.jsx puts the two together.
 */
export async function highlight(code, lang) {
  ready ??= start();
  const lines = (await ready).codeToTokensBase(code, { lang, theme: 'github-light', includeExplanation: 'scopeName' });
  const runs = [];
  const add = (kind, length) => {
    if (runs.at(-1)?.kind === kind) runs.at(-1).length += length;
    else if (length) runs.push({ kind, length });
  };
  lines.forEach((line, i) => {
    if (i) add('-', 1); // The end of the line before.
    for (const { content, scopes } of line.flatMap((it) => it.explanation)) add(content.trim() ? kindOf(scopes) : '-', content.length);
  });
  return runs.map((it) => it.kind + it.length).join('');
}
