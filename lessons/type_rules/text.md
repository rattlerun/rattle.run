You can give a type a rule that all of its values follow. A `Percent` is never above 100, and that’s written in the type itself.

[example]

- `ghost`: This field is only for proofs. It takes no space in the program.
- `at_most_100`: The rule’s name. You choose it.
- `{ value ≤ 100 }`: The rule.

Whoever makes a `Percent` has to prove the rule. The buggy version makes one from any number. In return, whoever gets a `Percent` knows that it’s at most 100, without checking again.
