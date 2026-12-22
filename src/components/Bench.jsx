import { endingOf, goalsOf, outcomeOf } from '../tries.js';
import Highlighted, { Pieces } from './Highlighted.jsx';
import { colorLines } from './colorLines.js';

const RATTLE = 'https://github.com/anthropics/rattle/tree/';

// The files that some examples have beside their code.
const EXTRAS = [['specs', 'The definition in the promise'], ['invariants', 'What the proof needs to know'], ['proofs', 'The part proved by hand'], ['correct_proofs', 'The part proved by hand']];

function Choice({ label, name, value, options, onChange }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div>
        {options.map(([key, text]) => (
          <label key={key}><input type="radio" name={name} value={key} checked={key === value} onChange={() => onChange({ [name]: key })} /><span>{text}</span></label>
        ))}
      </div>
    </fieldset>
  );
}

/** Marks the lines that the other version doesn't have. */
function Code({ source, colors, other }) {
  const theirs = new Set(other.split('\n').map((it) => it.trim()));
  return (
    <pre className="code" tabIndex="0" aria-label="Rattle code">
      {colorLines(source.trimEnd(), colors).map((line, i) => {
        const text = line.map((it) => it.text).join('').trim();
        return <span key={i} className={text && !theirs.has(text) ? 'changed' : undefined}><Pieces line={line} />{'\n'}</span>;
      })}
    </pre>
  );
}

const VERSIONS = { buggy: 'With a bug', correct: 'Correct' };

/** The files that go with a version's code, such as definitions and proofs. */
function Extras({ example, version }) {
  return EXTRAS.filter(([part]) => example.extras?.[part] && !(part === 'correct_proofs' && version !== 'correct')).map(([part, label]) => (
    <details key={`${example.id} ${part}`}><summary>{label}</summary><pre tabIndex="0" aria-label={label}><Highlighted code={example.extras[part].trimEnd()} colors={example.extraColors?.[part]} /></pre></details>
  ));
}

/** An example with nothing to switch: its code, and what it printed. */
export function Program({ example }) {
  const { source, colors, on } = example.versions.correct;
  return (
    <div className="bench program">
      <section><Code source={source} colors={colors} other={source} /><Extras example={example} version="correct" /></section>
      <section className="outcome-panel passed">
        <h2>It printed</h2>
        <pre>{on.printed}</pre>
        <p className="took">Rattle proved that it’s safe and built it in {on.seconds} seconds.</p>
      </section>
    </div>
  );
}

/**
 * One example's code, its two switches, and what Rattle did with the version that they pick. What is passed inside goes under the code.
 * `names` has what to call each version, and `alwaysProved` leaves out the proofs switch.
 */
export default function Bench({ example, version, proofs, onChange, names = VERSIONS, alwaysProved = false, children }) {
  const code = example.versions[version];
  const recording = code[proofs];
  // Code that doesn't build with proofs off either breaks a rule of the language, so it isn't about proofs.
  const outcome = outcomeOf(version, code.off?.built === false ? 'off' : proofs, recording);
  const ending = recording?.built && endingOf(recording);
  const goals = recording && !recording.built ? goalsOf(recording, code.source) : [];

  return (
    <>
      <div className="choices">
        <Choice label="Code" name="code" value={version} options={Object.entries(names)} onChange={onChange} />
        {!alwaysProved && <Choice label="Proofs" name="proofs" value={proofs} options={[['off', 'Off'], ['on', 'On']]} onChange={onChange} />}
      </div>
      <div className="bench">
        <section>
          <Code source={code.source} colors={code.colors} other={example.versions[version === 'buggy' ? 'correct' : 'buggy'].source} />
          {children}
          <Extras example={example} version={version} />
        </section>
        <section className={`outcome-panel ${outcome.tone}`} aria-live="polite">
          <h2>{outcome.label}</h2>
          <p>{outcome.why}</p>
          {recording?.built && (
            <>
              <h3>The program printed</h3>
              <pre>{recording.printed || 'Nothing'}</pre>
              {ending && <p className="ending">{ending}</p>}
            </>
          )}
          {goals.length > 0 && (
            <>
              <h3>It couldn’t prove {goals.length > 1 ? 'these' : 'this'}</h3>
              <dl className="goals">{goals.map((it, i) => <div key={i}><dt>Line {it.line}</dt><dd>{it.words ?? <code>{it.code}</code>}</dd></div>)}</dl>
            </>
          )}
          {recording?.messages && (
            <details key={`${example.id} ${version} ${proofs}`} open={!goals.length}>
              <summary>Rattle’s full message</summary>
              <pre className="said" tabIndex="0" aria-label="Rattle’s full message">{recording.messages}</pre>
            </details>
          )}
          {recording && <p className="took">The build took {recording.seconds} seconds.</p>}
        </section>
      </div>
    </>
  );
}

/** Says where the results come from. */
export function Recorded({ rattle, recordedAt }) {
  return <p className="recorded">These are recordings, so nothing runs when you click. We built and ran every version on {recordedAt} with Rattle <a href={RATTLE + rattle}><code>{rattle.slice(0, 7)}</code></a>.</p>;
}
