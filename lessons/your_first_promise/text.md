`ensures` is a promise about a function’s result. Rattle has to prove it for every number that you could pass, not only for the ones that you try.

This function should double a number, but it adds 2 instead. For 2 that’s even right.

[example]

## Reading the promise

- `ensures { … }`: What is true whenever the function returns.
- `result`: What the function returns.
- `≡`: Equals. In code you write `==`, and in promises `≡`.

## It finds an example too

Open Rattle’s full message. Near the end of it is a number that breaks the promise: with `known.args.n` = `0`, double should be 0, but this gives 2.
