A function that changes something can promise what it looks like afterwards. `.old` is the value before the call, and `.new` is the value after.

This function should swap two numbers. The bug is a classic: the first line overwrites a value that the second line still needs.

[example]

## Reading the promise

- `a.new ≡ b.old`: At the end, `a` has the value that `b` had at the start.
- `×`: And. Both sides have to be true.

You only get `.old` and `.new` for values that are lent with `&mut`. For one that is lent with `&`, write `.now`.
