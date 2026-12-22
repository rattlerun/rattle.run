import { VERDICTS } from './policy.js';

const COLORS = { proved: '#0B7A52', partial: '#8A5200', failed: '#C4242B', none: '#5A6272', unknown: '#5A6272', pending: '#5A6272' };

/** The picture that a project puts in its README. */
export function badgeSvg(verdict) {
  const text = VERDICTS[verdict].badge;
  const left = 68;
  const right = Math.round(text.length * 6.3) + 16;
  const label = `rattle.run: ${text}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${left + right}" height="20" role="img" aria-label="${label}">
<title>${label}</title>
<clipPath id="r"><rect width="${left + right}" height="20" rx="4"/></clipPath>
<g clip-path="url(#r)"><rect width="${left}" height="20" fill="#4B3FD1"/><rect x="${left}" width="${right}" height="20" fill="${COLORS[verdict]}"/></g>
<g font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="8" y="14" fill="#fff" textLength="${left - 16}">rattle.run</text><text x="${left + 8}" y="14" fill="#fff" textLength="${right - 16}">${text}</text></g>
</svg>`;
}
