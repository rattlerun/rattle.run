A function can call itself. To prove that this ends, you give it a size that gets smaller with every call.

This one goes down in steps of 2. The buggy version only stops at 0, and an odd number jumps right over it.

[example]

## The size

Open **What the proof needs to know**. For `is_even`, the size is just `n`. Each call takes 2 away, so it gets smaller.

In the buggy version, Rattle asks for a proof that `n` is at least 2. With 1 there’s nothing to take away. With proofs off, the number starts again from the top and the calls go on until the program runs out of memory for them.
