# The machine that every check runs in. Build it on x86-64 Linux with 32 GiB of memory, from the repository's main folder:
#   docker build -t rattle-checker -f checker/Dockerfile .
# The first stage builds everything, and the second keeps only what a check needs.
# The Rattle compiler builds itself from source here, which its authors say takes four to six hours.
FROM ubuntu:24.04 AS builder
RUN [ "$(uname -m)" = x86_64 ] || { echo 'Rattle only supports x86-64 Linux.'; exit 1; }

ARG RATTLE_COMMIT=3237c1496bb7566637d2bacf51c67d8c984d4e56
ARG REGISTRY_COMMIT=02c64bf8fcc515e0f73dbb7d96fd9bac821d45de
ARG BAZELISK_VERSION=1.25.0

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl g++ gcc git libc6-dev python3 unzip xz-utils zip \
    && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL -o /usr/local/bin/bazel "https://github.com/bazelbuild/bazelisk/releases/download/v${BAZELISK_VERSION}/bazelisk-linux-amd64" \
    && chmod 755 /usr/local/bin/bazel

RUN useradd --create-home checker && mkdir -p /opt/rattle /opt/registry /opt/cache /check /out && chown checker /opt/rattle /opt/registry /opt/cache /out
USER checker
ENV PATH=/home/checker/.cargo/bin:/usr/local/bin:/usr/bin:/bin

RUN curl -fsSL https://sh.rustup.rs | sh -s -- -y --profile minimal
RUN git -C /opt/rattle init -q && git -C /opt/rattle fetch -q --depth 1 https://github.com/anthropics/rattle "$RATTLE_COMMIT" && git -C /opt/rattle checkout -q FETCH_HEAD
# A local copy of Bazel's package index, since checks run with no network.
RUN git -C /opt/registry init -q && git -C /opt/registry fetch -q --depth 1 https://github.com/bazelbuild/bazel-central-registry "$REGISTRY_COMMIT" && git -C /opt/registry checkout -q FETCH_HEAD

RUN cd /opt/rattle/antt && rustup target add x86_64-unknown-linux-musl
RUN cd /opt/rattle/rattle && ./bootstrap.sh

COPY checker/bazelrc checker/inside.py /check/
# Fills the caches with the standard library's checked proofs, so that each check doesn't repeat them.
RUN cd /opt/rattle/rattle/tests/outside && USE_BAZEL_VERSION=9.3.1 bazel --nosystem_rc --nohome_rc --noworkspace_rc --bazelrc=/check/bazelrc build :program

# The same for projects that name the Rust compiler themselves. It adds 8 GB, so the public image is built with --build-arg PINNED=no.
ARG PINNED=yes
COPY checker/pinned.sh /check/
RUN [ "$PINNED" = no ] || bash /check/pinned.sh

# Rattle's sources and its finished compiler, without the hours of files in between.
RUN mkdir -p ~/keep/rattle/build && tar -C /opt/rattle --exclude=./.git --exclude=./rattle/build -cf - . | tar -C ~/keep -xf - \
    && cp -p /opt/rattle/rattle/build/rattle ~/keep/rattle/build/rattle

FROM ubuntu:24.04
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates g++ gcc git libc6-dev python3 unzip xz-utils zip \
    && rm -rf /var/lib/apt/lists/*
RUN useradd --create-home checker && mkdir -p /check /out && chown checker /out
COPY --from=builder /usr/local/bin/bazel /usr/local/bin/bazel
COPY --from=builder --chown=checker /home/checker/keep /opt/rattle
COPY --from=builder --chown=checker /opt/registry /opt/registry
COPY --from=builder --chown=checker /opt/cache /opt/cache
COPY --from=builder --chown=checker /home/checker/.cache/bazelisk /home/checker/.cache/bazelisk
# The site's own rules decide the result here too, so this needs Node.
COPY --from=node:24.24.0-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:24.24.0-slim /usr/local/LICENSE /usr/local/share/licenses/node/LICENSE
COPY checker/bazelrc checker/inside.py /check/
COPY checker/local.js /check/checker/
COPY src/policy.js /check/src/
USER checker
ENTRYPOINT ["node", "/check/checker/local.js"]
