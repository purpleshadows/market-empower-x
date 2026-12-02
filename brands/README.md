# Multi-brand marketplace

One codebase, multiple branded marketplaces. All shared logic (compute flow,
queries, fixes) lives in `src/` and is identical across brands. Only the
brand-specific assets differ, and they live here under `brands/<brand>/`.

## How it works

At build time, `scripts/apply-brand.cjs <brand>` copies the selected brand's
files into the active locations the app imports from:

| brands/<brand>/ | copied to                      | holds                                                      |
| --------------- | ------------------------------ | ---------------------------------------------------------- |
| `colors.css`    | `src/stylesGlobal/_colors.css` | palette and design tokens                                  |
| `theme.css`     | `src/stylesGlobal/_theme.css`  | fonts and radius, imported after `_variables.css`          |
| `site.json`     | `content/site.json`            | titles, footer, `layout`, `themeColor`, node labels        |
| `login.json`    | `content/auth/login.json`      | login/sign-up brand panel copy                             |
| `public/**`     | `public/**`                    | icons, logos, share image, manifest, fonts                 |
| `images/**`     | `src/@images/**`               | logos imported as React components                         |
| `content/**`    | `content/**`                   | designed layout copy (`content/brand/*.json`), legal pages |

`images/` holds logos imported as React components at build time — notably
`logo-white.svg`, the header logo (`import LogoAsset from '@images/logo-white.svg'`),
and `logo.svg`, the login brand-panel logo.

`site.json` → `"layout": "designed"` renders the designed header, home and footer
(`EmpowerHeader`, `EmpowerHome`, `EmpowerFooter`; the names are historical). Their
text and links come from `content/brand/chrome.json` and `content/brand/home.json`,
and their colours from `--designed-*` tokens, so every brand gets the same layout.

Every brand must ship the same set of overlay files. `apply-brand` warns when a
file exists for one brand but not the other, because switching brands locally
would otherwise leave the previous brand's copy in place.

The default brand is **empower**, so a plain `npm run build` / `docker build`
produces the Empower-X marketplace unchanged. Components that read brand values
use `var(--token, <Empower value>)`, so Empower renders exactly as before even
where only the RegenAg colour file defines the token.

## Build each marketplace image

```bash
# Empower-X (default)
docker build -t purpleshadows/market-empower-x:latest .

# RegenAg-X
docker build --build-arg BRAND=regenag -t purpleshadows/market-regenag-x:latest .
```

Locally, to preview a brand in dev:

```bash
npm run apply-brand:regenag   # swaps active assets to regenag
npm run start
# restore with:  npm run apply-brand:empower
```

Commit with the **empower** brand applied, so the tracked active files stay the
Empower defaults.

## Deploy

Both marketplaces use the **same Ocean node/chain** but **different dataspaces**,
so each catalogue shows only its own assets. Deploy `docker-compose.regenag.yml`
as a separate Portainer **Repository** stack (this repo, compose path
`docker-compose.regenag.yml`). Portainer builds the image from the repo with
`BRAND: regenag` on every deploy, so pushing to the branch and redeploying is
enough. Set regenag's env in the stack:

- `VIRTUAL_HOST` / `LETSENCRYPT_HOST` =
  `portal.regenag-x.com,market-regenag-x.zdevutils.com`. The public address is
  `https://portal.regenag-x.com`, which is also `siteUrl` in
  `brands/regenag/site.json` (canonical URLs and the share image link); the
  zdevutils host keeps working as a second address. `portal.regenag-x.com` must
  resolve to the Portainer host, not to the brand website's server
  (`regenag-x.com`).
- `NEXT_PUBLIC_DATASPACE` = `regenag-x` (distinct from empower's)
- everything else (node URLs, RPC map, ERC20 allowlist, IPFS) = identical to empower
- SSI: the same `NEXT_PUBLIC_SSI_ENABLED`, `NEXT_PUBLIC_SSI_WALLET_API` and
  `NEXT_PUBLIC_SSI_UI_URL` as empower; both marketplaces share the SSI stack in
  `deploy/ssi` (see its README)

## RegenAg-X brand assets

- [x] `colors.css`: regenag-x.com palette (olive `#485621`, leaf `#86a03d`, khaki
      `#aa9664`, navy `#152c49`, ink `#191f25`).
- [x] `theme.css`: Montserrat 400/500/600/700, self-hosted in
      `public/static/fonts/` (SIL OFL 1.1), 6px radius.
- [x] Logos (`public/logo*.svg`, `images/logo*.svg`): vector mark redrawn from the
      official logo, wordmark set in Montserrat Medium (latin woff2 embedded in the SVG).
- [x] Icons (`icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `android-chrome-*.png`),
      `share.png`, `site.webmanifest`.
- [x] `site.json`, `login.json`, `content/brand/*.json`: RegenAg-X copy.
- [ ] Legal pages: privacy and cookie policy and imprint are rebranded; the terms,
      data portal usage agreement and `privacy/en.md` are still the Ocean Enterprise
      Collective documents and need a legal decision.
