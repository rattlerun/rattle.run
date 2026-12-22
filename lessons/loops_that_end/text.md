A loop with `#[total]` needs a measure: a number that gets smaller on every turn. It can’t go below 0, so the loop can’t go on forever.

The buggy version looks fine for a long time. It takes away half of what’s left, but half of 1 is 0 in whole numbers. So it stays at 1 forever.

[example]

## The measure

Open **What the proof needs to know**. The measure is `now.left`. When you divide it by 2, it always gets smaller, unless it’s 0. And at 0 the loop stops.

It’s easy to miss a bug like this in a test, because the program doesn’t fail. It just never ends.
