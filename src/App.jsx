import entries from 'virtual:entries';
import { Suspense, lazy, useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router';
import { findEntry } from './entries.js';
import Home from './pages/Home.jsx';
import How from './pages/How.jsx';
import Missing from './pages/Missing.jsx';
import Project from './pages/Project.jsx';
import { parseRepo } from './repo.js';

/** The recordings are big, so they load only with the pages that show them. */
const withExamples = (page, recordings) => {
  const Page = lazy(async () => {
    try {
      const [{ default: Loaded }, { default: tries }] = await Promise.all([page(), recordings()]);
      return { default: () => <Loaded tries={tries} /> };
    } catch {
      return { default: () => <p className="wide loading">The examples didn’t load. Reload the page to try again.</p> };
    }
  });
  return <Suspense fallback={<p className="wide loading">Loading the examples…</p>}><Page /></Suspense>;
};
const TRY = withExamples(() => import('./pages/Try.jsx'), () => import('virtual:tries'));
const LEARN = withExamples(() => import('./pages/Learn.jsx'), () => import('virtual:lessons'));

function ProjectRoute() {
  const { owner, name } = useParams();
  const repo = parseRepo(`${owner}/${name}`);
  const entry = findEntry(entries, repo);
  return entry ? <Project entry={entry} /> : <Missing repo={repo} />;
}

export default function App() {
  const { pathname } = useLocation();
  // The braces matter: scrollTo returns a promise in newer browsers, and React would take it for a clean-up function.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <header className="top">
        <div className="wide">
          <Link className="home" to="/">rattle.run</Link>
          <nav><NavLink to="/" end>Projects</NavLink><NavLink to="/learn">Learn</NavLink><NavLink to="/try">Try it</NavLink><NavLink to="/how">How we check</NavLink></nav>
          <p>Unofficial community site, not affiliated with Anthropic</p>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home entries={entries} />} />
          <Route path="/learn/:category?/:slug?" element={LEARN} />
          <Route path="/try" element={TRY} />
          <Route path="/how" element={<How />} />
          <Route path="/:owner/:name" element={<ProjectRoute />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
    </>
  );
}
