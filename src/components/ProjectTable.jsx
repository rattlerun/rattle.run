import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { partsOf } from '../entries.js';
import { parseRepo } from '../repo.js';
import PartBars from './PartBars.jsx';
import SearchBox from './SearchBox.jsx';
import Status from './Status.jsx';

const FILTERS = {
  all: ['All', () => true],
  on: ['All proofs on', (it) => it.on === it.parts.length],
  some: ['Some off', (it) => it.on > 0 && it.on < it.parts.length],
  off: ['All off', (it) => it.on === 0],
};
// What each bar means. The legend shows only the ones in the table.
const BARS = [
  ['on', 'Proofs on, not checked yet', ['on']],
  ['passed', 'Passed', ['passed']],
  ['failed', 'Failed', ['failed']],
  ['blocked', 'Couldn’t build', ['blocked', 'timeout']],
  ['off', 'Proofs off', ['off']],
  ['extra', 'Not in its normal build', ['extra']],
];
const VALUES = { repo: (it) => it.entry.repo.toLowerCase(), on: (it) => it.on / it.parts.length, promises: (it) => it.entry.scan.contracts };

function SortHeader({ name, sort, onSort, children, ...rest }) {
  const active = sort.name === name;
  return (
    <th aria-sort={active ? (sort.down ? 'descending' : 'ascending') : undefined} {...rest}>
      <button type="button" onClick={() => onSort({ name, down: active ? !sort.down : name !== 'repo' })}>
        {children}<svg className={active ? (sort.down ? 'down' : 'up') : 'none'} viewBox="0 0 10 10" aria-hidden="true"><path d="M2 6.5 5 3.5 8 6.5" /></svg>
      </button>
    </th>
  );
}

export default function ProjectTable({ entries }) {
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState({ name: 'promises', down: true });
  const navigate = useNavigate();

  const repo = parseRepo(text);
  const wanted = (repo ?? text).trim().toLowerCase();
  const all = entries.map((entry) => {
    const parts = partsOf(entry);
    return { entry, parts, on: parts.filter((it) => it.state !== 'off').length };
  });
  const rows = all
    .filter((it) => FILTERS[filter][1](it) && `${it.entry.repo} ${it.entry.about}`.toLowerCase().includes(wanted))
    .sort((a, b) => {
      const [x, y] = [a, b].map(VALUES[sort.name]);
      return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1);
    });
  const checked = entries.filter((it) => it.result).length;

  function open() {
    if (rows.length === 1) navigate(`/${rows[0].entry.repo}`);
    else if (repo) navigate(`/${repo}`);
  }

  return (
    <section className="wide registry">
      <div className="tools">
        <h2>{entries.length} projects, {checked ? `${checked} checked` : 'none checked yet'}</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {Object.entries(FILTERS).map(([key, [label, test]]) => (
            <button key={key} type="button" aria-pressed={key === filter} onClick={() => setFilter(key)}>{label} <span>{all.filter(test).length}</span></button>
          ))}
        </div>
        <SearchBox label="Find a project" value={text} onChange={setText} onSubmit={open} />
      </div>
      <table>
        <thead>
          <tr>
            <SortHeader name="repo" sort={sort} onSort={setSort}>Project</SortHeader>
            <th className="extra">Parts</th>
            <SortHeader name="on" sort={sort} onSort={setSort} className="number">Proofs on</SortHeader>
            <SortHeader name="promises" sort={sort} onSort={setSort} className="number extra">Promises</SortHeader>
            <th className="extra commit">Commit</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ entry, parts, on }) => (
            <tr key={entry.repo}>
              <td><Link to={`/${entry.repo}`}>{entry.repo.split('/')[0]}/<wbr />{entry.repo.split('/')[1]}</Link><small>{entry.about}</small></td>
              <td className="extra"><PartBars parts={parts} /></td>
              <td className="number">{on} of {parts.length}</td>
              <td className="number extra">{entry.scan.contracts.toLocaleString('en')}</td>
              <td className="extra commit"><code>{(entry.result ?? entry).commit.slice(0, 7)}</code></td>
              <td><Status entry={entry} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty">{repo ? <>{repo} isn’t in this list. <Link to={`/${repo}`}>Open its page</Link></> : 'No project matches. Try part of its GitHub name.'}</p>}
      <p className="legend">
        {BARS.filter(([, , states]) => all.some((it) => it.parts.some((part) => states.includes(part.state)))).map(([name, label]) => <span key={name}><i className={name} /> {label}</span>)}
        <span>Promises are the <code>ensures</code> lines in a project’s code.</span>
      </p>
    </section>
  );
}
