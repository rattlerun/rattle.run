This function changes one item in a list, and promises that the others stay the same. That’s true, but Rattle doesn’t find the proof alone. It needs to be told which facts to use.

The code is the same in both versions. Only the second one has a proof.

[example]

## The proof

Switch to the version with a hint, and open **The part proved by hand**. The last lines are the proof:

```
pub replace-returns {𝓁} : replace-returns-goal {𝓁}
replace-returns known = grind (elements, lengths)
```

- `replace-returns`: The goal’s name. Rattle’s message gives you this line, so you can copy it.
- `grind`: Searches for a proof.
- `elements`: Facts about what’s in a list after you change it.
- `lengths`: Facts about how long it is.

You can’t break anything by trying. Rattle checks what `grind` finds, so a wrong proof is never accepted.
