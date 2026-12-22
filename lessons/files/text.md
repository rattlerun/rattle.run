Reading or writing a file can always fail, so these functions give back a `Result`.

[example]

- `fs::write`: Makes a file with this text. If there is one already, it’s replaced.
- `fs::read_to_string`: Reads a whole file as text.
- `io::Result<String>`: Text, or an error from the system.
- `text.lines()`: Goes through the lines.

`save_and_read` uses files, so it needs `#[unconfined]` too, just like `main`.
