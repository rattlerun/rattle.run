A `u8` can’t hold more than 255. With proofs off, 200 + 100 gives 44, because the number starts again from 0. Nothing warns you.

Turn the proofs on. For every sum, Rattle asks for a proof that the answer fits.

[example]

## What it asks for

`2 ^ 8` is 256, so the goal says that the sum has to be below 256. Two numbers up to 255 can add up to more than that, so there’s no proof.

The correct version adds them as `u16` numbers, which go up to 65,535. Now the sum always fits, and Rattle can prove it alone.

It does the same for `-` and `*`.
