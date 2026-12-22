# Guide and examples

Both show recordings of what Rattle really said about the code, so the site never runs anything.

## The guide

`/learn` teaches Rattle with 59 short examples in 12 categories, from easy to hard. `src/guide.js` has their order and titles. Each example has a folder in `lessons/`:

| File | Contents |
|---|---|
| `text.md` | The text of its page. `[example]` is where the code goes, and `src/text.js` says what else it can have |
| `correct.rt` | The code |
| `buggy.rt` | The same with a bug, if there’s something to compare. Without it, the page has no switches |
| Others | The same as for the [examples to try](#examples-to-try), below |

An example’s link is made of its category and its folder’s name, such as `/learn/proving-loops/for-loops`.

To add or change one, edit its folder and `src/guide.js`, then record it with the second command at the top of `tries/record.py` and copy the result to `data/guide.json`. The tests fail if the code and its recording don’t match, or if a text mentions code that its example doesn’t have.

`npm run build` also writes a finished HTML file for every page of the guide, so search engines and link previews can read it. The host has to serve `learn/basics.html` at `/learn/basics`, and `index.html` for any address without a file.

## Examples to try

`/try` has 100 examples in `tries/`, each with a correct and a buggy version. The page shows recordings of what Rattle really did with them. Titles, groups and descriptions are in `src/tries.js`.

Some examples have more files beside their code, where `CRATE` stands for the crate’s name:

| File | Contents |
|---|---|
| `specs.antt` | Definitions that a promise uses |
| `invariants.antt` | What stays true in a loop, and why it ends |
| `proofs.antt` | A proof written by hand |
| `correct_proofs.antt` | The same, when it only fits the correct version |

To record them, run this with the checker image:

```sh
mkdir -p out && chmod 777 out
docker run --rm --network none -v "$PWD/tries:/tries:ro" -v "$PWD/out:/out" --entrypoint python3 rattle-checker -I /tries/record.py
```

That takes about 15 minutes. To record only some examples, name them at the end.

Read `out/recordings.json`, compare it with Rattle’s full messages in `out/raw/`, and copy it to `data/recordings.json`. Record again after changing any code in `tries/`. The tests fail if the two don’t match.
