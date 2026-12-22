A trait can make a promise that all of its types have to keep. Whoever uses the trait can count on it, without knowing the type.

Here every item says what it costs, and promises that `price` gives that. The bread has a typing mistake: 35 cents instead of 350.

[example]

- `ghost cost: { Self → ℕ }`: Every type has to say what it costs, as a number. This is only for proofs.
- `ghost cost = { λ it. 350 }`: Bread always costs 350. `λ it.` starts a small function.
- `result ≡ cost self.now`: The promise. `price` gives exactly that.

Rattle checks each type on its own. The apples are fine, so it only complains about the bread.
