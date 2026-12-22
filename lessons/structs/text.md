A struct groups values that belong together. Each one is a field with a name and a type.

[example]

- `book.pages`: Reads a field.
- `book.finished = true`: Changes a field. The whole book has to be `mut`.
- `let Book { title, .. }`: Takes out only the fields that you name. `..` stands for the rest.
- `#[derive(Drop)]`: Lets Rattle throw a book away when you’re done with it. [Using values up](/learn/owning-and-borrowing/using-values-up) says why you have to ask.
