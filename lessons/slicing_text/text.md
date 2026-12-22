Text is kept as bytes, and some letters take more than one. É takes two, so taking the first byte cuts it in half.

[example]

With proofs on, Rattle asks for two things: that the slice is inside the text, and that it doesn’t cut a letter in half. For any name at all, neither is certain. The name could even be empty.

The correct version doesn’t count bytes. `chars` goes through whole letters, and `next` takes the first.
