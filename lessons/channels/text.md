A channel sends values from one thread to another. That way they don’t have to share anything.

[example]

- `mpsc::channel`: Makes both ends of a channel.
- `sender.send(step)`: Sends a value. It moves, so the sender can’t use it any more.
- `for step in receiver`: Waits for each value, and stops when nobody can send any more.

## Why it starts with a dialect

So far, channels are only in the part of Rattle’s library that works like Rust’s. `#![dialect(Rust)]` turns that on, and [Starting from Rust](/learn/everyday-programs/starting-from-rust) says what else it changes.
