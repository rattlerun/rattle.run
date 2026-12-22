// Draws the terminal pictures in docs/images/ from data/screens.json. Run it with `npm run screens` after recording new ones.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { readAnsi } from '../src/ansi.js';

const DATA = new URL('../data/screens.json', import.meta.url);
const FOLDER = new URL('../docs/images/', import.meta.url);
const PICTURES = ['proved', 'failed', 'partly', 'download'];

const [COLUMNS, SIZE, ROW, EDGE] = [100, 14, 21, 28];
const WIDE = SIZE * 0.6; // Every character of IBM Plex Mono is this wide.
const COLORS = { strong: '#FFFFFF', dim: '#A9B1C0', good: '#3DDC97', bad: '#FF8585', warn: '#F2B24C' };

const FONT = (name) => fileURLToPath(import.meta.resolve(`@expo-google-fonts/ibm-plex-mono/${name}.ttf`));
// IBM Plex Mono lacks some of the signs in Rattle's messages, such as ⦃. They're drawn one by one, in fonts that macOS has.
const PLAIN = /[\x20-\x7e—≤]/;
const signFont = (sign) => (/[⦃⦄⟦⟧𝓁]/u.test(sign) ? 'STIX Two Math' : 'Menlo');
const font = { fontFiles: [FONT('400Regular/IBMPlexMono_400Regular'), FONT('600SemiBold/IBMPlexMono_600SemiBold')], loadSystemFonts: true, defaultFontFamily: 'IBM Plex Mono' };

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

/** Splits a long line where a terminal would. */
export function wrap(line, columns = COLUMNS) {
  const rows = [[]];
  let at = 0;
  for (const { text, tones } of line) {
    for (const letter of text) {
      if (at === columns) { rows.push([]); at = 0; }
      const last = rows.at(-1).at(-1);
      if (last?.tones === tones && PLAIN.test(letter) && PLAIN.test(last.text)) last.text += letter;
      else rows.at(-1).push({ text: letter, tones, at });
      at += 1;
    }
  }
  return rows;
}

export function drawTerminal(text) {
  const rows = readAnsi(text).flatMap((line) => wrap(line));
  const [width, height] = [COLUMNS * WIDE + 2 * EDGE, rows.length * ROW + 2 * EDGE - 6];
  const draw = ({ text: it, tones, at }, i) => `<text xml:space="preserve" x="${EDGE + at * WIDE}" y="${EDGE + 12 + i * ROW}" font-family="${PLAIN.test(it) ? 'IBM Plex Mono' : signFont(it)}" font-size="${SIZE}" font-weight="${tones.includes('strong') ? 600 : 400}" fill="${COLORS[tones.at(-1)] ?? '#E6E9EF'}">${escape(it)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" rx="10" fill="#161A22"/>${rows.map((row, i) => row.map((it) => draw(it, i)).join('')).join('')}</svg>`;
}

if (import.meta.main) {
  const { screens } = JSON.parse(await readFile(DATA, 'utf8'));
  await mkdir(FOLDER, { recursive: true });
  for (const name of PICTURES) {
    const picture = new Resvg(drawTerminal(screens[name].text), { font, fitTo: { mode: 'zoom', value: 2 } }).render();
    await writeFile(new URL(`${name}.png`, FOLDER), picture.asPng());
    console.log(`docs/images/${name}.png ${picture.width}×${picture.height}`);
  }
}
