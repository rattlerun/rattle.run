#!/bin/bash
# Prepares an Ubuntu 24.04 server for checking other people's code. Run it as root. It's safe to run again.
set -euo pipefail

NODE_VERSION=v24.24.0
NODE_SHA256=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17

# Updating Docker restarts it, which would stop a build that has run for hours.
if systemctl is-active --quiet rattle-build || systemctl is-active --quiet rattle-next || [ -n "$(docker ps -q)" ]; then
  echo "Something is still running in Docker. Nothing was changed." >&2
  exit 1
fi

echo "== Updates and gVisor"
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
curl -fsSL https://gvisor.dev/archive.key | gpg --dearmor --yes -o /usr/share/keyrings/gvisor.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/gvisor.gpg] https://storage.googleapis.com/gvisor/releases release main" > /etc/apt/sources.list.d/gvisor.list
# Hetzner's Docker image holds back every Docker package but one, which keeps all of them at old versions.
cat > /etc/apt/preferences.d/docker-parts.pref <<'PIN'
Package: containerd.io docker-ce-cli docker-ce-rootless-extras docker-buildx-plugin docker-compose-plugin
Pin: origin download.docker.com
Pin-Priority: 500
PIN
apt-get -q update
apt-get -qy -o Dpkg::Options::=--force-confold dist-upgrade
apt-get -qy install runsc ufw xz-utils

# Older versions have known ways out of a container (CVE-2025-31133, CVE-2025-52565 and CVE-2025-52881).
runc_version=$(runc --version | awk 'NR == 1 { print $3 }')
if dpkg --compare-versions "$runc_version" lt 1.3.3; then
  echo "runc is still $runc_version, which code can escape from. Update Docker before checking anything." >&2
  exit 1
fi

echo "== Every container runs in gVisor unless told otherwise"
mkdir -p /etc/docker
cat > /etc/docker/daemon.json <<'JSON'
{
  "default-runtime": "runsc",
  "runtimes": { "runsc": { "path": "/usr/bin/runsc" } }
}
JSON
systemctl restart docker

echo "== Node, for the checker"
download=$(mktemp -d)
trap 'rm -rf "${download:?}"' EXIT
node="node-$NODE_VERSION-linux-x64"
curl -fsSL -o "$download/node.tar.xz" "https://nodejs.org/dist/$NODE_VERSION/$node.tar.xz"
echo "$NODE_SHA256  $download/node.tar.xz" | sha256sum --check --quiet
tar -xJf "$download/node.tar.xz" -C /usr/local --strip-components=1 --no-same-owner "$node/bin" "$node/lib"

echo "== SSH keys only, and nothing else reachable"
printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\n' > /etc/ssh/sshd_config.d/00-keys-only.conf
sshd -t
systemctl try-reload-or-restart ssh
ufw default deny incoming
ufw allow OpenSSH
ufw --force enable

echo "== What is in place"
docker --version
runc --version | head -n 1
runsc --version | head -n 1
node --version
echo "Containers run in: $(docker info --format '{{.DefaultRuntime}}')"
sshd -T | grep -E '^(passwordauthentication|permitrootlogin) '
ufw status | head -n 1
[ ! -f /var/run/reboot-required ] || echo "Restart the server to finish the updates."
