# GonkForge

Wiki and toolbox for Fortnite's Star Wars Droid Tycoon: all 28 fixed fusion recipes, the 101-droid dex in book order, a Scourge craft planner, a Rebirth Path Optimizer for all 6 paths, and the strategy notes for credits, Upgrade Chips, Nova Crystals, traits, rebirth, and the Reputation System. Checked against game data from v1.41 through v1.43.0.

Progress (Droidex tiers, Scourgedex checks, and Scourge-on-hand counts) is saved in this browser and can be moved with a `DT1|` progress code.

## Install as an app

GonkForge is a Progressive Web App. On iPhone or iPad, open the site in Safari and use Share → Add to Home Screen. On desktop Chrome, Edge, or Android Chrome, use the browser install prompt or the Install app menu item. The installed app opens full-screen in standalone mode.

## Local development

```bash
npm install
npm run dev
```

## Tests and production build

```bash
npm test
npm run typecheck
npm run build
```

`npm run preview:worker` builds the site and serves it with Wrangler the same way the Worker will.

## Deploy to gonkforge.brandonshreve.dev

The Worker is a static-asset site. `wrangler.jsonc` names it `gonkforge`, serves `./dist` as a single-page app, and attaches the custom domain `gonkforge.brandonshreve.dev`. The Cloudflare account id is not stored in the repo.

From a machine that is already logged in (`npx wrangler login`):

```bash
npm run deploy
```

`npm run deploy` runs `vite build && wrangler deploy`. The zone for `brandonshreve.dev` needs to be on the same Cloudflare account as the API token.

### GitHub Actions

Pull requests run typecheck, tests, and the production build. Pushes to `main` deploy only when both repository secrets are set:

- `CLOUDFLARE_API_TOKEN` — token that can edit this Worker
- `CLOUDFLARE_ACCOUNT_ID` — the account that owns the Worker

If either secret is missing, the deploy step is skipped and the verify job still runs. Create the token in the Cloudflare dashboard under My Profile → API Tokens, then add both values under the GitHub repository's Settings → Secrets and variables → Actions. Do not commit either value.

### Cloudflare Workers Builds

You can connect this GitHub repository from the Workers dashboard instead of (or in addition to) the GitHub Action:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Production branch: `main`

Non-production branches get [Preview URLs](https://developers.cloudflare.com/workers/previews/). Preview URLs are public unless you add an access policy.
