# Cricket App Backend (Node.js / Express)

Ball-by-ball scores, stats, and tournament data — **no live video streaming** (that requires a broadcast license you don't have, and would get your app pulled + you legally exposed).

## What this does

- Wraps [CricketData.org](https://cricketdata.org/) (free tier: ~100 requests/day)
- Caches responses in memory so your app can serve unlimited users without exceeding that quota:
  - Live match data: cached 30 seconds
  - Series/tournament data: cached 30 minutes
  - Player stats: cached 6 hours
- Exposes a clean REST API for your website + mobile app to consume

## Setup (all free)

1. **Get a free API key**
   Go to https://cricketdata.org/, register, verify your email, copy your API key from the dashboard.

2. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure your API key**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and paste your real key in place of `your_api_key_here`.

4. **Run it**
   ```bash
   npm run dev
   ```
   Server starts at `http://localhost:4000`.

## API Endpoints

| Endpoint | Description |
|---|---|
| `GET /api/cricket/live` | All current/live/recent matches |
| `GET /api/cricket/match/:id` | Match summary + scorecard |
| `GET /api/cricket/match/:id/scorecard` | Ball-by-ball detail |
| `GET /api/cricket/series` | List of tournaments/series |
| `GET /api/cricket/series/:id` | Points table, squads, matches for one tournament |
| `GET /api/cricket/players/search?name=babar` | Search players by name |
| `GET /api/cricket/players/:id` | Player profile + career stats |

Test it locally, e.g.:
```bash
curl http://localhost:4000/api/cricket/live
```

## Important: about the free API quota

100 requests/day is tight. The caching in this project means:
- Your server hits CricketData's API on a schedule (max once every 30s for live data), **not** once per user request.
- 1,000 users refreshing their app constantly still only costs you the same handful of upstream API calls.

If you outgrow 100 req/day (i.e., you get real traffic — good problem to have), CricketData's paid tier starts around $5.99/month for a much higher quota. At that point ad revenue should already be covering it.

## Free hosting for this backend

- **Render.com** (free web service tier) or **Railway.app** (free trial credits) both work well for a small Express app like this.
- Set the `CRICKET_API_KEY` environment variable in their dashboard — never commit your `.env` file.

## Next steps

1. Deploy this backend somewhere free (Render/Railway)
2. Build the frontend website that consumes these endpoints
3. Wrap the website with Capacitor to produce an Android app
4. Add Google AdMob for monetization
5. Publish to Play Store ($25 one-time Google fee)
