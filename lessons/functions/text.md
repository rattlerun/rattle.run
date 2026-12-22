A function says which types it takes and which one it gives back. Its last line, without a semicolon, is the result.

[example]

- `-> u32`: The type of the result.
- `as u32`: Changes the type of a number. Two `u8` numbers can multiply to more than 255, so `area` makes them bigger first.
- `return`: Leaves the function early.
- `(u32, u32)`: A tuple, which holds two values. `let (low, high)` takes it apart again.
- `///`: A note about the function, for whoever uses it.
