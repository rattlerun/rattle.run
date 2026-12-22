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

/** Before a check, a part's state is only what its build file says: 'on' or 'off'. Afterwards it's the outcome, or 'extra'. */
export function partsOf({ scan, result }) {
  return result?.targets.length
    ? result.targets.map((it) => ({ name: it.name, kind: it.kind, state: isExtra(it) ? 'extra' : it.outcome }))
    : scan.targets.map(({ name, kind, proofs }) => ({ name, kind, state: proofs ? 'on' : 'off' }));
}
