A trait says what a type can do. Different types can do it in their own way.

[example]

- `trait Animal`: Every animal has a name and can greet.
- `impl Animal for Dog`: How a dog does it.
- `&dyn Animal`: Any animal. Which one it is, and so which `greet` to use, is only known when the program runs.

`Fish` doesn’t write its own `greet`, so it gets the one from the trait.
