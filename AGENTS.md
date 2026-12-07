# berlin-studio-maps

Static Astro site, berlinstudiomap.com (+ berlinstudiomaps.com): map and directory of Berlin photography studios for hire. Leaflet + CARTO tiles. Worker config `wrangler.jsonc`, Cloudflare account in root CLAUDE.md. Inherits root rules. Full detail: `README.md` (data, env, deploy, email), `AGENTS.md`.

## Gotchas

- Studio data lives in TWO files: `src/data/studios.json` and `public/studios.json`. Homepage reads the `public/` copy at runtime, all other pages read `src/data/` at build. After any edit: `cp src/data/studios.json public/studios.json`.
- Needs `PUBLIC_CARTO_KEY` (local `.env`, and separately in Workers Builds env). Without it tiles show a watermark.
- Deploy is automatic via Cloudflare Workers Builds (see README "Deployment"). Treat a push to the connected branch as a deploy.
- Every studio is verified (`"v": 1`). Never add guessed data.
- Cloning to another city: read `docs/new-site-setup-guide.html` first.
- Search Console: property `sc-domain:berlinstudiomap.com` (added 2026-12-07), verified by DNS TXT `google-site-verification=PNMs...` on the Cloudflare zone. Do not delete that TXT record or verification is lost. Owner is service account `gsc-readonly@silver-catwalk-711` (GCP project silver-catwalk-711). Data shows in `site-stats` (`GSC_SITES` in `site-stats/src/gsc.js`). Sitemap `sitemap-index.xml` submitted via API.
- Verify before saying done: `npm run build` exit 0, then `curl -sI` the live URL after deploy.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Cloning to a new city

This codebase is a reusable pattern, not Berlin-specific. `docs/new-site-setup-guide.html` documents every step needed to stand up a new city site (worked example: Paris), tagged by who does it (LLM in-repo vs. Dan manually in a dashboard). Read it before starting a new-city clone. Keep it in sync if the setup steps change (new hardcoded strings, new Cloudflare services, schema changes).
