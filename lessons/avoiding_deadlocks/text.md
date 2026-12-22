A thread that waits for a lock it already holds will wait forever. That’s called a deadlock. It’s hard to find with tests, because the program doesn’t crash.

Here, `deposit` still holds the lock when it calls `balance`, which needs the same one. With proofs off, the program hangs.

[example]

## Levels

You give each lock a number, its level. The rule is that you may only take a lock with a lower level than the ones you hold. Then two threads can never wait for each other.

- `Leveled`: This lock has a level. You choose it in the file under the code.
- `total_if { … }`: The function finishes, as long as this is true.
- `specs.MayLock account.now this-call.lock_limit`: The account’s level is low enough to take it now.

In the buggy version, `deposit` holds a lock at level 0, so there’s no lower one. The correct version unlocks it first.
