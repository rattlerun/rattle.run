Sometimes a goal is true, but Rattle can’t get there in one go. Then you can add a step in between with `prove!`.

Both versions of this function are right. Only the second one has the step.

[example]

## Why this step helps

The promise has `n * (n + 1)` in it, but the call is about `before`. The step says how the two belong together: `n ≡ before + 1`. With that, Rattle can finish the proof.

`prove!` never runs. First Rattle proves the step, then it can use it for everything that comes after.

If you’re stuck, write down what you would tell a colleague. It’s often the step that is missing.
