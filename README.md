# Paystrax homepage redesign

This private repository is a frontend snapshot of Paystrax for visual redesign in v0. The baseline comes from the `premium-redesign` branch at `aa4efb4`, with the current merchant application copy and email-verification fallback.

Install with `npm ci` and run `npm run dev` for a local preview. Use `npm run build:prod` to generate the static release. The homepage source is in `src/app/(site)/page.tsx`, its stylesheet is `src/styles/homepage.css`, and artwork is under `public/design/`.

The merchant backend is managed separately. An unconfigured preview can render and review the homepage. For a locally integrated environment, configure the existing API against an approved non-production backend before testing form submission or real authentication. Use synthetic test data.
