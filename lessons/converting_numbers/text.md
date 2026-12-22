`as` changes the type of a number. If the number is too big for the new type, only part of it is left: 300 becomes 44.

[example]

Making a number bigger is always fine, so `as u32` on a `u8` needs no proof. Making it smaller needs one. Here, the check for more than 255 is enough.

If you do want only the last part of a number, there are functions that say so, like `wrapping_add` in [Checking as you run](/learn/built-in-checks/checking-as-you-run).
