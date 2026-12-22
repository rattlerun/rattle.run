/** One bar for each program or library in a project. */
export default function PartBars({ parts }) {
  const off = parts.filter((it) => it.state === 'off').length;
  return (
    <div className={parts.length > 25 ? 'bars many' : 'bars'} role="img" aria-label={`${parts.length} parts, ${off} with proofs off`}>
      {parts.map((it, i) => <i key={i} className={it.state} />)}
    </div>
  );
}
