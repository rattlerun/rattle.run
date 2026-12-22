# Checking projects

This is for adding results to the site. To check a project of your own, see [Check your own project](check-yours.md).

## Add a project

This reads its build files at the latest commit. It proves nothing.

```sh
npm run add -- owner/repo "What it is, in a few words"
```

## Build the image

Checks run in a Docker image on x86-64 Linux with AVX2. Build the image once, on a server with 12 cores and 32 GiB of memory. The Rattle compiler builds itself from source, which took three hours on 16 cores:

```sh
docker build -t rattle-checker -f checker/Dockerfile .
```

The public image, `ghcr.io/rattlerun/checker`, is the same without the 8 GB cache for projects that name their own Rust compiler. To build that one, add `--build-arg PINNED=no`.

The finished image also works on a smaller server with at least 16 GiB of memory, though big projects may need more. Copy it there with `docker save` and `docker load`.

## Check a project

```sh
npm run check -- owner/repo
```

This writes to `data/results.json` with `"reviewed": false`. Read the result, compare it with the project's build files, and set `reviewed` to `true` to show it on the site. If a result needs explaining, add a `note` to it, and the project's page shows it under the reasons.

To check several projects at the same time, give each its own `RESULTS_FILE` and set `CHECKER_AT_ONCE` to how many run at once, so they share the memory. `CHECKER_IMAGE` picks another image.

## Less usual projects

- **Libraries from GitHub** are fetched before the check starts, since it runs without internet. The project has to name an exact commit.
- **No `MODULE.bazel`**: the check adds the smallest one that works.
- **Another Rust version**: only the one that Rattle itself names, which `checker/pinned.sh` puts in the image. Anything else needs a person.
- **Parts tagged `manual`** are ones that the project's normal build leaves out, such as examples that Rattle should refuse. If one doesn't build, the result says so, but it isn't a failure.
- **Missing tools**: a part only fails if one of Rattle's own steps refused it. If our machine lacks something, such as NVIDIA's compiler, the result is that we couldn't check it.
- **Code that no part uses** is listed, and caps the result at "Partly proved".

The tests use a stand-in for Bazel. After building the image, first try it on a correct program, one with a bug and one with its proofs off.

## Protect the server

A project's build can run any code, so treat the server as disposable. Before the first check, copy the image off it with `docker save`, then run `checker/protect.sh` on it as root. The script updates everything, runs containers in [gVisor](https://gvisor.dev), allows SSH keys only and closes every other port. It stops if Docker is still a version that code can escape from. Restart the server if it says so, and expect checks to be slower in gVisor: our own took 1.6 to 3 times as long. Don't keep passwords, keys or the site there. Afterwards, delete or reset the server, and never copy an image back from it.
