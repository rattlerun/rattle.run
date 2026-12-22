# Check your own project

The checker behind [rattle.run](https://rattle.run) is a Docker image. Run it in your project's folder, and it builds every program and library with its proofs on. It has no internet while it runs, so your code never leaves your computer.

![A project that is proved](images/proved.png)

## Before you start

You need [Docker](https://docs.docker.com/get-started/get-docker/), version 23 or newer. You don't need Rattle, Bazel or Rust, since the image has them.

| Computer | Does it work? | What to know |
|---|---|---|
| Linux, Intel or AMD | Yes | The processor needs AVX2, which most have had since about 2015. |
| Mac with Apple silicon | Yes, but slower | It runs through Rosetta. In Docker Desktop, turn on "Use Rosetta for x86_64/amd64 emulation on Apple Silicon" in the settings. |
| Windows | Not tried yet | It should work in Docker Desktop with WSL 2, but we haven't tested it. |

Give Docker at least 4 GB of memory, and more for a big project. Keep about 15 GB of disk space free on Linux, or 30 GB on a Mac.

## Get the image

You do this once. It downloads about 2.4 GB, and takes 10.5 GB once it's unpacked.

```sh
docker pull --platform linux/amd64 ghcr.io/rattlerun/checker
```

## Check your project

Open a terminal in your project's folder, the one with `MODULE.bazel` or `BUILD.bazel` in it.

On macOS and Linux:

```sh
docker run --rm -t --platform linux/amd64 --network none -v "$PWD:/src:ro" ghcr.io/rattlerun/checker
```

On Windows, in PowerShell:

```powershell
docker run --rm -t --platform linux/amd64 --network none -v "${PWD}:/src:ro" ghcr.io/rattlerun/checker
```

| Part | What it does |
|---|---|
| `--network none` | Gives the check no internet, so your code can't be sent anywhere. |
| `-v "$PWD:/src:ro"` | Shows it this folder, read-only. It works on a copy and can't change your files. |
| `--rm` | Deletes the container when the check ends. |
| `-t` | Shows progress and colors. Leave it out in scripts. |

Each check starts from nothing, so even a small one takes a minute or more. Press Ctrl+C to stop.

## Read the result

The [same rules](../src/policy.js) decide the results here and on the site. The [README](../README.md#what-the-results-mean) says what each one means.

### Failed

At least one part didn't build with its proofs on. Under the list, you see what Rattle said about it.

![A project that failed, with Rattle's message](images/failed.png)

This is [the example](../example/src/main.rt) without its `if`. Read the message like this:

- `--> src/main.rt:2:1` is the function that Rattle couldn't prove.
- `goal overflow_sub-balance, line 5` is what it couldn't show, and where. Here, the subtraction on line 5 can go below zero.
- `args.amount ≤ args.balance.old` is what would have to be true: nobody takes out more than there is. The code has to check that, or require it.
- `balance.old = 0, amount = 1` is an example that breaks it: taking 1 out of an empty account.

### Partly proved

Something passed, but not everything is covered. The reasons are at the end. Here, a second program has `proved = False` in its build file.

![A project that is partly proved](images/partly.png)

### Couldn't check

The build stopped for a reason that isn't about your proofs. This one asks for a library that the image doesn't have.

![A project that couldn't be checked](images/download.png)

## Start from an example

No project yet? Copy the [`example/`](../example) folder and check it. It's an account that can't be overdrawn. The checker adds a `MODULE.bazel` if there is none.

## Options and exit codes

Options go at the end of the command, after the image's name.

| Option | What it does |
|---|---|
| `--strict` | Exits with 1 unless the result is "Proved". |
| `--json` | Prints the result as JSON, for other programs to read. |
| `--verbose` | Prints everything that the build says. |
| `--help` | Lists these options. |

| Exit code | Meaning |
|---|---|
| `0` | Nothing failed. With `--strict`, everything is proved. |
| `1` | A part failed. With `--strict`, it can also be partly proved or have no proofs. |
| `2` | It couldn't check the project. |

## If something goes wrong

- **"There's no project here to check."** The folder is empty, or the `-v` part is missing. Open the terminal in your project's folder and run the whole command again.
- **"The checker isn't allowed to read your project."** On Linux, the checker runs as a user of its own. Let other users read the folder with `chmod -R o+rX .`, or check a copy of it.
- **"Couldn't build", or it stops before the end.** Add `--verbose` to see why. The usual causes are too little memory for Docker, a full disk, or a library that needs a download.
- **Your disk is full.** Remove the image with `docker image rm ghcr.io/rattlerun/checker`. You can download it again later.

## What it can't do

- **It can't download anything.** A project that needs a library from GitHub, or Rust packages that Rattle doesn't use itself, comes out as "Couldn't check". So does one that names its own Rust compiler.
- **It uses one version of Rattle,** commit [`3237c14`](https://github.com/anthropics/rattle/commit/3237c1496bb7566637d2bacf51c67d8c984d4e56), whatever your project asks for. That is the version behind every result on the site.
- **It isn't a safe place for strangers' code.** Building a project can run any code in it, and a container isn't a perfect wall. Check projects that you don't trust on a machine you can wipe.
- **"Proved" isn't a security review.** A proof covers only what the code promises.
