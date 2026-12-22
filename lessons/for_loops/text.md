A `for` loop goes through a list. Its invariant is about what is left of the list.

This one counts the scores of 50 or more. The buggy version leaves out a score of exactly 50.

[example]

## The definition

`specs.passed` says what the right count is. An empty list has 0. Any other list has 1 or 0 for its first score, plus the count for the rest.

## The invariant

- `now.score-iterator`: The scores that are left.
- `now.count + passed now.score-iterator`: What we’ve counted, plus what’s still to come. On every turn, that’s the count for the whole list.

At the end nothing is left, so `count` is the answer.

The other half of the invariant shows that `count` never gets too big to fit.
