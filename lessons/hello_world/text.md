Every program starts at `main`. This one prints a line of text.

[example]

## Why it says unconfined

A function can’t print, read files or use the network unless it says so, and `#[unconfined]` is how it says so. You can tell from the first line of a function whether it might.

- `fn`: Starts a function.
- `println!`: Prints a line. The `!` means that it’s a macro, which writes code for you.
