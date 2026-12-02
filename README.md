# Splits

**Live app: [LIVE_URL](LIVE_URL)**

Splits is a season tracker for track and field athletes. You log your marks from each meet, and Splits keeps your personal record, charts your progress through the season and shows the weather on meet day. It is built for college and high school athletes who want one place to see how their season is going instead of digging through results sites.

![Splits showing the 100m page with the personal record, meet-day weather, season chart and results](docs/screenshot.png)

## Run it locally

You need [Node.js](https://nodejs.org/) 18 or newer.

```
git clone https://github.com/ShadrachN/the-Split.git
cd the-Split
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## API

Splits gets meet-day weather from **NOAA**, the U.S. government agency behind the National Weather Service. No API key or account is needed, so there is nothing to set up.

1. **Open-Meteo Geocoding API** turns the meet's city and state (like "Greenville, SC") into latitude and longitude. The form asks for the state so the app finds the right Greenville.
2. **NOAA NCEI Access Data Service** (`daily-summaries` dataset, from the Global Historical Climatology Network) returns the official readings for that day from weather stations within about 20 miles. Splits uses the closest station for temperature and rain, and the closest station with a wind gauge (usually an airport) for wind. The card says which station it used and how far away it is.
3. **Backup:** NOAA posts station readings a few days after the fact, and only covers places with stations. When it has nothing for that day, Splits uses an [Open-Meteo](https://open-meteo.com/) weather model estimate for the exact spot instead, and the card is labelled "Estimate" rather than "Recorded".

Browsers block a website from calling NOAA's servers directly, so requests go to `/noaa/...` on Splits itself. `vercel.json` forwards those to `www.ncei.noaa.gov` on the live site, and `vite.config.js` does the same during `npm run dev`.

The wind is the day's average and fastest 2-minute wind at the station, not the official race wind gauge. The code is in `src/weather.js`, and the card (with its loading and error states) is `src/components/MeetWeather.jsx`. NOAA data is public domain. Open-Meteo data is CC BY 4.0.

Your results and saved links are kept in your browser's localStorage, so they stay after a refresh but don't move between devices.

## Sign up and sign in

Accounts are optional, so anyone can open the app and use it as a guest. Signing up with a name, email and password gives you your own results, separate from anyone else who uses Splits on the same device.

Accounts are stored in the browser only (`src/accounts.js`). The password itself is never saved: Splits keeps a random salt and a SHA-256 hash of the salt plus the password, and compares hashes when you sign in. This keeps athletes apart on a shared device, but it is not real server-side security, and an account doesn't carry over to another device.

## Screens

| Screen | Route | File |
|---|---|---|
| Home (pick an event) | `/` | `src/pages/HomePage.jsx` |
| Event (PR, weather, chart, results) | `/events/:eventId` | `src/pages/EventPage.jsx` |
| Log a result (form) | `/events/:eventId/log` | `src/pages/LogResultPage.jsx` |
| Result saved (new PR or not, meet weather) | `/events/:eventId/saved` | `src/pages/ResultSavedPage.jsx` |
| Official results links | `/links` | `src/pages/LinksPage.jsx` |
| Sign up (optional) | `/sign-up` | `src/pages/SignUpPage.jsx` |
| Sign in (optional) | `/sign-in` | `src/pages/SignInPage.jsx` |
| Not found | `*` | `src/pages/NotFoundPage.jsx` |

`vercel.json` sends every address to `index.html`, so any route works when typed straight into the address bar.

## What I would build next

- Move accounts to a real backend (for example Firebase Auth and a database), so sign-in is secure and results sync between a phone and a laptop.
- A coach view that shows a whole team's PRs and progress at once.
- Importing results straight from a TFRRS or Athletic.net profile link instead of typing them in.

## AI use acknowledgement

I used Claude (Anthropic's AI assistant) throughout this project.

- **Milestone 2:** Claude helped set up the project, review it against the rubric, and write the design document and change note. It also helped simplify the code: shared state moved from React Context into `App.jsx`, small wrapper components were folded into the pages, the helper files were merged into `data.js`, and the CSS was combined into one file.
- **Milestone 3:** Claude checked the app against the Milestone 3 requirements and drafted these changes, which I reviewed before using:
  - the meet-day weather feature using NOAA station data with an Open-Meteo backup (`src/weather.js`, `src/components/MeetWeather.jsx`, the `/noaa` forwarding in `vercel.json` and `vite.config.js`) and the City field on the form
  - saving results and links in localStorage
  - the animations and the reduced-motion setting
  - the optional sign up and sign in pages (`src/pages/SignUpPage.jsx`, `src/pages/SignInPage.jsx`, `src/accounts.js`) that keep each athlete's results separate
  - the accessibility pass (focus on the first error, linked error messages, focus rings, skip link, chart description, page titles)
  - `vercel.json` and this README
- **What I changed:** [describe anything you changed or decided yourself, e.g. which API to use, wording, styling]

The track and field idea, the screens, the PR logic and the visual design are my own from Milestones 1 and 2.
