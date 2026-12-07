# Paystrax release candidate

Target site: https://pay-strax.com/

## Package

- `frontend-out/` is the prebuilt static site, including the v0 homepage, merchant sign-in, and forgot-password screens.
- `frontend-source/` is the corresponding frontend source for rebuilds.
- `backend-source/` includes the existing Paystrax Admin and merchant backend, the protected v0-style workspace, and matching email verification and reset screens. Build it on the VPS.
- Frontend base: v0 PR #1 commit `494a93401723205dce985da72161a50417607903`, with release adjustments for same-origin Auth, site metadata, responsive artwork, and route cleanup.
- Backend base: local `circuspay-platform` at `70e2203`, including the active backend working-tree source, the local email-verification gate, and the portal styling in this package. This archive is the exact release snapshot.
- Node 22 was used to build and verify both applications. Release archives contain no runtime secrets, production database, sessions, captured mail, or installed dependencies.

## Deploy on the existing VPS

First take a consistent SQLite backup and preserve the currently running frontend, backend, systemd setup, and Nginx configuration. Stage both halves on the VPS as one release. Preserve existing persistent data and the current secret configuration.

1. Stage `frontend-out/` under a new versioned static directory. It can be used directly on Linux. To rebuild from source, install dependencies with `npm ci`, then run `NEXT_PUBLIC_PAYSTRAX_API_URL=/ npm run build:prod`. The slash selects the visitor's current origin for API calls.
2. From the staged `backend-source/`, run `npm ci` and `npm run build`. Use the existing application service and environment. Set `CIRCUSPAY_ORIGIN` and `CIRCUSPAY_PUBLIC_ORIGIN` to `https://pay-strax.com` and keep `CIRCUSPAY_DB_PATH` pointed at the existing persistent database. Keep the backend bound to loopback. The equivalent service command with the current port is `npm run start -- --hostname 127.0.0.1` only if the scripts and service are configured for the same port; prefer retaining the existing service command or explicitly use `./node_modules/.bin/next start --hostname 127.0.0.1 --port 3010` where the current configuration uses port 3010.
3. Preserve the working HTTPS virtual host. Serve public pages, docs, `/app/login/`, and `/app/forgot-password/` from the static root. Proxy `/api/`, `/dashboard`, `/admin`, `/verify-email`, `/reset-password`, and the existing backend routes to the backend service. Keep static Next.js assets available from both builds. Return 404 for `/preview` and its subpaths. Redirect exact `/app` and `/app/` to `/dashboard` while leaving the two static Auth routes accessible. Validate Nginx config before switching the release.
4. Check the live homepage, sign-in, signed-out dashboard redirect, Admin login, and the existing merchant application queue. Verify real OTP delivery to an authorized test inbox before opening the updated onboarding to new merchants. Approval and business verification remain separate. Sandbox API key creation remains permission-gated.
5. Roll back by switching both frontend and backend to the prior release and restoring the previous proxy/service configuration if needed. Handle any database rollback separately to preserve records created since deployment.

Live payment processing, production API keys, and the separate production API hostname are outside this release. Keep the current mail-provider configuration and confirm live delivery during VPS verification. The confirmation email is required for Merchant Dashboard access.


## Published contact and company information

The public footer uses the verified PAYSTRAX LTD register entry and statement of capital. The homepage, public header/footer and contact view fall back to https://t.me/Paystrax_manager when no Telegram URL is published in Admin. Publish that same value in Admin Settings if merchant Dashboard support should also display it. Existing published Telegram settings take priority over the frontend fallback.

- Companies House register: https://find-and-update.company-information.service.gov.uk/company/11875619
- Capital statement: https://find-and-update.company-information.service.gov.uk/company/11875619/filing-history

## Marketing measurement

Meta Pixel `1059945833715114` sends public marketing page views after the visitor allows marketing cookies. The footer's Cookie settings control lets visitors withdraw that choice. Merchant Auth, Dashboard, and Admin routes run separately. After deployment, verify an opted-in homepage visit in Meta Events Manager.

Merchant applications require a Telegram contact or an international WhatsApp number. Application details in Admin show the saved contact. The application form and receipt set a response window of eight hours on Telegram when supplied and 48 hours by email.

The merchant application and account creation share `/app/apply/`. Serve it from the static frontend alongside `/app/login/`. The backend redirects `/register` and `/signup` to the application for signed-out visitors.
