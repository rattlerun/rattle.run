import { colorLines } from './colorLines.js';

export const Pieces = ({ line }) => line.map(({ kind, text }, i) => (kind === '-' ? text : <span key={i} className={`t-${kind}`}>{text}</span>));

/** Code with its colors, to go inside a <pre>. */
export default function Highlighted({ code, colors }) {
  return colorLines(code, colors).map((line, i) => [i > 0 && '\n', <Pieces key={i} line={line} />]);
}
