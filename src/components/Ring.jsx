import { arcPath, segmentSpan } from './arc.js';

/** A project's own ring, with one segment for each part. */
export default function Ring({ parts }) {
  // Before a check, all we know is which parts have their proofs on.
  const checked = parts.some((it) => !['on', 'off'].includes(it.state));
  const total = parts.length;
  const count = parts.filter((it) => (checked ? it.state === 'passed' : it.state === 'on')).length;
  return (
    <svg className="ring" viewBox="0 0 260 260" role="img" aria-label={`${count} of ${total} parts ${checked ? 'passed' : 'have proofs on'}`}>
      {parts.map((it, i) => <path key={i} className={`segment ${it.state}`} d={arcPath(130, 130, 106, -90 + ((i + 0.5) * 360) / total, segmentSpan(total))} />)}
      <text x="130" y="136" className="count">{count}</text>
      <text x="130" y="162" className="of">of {total} {checked ? 'passed' : 'on'}</text>
    </svg>
  );
}
