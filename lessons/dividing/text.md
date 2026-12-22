Nothing can be divided by 0. With proofs off, this program crashes. With proofs on, it never gets built.

[example]

## Two ways to fix it

The correct version checks for 0 days first. After that check, Rattle knows that `days` isn’t 0, so the division is safe.

You could also make it a rule that nobody may pass 0. That’s in [Requirements](/learn/promises/requirements).

Finding a remainder with `%` needs the same proof.
