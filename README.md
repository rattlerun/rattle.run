<p align="center"><img src="assets/logo.svg" width="112" alt="rattle.run"></p>

<h1 align="center">rattle.run</h1>

<p align="center">Independent proof checks for projects written in <a href="https://github.com/anthropics/rattle">Rattle</a>.</p>

<p align="center"><a href="https://rattle.run">Website</a> &nbsp; <a href="docs/check-yours.md">Check your own project</a> &nbsp; <a href="docs/checking.md">Checking for the site</a> &nbsp; <a href="docs/examples.md">Guide and examples</a></p>

![The list of projects on rattle.run, with the result of each check](assets/screenshot.png)

Rattle can prove that a program is free of memory errors and keeps the promises in its code. But the same code also compiles with its proofs switched off, and from the outside the two look alike. rattle.run rebuilds public projects with their proofs on and shows what passed.

- **A list of projects** with the result for each program and library, at an exact commit.
- **A guide to Rattle** with 59 short examples, from easy to hard.
- **100 examples to try**, each with a correct and a buggy version, and what Rattle says about both.
- **The checker as a Docker image**, to check your own project on your computer.
- **Badges** that projects can put in their README.

## What the results mean

| Result | Meaning |
|---|---|
| **Proved** | Every program and library built with its proofs on, and nothing was assumed without proof. |
| **Partly proved** | Something passed, but part of the project has proofs off, relies on an assumption, or wasn't covered. |
| **Failed** | At least one part of its normal build didn't build with its proofs on. |
| **No proofs** | Every part switches its proofs off. |
| **Couldn't check** | It needs something that our machine doesn't have or allows. This isn't a mark against it. |

"Proved" isn't a security review. A proof covers only what the code promises, and Rattle itself is a research preview with [known holes](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md).

## How a check works

1. It downloads one exact commit of the project.
2. It builds each program and library with proofs on, in a fresh container without internet. The project's own Bazel settings are ignored, because they can skip proofs.
3. It decides the result from what Rattle accepted. The rules are in [`src/policy.js`](src/policy.js).
4. A person reads the result before the site shows it.

To check a project on your own computer, see [Check your own project](docs/check-yours.md). [Checking projects](docs/checking.md) is about the list on this site.

## Run the site

You need Node 24.2 or later.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run deploy` | Builds the site and puts it online with Cloudflare |
| `npm run add -- owner/repo "What it is"` | Adds a project to the list |
| `npm run check -- owner/repo` | Checks a project, on a server that has the checker image |
| `npm run screens` | Draws the terminal pictures in `docs/images/` from `data/screens.json` |

`dist/` is plain files, one for each page. The host has to serve `how.html` at `/how`, and `404.html` for any address without a file. Results and share images are built in, so build again after changing `data/`.

## What's where

| Folder | Contents |
|---|---|
| `checker/` | The checker, its container image and the script that protects its server |
| `data/` | The projects, their results and the recordings |
| `example/` | The smallest project with a promise, for a first check |
| `lessons/`, `tries/` | The code for the guide and the examples |
| `src/`, `server/` | The website, built with React and Vite |
| `test/` | The tests |

## Is a result wrong?

Open an issue with the project's name and what you expected. If you've fixed something since the commit we checked, tell us the new commit and we'll check it again.

---

rattle.run is an unofficial community project. It isn't affiliated with or endorsed by Anthropic.
