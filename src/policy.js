// Turns the facts from one check into the verdict that visitors see.

export const VERDICTS = {
  proved: { label: 'Proved', badge: 'proved' },
  partial: { label: 'Partly proved', badge: 'partly proved' },
  failed: { label: 'Failed', badge: 'failed' },
  none: { label: 'No proofs', badge: 'no proofs' },
  unknown: { label: "Couldn't check", badge: "couldn't check" },
  pending: { label: 'Not checked yet', badge: 'not checked yet' },
};

/**
 * Can a project rely on this axiom and still be called "Proved"?
 *
 * An axiom is a fact that is assumed without proof. There are two kinds:
 *   - standard maths, such as `Prim.Axiom.lem` (excluded middle) and `Prim.Axiom.ac` (choice)
 *   - promises about foreign code, such as `app::ffi::read`, where one false promise voids everything
 *
 * For now we accept neither, so any axiom means "Partly proved".
 */
export function isAcceptedAxiom(axiom) {
  return false;
}

/** A part that didn't build, but that the project's normal build leaves out too. */
export const isExtra = (it) => it.manual === true && !['passed', 'off'].includes(it.outcome);

const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * `facts.targets` has one entry per program or library:
 *   { name, kind: 'program' | 'library', outcome, axioms: [], unprovedModules: [], manual: true }
 * and `outcome` is 'passed', 'failed', 'off', 'timeout' or 'blocked'.
 * `manual` is only there for parts that the project's normal build leaves out. Some are examples of code that Rattle should refuse.
 * `facts.blocked` lists what stopped the check from covering the whole project.
 * `facts.unusedCode` lists files of Rattle code that no part uses, so that nothing here says anything about them.
 */
export function decideVerdict({ targets: all = [], blocked = [], unusedCode = [] }) {
  // Not building one of those isn't a failure, unless there's nothing else to go by.
  const extras = all.every(isExtra) ? [] : all.filter(isExtra);
  const targets = all.filter((it) => !extras.includes(it));
  const having = (outcome) => targets.filter((it) => it.outcome === outcome);
  const passed = having('passed');
  const failed = having('failed');
  const off = having('off');
  const unfinished = [...having('timeout'), ...having('blocked')];

  if (failed.length) {
    return {
      verdict: 'failed',
      reasons: [`${count(failed.length, 'part')} didn't build with proofs on: ${failed.map((it) => it.name).join(', ')}.`],
    };
  }
  if (blocked.length || unfinished.length || !targets.length) {
    const reasons = [...blocked];
    if (having('timeout').length) reasons.push(`${count(having('timeout').length, 'part')} ran out of time.`);
    if (having('blocked').length) reasons.push(`${count(having('blocked').length, 'part')} couldn't be built on our machine.`);
    if (!reasons.length) reasons.push('We found no Rattle programs or libraries to build.');
    return { verdict: 'unknown', reasons };
  }
  if (!passed.length) {
    return { verdict: 'none', reasons: ['Every part of this project switches its proofs off.'] };
  }

  const reasons = [];
  if (off.length) reasons.push(`${count(off.length, 'part')} of ${targets.length} switch${off.length === 1 ? 'es' : ''} proofs off: ${off.map((it) => it.name).join(', ')}.`);
  if (extras.length) reasons.push(`${count(extras.length, 'part')} that its normal build leaves out didn't build: ${extras.map((it) => it.name).join(', ')}.`);
  const axioms = [...new Set(passed.flatMap((it) => it.axioms ?? []))].filter((it) => !isAcceptedAxiom(it));
  if (axioms.length) reasons.push(`It relies on ${count(axioms.length, 'fact')} assumed without proof: ${axioms.join(', ')}.`);
  if (unusedCode.length) reasons.push(`${count(unusedCode.length, 'file')} of its code ${unusedCode.length === 1 ? 'isn\'t' : 'aren\'t'} in any part that its build files define, so we didn't check ${unusedCode.length === 1 ? 'it' : 'them'}: ${unusedCode.slice(0, 6).join(', ')}${unusedCode.length > 6 ? ' and others' : ''}.`);
  const modules = passed.flatMap((it) => it.unprovedModules ?? []);
  if (modules.length) reasons.push(`${count(modules.length, 'module')} left out of the proofs: ${modules.join(', ')}.`);
  // Rattle checks some things only for a whole program, so a library alone can still have a false contract.
  if (!passed.some((it) => it.kind === 'program')) reasons.push('Only libraries were proved. Rattle needs a whole program to check everything.');

  return reasons.length
    ? { verdict: 'partial', reasons }
    : { verdict: 'proved', reasons: [`${targets.length === 1 ? 'Its only part' : `All ${targets.length} parts`} built with proofs on, and nothing was assumed.`] };
}
