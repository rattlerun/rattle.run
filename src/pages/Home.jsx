import { Link } from 'react-router';
import ProjectTable from '../components/ProjectTable.jsx';
import ProofRing from '../components/ProofRing.jsx';

export default function Home({ entries }) {
  return (
    <>
      <title>Proved, or just compiled? Rattle proof checker</title>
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
