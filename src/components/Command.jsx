import { useEffect, useState } from 'react';
import Highlighted from './Highlighted.jsx';

/** A command or a file, with a button that copies it. */
export default function Command({ code, colors, name, label = name }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  // Browsers refuse this on a page without https. The text can still be selected by hand.
  const copy = () => navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {});

  return (
    <div className="command">
      <div><span>{name}</span><button type="button" onClick={copy} aria-label={`Copy ${label}`}>{copied ? 'Copied' : 'Copy'}</button></div>
      <pre tabIndex="0" aria-label={label}><Highlighted code={code} colors={colors} /></pre>
    </div>
  );
}
