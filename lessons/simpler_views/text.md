This counter keeps its two digits apart. But people think of it as one number, and a promise should be able to say “one more than before”.

`Model` tells promises what to see in place of a type. Here it’s `tens * 10 + ones`.

[example]

- `Value`: What promises see. `ℕ` is a whole number from 0 up.
- `λ tens ones. tens * 10 + ones`: How to get it from the fields. `λ` starts a small function.
- `self.new ≡ self.old + 1`: Now this is about the whole counter.

The buggy version forgets to carry the 1, so 10 comes after 19. It still keeps the rule about digits. Only the promise catches it.
