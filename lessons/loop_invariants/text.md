Rattle can’t go through a loop turn by turn, because it doesn’t know how many turns there will be. Instead, you tell it something that is true before the first turn, and still true after every turn. That’s called an invariant.

This function multiplies by adding. The buggy version takes one turn too many.

[example]

## The invariant for this loop

Open **What the proof needs to know**. The last lines say:

- `now.total ≡ now.a * now.turns`: So far, the total is `a` times the number of turns.
- `now.turns ≤ now.b`: There are never more than `b` turns.

When the correct loop stops, `turns` has reached `b`. So the first line says that the total is `a` times `b`, and that’s the promise.

In the buggy version, `turns` goes past `b`. That breaks the second line.
