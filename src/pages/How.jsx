import { Link } from 'react-router';
import Meta from '../components/Meta.jsx';
import { VERDICTS } from '../policy.js';

const MEANINGS = {
  proved: 'Every program and library built with its proofs on, and nothing was assumed without proof.',
  partial: 'Something passed, but part of the project has proofs off, relies on an assumption, or was never tested as a whole program.',
  failed: 'At least one part of its normal build didn’t build with its proofs on.',
  none: 'Every part switches its proofs off.',
  unknown: 'Our machine ran out of time or memory, or the project needs something we block. This is not a mark against it.',
  pending: 'We haven’t rebuilt it. The page shows only what its build files say.',
};

export default function How() {
  return (
    <>
      <Meta title="How we check Rattle projects" about="We rebuild each project with its proofs on, in a container without internet. Here’s what each result means, and what it doesn’t." path="/how" />
      <div className="hero small"><div className="wide"><div>
        <h1>How we check</h1>
        <p>We take one commit of a project and build each program and library in it with proofs on. Rattle refuses to finish a build if a proof fails, so we go by whether the build succeeds.</p>
      </div></div></div>
      <div className="wide prose">
        <p>Each check runs in a fresh container with no network, and we delete it afterwards. We ignore the project’s own Bazel settings, because those can skip proofs. A person looks at every result before it appears here.</p>
        <p>You can run the same check on <Link to="/check-yours">your own project</Link>.</p>
        <p>Some projects keep parts that their own build leaves out, such as examples that Rattle should refuse. If one of those doesn’t build, we say so, but we don’t count it as a failure.</p>
        <h2>What the results mean</h2>
        <dl>{Object.entries(MEANINGS).map(([key, text]) => <div key={key}><dt><span className={`status ${key}`}>{VERDICTS[key].label}</span></dt><dd>{text}</dd></div>)}</dl>
        <h2>What “Proved” doesn’t mean</h2>
        <p><strong>It isn’t a security review.</strong> A proof covers only what the code promises. If it promises little, the proof says little.</p>
        <p><strong>It isn’t protection from a hostile author.</strong> Rattle’s authors say they don’t defend against hostile source code or build files.</p>
        <p><strong>It isn’t a sign that the program is ready to use.</strong> Rattle is a research preview with <a href="https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md">known holes</a>, and its authors advise against using it in production.</p>
      </div>
    </>
  );
}
