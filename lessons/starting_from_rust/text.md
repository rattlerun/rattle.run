Do you have Rust code already? With `#![dialect(Rust)]`, a lot of it works in Rattle without any proofs.

Sums that don’t fit and places outside a list then panic, as they do when you test a Rust program. And `main` doesn’t need `#[unconfined]`.

[example]

## What it proves

Turn the proofs on: even the buggy version passes. Rattle proved that it’s safe, so it never touches memory that it shouldn’t. But a panic is safe, and so is a wrong answer.

If you want more than that, leave the dialect one part at a time, and add promises there.
