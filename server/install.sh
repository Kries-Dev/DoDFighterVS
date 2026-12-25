#!/bin/bash
# Puts the game on https://fighter.thedodclan.com from this server (Ubuntu / Oracle Linux, x86 or Arm). Run with sudo; running it again updates it.
#   curl -fsSL https://raw.githubusercontent.com/Kries-Dev/DoDFighterVS/main/server/install.sh | sudo bash
# Three things run: dod-web (the page), dod-referee (the ladder) and a timer that fetches updates. It does not touch the mod's relay (dod-relay, port 12345). Log: journalctl -u dod-web
set -euo pipefail
SITE="${SITE:-fighter.thedodclan.com}"; PLAIN="${PLAIN:-http://92.6.195.234}"; REPO="${REPO:-Kries-Dev/DoDFighterVS}"; HTTPS="${HTTPS:-https://github.com/$REPO.git}"
[ "$(id -u)" = 0 ] || { echo "Run this with sudo."; exit 1; }
V=2.10.2; NODE=24.24.0
case "$(uname -m)" in
    x86_64) A=amd64; N=x64; NSUM=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17; SUM=747df7ee74de188485157a383633a1a963fd9233b71fbb4a69ddcbcc589ce4e2cc82dacf5dbbe136cb51d17e14c59daeb5d9bc92487610b0f3b93680b2646546 ;;
    aarch64) A=arm64; N=arm64; NSUM=1d72b6c0f94bed300f455af7a57c373b1b899cf6768c51176b336a200db5de31; SUM=6ce061a690312ab38367df3c5d5f89a2e4a263e7300d300d87356211bb81e79b15933e6d6203e03fbf26f15cc0311f264805f336147dbdd24938d84b57a4421c ;;
    *) echo "Unsupported machine: $(uname -m)"; exit 1 ;;
esac
echo "1/4 Programs"
command -v git >/dev/null || { if command -v apt-get >/dev/null; then apt-get update -q >/dev/null; apt-get install -y -q git >/dev/null </dev/null; else dnf install -y -q git </dev/null; fi; }
if [ "$(/usr/local/bin/dod-caddy version 2>/dev/null | cut -d' ' -f1)" != "v$V" ]; then
    T=$(mktemp -d); curl -fsSL --retry 5 -o "$T/c.tgz" "https://github.com/caddyserver/caddy/releases/download/v$V/caddy_${V}_linux_$A.tar.gz"
    echo "$SUM  $T/c.tgz" | sha512sum -c --quiet || { echo "The web server program is damaged. Stopped."; exit 1; }
    tar -xzf "$T/c.tgz" -C "$T" caddy; install -m 755 "$T/caddy" /usr/local/bin/dod-caddy; rm -rf "$T"
    command -v restorecon >/dev/null && restorecon /usr/local/bin/dod-caddy || true
fi
if [ "$(/usr/local/bin/dod-node --version 2>/dev/null)" != "v$NODE" ]; then
    command -v xz >/dev/null || { if command -v apt-get >/dev/null; then apt-get install -y -q xz-utils >/dev/null </dev/null; else dnf install -y -q xz </dev/null; fi; }
    T=$(mktemp -d); curl -fsSL --retry 5 -o "$T/n.txz" "https://nodejs.org/dist/v$NODE/node-v$NODE-linux-$N.tar.xz"
    echo "$NSUM  $T/n.txz" | sha256sum -c --quiet || { echo "The program for the referee is damaged. Stopped."; exit 1; }
    tar -xJf "$T/n.txz" -C "$T" --strip-components=2 "node-v$NODE-linux-$N/bin/node"; install -m 755 "$T/node" /usr/local/bin/dod-node; rm -rf "$T"
    command -v restorecon >/dev/null && restorecon /usr/local/bin/dod-node || true
fi

echo "2/4 The game"
mkdir -p /etc/dod-web /srv/dod-web
# This key can only read, and only once it has been added to the repository; it is needed when that becomes private.
[ -f /etc/dod-web/key ] || ssh-keygen -q -t ed25519 -N '' -C dod-server -f /etc/dod-web/key
cat > /usr/local/bin/dod-web-update <<EOF
#!/bin/bash
# Fetches the newest version of the game (branch live).
set -euo pipefail
export GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND="ssh -i /etc/dod-web/key -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/etc/dod-web/known_hosts"
cd /srv/dod-web; [ -d .git ] || git init -q
git fetch -q --depth 1 "$HTTPS" live 2>/dev/null || git fetch -q --depth 1 git@github.com:$REPO.git live
[ "\$(git rev-parse -q --verify HEAD || true)" = "\$(git rev-parse FETCH_HEAD)" ] && exit 0
git reset -q --hard FETCH_HEAD; git reflog expire --expire=now --all; git gc -q --prune=now; echo "Now at \$(git log -1 --format=%s)"
EOF
chmod 755 /usr/local/bin/dod-web-update; /usr/local/bin/dod-web-update </dev/null; chmod -R a+rX /srv/dod-web

