# Soccer Trainer (Web)

Personal web app for family sprint training: age-based sessions, live/manual timing, progress charts, and speed insights (kph/mph + encouraging age-group guide).

## What’s included

- **Family athletes** on one personal workspace (this browser)
- **Sprint module** — prescribed sessions by age + competition level
- **Live timer** with rest countdown, undo, delete mistakes
- **Manual entry** — prescribed or fully custom distances/reps
- **Progress** — charts, personal bests, session history
- **Speed insights** — kph & mph + rough age-group rank + encouragement
- **Settings** — backup/export JSON, import, reset

Modular training hub still reserves slots for agility / endurance / skills later.

## Personal now → share later

| Now | Later (optional) |
|-----|------------------|
| Data stays in **this browser** (`localStorage`) | Optional accounts + cloud sync |
| Family = profiles on one device | Invite family/coach |
| Backup via download JSON | Multi-device automatic backup |

Records already carry an optional `ownerUserId` so multi-user can plug in without rewriting training logic.

## Run locally

```bash
npm install
npm run dev
```

Open **http://localhost:5173** (phone on same Wi‑Fi can use your PC’s LAN address shown in the terminal).

## Use at the park

1. Open the site on your phone browser (local network while developing, or a hosted URL when you deploy).
2. Add a home-screen bookmark for quick access.
3. Times save in the phone browser — no computer needed once the page is loaded (offline full PWA can be added later).

## Deploy (Vercel + GitHub)

This is a Vite static site. **Training data stays in each phone/browser** (`localStorage`). The live site is just the app — it does not store your family times on the server.

### Fastest path (Vercel dashboard)

1. Put this project on GitHub (new repository, upload or `git push`).
2. Go to [vercel.com](https://vercel.com) → **Add New…** → **Project** → import that GitHub repo.
3. Leave defaults (Framework: Vite, Output: `dist`) → **Deploy**.
4. Use the `*.vercel.app` URL on phones. Bookmark it to the home screen.

`vercel.json` already rewrites routes so `/athletes/add`, `/endurance`, etc. work on refresh.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run typecheck` | TypeScript check |

## Legacy mobile prototype

The earlier Expo app is archived under `_legacy_expo/` for reference.
