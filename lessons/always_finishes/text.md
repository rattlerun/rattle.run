`#[total]` promises two things: the function never panics, and it always finishes.

This search forgets to go to the next item, so it looks at the first one forever. With proofs off, the program just hangs.

[example]

## How Rattle knows that a loop ends

You give it a number that gets smaller on every turn, called a measure. It can’t go below 0, so the loop has to stop some time. Open **What the proof needs to know** to see it. Here it’s the number of items left to look at.

In the buggy version, that number never changes. [Loops that end](/learn/proving-loops/loops-that-end) has more on this.
