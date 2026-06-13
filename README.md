# Digiguessr

A daily Digimon guessing game built with [Next.js](https://nextjs.org). Each day brings a new puzzle in two modes—guess the answer in as few tries as you can.

## Game modes

### Classic

Type a Digimon name and get feedback on every guess across:

- Digimon (portrait)
- Generation
- Attribute
- Type
- Base Personality
- Traits

Green means an exact match, orange a partial match, and red no overlap. Wrong generation guesses may show an arrow if the answer is higher or lower on the evolution line. Bonus clues unlock as you play.

### Digivolution Path

One mystery Digimon hides in the daily evolution tree. The panel shows what it can evolve into above and what it can evolve from below. Guess result cards are:

- **Green** — correct
- **Red** — incorrect
- **Yellow** — a different Digimon with the same `evolves from` and `evolves to` lists as the answer

Silhouette and first-letter clues unlock on the mystery node over time.

## Daily puzzles

- A new puzzle arrives each day at **midnight Mountain Time (MDT)**.
- **Classic** and **Digivolution Path** each get their own daily target.
- Stats (players, attempts, average guesses) are tracked per mode for the daily puzzle.

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other scripts

```bash
npm run build      # production build
npm run start      # run production server
npm run lint       # ESLint

npm run download-images   # fetch Digimon portraits
npm run scrape-digimon    # refresh data from Grindosaur
npm run silhouette        # generate silhouette images
```

## Project structure

| Path | Description |
|------|-------------|
| `app/(game)/` | Home, Classic, and Digivolution Path routes |
| `components/` | UI, game panels, modals |
| `data/digimon.json` | Digimon roster and game data |
| `lib/` | Game logic, stats, daily answer selection |
| `public/images/` | Portraits, silhouettes, UI assets |
| `app/api/stats/classic/` | Daily stats API |

## Deployment notes

Daily stats need durable storage on serverless hosts like Vercel. Locally, stats are saved to `data/daily-classic-stats.json`. In production, stats use **Upstash Redis** when these env vars are set:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

### Vercel setup

1. Open your Vercel project → **Storage** → **Create Database** → choose **Upstash Redis** (or add it from the [Vercel Marketplace](https://vercel.com/marketplace?category=storage&search=redis)).
2. Connect the database to your project. Vercel injects the `UPSTASH_REDIS_REST_*` variables automatically.
3. Redeploy.

Without Redis configured on Vercel, the stats API runs but counts reset on every request because the server filesystem is ephemeral.

Stats use a random `localStorage` player ID in the browser—no login required.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router)
- [React](https://react.dev) 19
- [Tailwind CSS](https://tailwindcss.com) 4
- TypeScript

## Attribution

**Digiguessr** is a fan-made project with no official ties to Bandai, Bandai Namco, or Toei Animation. Digimon names, characters, and artwork are trademarks and/or copyrights of their respective owners. None of those companies endorse or sponsor this project.

- **Background image:** [Digimon Epic Clash 4K Ultra HD Wallpaper](https://wall.alphacoders.com/big.php?i=487460) by jhim
- **Game data:** [Grindosaur — Digimon Story Time Stranger Wiki](https://www.grindosaur.com/en/games/digimon-story-time-stranger)

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js deployment guide](https://nextjs.org/docs/app/building-your-application/deploying)
