A proof covers what you promised. A test tries out one example. They work well together, because a test can catch what you forgot to promise.

This function promises nothing, so the proofs pass even with the bug. The second test finds it.

[example]

- `#[cfg(test)]`: This part is only built for tests.
- `#[test]`: Marks a test.
- `assert!`: Panics if this isn’t true, and then the test fails.

Rattle proves that the tests are safe, like any other code. But whether each one passes only shows when it runs.
