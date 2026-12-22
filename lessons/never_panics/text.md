A panic stops the whole program at once. By default, a function is allowed to do that. `#[never_panics]` promises that it won’t.

`unwrap` takes the value out of an `Option`, and panics if there’s none. This list of scores can be empty.

[example]

The correct version handles both cases with `match`, so there’s nothing left that could panic.

The promise also covers every function that this one calls.
