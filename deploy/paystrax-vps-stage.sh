set -euo pipefail
release="${PAYSTRAX_RELEASE:?}"
cd "$release"
sha256sum -c release.sha256
install -d -m 0755 stage
test -z "$(find stage -mindepth 1 -print -quit)"
python3 -m zipfile -e release.zip stage
test -f stage/frontend-out/index.html
test -f stage/backend-source/src/app/dashboard/page.tsx
test ! -e stage/frontend-out/preview
diff -qr /opt/paystrax/app/src stage/backend-source/src | head -n 65 || true
test -d stage/backend-source/src/data
chown -R paystrax:paystrax stage/backend-source
install -d -o paystrax -g paystrax -m 0700 build-state
cd stage/backend-source
runuser -u paystrax -- npm ci --no-audit --no-fund
runuser -u paystrax -- env NEXT_TELEMETRY_DISABLED=1 CIRCUSPAY_DB_PATH="$release/build-state/build.sqlite" CIRCUSPAY_ORIGIN=https://pay-strax.com CIRCUSPAY_MAIL_TRANSPORT=capture npm run build
test -s .next/BUILD_ID
echo 'Staged frontend and backend build validated.'
