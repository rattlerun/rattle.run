`requires` turns a promise around. Here it’s the caller who has to prove something, and the function can count on it. So `pages_left` can subtract without checking.

This program forgets its side of the deal. Nobody checks that `read` isn’t more than `pages`.

[example]

## Look at where it stops

The problem is reported in `report`, not in `pages_left`. That function is fine, as long as everyone keeps to its requirement.

The correct version checks first. Inside that `if`, Rattle knows that the requirement is met.
