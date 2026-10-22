<picture><source media="(prefers-color-scheme: dark)" srcset="public/shade-logo-white.svg"><img src="public/shade-logo-ink.svg" alt="SHADE" height="40"></picture>

# SHADE site

SHADE's own website (`@shadestack/site`): a static Astro site built from a SHADE instance, one frontend of it among others
(decision 0017). Pages are prerendered from SHADE's content API (`/api/v1/content`); only `/preview` (drafts, for
editors) and personal blocks (server islands) run on its Node server. Forms, user accounts and plugins' public and user
routes go to SHADE's visitor API (`/api/v1/visitor`), through the site's own domain.

Until October 2026 it was `apps/site` in SHADE's repository; this repository keeps that folder's history. It uses
SHADE only through its packages: `@shadestack/astro` (the `shade()` integration, the block components and site parts),
`@shadestack/core`'s client entries (`sdk`, `schema`, `blocks`) and `@shadestack/client`. It never imports SHADE's core or
database (`pnpm lint` checks it).

## Working on it
In the SHADE workspace (`shade-workspace`, with this repository at `site/` next to `shade/`):

```
pnpm dev         # in the workspace: SHADE (API, admin) and this site on :4321, with the plugins from their folders
pnpm typecheck   # astro check, the runner included
pnpm lint        # no imports of SHADE's core or database
pnpm test        # its unit tests: data blocks, redirects, the sitemap, the runner
pnpm test:e2e    # the built site against SHADE's test instance (build SHADE's admin and API first)
```

The site reads its settings from `.env` here, else from SHADE's `.env` next to it (`.env.example` lists them). Its
address is SHADE's Site URL setting (decision 0017); the editors' preview is SHADE's Preview address (decision
0013).

The browser tests use SHADE's test instance (`@shadestack/e2e`, `siteE2eConfig`): a fresh database with content in two
languages, the built API, then this site built against it and served with `astro preview`. With `SITE_IMAGES=1` they
also build this repository's Docker images and check what their Caddy answers (`e2e/caddy.spec.ts`).

## Images
`Dockerfile` has three targets, built with the SHADE workspace as context (SHADE's packages are not published yet,
decision 0020), from the workspace root:

```
docker build -f site/Dockerfile --target static --build-arg SHADE_API_URL=https://admin.example.com \
  --secret id=shade_api_token,env=SHADE_API_TOKEN -t shade-site .
docker build -f site/Dockerfile --target preview -t shade-preview .
docker build -f site/Dockerfile --target runner -t shade-site-runner .
```

- `static`: Caddy serving the built pages (`Caddyfile`), the visitor routes passed to SHADE.
- `preview`: the Node server for `/preview`.
- `runner`: one image for every client (decision 0002): it builds the site from the client's SHADE instance on start and on
  every publish (`runner/runner.mjs`, SHADE's deploy webhook) and serves it with Caddy (`Caddyfile.runner`), its
  builds kept in a volume on `/app/site/builds`.

Setting up an instance with it is in SHADE's docs (*Setting up an instance*).

## Licence
FSL-1.1-ALv2, like SHADE: see `LICENSE.md`.
