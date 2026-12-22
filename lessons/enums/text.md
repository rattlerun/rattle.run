A value of an enum is exactly one of several cases. Each case can hold its own data.

[example]

## Match

`match` tries each case from the top and takes the first that fits. It has to cover them all, so if you add a case later, you can’t forget to handle it.

`Message::Move { x: 0, y: 0 }` only fits when both are 0. The next line takes every other move, and gives its numbers the names `x` and `y`.
