You can lend a value instead of giving it away. `&` lends it for reading, and `&mut` lends it for changing.

There’s one rule: many can read at once, or one can change it, but never both. This program breaks it. `reader` is still in use when `shout` changes the word.

[example]

## Why the rule matters

When the word grows, it may move to another place in memory. Then `reader` would point to a place that isn’t used any more. In some languages that’s a common and serious bug. Rattle finds it before the program runs.
