import { readAnsi } from '../ansi.js';

/** A terminal, with what our checker really printed. `text` comes from data/screens.json. */
export default function Terminal({ text, command, label }) {
  return (
    <pre className="terminal" tabIndex="0" aria-label={label}>
      {command && <><span className="t-dim">$ </span>{command}{'\n\n'}</>}
      {readAnsi(text).map((line, i) => [i > 0 && '\n', line.map((it, j) => (it.tones.length ? <span key={`${i} ${j}`} className={it.tones.map((tone) => `t-${tone}`).join(' ')}>{it.text}</span> : it.text))])}
    </pre>
  );
}
