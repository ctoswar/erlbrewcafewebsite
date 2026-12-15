# Static site build and deployment

The website source is now a vanilla, multi-page Vite project under `src/`. The
Express service remains in `server/`; its API and admin paths are not part of
the frontend build. The original root HTML files are not changed. The previous
Tailwind stylesheet was already compiled locally; there was no Tailwind CDN.
The former homepage also loaded GSAP and Lenis from a CDN, while the moon and
petals were a Three.js/WebGL scene.

## Build and preview

```sh
npm ci
npm run build
npm run preview
```

`npm run build` writes the hashed Vite output to `dist/`, then Sharp creates
responsive WebP/AVIF variants for uploaded JPEG/PNG images and copies the
existing public SEO assets. For bundle analysis, run `npm run analyze` and
open `bundle-stats.html`.

## Docker Compose on Linux

The Compose stack now builds and runs the site and API separately: `web` is
Caddy serving the Vite `dist/`, and `erlbrew` remains the Express backend.
The host port for Caddy is loopback-only, so the existing host cloudflared
service can reach it without exposing the origin port publicly.

```sh
docker compose up -d --build
docker compose ps
docker compose exec web caddy validate --config /etc/caddy/Caddyfile
```

The initial Compose startup runs `image-optimizer` against the persistent
uploads volume before Caddy starts. After new uploads are added, regenerate
responsive variants with:

```sh
docker compose run --rm image-optimizer
```

Unoptimized/new originals continue to be served by Express as a fallback.
Configure the Cloudflare Tunnel service on the Linux host to forward the
public hostname to `http://127.0.0.1:8080`.

## Deploy to a host-level static origin

Alternatively, install Caddy on the origin machine and run the Express
backend on port 3000. Caddy serves the static build on port 8080 and proxies
`/api/*`, `/admin*`, and original `/uploads/*` requests to Express. Set
`UPLOADS_ROOT` to the build's `dist/` directory for generated variants.

```sh
npm ci
npm run build
export SITE_ROOT="$PWD/dist"
export UPLOADS_ROOT="$PWD/dist"
export BACKEND="127.0.0.1:3000"
export SITE_ADDRESS="127.0.0.1:8080"
caddy run --config ./Caddyfile
```

To build and copy to a separately served folder:

```sh
sh scripts/deploy.sh /srv/www/erlbrew
```

Set `SITE_ROOT` and `UPLOADS_ROOT` to that destination when running Caddy.
The deploy scripts copy output without deleting unrelated destination files.

Copy `cloudflared-config.yml` to `/etc/cloudflared/config.yml`, set the
tunnel UUID and credentials-file path, and point the tunnel's DNS records at
the named tunnel. Its ingress sends both site hostnames to Caddy at
`127.0.0.1:8080`. Caddy does not enable compression; Cloudflare should
compress responses at the edge.

## Cloudflare dashboard

- Enable Brotli, HTTP/3, and Early Hints.
- Keep Rocket Loader **off**.
- Add a Cache Rule for `/assets/*` with edge caching; bypass cache for HTML
  routes and `/api/*`. The origin sends `no-cache` for HTML and one-year
  immutable caching for Vite's content-hashed assets.
- Check the Web Analytics beacon and any injected scripts in DevTools
  Performance; remove or defer any that add material main-thread work.
- Auto Minify is no longer available; minification happens during `vite build`.

## Verification

Run the build and inspect the bundle:

```sh
npm run build
npm run analyze
```

Check Cloudflare's response headers after deployment. Replace the hostname
if using a staging domain:

```sh
asset=$(basename "$(find dist/assets -maxdepth 1 -name '*.js' -print -quit)")
curl -sSI -H 'Accept-Encoding: br, gzip' "https://erlbrewcafe.page/assets/$asset"
curl -sSI -H 'Accept-Encoding: br, gzip' "https://erlbrewcafe.page/"
```

For the hashed asset, confirm `Cache-Control` includes `max-age=31536000` and
`immutable`, `Content-Encoding` is supplied by Cloudflare when supported, and
`CF-Cache-Status` becomes `HIT` after the first request. For HTML, confirm
`Cache-Control: no-cache` and that the cache rule does not cache it.

Run Lighthouse against the deployed URL on both form factors:

```sh
npx lighthouse https://erlbrewcafe.page/ --form-factor=mobile --output html --output-path ./lighthouse-mobile.html
npx lighthouse https://erlbrewcafe.page/ --preset=desktop --output html --output-path ./lighthouse-desktop.html
```
