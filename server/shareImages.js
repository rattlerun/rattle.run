import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { arcPath, segmentSpan } from '../src/components/arc.js';
import { partsOf, shortReason } from '../src/entries.js';
import { VERDICTS } from '../src/policy.js';

// The pictures that social sites show beside a link. They're PNG files, since those sites don't accept SVG.
const [WIDTH, HEIGHT, LEFT] = [1200, 630, 80];
const [INK, SOFT, DIM, GREEN, RED, AMBER] = ['#161A22', '#A9B1C0', '#4A5263', '#3DDC97', '#FF6B6B', '#F2B24C'];
const TONES = { proved: GREEN, partial: AMBER, failed: RED };

const FONT = (name) => fileURLToPath(import.meta.resolve(`@expo-google-fonts/ibm-plex-sans/${name}.ttf`));
const OPTIONS = { font: { fontFiles: [FONT('400Regular/IBMPlexSans_400Regular'), FONT('600SemiBold/IBMPlexSans_600SemiBold')], loadSystemFonts: false, defaultFontFamily: 'IBM Plex Sans' } };

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const write = (text, x, y, { size, bold, color = '#fff', middle }) => `<text x="${x}" y="${y}" font-family="IBM Plex Sans" font-size="${size}" font-weight="${bold ? 600 : 400}" letter-spacing="${bold ? -size * 0.03 : 0}" fill="${color}"${middle ? ' text-anchor="middle"' : ''}>${escape(text)}</text>`;
const frame = (inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="${INK}"/>${inside}</svg>`;

const widthOf = (text, style) => new Resvg(frame(write(text, 0, 300, style)).replace(/<rect[^>]*>/, ''), OPTIONS).getBBox()?.width ?? 0;

/** Writes text as big as `style.size`, smaller if it needs to be, and cut short if even `least` is too big. */
function writeToFit(text, x, y, room, least, style) {
  const width = widthOf(text, style);
  const size = Math.max(least, Math.min(style.size, Math.floor((style.size * room) / width)));
  const letters = Math.floor((text.length * room * style.size) / (width * size)) - 1;
  return write((width * size) / style.size <= room + 1 ? text : `${text.slice(0, letters)}…`, x, y, { ...style, size });
}

// The logo's two letters, without its background.
const R = 'M0 297h102V456H0zM0 0h102V279H0zM120 0H184.500A139.500 139.500 0 0 1 184.500 279H120V177H184.500A37.500 37.500 0 0 0 184.500 102H120z';
const LEG = 'M140 297h122.400L332 456h-122.400z';
const NAME = `<g transform="translate(${LEFT} 72) scale(.1)"><path d="${R}${LEG}" fill="#fff"/><g transform="translate(360)"><path d="${R}" fill="#fff"/><path d="${LEG}" fill="${GREEN}"/></g></g>${write('rattle.run', LEFT + 88, 107, { size: 36, bold: true })}`;

/** One bar for each part of every project, in the color of its result. */
function strip(groups) {
  const [gap, top, height] = [10, 472, 68];
  const step = (WIDTH + 6 - gap * (groups.length - 1)) / groups.flat().length;
  const wide = step * 0.66;
  let x = -3;
  return groups.map((parts) => {
    const bars = parts.map(({ state }) => {
      const at = x;
      x += step;
      return ['off', 'extra', 'on'].includes(state)
        ? `<rect x="${at + 0.6}" y="${top + 0.6}" width="${wide - 1.2}" height="${height - 1.2}" fill="none" stroke="#6B7486" stroke-width="1.2"/>`
        : `<rect x="${at}" y="${top}" width="${wide}" height="${height}" fill="${{ passed: GREEN, failed: RED }[state] ?? DIM}"/>`;
    });
    x += gap;
    return bars.join('');
  }).join('');
}

function ring(parts, checked) {
  const [x, y, r] = [960, 322, 138];
  const count = parts.filter((it) => it.state === (checked ? 'passed' : 'on')).length;
  const segment = ({ state }, i) => {
    const [color, width] = { passed: [GREEN, 30], failed: [RED, 30], off: ['#6B7486', 4], extra: ['#6B7486', 4] }[state] ?? [DIM, 30];
    return `<path d="${arcPath(x, y, r, -90 + ((i + 0.5) * 360) / parts.length, segmentSpan(parts.length))}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  };
  return parts.map(segment).join('') + write(String(count), x, y + 24, { size: 100, bold: true, middle: true }) + write(`of ${parts.length} ${checked ? 'passed' : 'on'}`, x, y + 66, { size: 28, color: SOFT, middle: true });
}

/** The picture for every page that isn't about one project. */
export const siteImage = (entries) => frame(NAME
  + write('Proved, or', LEFT, 238, { size: 104, bold: true })
  + write('just compiled?', LEFT, 342, { size: 104, bold: true })
  + write('We rebuild Rattle projects with their proofs on.', LEFT, 418, { size: 34, color: SOFT })
  + strip(entries.map(partsOf)));

export function projectImage(entry) {
  const [owner, name] = entry.repo.split('/');
  const verdict = entry.result?.verdict ?? 'pending';
  const tone = TONES[verdict] ?? SOFT;
  const room = 660;
  return frame(NAME
    + writeToFit(`${owner}/`, LEFT, 236, room, 24, { size: 40, color: SOFT })
    + writeToFit(name, LEFT - 3, 320, room, 40, { size: 92, bold: true })
    + writeToFit(entry.about, LEFT, 378, room, 24, { size: 34, color: SOFT })
    + `<circle cx="${LEFT + 13}" cy="474" r="13" fill="${tone}"/>` + write(VERDICTS[verdict].label, LEFT + 44, 491, { size: 50, bold: true, color: tone })
    + (entry.result ? writeToFit(shortReason(entry), LEFT, 542, WIDTH - 2 * LEFT, 20, { size: 28, color: SOFT }) : '')
    + ring(partsOf(entry), Boolean(entry.result)));
}

export const toPng = (svg) => new Resvg(svg, OPTIONS).render().asPng();
