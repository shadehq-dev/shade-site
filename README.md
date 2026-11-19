<picture><source media="(prefers-color-scheme: dark)" srcset="public/brand/shade-logo-white.svg"><img src="public/brand/shade-logo-ink.svg" alt="SHADE" height="40"></picture>

# SHADE site

SHADE's own website (`@shadestack/site`): a static Astro site built from a SHADE instance, one frontend of it among others
(decision 0017). Pages are prerendered from SHADE's content API (`/api/v1/content`); only `/preview` (drafts, for
editors) and personal blocks (server islands) run on its Node server. Forms, accounts and plugins' public and user
routes go to SHADE's account API (`/api/v1/account`), through the site's own domain.

Until October 2026 it was `apps/site` in SHADE's repository; this repository keeps that folder's history. It uses
SHADE only through its packages: `@shadestack/astro` (the `shade()` integration and site parts), `@shadestack/core`'s
client entries (`sdk`, `schema`) and `@shadestack/client` (its `render` and `canvas` entries, with `@shadestack/render`,
`@shadestack/tree` and `@shadestack/interactions` beside it: the site client, the website plugin's page shapes and theme
as CSS). It never imports SHADE's core or database (`pnpm lint` checks it).

## Working on it
In the SHADE workspace (`shade-workspace`, with this repository at `site/` next to `shade/`):

```
pnpm dev         # in the workspace: SHADE (API, admin) and this site on :4321, with the plugins from their folders
pnpm typecheck   # astro check, the runner included
pnpm lint        # no imports of SHADE's core or database
pnpm test        # its unit tests (in `test/`): the build's environment, draft media, the pages, the SHADE client, the release, the sitemap, the structured data, the styles file, the middleware, the runner
pnpm test:e2e    # the built site against SHADE's test instance (build SHADE's admin and API first)
```

Every page's head carries the site's structured data for search engines: the website and the organisation behind it
(schema.org's `WebSite` and `Organization`, as JSON-LD), named and addressed by SHADE's Site name and Site URL settings
(`src/lib/structured-data.ts`, written through `headData`, which escapes it).

The site's styles, as SHADE's last publish compiled them, are one file in the build that every page links to,
named by their hash (`/styles/<hash>.css`, `src/pages/styles/[hash].css.ts`), so browsers keep it across pages and
both Caddyfiles cache it for good; the preview and the editor's canvas keep them in the page, where the editor
replaces them while it edits.

Visitors' browser errors go to SHADE's error log (`src/scripts/errors.ts`, `reportErrors`; never from a preview), each
with the build's release: `SITE_RELEASE` (a commit or a version; `--build-arg SITE_RELEASE=…` for the images), or else
the time the build started (`site@20261117.101500`; the runner leaves it unset, so each rebuild has its own). When the
build is done it tells SHADE its release (`POST /api/plugins/error-forwarding/builds`, with the build token), and the
error-forwarding plugin, where it is installed, marks the build on the error server (`src/lib/release.ts`). A SHADE
without the plugin, or one that refuses, never fails the build.

The build makes hidden source maps (no reference in the scripts). Once the build is marked, it sends each script with its
map to the same plugin (`builds/source-maps`, `src/lib/source-maps.ts`), and then deletes every map from the build,
marked or not: the site never serves one, and both Caddyfiles answer 404 to any `.map` address. A map that could not be
deleted fails the build.

The site reads its settings from `.env` here, else from SHADE's `.env` next to it (`.env.example` lists them). Its
address is SHADE's Site URL setting (decision 0017); the editors' preview is SHADE's Preview address (decision
0013).

The site imports nothing from `@shadestack/plugin-sdk` itself, but needs it as a dependency: the plugins' site parts
are fetched from SHADE into `.shade/plugins/` and compiled with the site, and they import it
(`@shadestack/plugin-sdk/site`, for example), so it must resolve from here.

The browser tests use SHADE's test instance (`@shadestack/e2e`, `siteE2eConfig`): a fresh database with content in two
languages, the built API, then this site built against it and served with `astro preview`. With `SITE_IMAGES=1` they
also build this repository's Docker images and check what their Caddy answers (`e2e/caddy.spec.ts`).

## Images
`Dockerfile` has three targets, built with the SHADE workspace as context (SHADE's packages are not published yet,
decision 0020), from the workspace root:

```
docker build -f site/Dockerfile --target static --build-arg SHADE_API_URL=https://admin.example.com   --build-arg ASTRO_KEY=<key> --secret id=shade_api_token,env=SHADE_API_TOKEN -t shade-site .
docker build -f site/Dockerfile --target preview --build-arg SHADE_API_URL=https://admin.example.com   --build-arg ASTRO_KEY=<key> --secret id=shade_api_token,env=SHADE_API_TOKEN -t shade-preview .
docker build -f site/Dockerfile --target runner -t shade-site-runner .
```

The static and preview targets share one build stage, which builds the site against SHADE, so both need the API's
address and token. `ASTRO_KEY` (`npx astro create-key`) must be the same for both and for the running Node server: it
encrypts the personal blocks' props, and the server could not read a static site built with another key. The preview
server also needs `SHADE_API_URL` and `SHADE_API_TOKEN` at runtime. The runner takes all of this at runtime.

- `static`: Caddy serving the built pages (`Caddyfile`), the account API passed to SHADE.
- `preview`: the Node server for `/preview`.
- `runner`: one image for every client (decision 0002): it builds the site from the client's SHADE instance on start and on
  every publish (`runner/runner.mjs`, SHADE's build hook) and serves it with Caddy (`Caddyfile.runner`), its
  builds kept in a volume on `/app/site/builds`.

Setting up an instance with it is in SHADE's docs (*Setting up an instance*).

## Licence

Apache-2.0, like SHADE: see `LICENSE` and `NOTICE`.

The name SHADE and its logo belong to RG Digital and are not covered by the licence: see [TRADEMARKS.md](https://github.com/shadehq-dev/shade/blob/main/TRADEMARKS.md).
