import { useSearchParams } from 'react-router';
import Bench, { Recorded } from '../components/Bench.jsx';
import ExampleList from '../components/ExampleList.jsx';
import Meta from '../components/Meta.jsx';

export default function Try({ tries }) {
  const [search, setSearch] = useSearchParams();
  const pick = (name, allowed) => (allowed.includes(search.get(name)) ? search.get(name) : allowed[0]);
  const change = (values) => setSearch({ ...Object.fromEntries(search), ...values }, { replace: true, preventScrollReset: true });

  const { examples, rattle, recordedAt } = tries;
  const example = examples.find((it) => it.id === search.get('example')) ?? examples[0];
  const version = pick('code', ['buggy', 'correct']);
  const proofs = pick('proofs', ['off', 'on']);

  return (
    <>
      <Meta title={`What do proofs catch? ${examples.length} Rattle examples to try`} about="Each example has a correct and a buggy version. Switch its bug and its proofs on or off, and see what Rattle really did." path="/try" />
      <div className="hero small"><div className="wide"><div>
        <h1>What do proofs catch?</h1>
        <p>Pick an example, then switch its bug and its proofs on or off. You’ll see what Rattle really did with each version.</p>
      </div></div></div>
      <div className="wide try">
        <ExampleList examples={examples} current={example} onPick={(id) => change({ example: id })} />
        <div>
          <Bench example={example} version={version} proofs={proofs} onChange={change}>
            <dl className="notes">
              <div><dt>Promise</dt><dd>{example.promise}</dd></div>
              {version === 'buggy' && <div><dt>Bug</dt><dd>{example.bug}</dd></div>}
            </dl>
          </Bench>
          {example.versions[version][proofs] && <Recorded rattle={rattle} recordedAt={recordedAt} />}
        </div>
      </div>
    </>
  );
}
