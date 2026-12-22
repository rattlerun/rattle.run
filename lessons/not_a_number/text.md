Dividing decimals by 0 doesn’t crash. It gives a special value called NaN, for “not a number”. Everything that you work out with it becomes NaN too, so one mistake can spread a long way.

[example]

## If you want to allow it

`MaybeNan<f64>` is a decimal that may be NaN. You can work with it freely, and its type warns whoever uses it. `is_nan` tells you which one you have.

With a plain `f64`, Rattle wants a proof for every sum. These proofs can be hard. Checking that `count` isn’t 0 is enough for you, but Rattle also needs to see why the other steps stay in range.
