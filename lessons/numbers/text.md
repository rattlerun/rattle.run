Each type of number has a size, which decides how big its numbers can get.

[example]

- `u8`: 0 to 255.
- `u64`: 0 to about 18 billion billion.
- `i32`: About −2 billion to 2 billion.
- `f64`: Numbers with decimals. They’re very close, but not always exact.
- `5_000_000_000`: The `_` only makes it easier to read.

If you don’t say which one you want, whole numbers are usually an `i32` and decimals an `f64`. What happens when a number doesn’t fit is in [Overflow](/learn/built-in-checks/overflow).
