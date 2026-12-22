import { VERDICTS } from '../policy.js';

export default function Status({ entry }) {
  const verdict = entry.result?.verdict ?? 'pending';
  return <span className={`status ${verdict}`}>{VERDICTS[verdict].label}</span>;
}
