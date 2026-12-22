A map finds a value by its key, like a phone book.

[example]

- `insert`: Adds a key with its value. If the key is there already, its value is replaced.
- `get`: Finds a value. It gives `None` if the key isn’t there.
- `remove`: Takes a key out.

A `BTreeMap` keeps its keys in order, so the loop goes from A to Z. There’s also a `HashMap`, which is often faster but has no order.
