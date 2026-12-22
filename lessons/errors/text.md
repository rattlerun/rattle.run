A function that can fail gives back a `Result`. It’s either `Ok` with the answer, or `Err` with what went wrong.

[example]

- `text.parse::<u8>()`: Tries to read a `u8` from text.
- `map_err`: Turns its error into one that you wrote.
- `?`: Takes the answer out of an `Ok`. For an `Err`, it leaves the function and gives that back.
- `return Err(…)`: Fails with your own message.
