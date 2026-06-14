# WorldCup-Scores

A premium, mobile-first **Progressive Web App** showing a **live World Cup scoreboard** — installable to the iPhone Home Screen from Safari and feeling like a native iOS app.

## ✨ Features

- **Live scoreboard** with glassmorphism cards, bold scores and team flags.
- **Real live data** — pulled directly from ESPN's public, key-less, CORS-enabled scoreboard API. No backend, no API key, no cost.
- **Live indicators** — pulsating `LIVE` badge, neon-green scores and a live game clock for in-play matches.
- **Real-time updates** — the app polls the live feed every 15s while a match is in play (60s otherwise), and refreshes on tab focus / network reconnect.
- **Search** by team name and **filter** by status (Live / Upcoming / Completed) and stage (Group Stage, Round of 16, …).
- **Offline / failure fallback** — if the live feed can't be reached, the app keeps the last good data on screen, or shows a labelled demo set that animates so the UI is never empty.
- **PWA + iOS native feel** — `standalone` display, Apple meta tags, safe-area insets for the notch, and a service worker that caches the UI shell for instant/offline loads.

## 📁 Files

| File | Purpose |
|------|---------|
| `index.html` | Full UI, Tailwind config (via CDN) and all app logic. |
| `manifest.json` | PWA manifest (`standalone`, theme colors, icons). |
| `sw.js` | Service worker — caches the shell, always fetches live scores from the network. |

## ▶️ Run it

Service workers require `https://` or `localhost`, so serve the folder (don't just open the file):

```bash
# any static server works
python3 -m http.server 8080
# then open http://localhost:8080
```

### Add to iPhone Home Screen
Open the URL in **Safari** → Share → **Add to Home Screen**. Launch it from the icon and it runs full-screen with no address bar.

## ⚙️ Configuration

In `index.html` you can swap the data source by changing the league slug:

```js
const LEAGUE = 'fifa.world';                 // FIFA World Cup
// fifa.wwc → Women's World Cup · uefa.euro → Euros · fifa.worldq.* → qualifiers
const DATE_RANGE = '20260601-20260731';      // tournament window (YYYYMMDD-YYYYMMDD)
```

> Data is provided by ESPN's public endpoints and is used here for a non-commercial demo.
