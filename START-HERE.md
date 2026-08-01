# Noah's Mom Homemade — how to run locally

⚠️ VS Code er "Live Server" (Go Live) diye ei website cholbe na.
Live Server sudhu plain HTML file kholte pare. Eta ekta React + Vite app,
tai eta ke build/run korte hoy.

## Steps (VS Code Terminal e — Ctrl + `)

1. Node.js install koro (LTS): https://nodejs.org
2. Ei folder e terminal khulo, tarpor:

```bash
npm install
npm run dev
```

3. Terminal e je URL dekhabe (usually http://localhost:8080) — oita browser e kholo.

Edit korle page automatically refresh hobe (Live Server-er motoi, kintu better).

## Useful commands
- `npm run dev`     → development server
- `npm run build`   → production build
- `npm run lint`    → code check

## Structure
- `src/routes/`            → pages (home, products, cart, checkout, admin)
- `src/components/store/`  → storefront UI
- `src/components/ui/`     → shadcn/ui components
- `src/lib/`               → cart, queries, types, currency helpers
- `src/styles.css`         → theme colors + fonts
- `public/images/`         → product & hero images
- `.env`                   → backend keys (already filled in)
