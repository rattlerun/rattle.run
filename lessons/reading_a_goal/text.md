When Rattle can’t prove something, it shows you a goal. That’s one fact that it needs. This function looks right, and for 13 eggs it is. But with proofs on, Rattle shows three goals.

[example]

## Taking one apart

Turn the proofs on, open Rattle’s full message, and look for this line:

```
goal nonzero_div-result, line 3 : 0 < args.size
```

- `nonzero_div-result`: The goal’s name. This one is about dividing by something that isn’t zero.
- `line 3`: The line of code that needs it.
- `0 < args.size`: What has to be true. `args` are the values that were passed in.

Just below it, Rattle gives you numbers that break it: `known.args.size` = `0`.

## What to do about it

First ask whether the goal is true. If it isn’t, there’s a bug, or a requirement is missing. Here all three goals are false for some numbers: a huge number of eggs, no eggs, and boxes of size 0. The correct version handles them.

If the goal is true, Rattle needs help with the proof. That’s what the next examples are about.
