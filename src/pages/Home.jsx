import { Link } from 'react-router';
import Meta from '../components/Meta.jsx';
import ProjectTable from '../components/ProjectTable.jsx';
import ProofRing from '../components/ProofRing.jsx';

export default function Home({ entries }) {
  return (
    <>
      <Meta title="rattle.run: independent proof checks for Rattle projects" about={`Rattle code can compile with its proofs switched off. We rebuild ${entries.length} public projects with them on, and show what passes.`} path="/" />
      <div className="hero">
        <div className="wide">
          <div>
            <h1>Proved, or just compiled?</h1>
            <p>Rattle code can compile with its proofs switched off. We rebuild each project with them on, and show what passes.</p>
            <p className="start"><Link className="button" to="/try">See what proofs catch</Link></p>
          </div>
          <ProofRing />
        </div>
      </div>
      <ProjectTable entries={entries} />
    </>
  );
}
