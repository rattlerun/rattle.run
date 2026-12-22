Every value has one owner. When you pass a value to a function, it moves there, and you can’t use it any more.

This program sends a letter, then tries to read it. Switch to the correct version to see one way out.

[example]

## Two ways out

`clone` makes a copy, so you can send one and keep the other. If the function only has to look at the value, lend it instead. That’s in [Borrowing](/learn/owning-and-borrowing/borrowing).

Numbers and other small values are copied for you. This is only about bigger things, like `String` and `Vec`.

## Why only one owner

It’s always clear who cleans up, and nobody can use a value after it’s gone.