echo "3/4 The web server"
cat > /etc/dod-web/Caddyfile <<EOF
{
	admin off
}
$SITE {
	header X-Content-Type-Options nosniff
	header Referrer-Policy strict-origin-when-cross-origin
	header -Server
	handle /ladder/* {
		reverse_proxy 127.0.0.1:8100
	}
	@hidden path /.git /.git/* /server /server/*
	handle @hidden {
		respond 404
	}
	handle {
		root * /srv/dod-web
		encode zstd gzip
		header Cache-Control "public, max-age=600"
		file_server
	}
}
$PLAIN {
	respond "The DoD Fighter server works. The game itself is at https://$SITE"
}
EOF
cat > /usr/local/bin/dod-web-ports <<'EOF'
#!/bin/bash
# Oracle's images block every port but SSH in the machine's own firewall.
for p in 80 443; do
    if command -v firewall-cmd >/dev/null && firewall-cmd --state >/dev/null 2>&1; then firewall-cmd --quiet --add-port=$p/tcp
    elif command -v iptables >/dev/null; then iptables -C INPUT -p tcp --dport $p -j ACCEPT 2>/dev/null || iptables -I INPUT 1 -p tcp --dport $p -j ACCEPT; fi
done
exit 0
EOF
chmod 755 /usr/local/bin/dod-web-ports
/usr/local/bin/dod-caddy validate --config /etc/dod-web/Caddyfile --adapter caddyfile >/dev/null 2>&1 || { echo "The settings of the web server are wrong. Stopped."; exit 1; }
cat > /etc/systemd/system/dod-web.service <<'EOF'
[Unit]
Description=DoD Fighter web page
Wants=network-online.target
After=network-online.target firewalld.service netfilter-persistent.service

[Service]
ExecStartPre=+/usr/local/bin/dod-web-ports
ExecStart=/usr/local/bin/dod-caddy run --config /etc/dod-web/Caddyfile --adapter caddyfile
Environment=XDG_DATA_HOME=/var/lib/dod-web XDG_CONFIG_HOME=/var/lib/dod-web HOME=/var/lib/dod-web
StateDirectory=dod-web
Restart=always
RestartSec=3
DynamicUser=yes
AmbientCapabilities=CAP_NET_BIND_SERVICE
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
MemoryMax=300M

[Install]
WantedBy=multi-user.target
EOF
# The referee of the ladder. The key for the copy in Firebase is optional: /etc/dod-web/firebase.json, put there by Kries himself.
KEYLINE=""; [ -f /etc/dod-web/firebase.json ] && { chmod 600 /etc/dod-web/firebase.json; KEYLINE="LoadCredential=firebase:/etc/dod-web/firebase.json"; }
cat > /etc/systemd/system/dod-referee.service <<EOF
[Unit]
Description=DoD Fighter referee
Wants=network-online.target
After=network-online.target

[Service]
ExecStart=/usr/local/bin/dod-node --max-old-space-size=300 /srv/dod-web/server/referee.mjs
Environment=PORT=8100 DATA=/var/lib/dod-referee KEY=%d/firebase
$KEYLINE
StateDirectory=dod-referee
Restart=always
RestartSec=3
# a match that is being played may be finished first
TimeoutStopSec=600
KillMode=mixed
DynamicUser=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
MemoryMax=450M

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/dod-web-update.service <<'EOF'
[Unit]
Description=Fetch the newest DoD Fighter
[Service]
Type=oneshot
ExecStart=/usr/local/bin/dod-web-update
EOF
cat > /etc/systemd/system/dod-web-update.timer <<'EOF'
[Unit]
Description=Look for a newer DoD Fighter every two minutes
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload; systemctl enable -q dod-web dod-referee dod-web-update.timer; systemctl restart dod-web dod-web-update.timer; systemctl restart --no-block dod-referee

echo "4/4 Check"; sleep 3
systemctl is-active -q dod-web && echo "The web server is running." || { journalctl -u dod-web -n 15 --no-pager; exit 1; }
for i in 1 2 3 4 5 6 7 8 9 10; do curl -fs -m 3 http://127.0.0.1:8100/ladder/top >/dev/null && { echo "The referee is running."; R=1; break; }; sleep 2; done; [ "${R:-}" ] || { echo "The referee does not answer:"; journalctl -u dod-referee -n 15 --no-pager; }
curl -s -m 5 -H "Host: ${PLAIN#http://}" http://127.0.0.1/ || true; echo
echo "Done. From outside, open $PLAIN to see whether ports 80 and 443 are open."
