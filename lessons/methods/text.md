Functions that belong to a type go in an `impl` block. You call them with a dot.

[example]

- `Garden::square(3)`: Has no `self`, so you call it on the type. It’s often used to make a new value.
- `&self`: Only looks at the value.
- `&mut self`: Can change it.
