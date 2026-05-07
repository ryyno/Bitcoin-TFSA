# Bitcoin TFSA Impact Calculator

A web app that helps Canadians understand the tax-advantaged returns of holding Bitcoin in a Tax-Free Savings Account (TFSA).

## Stack

- **Next.js 16** — App Router, TypeScript
- **Tailwind CSS v4** — styling
- **Vercel** — hosting
- **Client-side only** — no backend; all calculations run in the browser

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

### Option A — GitHub integration (recommended)

1. Push this repo to GitHub
2. Go to vercel.com → New Project → import the repo
3. Vercel auto-detects Next.js — click Deploy

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

`vercel.json` is already configured.
