How do you prove something about lists of any length? You show that it’s true for an empty list, and that it stays true when you add one item. That’s called induction.

This program counts the scores that didn’t pass, by taking the passed ones away from all of them. For that, there can’t be more passed scores than scores. That’s obvious to us, but Rattle needs a proof.

The code is the same in both versions. Only the second one has the proof.

[example]

## The proof

Switch to the version with a proof, and open **The part proved by hand**.

- `passed_fits : (scores : List ℕ) → passed scores ≤ length scores`: What we want to prove, for every list.
- `passed_fits [] = omega`: For an empty list, both sides are 0. `omega` can prove things like that.
- `passed_fits (score ∷ rest)`: For a list with a first score and a rest.
- `grind_qf (passed_fits rest)`: We may use the same fact for the rest, because it’s shorter.

The last line uses it to show that the subtraction is safe.
