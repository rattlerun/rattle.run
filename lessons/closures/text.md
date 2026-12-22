A closure is a small function without a name. You can keep it in a variable or pass it to another function.

[example]

- `|n: u32| n / 2`: Takes `n`, and gives half of it.
- `limit`: Unlike a function, a closure can use the variables around it.
- `F: Fn(u32) -> u32`: Any function or closure that takes a `u32` and gives one back.
- `Unconditional`: It works for every number, so `twice` can call it without a proof. The [next example](/learn/flexible-code/promises-on-closures) shows how to do without this.
