An iterator goes through items one at a time. You can chain steps that pick or change them, without writing a loop.

[example]

- `iter`: Goes through a list.
- `filter`: Keeps the items for which the closure says yes.
- `map`: Changes each item.
- `collect`: Puts the results into a new list.
- `any`: Says whether at least one item fits.
- `enumerate`: Gives each item with its place.

Nothing happens until something asks for the items, like `collect` or a `for` loop.
