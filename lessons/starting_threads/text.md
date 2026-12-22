A thread does something while the rest of the program goes on.

[example]

- `thread::spawn`: Starts a thread that runs a closure.
- `join`: Waits until it’s done, and gives you its result.

If the thread should use a variable of yours, write `move` before the closure. Then the variable moves there. To lend it instead, see [Sharing data](/learn/threads/sharing-data).
