# STORY — gadget store (concept project by MATRYX)

A one-brand gadget store built with Astro and React. STORY is a fictional brand; the product images are AI renders and checkout runs in test mode.

## Features
- Hero slider with 5 products (newest and best-selling), progress bar, arrows
- Shop with type filters and live color switching on every product render
- Cart drawer: saved in the browser, quantity, discount code `STORY10`, free-shipping bar, bundle savings
- Fly-to-cart animation, cart badge bounce, "Added" toast
- Search that turns the whole navbar into a search field, with live results
- "Inside" section: exploded view for phone and watch, earbuds case opening, headphone ANC rings, laptop lid opening
- "Better together" bundle builder: phone + audio + watch, 10% off for 2 or more
- Dark mode (remembers your choice), phone menu that slides down, eased scrolling to each section
- SEO: meta tags, Open Graph image, Product schema

## Edit products
All products, prices, colors and slides live in `src/data/products.js`.
Product images are in `public/products/` (transparent WebP).

## Run locally (computer)
```
npm install
npm run dev
```

## Deploy to Cloudflare from your phone

### Option A: upload the ready-made zip (no GitHub)
1. Open dash.cloudflare.com in your phone browser and sign in.
2. Go to Workers & Pages, tap Create, choose Pages, then "Upload assets".
3. Name the project `story-store` and tap Create project.
4. Upload the file `STORY website (upload).zip` and tap Deploy site.
5. Your site is live at `https://story-store.pages.dev` (or the name Cloudflare shows).

### Option B: GitHub (deploys again on every update)
1. Push this folder to a GitHub repository.
2. In Cloudflare: Workers & Pages, Create, Import a repository, pick the repo.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Leave the rest as is.
4. Every push to the main branch updates the site.

If your live address is different from `https://story-store.matryx.workers.dev`, change `site` in `astro.config.mjs` so the share image and canonical link point to the right place.
