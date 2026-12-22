import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import Bench, { Program, Recorded } from '../components/Bench.jsx';
import Text from '../components/Text.jsx';
import { CATEGORIES, LESSONS } from '../guide.js';
import { EXAMPLES } from '../tries.js';
import Missing from './Missing.jsx';

const SITE = 'https://rattle.run';

/** What search engines and link previews show. */
function About({ title, about, path }) {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={about} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={about} />
      <link rel="canonical" href={SITE + path} />
    </>
  );
}

function Contents({ current }) {
  // On a phone, the list stays closed until someone wants another example.
  const [listed, setListed] = useState(false);
  const close = () => setListed(false);

  // The guide is longer than most screens, so bring the current example into view without moving the page.
  const menu = useRef(null);
  useEffect(() => {
    const link = menu.current.querySelector('[aria-current]');
    const [top, bottom] = [link.offsetTop - menu.current.scrollTop, link.offsetTop + link.offsetHeight - menu.current.scrollTop];
    if (top < 0 || bottom > menu.current.clientHeight) menu.current.scrollTop = link.offsetTop - menu.current.clientHeight / 2;
  }, [current]);

  return (
    <nav className="examples contents" aria-label="Guide" ref={menu}>
      <p className="about"><Link to="/learn" onClick={close}>Learn Rattle by example</Link> From easy to hard. It helps if you’ve programmed before.</p>
      <button type="button" className="chooser" aria-expanded={listed} onClick={() => setListed(!listed)}><span>{current.title}</span> <small>{listed ? 'Close the list' : `Change, ${LESSONS.length} examples`}</small></button>
      <ol className={listed ? 'list listed' : 'list'}>
        {CATEGORIES.map(({ title, path, lessons }) => (
          <li key={path}>
            <h2><Link className="group" to={path} onClick={close}>{title}</Link></h2>
            <ul>{lessons.map((it) => <li key={it.id}><Link to={it.path} aria-current={it === current ? 'page' : undefined} onClick={close}>{it.title}</Link></li>)}</ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Lesson({ lesson, tries, isStart }) {
  const { title, versions, alwaysProved, more } = lesson;
  const [choice, setChoice] = useState({ code: 'buggy', proofs: alwaysProved ? 'on' : 'off' });
  const at = LESSONS.indexOf(lesson);
  const [previous, next] = [LESSONS[at - 1], LESSONS[at + 1]];
  const { text, ...example } = tries.lessons[lesson.id];
  const change = (values) => setChoice({ ...choice, ...values });
  return (
    <article className="lesson">
      {isStart
        ? <About title="Learn Rattle by example" about={`${LESSONS.length} short examples, from hello world to writing proofs. Each one shows what Rattle really did with it.`} path="/learn" />
        : <About title={`${title}: learn Rattle by example`} about={lesson.about} path={lesson.path} />}
      <h1>{title}</h1>
      <Text blocks={text} example={example.versions.buggy ? <Bench example={example} version={choice.code} proofs={choice.proofs} onChange={change} names={versions} alwaysProved={alwaysProved} /> : <Program example={example} />} />
      {more && (
        <>
          <h2>Try more like this</h2>
          <p className="more">{more.map((id) => <Link key={id} to={`/try?example=${id}`}>{EXAMPLES.find((it) => it.id === id).title}</Link>)}</p>
        </>
      )}
      <nav className="turn" aria-label="Next and previous">
        {next ? <Link className="next" to={next.path}><span>Next: {next.title}</span><small>{next.about}</small></Link> : <Link className="next" to="/try"><span>Next: try {EXAMPLES.length} more examples</span><small>You’ve reached the end of the guide.</small></Link>}
        {previous && <Link to={previous.path}>Back to {previous.title}</Link>}
      </nav>
      <Recorded rattle={tries.rattle} recordedAt={tries.recordedAt} />
    </article>
  );
}

/** Shows a lesson beside the whole guide. The address of the guide or of a category shows its first lesson. */
export default function Learn({ tries }) {
  const { category, slug } = useParams();
  const { lessons } = category ? CATEGORIES.find((it) => it.slug === category) ?? { lessons: [] } : { lessons: LESSONS };
  const lesson = slug ? LESSONS.find((it) => it.slug === slug) : lessons[0];
  if (!lesson) return <Missing />;
  if (slug && lesson.category !== category) return <Navigate to={lesson.path} replace />;
  return (
    <div className="wide guide">
      <Contents current={lesson} />
      <Lesson key={lesson.id} lesson={lesson} tries={tries} isStart={!category} />
    </div>
  );
}
