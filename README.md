# King of My Heart — Card Games 🃏❤️

A mobile-first, offline-ready (PWA), bilingual (**Hebrew RTL** & **English LTR**) card game rulebook, selector, live scorekeeper, and statistics tracker built for Noga & Roy.

## Features
- **9 Bilingual Starter Card Games** with scannable rules, player count slider, quick filter bar (`Favorites`, `Short`, `Speed`, `Strategy`), and **Surprise Me** randomizer.
- **Per-Game `HE` / `EN` Toggle** inside expanded cards + automatic online Hebrew-to-English translation when adding new games.
- **Live Scorekeeper** for **Yaniv** (with Assaf +30 & 100+ tracking) and **Betting / Oh Hell** (2→7→1 rounds, bid conflict warning, `2y + 10` / `-2` scoring) with automatic screen Wake Lock.
- **Full-Screen Special Cards Cheat Sheet** for **Cabo** & **Slap** (also keeps the screen awake on the table).
- **Local-First Statistics Dashboard** with Most Played donut chart, filterable Top Winners bar chart, Win Rate %, streaks, neglected game, optional match notes, and a hidden Noga vs. Roy head-to-head card.
- **7 Dynamic Dark & Light Themes**, interactive 10-step Spotlight Onboarding Tour, JSON backup/restore, and full offline PWA support.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

The production output in `dist/` uses relative paths (`base: './'`) and is ready for **GitHub Pages**, **Vercel**, or **Netlify**.
