If several threads change the same thing, they have to take turns. A `Mutex` keeps a value behind a lock, and only one thread can hold it at a time.

[example]

- `Mutex::new`: Puts a value behind a lock.
- `lock`: Waits for its turn, then lets you use the value.
- `into_inner`: Takes the value out again, once nobody else uses it.

You don’t have to unlock it. That happens by itself when `list` goes away, at the end of the closure.

You can’t reach the value without the lock, so you can’t forget it.
