A slice borrows part of a list, without copying it.

[example]

- `&[u32]`: A slice of numbers, of any length.
- `1..3`: Starts at place 1, and stops before place 3.
- `3..`: From place 3 to the end.
- `..6`: From the start, up to place 6.

A function that takes a slice works for a whole list or any part of it.
