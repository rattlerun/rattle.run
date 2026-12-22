A promise can use words that you define yourself. This one says that the result is `specs.fee days`. Open **The definition in the promise** under the code to see what that means.

[example]

## The definition

- `fee : ℕ → ℕ`: `fee` takes a whole number and gives one back. `ℕ` means the whole numbers from 0 up.
- `fee days = (days - 14) * 2`: What it gives.

It never runs. It says what the right answer is, and the code can get there in its own way. In these definitions a number can’t go below 0, so 10 − 14 is 0 and the first 14 days are free. The code needs an `if` for that.

Definitions go in the `specs` folder, in a language called AnTT.
