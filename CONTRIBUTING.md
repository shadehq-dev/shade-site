# Contributing to the SHADE site

Thanks for helping. This repository is SHADE's own website: an Astro frontend of a SHADE instance, with its build
runner and Docker images. What it does is in the [README](README.md).

## Issues

Please open an issue for a bug in the site, its runner or its images, a question, or an idea. For a bug, the steps to
reproduce it and the version or commit you used help most. Search the existing issues first.

A bug in SHADE itself, or in the packages the site uses (`@shadestack/astro`, `@shadestack/client`,
`@shadestack/core`), belongs in [`shadehq-dev/shade`](https://github.com/shadehq-dev/shade). The documentation is in
[`shadehq-dev/shade-docs`](https://github.com/shadehq-dev/shade-docs).

## Pull requests

Pull requests are welcome. For a larger change, open an issue first, so we can agree on the approach before you put
time into it.

### Sign off your commits

Every commit in a pull request carries a sign-off under the [Developer Certificate of Origin](https://developercertificate.org/)
(DCO). With it you state that you wrote the change, or otherwise have the right to submit it under this repository's
licence (Apache-2.0). There is no contributor agreement to sign.

Sign off with `-s`:

```sh
git commit -s -m "Fix the sitemap for a page without a slug"
```

Git adds a line with the name and email of your Git configuration:

```
Signed-off-by: Your Name <you@example.com>
```

Use your real name. Forgot it on earlier commits? `git rebase --signoff main` adds it to every commit of your branch.

### Run the checks

CI does not run on pull requests yet, so run the checks yourself before you open one (Node 26 or later, pnpm and
Docker). The site builds against SHADE's packages, which are not on npm yet: it installs in the SHADE workspace, with
this repository at `site/` next to `shade/` (see the [README](README.md#working-on-it)). From `site/`:

```sh
pnpm typecheck   # astro check, the runner included
pnpm lint        # no imports of SHADE's core or database
pnpm test        # the unit tests
pnpm test:e2e    # the built site against SHADE's test instance (build SHADE's admin and API first)
```

A change to the `Dockerfile` or a `Caddyfile` also runs the browser tests with `SITE_IMAGES=1`, which builds the
images and checks what their Caddy answers.

### How a change is put together

- One pull request does one thing, with its tests.
- The working rules are in [AGENTS.md](AGENTS.md) and [engineering-principles.md](engineering-principles.md).
- The site uses SHADE only through its packages, never SHADE's core or database.
- No new dependency without asking in the issue first.

## Security issues

Never report a vulnerability in a public issue. Follow [SECURITY.md](SECURITY.md) to report it privately.

## The name

The code is Apache-2.0; the name SHADE, its logo and the brand files in `public/brand/` stay RG Digital's. See
[TRADEMARKS.md](https://github.com/shadehq-dev/shade/blob/main/TRADEMARKS.md).
