A generic function or type works for many types at once. The letters in `< >` stand for types that are filled in later.

[example]

- `Labeled<T>`: Holds a value of any type.
- `<A, B>`: Two types, which can be different.
- `T: Ord + Copy`: Not just any type. It must have an order, and be easy to copy.

Rattle proves a generic function only once, for every type that fits.
