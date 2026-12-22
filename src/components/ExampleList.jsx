import { useState } from 'react';
import SearchBox from './SearchBox.jsx';

/** Every example, in groups that open one at a time. A search looks through all of them. */
export default function ExampleList({ examples, current, onPick }) {
  const [text, setText] = useState('');
  const [opened, setOpened] = useState(current.group);
  // On a phone, the list stays closed until someone wants another example.
  const [listed, setListed] = useState(false);

  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = examples.filter((it) => {
    const about = `${it.title} ${it.group} ${it.promise} ${it.bug}`.toLowerCase();
    return words.every((word) => about.includes(word));
  });
  const groups = [...new Set(found.map((it) => it.group))].map((name) => [name, found.filter((it) => it.group === name)]);

  function pick(example) {
    if (!example) return;
    setOpened(example.group);
    setListed(false);
    onPick(example.id);
  }

  return (
    <nav className="examples" aria-label="Examples">
      <button type="button" className="chooser" aria-expanded={listed} onClick={() => setListed(!listed)}><span>{current.title}</span> <small>{listed ? 'Close the list' : `Change, ${examples.length} examples`}</small></button>
      <div className={listed ? 'list listed' : 'list'}>
        <SearchBox label={`Search ${examples.length} examples`} value={text} onChange={setText} onSubmit={() => pick(words.length ? found[0] : null)} />
        {groups.map(([name, items]) => {
          const open = words.length > 0 || name === opened;
          return (
            <section key={name}>
              <h2>{words.length ? <span className="group">{name} <span>{items.length}</span></span> : <button type="button" className="group" aria-expanded={open} onClick={() => setOpened(open ? null : name)}>{name} <span>{items.length}</span></button>}</h2>
              {open && <ul>{items.map((it) => <li key={it.id}><button type="button" aria-current={it === current ? 'true' : undefined} onClick={() => pick(it)}>{it.title}</button></li>)}</ul>}
            </section>
          );
        })}
        {!found.length && <p>No example matches. Try a word like “zero” or “list”.</p>}
      </div>
    </nav>
  );
}
