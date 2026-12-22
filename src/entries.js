import { isExtra } from './policy.js';

/**
 * Joins projects with their results, and drops every result that a person hasn't reviewed.
 * Whatever this returns ends up in visitors' browsers, so filter here and not in a component.
 */
export function publicEntries(projects, results) {
  return projects.map((project) => {
    const result = results[project.repo];
    return { ...project, result: result?.reviewed === true ? result : null };
  });
}

export function findEntry(entries, repo) {
  return entries.find((it) => it.repo.toLowerCase() === repo?.toLowerCase());
}

/** The main reason for a result in a few words, without the names of the parts that it's about. */
export const shortReason = ({ result }) => (result?.reasons[0] ? `${result.reasons[0].split(': ')[0].replace(/\.$/, '')}.` : '');

/** Before a check, a part's state is only what its build file says: 'on' or 'off'. Afterwards it's the outcome, or 'extra'. */
export function partsOf({ scan, result }) {
  return result?.targets.length
    ? result.targets.map((it) => ({ name: it.name, kind: it.kind, state: isExtra(it) ? 'extra' : it.outcome }))
    : scan.targets.map(({ name, kind, proofs }) => ({ name, kind, state: proofs ? 'on' : 'off' }));
}
