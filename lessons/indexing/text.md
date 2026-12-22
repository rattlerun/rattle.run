This list has places 0, 1 and 2. Row 3 is one past the end.

With proofs off, the program doesn’t crash. It reads whatever comes next in memory, and gives that as the price. With proofs on, Rattle wants a proof that the place is in the list.

[example]

## Why nothing is checked at run time

In many languages, each `prices[row]` also checks the place while the program runs. Rattle doesn’t, because the proof already covers it. That’s why it matters that you don’t skip the proofs.
