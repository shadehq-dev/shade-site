# SHADE's site (`shade-site`). Built with the SHADE workspace as context: SHADE's packages (`shade/`) next to this site
# (`site/`), until they are published (decision 0020). From the workspace root:
#
#   static  — the public website: Caddy serving the generated files (pages, assets, copied media).
#             docker build -f site/Dockerfile --target static \
#               --build-arg SHADE_API_URL=https://admin.example.com \
#               --secret id=shade_api_token,env=SHADE_API_TOKEN -t shade-site .
#
#   preview — editors only: the Node server for /preview (drafts). Needs SHADE_API_URL and
#             SHADE_API_TOKEN at runtime.  … --target preview -t shade-preview .
#
#   runner  — one image for every client (decision 0002): the code without content. On start and on every publish
#             (SHADE's build hook → POST :8081/rebuild?token=…) it builds the site from the client's SHADE instance
#             and serves it with Caddy on :8080, the site's Node server (islands, /preview) next to it.
#             Runtime variables: SHADE_API_URL, SHADE_API_TOKEN, SHADE_ACCOUNT_URL, ASTRO_KEY,
#             SITE_REBUILD_TOKEN, ACCOUNT_API_URL. A volume on /app/site/builds keeps the last build across
#             restarts.   … --target runner -t shade-site-runner .
#
# The static and preview builds fetch every published page from SHADE, so it must be reachable from the builder.
# The site's address comes from there too: the Site URL setting (decision 0017).
#
# Base images are pinned to digests, so every build of a version is the same image (decision 0002). To take their
# patches, look up each tag's digest (`docker buildx imagetools inspect node:26-alpine`, `caddy:2-alpine`) and update
# the FROM lines.

FROM node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS build
WORKDIR /repo
ARG SHADE_API_URL
ARG SHADE_MEDIA_BASE_URL
ARG SHADE_ACCOUNT_URL
# Encrypts the props of personal blocks (server islands, decision 0017). Must be the same for every build and the
# running Node server: the static site is rebuilt on publish while the server keeps running. `npx astro create-key`.
ARG ASTRO_KEY
# The build's release in the site's error reports (a commit, a version); empty: the build's start time (src/lib/release.ts).
ARG SITE_RELEASE
ENV SHADE_API_URL=$SHADE_API_URL \
    SHADE_MEDIA_BASE_URL=$SHADE_MEDIA_BASE_URL \
    SHADE_ACCOUNT_URL=$SHADE_ACCOUNT_URL \
    ASTRO_KEY=$ASTRO_KEY \
    SITE_RELEASE=$SITE_RELEASE
COPY . .
# Node 26's image has no corepack: pnpm comes from npm, at the version in the workspace's `packageManager`.
RUN npm install -g --no-audit --no-fund "$(node -p "require('./package.json').packageManager")"  && pnpm install --frozen-lockfile
# The token is mounted as a BuildKit secret so it never ends up in an image layer.
RUN --mount=type=secret,id=shade_api_token,env=SHADE_API_TOKEN \
    pnpm --filter @shadestack/site build
RUN pnpm --filter @shadestack/site deploy --prod --legacy /prod/site \
 && cp -r site/dist /prod/site/dist

FROM caddy:2-alpine@sha256:78bd35025c7ba85961dd149ae670315129954e77abe2383ac47c89106b35ade9 AS static
COPY site/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/site/dist/client /srv
EXPOSE 8080

FROM node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS preview
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4321 \
    NODE_OPTIONS=--max-old-space-size=128
COPY --from=build /prod/site ./
USER node
EXPOSE 4321
CMD ["node", "dist/server/entry.mjs"]

FROM node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS runner
WORKDIR /app
# Caddy from its official image, the same as the static target's.
COPY --from=caddy:2-alpine@sha256:78bd35025c7ba85961dd149ae670315129954e77abe2383ac47c89106b35ade9 /usr/bin/caddy /usr/bin/caddy
ENV NODE_ENV=production     NODE_OPTIONS=--max-old-space-size=384     SITE_DIR=/app/site
# The workspace's sources (the plugin SDK still reaches into SHADE's own files, so the site cannot be copied out on
# its own until the packages are published, decision 0020), but only the dependencies the site builds with: its own
# and those of the SHADE packages it uses (with theirs: @shadestack/astro builds with Astro), not the admin's, the API's
# or the plugins'.
COPY . .
# builds/ exists in the image, owned by node: a new volume mounted there takes that over (otherwise Docker creates
# the mount point owned by root, and the runner can't write its builds). pnpm as in the build stage (no corepack).
RUN npm install -g --no-audit --no-fund "$(node -p "require('./package.json').packageManager")"  && pnpm install --frozen-lockfile --filter "@shadestack/site..." \
 && mkdir -p /app/site/builds && chown -R node:node /app/site
VOLUME ["/app/site/builds"]
USER node
EXPOSE 8080 8081
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:8081/health || exit 1
CMD ["node", "site/runner/runner.mjs"]
