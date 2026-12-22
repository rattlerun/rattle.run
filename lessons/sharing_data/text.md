Several threads can read the same list, as long as it stays around until they’re done. `thread::scope` makes sure of that.

[example]

- `split_at`: Gives two slices, one for each side.
- `s.spawn`: Starts a thread that has to end before the scope does.

The list isn’t copied. Both threads borrow a part of it, and afterwards you can use it again.

The rule from [Borrowing](/learn/owning-and-borrowing/borrowing) counts here too. If a thread could change the list while another one reads it, the program wouldn’t build.
