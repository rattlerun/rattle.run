import Meta from '../components/Meta.jsx';
import Ring from '../components/Ring.jsx';
import Status from '../components/Status.jsx';
import { partsOf, shortReason } from '../entries.js';
import { VERDICTS } from '../policy.js';

const SITE = 'https://rattle.run';
const STATES = { passed: 'Passed', failed: 'Failed', off: 'Proofs off', on: 'Proofs on', timeout: 'Ran out of time', blocked: 'Couldn’t build', extra: 'Not in its normal build' };
const plural = (n, word) => `${n.toLocaleString('en')} ${word}${n === 1 ? '' : 's'}`;

function whyPending(parts) {
  const off = parts.filter((it) => it.state === 'off').length;
  const all = parts.length === 1 ? 'its only part' : `all ${parts.length} parts`;
  return off
    ? `Its build files switch proofs off for ${off === parts.length ? all : `${off} of ${parts.length} parts`}. We haven’t rebuilt it yet.`
    : `Its build files leave proofs on for ${all}. We haven’t rebuilt it yet, so we don’t know if they pass.`;
}

/** The result in a sentence or two, for search engines and link previews. */
function summarize({ about, result }, parts) {
  if (!result) return `${about}. ${whyPending(parts)}`;
  const passed = parts.filter((it) => it.state === 'passed').length;
  const count = passed && result.verdict !== 'proved' ? `${passed} of ${plural(parts.length, 'part')} passed with proofs on. ` : '';
  return `${about}. ${count}${shortReason({ result })} Checked at commit ${result.commit.slice(0, 7)}.`;
}

export default function Project({ entry }) {
  const { repo, about, scan, result } = entry;
  const parts = partsOf(entry);
  const { commit } = result ?? entry;
  const badge = `/badge/${repo}.svg`;
  const { badge: badgeText } = VERDICTS[result?.verdict ?? 'pending'];

  return (
    <>
      {/* Social sites keep a picture for as long as its address stays the same, so a new check needs a new one. */}
      <Meta title={`${repo}: ${badgeText}`} about={summarize(entry, parts)} path={`/${repo}`} image={`/share/${repo}.png?v=${commit.slice(0, 7)}-${result?.checkedAt ?? 'new'}`} imageAlt={`${repo}: ${badgeText}`} />
      <div className="hero small">
        <div className="wide">
          <div>
            <h1>{repo}</h1>
            <p className="about">{about}</p>
            <p className="verdict"><Status entry={entry} /></p>
            {(result?.reasons ?? [whyPending(parts)]).map((it) => <p key={it}>{it}</p>)}
            {result?.note && <p>{result.note}</p>}
          </div>
          <Ring parts={parts} />
        </div>
      </div>
      <div className="wide details">
        <section>
          <h2>Parts</h2>
          <table>
            <thead><tr><th>Name</th><th>Type</th><th>{result ? 'Result' : 'Setting'}</th></tr></thead>
            <tbody>
              {parts.map((it, i) => (
                <tr key={i}><td><code>{it.name}</code></td><td>{it.kind === 'program' ? 'Program' : 'Library'}</td><td><span className={`part ${it.state}`}>{STATES[it.state]}</span></td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <aside>
          <h2>Source</h2>
          <p>{result ? `Checked on ${result.checkedAt}` : 'Read'} at commit <a href={`https://github.com/${repo}/tree/${commit}`}><code>{commit.slice(0, 7)}</code></a>.</p>
          <h2>What a proof would cover</h2>
          <p>{scan.contracts
            ? <>The code makes {plural(scan.contracts, 'promise')} about its results (<code>ensures</code>). Read those to see what a proof covers.</>
            : <>The code makes no promises about its results (<code>ensures</code>). A proof would show that it handles memory safely, but not that its answers are right.</>}</p>
          <h2>Badge</h2>
          <p><img src={badge} alt={`rattle.run: ${badgeText}`} height="20" /></p>
          <pre>{`[![rattle.run](${SITE}${badge})](${SITE}/${repo})`}</pre>
          <p>Paste this into your README. It updates when the result does.</p>
        </aside>
      </div>
    </>
  );
}
