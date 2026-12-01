# Nuxt 3 Minimal Starter

Look at the [Nuxt 3 documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install the dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm run dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm run build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview

# bun
bun run preview
```

## Contact form storage

The contact form stores submissions in the Convex `contactMessages` table.

1. Run `bunx convex dev` and follow the prompts to create or select a Convex deployment.
2. Set `NUXT_CONVEX_URL` to the deployment URL shown by Convex (the local `.env` is configured for this deployment). Set the same variable in production.
3. Keep the Convex functions deployed with `bunx convex dev` during development and `bunx convex deploy` for production.

The contact form uses Cloudflare Turnstile. Set `NUXT_PUBLIC_TURNSTILE_SITE_KEY` in the local `.env` and production environment. Set `TURNSTILE_SECRET_KEY` in the Convex deployment environment variables; never expose or commit this secret. Add `localhost` and the production hostnames to the widget's allowed hostnames. Deploy the Convex functions after setting the secret.

The public Convex action verifies Turnstile before calling an internal mutation, so contact records cannot be inserted by bypassing the Nuxt form. The Nuxt server route requires a deployment that supports server routes; a static-only deployment will need a serverless function or a different integration.

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
