Rattle proves what you promise, and nothing else. This function should round down to a whole ten, and it promises that the result is never more than `n`. That’s true, but it isn’t enough.

Turn the proofs on. The bug keeps the promise, so Rattle lets it through. Then try the stronger promise.

[example]

## The stronger promise

- `result ≤ n`: The result isn’t more than `n`.
- `n < result + 10`: It isn’t too low either.
- `result % 10 ≡ 0`: It’s a whole ten.

Only the right answer fits all three.

## A question to ask every time

Could a wrong answer keep this promise too? Then promise more.
