import { Fragment } from 'react';
import { Link } from 'react-router';
import { readLine } from '../text.js';
import Highlighted from './Highlighted.jsx';

function Line({ text }) {
  return readLine(text).map((it, i) => {
    if (it.type === 'link') return <Link key={i} to={it.to}>{it.text}</Link>;
    if (it.type === 'code') return <code key={i}>{it.text}</code>;
    if (it.type === 'name') return <b key={i}>{it.text}</b>;
    return <Fragment key={i}>{it.text}</Fragment>;
  });
}

/** An example's text, with `example` in its place. See src/text.js. */
export default function Text({ blocks, example }) {
  return blocks.map((it, i) => {
    if (it.type === 'example') return <div className="try-it" key={i}>{example}</div>;
    if (it.type === 'heading') return <h2 key={i}>{it.text}</h2>;
    if (it.type === 'code') return <pre key={i} tabIndex="0"><Highlighted code={it.text} colors={it.colors} /></pre>;
    if (it.type === 'terms') return <dl className="terms" key={i}>{it.items.map(([code, meaning]) => <div key={code}><dt><Line text={code} /></dt><dd><Line text={meaning} /></dd></div>)}</dl>;
    return <p key={i}><Line text={it.text} /></p>;
  });
}
