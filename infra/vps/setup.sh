#!/usr/bin/env bash
# Installs or updates Vela on an Ubuntu/Debian VPS. Run as root (deploy.ps1 does this for you):
#   bash setup.sh <release.tgz> [site-address]
# site-address is a domain (velahub.xyz, gets HTTPS from Caddy) or empty for plain HTTP on port 8081 of the server IP.
# Safe to re-run: it adds what is missing and never touches other sites on the server.
set -euo pipefail
TGZ="$1"; SITE="${2:-}"
APP=/opt/vela; PORT=3400; NODE_MAJOR=22

# Node.js 22, unless a recent enough Node is already installed
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  apt-get update -y && apt-get install -y ca-certificates curl gnupg
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
  apt-get install -y nodejs
fi

# service user, release folder, swap for small instances (next build needs ~1.5 GB)
id vela >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin vela
# data/: admin settings (CA, X), kept across deploys
install -d -o vela -g vela -m 755 "$APP" "$APP/releases" "$APP/data"
if [ "$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo)" -lt 1800 ] && ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# database: a "vela" role and database in the server's PostgreSQL (installed if missing). The password is
# made here once and kept only in /etc/vela/web.env; tables are created by the app on first use.
install -d -m 750 -o root -g vela /etc/vela
[ -f /etc/vela/web.env ] || install -m 640 -o root -g vela /dev/null /etc/vela/web.env
if ! grep -q '^DATABASE_URL=' /etc/vela/web.env; then
  if ! command -v psql >/dev/null; then apt-get update -y && apt-get install -y postgresql; fi
  DBPASS=$(openssl rand -hex 24)
  sudo -u postgres psql -v ON_ERROR_STOP=1 -q <<SQL
DO \$\$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'vela') THEN ALTER ROLE vela WITH LOGIN PASSWORD '$DBPASS';
  ELSE CREATE ROLE vela WITH LOGIN PASSWORD '$DBPASS'; END IF;
END \$\$;
SQL
  sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'vela'" | grep -q 1 || sudo -u postgres createdb -O vela vela
  sudo -u postgres psql -q -d vela -c "REVOKE ALL ON DATABASE vela FROM PUBLIC; GRANT ALL ON SCHEMA public TO vela;"
  printf 'DATABASE_URL=postgres://vela:%s@127.0.0.1:5432/vela\n' "$DBPASS" >> /etc/vela/web.env
  unset DBPASS
  echo "database: created role and database vela"
fi
# the network no longer uses Supabase
sed -i '/^NEXT_PUBLIC_SUPABASE_/d' /etc/vela/web.env
chown root:vela /etc/vela/web.env && chmod 640 /etc/vela/web.env

# unpack, install, build as the service user
REL="$APP/releases/$(date +%Y%m%d-%H%M%S)"
install -d -o vela -g vela "$REL"
tar -xzf "$TGZ" -C "$REL" && chown -R vela:vela "$REL"
[ -f /etc/vela/web.env ] && cp /etc/vela/web.env "$REL/.env.production.local" && chown vela:vela "$REL/.env.production.local"
# low priority so the other apps on a shared server stay responsive
sudo -u vela -H nice -n 10 bash -c "cd '$REL' && npm ci --no-audit --no-fund && NEXT_TELEMETRY_DISABLED=1 npm run build"
ln -sfn "$REL" "$APP/current"

# systemd unit
cat > /etc/systemd/system/vela-web.service <<EOF
[Unit]
Description=Vela web (Next.js)
After=network.target

[Service]
User=vela
WorkingDirectory=$APP/current
Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=$PORT HOSTNAME=127.0.0.1 DATA_DIR=$APP/data
ExecStart=/usr/bin/env npm run start -- -p $PORT -H 127.0.0.1
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable vela-web >/dev/null
systemctl restart vela-web

# reverse proxy: reuse Caddy or nginx if present, otherwise install Caddy
CADDYFILE="${CADDYFILE:-/etc/caddy/Caddyfile}"
ADDR="${SITE:-:8081}"   # no domain: port 8081, so it does not clash with another site on :80
if command -v caddy >/dev/null || ! command -v nginx >/dev/null; then
  if ! command -v caddy >/dev/null; then
    apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
    apt-get update -y && apt-get install -y caddy
    : > /etc/caddy/Caddyfile
  fi
  # The vela block: the site itself, www.<domain> sent to the bare domain, and an earlier address that
  # still points here (for example the first sslip.io one) sent to the new domain. Rewritten only when it changes.
  OLD=$(sed -n '/^# vela-begin$/,/^# vela-end$/p' "$CADDYFILE")
  BLOCK=$(printf '# vela-begin\n%s {\n\tencode zstd gzip\n\treverse_proxy 127.0.0.1:%s\n}' "$ADDR" "$PORT")
  REDIR=""
  if [ -n "$SITE" ]; then
    # every address the old block served (site and redirects), plus www for a bare domain, minus the site itself
    HOSTS=$(printf '%s\n' "$OLD" | sed -n 's/ {$//p' | tr ',' '\n')
    [ "$(printf '%s' "$SITE" | tr -cd . | wc -c)" = 1 ] && HOSTS=$(printf 'www.%s\n%s' "$SITE" "$HOSTS")
    REDIR=$(printf '%s\n' "$HOSTS" | sed 's/^ *//;s/ *$//' | grep -v '^$' | grep -v '^:' | grep -vxF "$SITE" | awk '!seen[$0]++' | paste -sd, - | sed 's/,/, /g')
  fi
  [ -n "$REDIR" ] && BLOCK=$(printf '%s\n%s {\n\tredir https://%s{uri} permanent\n}' "$BLOCK" "$REDIR" "$SITE")
  BLOCK=$(printf '%s\n# vela-end' "$BLOCK")
  if [ "$OLD" != "$BLOCK" ]; then
    BAK="$CADDYFILE.bak-$(date +%Y%m%d-%H%M%S)-pre-vela"
    cp "$CADDYFILE" "$BAK"
    sed -i '/^# vela-begin$/,/^# vela-end$/d' "$CADDYFILE"
    printf '\n%s\n' "$BLOCK" >> "$CADDYFILE"
    if ! caddy validate --config "$CADDYFILE" --adapter caddyfile; then
      cp "$BAK" "$CADDYFILE"; echo "Caddyfile did not validate: restored $BAK" >&2; exit 1
    fi
    # reload keeps every other site up; never restart a shared Caddy
    systemctl reload caddy
    echo "caddy: vela block updated ($ADDR${REDIR:+, redirects from $REDIR})"
  fi
else
  NAME="${SITE:-_}"; LISTEN=$([ -n "$SITE" ] && echo 80 || echo 8081)
  cat > /etc/nginx/sites-available/vela <<EOF
server {
  listen $LISTEN;
  server_name $NAME;
  location / {
    proxy_pass http://127.0.0.1:$PORT;
    proxy_set_header Host \$host;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
  }
}
EOF
  ln -sfn /etc/nginx/sites-available/vela /etc/nginx/sites-enabled/vela
  nginx -t && systemctl reload nginx
fi

# keep the last three releases
ls -1dt "$APP"/releases/* | tail -n +4 | xargs -r rm -rf
for i in $(seq 1 30); do curl -fsS -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done
curl -fsS -o /dev/null -w "vela-web: HTTP %{http_code}\n" "http://127.0.0.1:$PORT/"
echo "setup done: $REL"
