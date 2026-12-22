Rattle has no null. When a value may be missing, its type says so: an `Option` is either `Some` with a value inside, or `None`.

[example]

- `match`: Handles both cases.
- `if let`: Handles one case, and skips the other.
- `unwrap_or`: Gives the value, or something else if there’s none.
- `_`: Fits anything that the lines above didn’t.
