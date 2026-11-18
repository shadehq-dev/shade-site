# Holding page

What shadehq.dev shows until SHADE's site is built in its own visual editor and published from this repository's
site build (`../wrangler.jsonc`). One static page in the site's design (the canvas's home hero, Lights and footer):
no cookies, no analytics, no outside fonts or scripts, no forms (contact is a `mailto:` link). Delete this folder when
the site goes live.

- `index.html`, `holding.css`, `holding.js`: the page. Night by default; the Lights button keeps the visitor's choice
  in `localStorage` (`shade-lights`), as the site does.
- `geist.woff2`, `geist-OFL.txt`: Geist, self-hosted (the variable font from Geist's release v1.9.2, under the SIL
  Open Font License 1.1, whose text travels with it).
- `_headers`: a strict Content-Security-Policy (only this site's own styles and script) and the usual security headers.
- `404.html`: any other address.
- `wrangler.jsonc`: static assets only, as the Worker `shade-holding`. Deploy with `npx wrangler deploy` from this
  folder, or connect it in Cloudflare's Workers Builds with this folder as the root.
