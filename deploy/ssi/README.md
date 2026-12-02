# SSI stack (credential-based access) — Portainer deployment

Lets data providers restrict assets to users holding a verifiable credential
(e.g. "member of the Empower-X consortium"). One stack serves both marketplaces
on the shared Ocean node, Empower-X and RegenAg-X: the node has a single
`POLICY_SERVER_URL`, so every download and compute job on it goes through this
policy server whichever marketplace started it. Built from the Ocean Enterprise
components ([waltid-identity `OE` branch](https://github.com/OceanProtocolEnterprise/waltid-identity/tree/OE/docker-compose),
[policy-server](https://github.com/OceanProtocolEnterprise/policy-server)),
packaged so it runs as Portainer stacks with no files on the host.

```
browser ──https──> nginx-proxy ──> wallet-gateway ─┬─ /wallet-api/* → wallet-api ── postgres
                                                   └─ /             → web wallet UI
market ──> Ocean node ──POLICY_SERVER_URL──> policy-server ──> verifier-api ──> opa-server
wallet-api ──> policy-server-proxy ──> Ocean node (passthrough) ──> policy-server
```

Only the wallet is public. Everything else talks over the internal `ssi`
network, except the node ↔ policy server link (LAN).

| File                           | What                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `docker-compose.yml`           | Main stack: wallet, verifier, OPA, policy server (+ proxy)                     |
| `docker-compose.tools.yml`     | Optional: issuer + portal to issue credentials (admin, LAN only)               |
| `config/`                      | walt.id config templates, rendered at start by the `ssi-config` init container |
| `stack.env.example`            | All settings, with comments                                                    |
| `scripts/generate-secrets.mjs` | Generates the per-deployment keys                                              |

Tested end to end (2026-10-07): MetaMask login → credential issued and
accepted → policy server session for a credential-gated asset → presentation
verified → redirect to the market's `/success` page; a wallet without the
credential is denied.

## Prerequisites

- The host runs **nginx-proxy + acme-companion** (same as the marketplace) on
  the `docker_default` network.
- A DNS record for `wallet.zdevutils.com` pointing at that host (or a
  `*.zdevutils.com` wildcard). The hostnames are set in the compose files.
- The **Ocean node can reach this host** on the policy server port (default
  8001), and this host can reach the node on the LAN (`http://192.168.130.2:8000`; the
  public node URLs are not reachable from inside the LAN).

## 1. Generate secrets

```bash
node deploy/ssi/scripts/generate-secrets.mjs
```

Keep the output safe. The upstream walt.id configs ship fixed example keys
that are public on GitHub — anyone could forge wallet sessions with them. The
templates here only use the generated values.

## 2. Deploy the main stack in Portainer

Stacks → Add stack → **Repository**:

- Repository URL: this repo, reference `refs/heads/main`
- Compose path: `deploy/ssi/docker-compose.yml`
- Environment variables (Advanced mode): `LETSENCRYPT_EMAIL`, the generated
  secrets and the policy server bind settings (see `stack.env.example`).

Repository mode is required: the `ssi-config` service is built from
`deploy/ssi/config`. On first start it renders the configs, generates the OPA
TLS certificate, and exits (status "Exited (0)" is expected).

Check: `https://wallet.zdevutils.com/` shows the walt.id web wallet, and
`https://wallet.zdevutils.com/wallet-api/auth/account/web3/nonce` returns a token.

## 3. Connect the Ocean node

On the node host, add to the node's env file (`~/soft/ocean/oe-node/.env.node`):

```
POLICY_SERVER_URL=http://192.168.130.130:8011
```

and recreate the node (`docker compose up -d` in the node folder).

From then on **every** download and compute job goes through the policy
server, which requires a session per asset. The marketplace from this repo
handles that (step 4). To roll back, remove the line and recreate the node.

## 4. Point the marketplaces at the wallet

Set this in **each** marketplace stack (Empower-X and RegenAg-X):

```
NEXT_PUBLIC_SSI_ENABLED=true
NEXT_PUBLIC_SSI_WALLET_API=https://wallet.zdevutils.com
NEXT_PUBLIC_SSI_UI_URL=https://wallet.zdevutils.com
```

and redeploy (the image must include the 2026-10-07 policy-server detection
change, i.e. be built from this repo after that date).

Each marketplace's public origin must be listed in `MARKET_ORIGINS` in
`docker-compose.yml` (and `docker-compose.tools.yml`), otherwise the wallet API
rejects its requests (CORS). Today: `https://market-empower-x.zdevutils.com`,
`https://portal.empower-x.io`, `https://market-regenag-x.zdevutils.com` and
`https://portal.regenag-x.com`.

The policy server has one success and one error redirect for every
marketplace, so they point at neutral pages served by `wallet-gateway`:
`https://wallet.zdevutils.com/verification/success` and `/verification/error`.
The marketplaces never open these URLs: they read them back from the wallet API
and decide the outcome by matching `success` / `error` in them
(`CheckCredentials/index.tsx`). Keep those words in the paths and `?id=$$id` in
the compose file. Users only see the pages when they complete a presentation in
the web wallet UI.

Credentials live in one wallet for both marketplaces. Access is enforced per
asset by its credential rules, so give each dataspace its own credential types
if an Empower-X credential must not open RegenAg-X assets (or the reverse).

Assets without credential rules keep working: the marketplace opens a session
that the policy server approves immediately. Assets with an SSI policy ask the
user to present a matching credential from their wallet.

## Updating the stack

Redeploy from Portainer with **Pull and redeploy**, with **Re-pull image turned
off** (in the dialog and in the stack's Git settings). `ssi-config` and
`waltid-dev-wallet` are built from this repo and exist on no registry. Both have
`pull_policy: build`, so `docker compose pull` skips them and every deploy
rebuilds them, but Portainer's Re-pull image pulls every image itself and fails
with "pull access denied for empower-x/waltid-dev-wallet". To refresh the
registry images (wallet-api, verifier, OPA, policy server, Caddy), bump their
`*_VERSION` variables instead. `wallet-gateway` restarts after `ssi-config`
re-renders the Caddyfile (`depends_on … restart: true`, Docker Compose 2.17
or newer). Then check:

```bash
curl -si 'https://wallet.zdevutils.com/verification/success?id=x' | head -5
```

It should return `200` with `content-type: text/html`, and a CORS preflight from
each marketplace origin should be allowed:

```bash
curl -si -X OPTIONS -H 'Origin: https://portal.regenag-x.com' \
  -H 'Access-Control-Request-Method: GET' \
  https://wallet.zdevutils.com/wallet-api/auth/account/web3/nonce | grep -i '^access-control-allow-origin'
```

If the page shows the web wallet instead, or the origin header is missing, the
gateway is still running the old config: restart `wallet-gateway` in Portainer.

## 5. Issue credentials (optional tools stack)

Deploy `deploy/ssi/docker-compose.tools.yml` as a second stack (same
environment; set `TOOLS_HOST`/`TOOLS_BIND` to this host's LAN IP). It joins the
`ssi` network, so deploy it after the main stack.

1. The user logs in once at `https://wallet.zdevutils.com` with MetaMask (same
   account as in the marketplace).
2. An admin opens `http://<TOOLS_HOST>:7102`, picks a credential type, and
   issues it; the user accepts it in the web wallet.
3. Publish an asset whose access rules require that credential type (publish
   form → access policies → SSI policy). Only holders can then buy, download or
   run compute on it.

## Versions

| Component                  | Version                                   | Why                                                                                                                                                                                                                                                                                              |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| policy-server              | `v1.3.2`                                  | Last release for OE Node 3.x. Use `v1.3.3+` only with Node 4.2.1 (market 1.5.x is designed for Node 4.2.1).                                                                                                                                                                                      |
| wallet-api / verifier-api  | `gaiax-0.1.1-OE` / `gaiax-0.1.2-OE`       | OE builds                                                                                                                                                                                                                                                                                        |
| issuer-api                 | `0.23.2`                                  | 0.15.x/0.16.x crash on start: hardcoded example certificate dates expired in 2026                                                                                                                                                                                                                |
| web wallet (OE dev wallet) | `gaiax-0.1.5-OE` + `dev-wallet/patch.mjs` | MetaMask login, same account as the marketplace. Built on deploy with key-page fixes: "Public JWK" no longer shows the private key (`d`), the shown JWK carries the key ID, and "Delete key" asks first and reports failures. The build fails if a new base version no longer matches the patch. |
| portal                     | `0.15.1`                                  |                                                                                                                                                                                                                                                                                                  |
| OPA                        | `1.4.2`                                   |                                                                                                                                                                                                                                                                                                  |

Override any of them with the `*_VERSION` variables.

## Security notes

- The policy server port must stay on the LAN: set `POLICY_SERVER_BIND` to the
  LAN IP and/or firewall it.
- The tools stack (issuer/portal) is an admin tool: bind it to the LAN IP,
  never publish it.
- CORS on `/wallet-api/` only admits the origins in `MARKET_ORIGINS`.
- Secrets live only in the Portainer stack environment; `deploy/ssi/stack.env`
  is gitignored if you keep a local copy.
