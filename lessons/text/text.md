There are two types for text. A `String` owns its text and can grow. A `&str` only looks at text that is kept somewhere else.

[example]

## Letters and bytes

`len` counts bytes, not letters. Most English letters take one byte, but é takes two, so “Zoé” has 3 letters in 4 bytes. To count letters, go through them with `chars`.
