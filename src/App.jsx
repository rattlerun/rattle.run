import entries from 'virtual:entries';
import { Suspense, lazy, useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router';
import { findEntry } from './entries.js';
import CheckYours from './pages/CheckYours.jsx';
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

const UNOFFICIAL = 'Unofficial community site, not affiliated with Anthropic';

export default function App() {
  const { pathname } = useLocation();
  // The braces matter: scrollTo returns a promise in newer browsers, and React would take it for a clean-up function.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <header className="top">
        <div className="wide">
          <Link className="home" to="/"><img src="/icon.svg" alt="" width="26" height="26" />rattle.run</Link>
          {/* On a phone, the links are a menu that this button opens. The browser opens and closes it, so it works before our code has loaded. */}
          <button type="button" className="menu" popoverTarget="menu" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path className="lines" d="M4 7h16M4 12h16M4 17h16" /><path className="cross" d="M6 6l12 12M18 6L6 18" /></svg></button>
          <nav id="menu" popover="auto" aria-label="Site" onClick={(event) => event.currentTarget.hidePopover?.()}><NavLink to="/" end>Projects</NavLink><NavLink to="/learn">Learn</NavLink><NavLink to="/try">Try it</NavLink><NavLink to="/how">How we check</NavLink><NavLink to="/check-yours">Check yours</NavLink></nav>
          <p>{UNOFFICIAL}</p>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home entries={entries} />} />
          <Route path="/learn/:category?/:slug?" element={LEARN} />
          <Route path="/try" element={TRY} />
          <Route path="/how" element={<How />} />
          <Route path="/check-yours" element={<CheckYours />} />
          <Route path="/:owner/:name" element={<ProjectRoute />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      {/* For screens that are too narrow for it in the header. */}
      <footer className="wide">{UNOFFICIAL}</footer>
    </>
  );
}
