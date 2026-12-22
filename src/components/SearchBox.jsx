import { useEffect, useRef } from 'react';

/** A search box that the / key jumps to. */
export default function SearchBox({ label, value, onChange, onSubmit }) {
  const input = useRef(null);

  useEffect(() => {
    const focus = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.target.closest?.('input:not([type=radio]), textarea')) return;
      event.preventDefault();
      input.current.focus();
    };
    addEventListener('keydown', focus);
    return () => removeEventListener('keydown', focus);
  }, []);

  return (
    <form className="search" role="search" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <input ref={input} value={value} onChange={(event) => onChange(event.target.value)} placeholder={label} aria-label={label} autoCapitalize="off" autoComplete="off" spellCheck="false" />
      <kbd aria-hidden="true">/</kbd>
    </form>
  );
}
