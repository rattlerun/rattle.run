Even a proved program can crash. Every call takes a bit of memory, called the stack, until it’s done. If a function calls itself a hundred million times, that runs out.

Turn the proofs on. The answer is right and the calls do end, so Rattle is satisfied. But the computer runs out of memory first.

[example]

## What proofs leave out

Proofs are about your code, and not about the computer that it runs on. Rattle’s own guide says that no promise rules out running out of stack.

The correct version needs no calls at all. A formula gives the same answer, and the promise proves that it’s the same.
