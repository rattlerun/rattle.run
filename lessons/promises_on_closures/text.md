A closure can have promises and requirements too. A function that takes one can pass them on to its caller.

`next` adds 1 to a `u8`, so it doesn’t work for 255. The buggy version runs it on exactly that.

[example]

- `F-Fn.pre change.now 100`: What `change` requires, for the number 100.
- `F-Fn.post change.now 100 result`: What it promises about the result.

So `try_out` says: give me any closure, as long as you can prove that it takes this number. Whoever calls it knows which closure it is, and can prove that.
