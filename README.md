# onmax.me

Maxi García's site: the homepage, work, AI workflows, and the posts in `content/posts`. Nuxt 5 on Cloudflare Workers, with [ViteHub](https://vitehub.dev) for Content, Forms, Email and the Console.

- **Posts** are Markdown in `content/posts`. `modules/posts` renders them with [Comark](https://comark.dev) and [Comark UI](https://comark-ui.onmax.me) at build time, so the Worker ships HTML and no parser. Posts and their OG images are prerendered.
- **Editing** happens in the hosted [ViteHub Console](https://console.vitehub.dev). `server/content.ts` defines the `posts` collection, and a publish commits to `main`.
- **Two forms**: the request form on `/ai-workflows` is `server/forms/workflow-review.ts`, and the contact form on the homepage is `server/forms/contact.ts`. Each message lands in the Console's Forms inbox and is mailed through the `EMAIL` binding in `wrangler.json`.

## Develop

```bash
pnpm install
pnpm dev
```

CI runs `pnpm lint` and `pnpm typecheck`.

## Open source activity

`/oss` and the GitHub profile chart at `/api/oss.svg` use the same 12 weeks of public GitHub and npm activity. The daily Open source activity workflow writes `oss.json` to the `oss-data` branch. GitHub does not tell the workflow when another repository was starred, so it compares star counts with the last snapshot and dates new stars on the day it runs. `/oss` is prerendered with the data of the last build, and the page asks `/api/oss` after it loads and shows that answer when it is newer. The Worker caches it for an hour and starts with `server/oss-seed.json` before the first refresh.

Run `node scripts/oss.mjs server/oss-seed.json` with an authenticated GitHub CLI to refresh the bundled snapshot. The collector uses the latest complete npm day in UTC. For monorepos, set the main package in `scripts/oss.mjs` when its name differs from the repository.

## Deploy

Workers Builds deploys every push to `main`.

Apply D1 migrations when `server/databases/default/migrations` has a new folder. `vitehub database generate` writes it, and `d1-migrations.json` keeps the names D1 already applied:

```bash
pnpm build
npx wrangler d1 migrations apply onmax-new-db --remote -c .output/server/wrangler.json
```

The Console signs each call to the Worker. Its public key is `VITEHUB_CONSOLE_KEY_CONSOLE_347EFC90` in the `vars` of `wrangler.json`.
