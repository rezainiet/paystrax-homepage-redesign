set -euo pipefail
release="${PAYSTRAX_RELEASE:?}"
backend=/opt/paystrax/app
frontend=/var/www/paystrax-frontend
staged_backend="$release/stage/backend-source"
staged_frontend="$release/stage/frontend-out"
nginx_config=/etc/nginx/sites-available/paystrax
backup="/opt/paystrax/deploy-backups/$(date -u +%Y%m%dT%H%M%SZ)-paystrax"
if [ ! -e "$staged_backend" ] && [ -d "$release/backend-failed" ]; then
    mv "$release/backend-failed" "$staged_backend"
fi
if [ ! -e "$staged_frontend" ] && [ -d "$release/frontend-failed" ]; then
    mv "$release/frontend-failed" "$staged_frontend"
fi
test -s "$staged_backend/.next/BUILD_ID"
test -s "$staged_frontend/index.html"
test -f /opt/paystrax/data/operations.sqlite
test -d "$backend"
test -d "$frontend"
install -d -m 0700 "$backup"
cp -p "$nginx_config" "$backup/nginx-paystrax.conf"
cp -p /etc/systemd/system/paystrax.service "$backup/paystrax.service"
install -m 0600 /opt/paystrax/.env "$backup/runtime.env"
python3 - "$backup/operations.sqlite" <<'PY'
import sqlite3, sys
source = sqlite3.connect('file:/opt/paystrax/data/operations.sqlite?mode=ro', uri=True, timeout=15)
with sqlite3.connect(sys.argv[1]) as destination:
    source.backup(destination)
    assert destination.execute('PRAGMA quick_check').fetchone() == ('ok',)
source.close()
PY
chmod 0600 "$backup/operations.sqlite"
echo "Consistent database backup verified at $backup"

# Retain hashed assets for visitors with open pages during the switch.
cp -a --update=none "$frontend/_next/static/." "$staged_frontend/_next/static/"
cp -a --update=none "$backend/.next/static/." "$staged_backend/.next/static/"
find "$staged_frontend" -type d -exec chmod 0755 {} +
find "$staged_frontend" -type f -exec chmod 0644 {} +
chown -R paystrax:paystrax "$staged_backend"

rollback() {
    status=$?
    if [ "$status" -eq 0 ]; then return; fi
    trap - EXIT
    set +e
    if [ -d "$backup/backend" ]; then
        systemctl stop paystrax
        if [ -e "$backend" ]; then mv "$backend" "$release/backend-failed"; fi
        mv "$backup/backend" "$backend"
    fi
    if [ -d "$backup/frontend" ]; then
        if [ -e "$frontend" ]; then mv "$frontend" "$release/frontend-failed"; fi
        mv "$backup/frontend" "$frontend"
    fi
    cp -p "$backup/nginx-paystrax.conf" "$nginx_config"
    nginx -t && systemctl reload nginx
    systemctl start paystrax
    echo "Activation failed with status $status. Previous release restored. Database backup retained at $backup."
    exit "$status"
}
trap rollback EXIT

python3 - "$nginx_config" <<'PY'
from pathlib import Path
import re, sys
path = Path(sys.argv[1])
config = path.read_text()
marker = '    root /var/www/paystrax-frontend;\n'
assert config.count(marker) == 1
redirects = []
for route in ('/app', '/app/'):
    if not re.search(r'location\s+=\s+' + re.escape(route) + r'\s*\{', config):
        redirects.append(f'    location = {route} {{ return 308 /dashboard$is_args$args; }}\n')
if redirects:
    path.write_text(config.replace(marker, marker + '\n' + ''.join(redirects), 1))
PY
nginx -t
systemctl stop paystrax
mv "$backend" "$backup/backend"
mv "$staged_backend" "$backend"
systemctl start paystrax
for attempt in $(seq 1 20); do
    if curl -fsS --max-time 2 -o /dev/null http://127.0.0.1:3010/api/brand 2>/dev/null; then break; fi
    sleep 1
done
curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3010/api/brand
mv "$frontend" "$backup/frontend"
mv "$staged_frontend" "$frontend"
systemctl reload nginx

check_http() {
    url=$1
    expected=$2
    actual=$(curl -sS --max-time 10 --resolve pay-strax.com:443:127.0.0.1 -o /dev/null -w '%{http_code}' "https://pay-strax.com$url")
    printf '%s %s\n' "$actual" "$url"
    test "$actual" = "$expected"
}
for attempt in $(seq 1 15); do
    if check_http /app/ 308 >/dev/null 2>&1; then break; fi
    sleep 1
done
check_http / 200
check_http /contact/ 200
check_http /app/login/ 200
check_http /app/apply/ 200
check_http /signup 307
check_http /register 307
check_http /app/ 308
check_http /admin/login 200
check_http /api/brand 200
check_http /dashboard 307
check_http /preview/ 404
curl -fsS --max-time 10 --resolve pay-strax.com:443:127.0.0.1 https://pay-strax.com/ -o "$backup/live-home.html"
cmp "$frontend/index.html" "$backup/live-home.html"
systemctl is-active paystrax
printf '%s\n' "$backup" > "$release/active-backup-path"
echo 'Paystrax release activated and verified at the origin.'
