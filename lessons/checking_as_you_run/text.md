Sometimes you can’t know in advance that a number fits, for example when it comes from a user. Then you can check while the program runs.

[example]

- `checked_add`: Gives `None` if it doesn’t fit.
- `saturating_add`: Stops at the highest number.
- `wrapping_add`: Starts again from 0.
- `get`: Gives `None` if there’s no item in that place.

They need no proof, because they have an answer for everything. There’s one of each for `-` and `*` too.
