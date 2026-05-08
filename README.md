# Orbital Pulse Dashboard

Orbital Pulse is a React + Vite dashboard for an assignment that combines three features in one responsive interface:

- Live International Space Station tracking
- Current news coverage with caching and filters
- A floating AI chatbot restricted to current dashboard data only

## Features

- ISS position refresh every 15 seconds
- Manual ISS refresh with toast feedback
- Reverse geocoded location name with safe fallback to `Over ocean / remote region`
- Haversine-based ISS speed calculation
- Last 15 ISS positions rendered on a Leaflet map with trajectory polyline
- Last 30 speed measurements rendered in a Recharts line chart
- People-in-space panel from the `astros.json` endpoint
- News cards across Science, Technology, Space, World, and Business
- Search, sort, category filtering, and category-specific refresh actions
- `localStorage` news cache with a 15-minute validity window
- News fallback demo dataset when the primary provider is unavailable
- Floating chatbot with typing indicator, local message persistence, and clear chat action
- Light and dark themes persisted in `localStorage`
- Toast notifications for refreshes, cache usage, errors, and chat clearing

## APIs Used

### ISS APIs

- `http://api.open-notify.org/iss-now.json`
- `http://api.open-notify.org/astros.json`

### Reverse Geocoding

- `https://nominatim.openstreetmap.org/reverse?format=json&lat={LAT}&lon={LON}`

### News

- Primary provider: `https://newsapi.org/`
- Secondary provider: `https://api.worldnewsapi.com/search-news`
- Assignment reference fallback note: EventRegistry can be added inside the shared server handler as a secondary provider if separate credentials are supplied.
- Implemented runtime fallback: mock demo dataset when live news providers fail or no API key is present

### AI Chatbot

- Hugging Face Inference API
- Model: `mistralai/Mistral-7B-Instruct-v0.2`
- Runtime fallback: Hugging Face router chat completions when the legacy model endpoint is unavailable

## Environment Variables

Create a local `.env` file:

```env
VITE_NEWS_API_KEY=PASTE_NEWS_API_KEY_HERE
VITE_AI_TOKEN=PASTE_HUGGING_FACE_TOKEN_HERE
```

These values are intentionally not committed. The app uses proxy endpoints for external requests so the browser UI never prints or displays the keys.
The local Node proxy reads `.env`, `.env.local`, `.env.development`, and `.env.development.local`, so the same root-level Vite env files work during `npm run dev`.
`VITE_NEWS_API_KEY` supports a NewsAPI.org key first and then a World News API key through the server fallback path.
Optional: set `VITE_AI_MODEL` if you want to override the Hugging Face router fallback model.

## Setup

```bash
npm install
npm run dev
npm run build
```

### Local Development Notes

- `npm run dev` starts both the Vite frontend and a small local API proxy on port `8787`
- The proxy avoids mixed-content issues with the HTTP ISS endpoint and keeps the Hugging Face token out of the client UI logic

## Deployment On Vercel

The repository includes Vercel API functions under `api/` plus a `vercel.json` file for the Vite build output.

Commands:

```bash
npm i -g vercel
vercel login
vercel
vercel --prod
```

Configure these environment variables in the Vercel dashboard:

- `VITE_NEWS_API_KEY`
- `VITE_AI_TOKEN`

## Project Structure

```text
src/
  components/
    ISSMap.jsx
    ISSStats.jsx
    PeopleInSpace.jsx
    NewsDashboard.jsx
    NewsCard.jsx
    Chatbot.jsx
    SpeedChart.jsx
    NewsDistributionChart.jsx
    ThemeToggle.jsx
    Loader.jsx
    ErrorState.jsx
    ToastStack.jsx
  hooks/
    useISSData.js
    useNewsData.js
    useLocalStorage.js
  services/
    issService.js
    newsService.js
    aiService.js
    geoService.js
    request.js
  utils/
    haversine.js
    cache.js
    formatters.js
  App.jsx
  main.jsx
  index.css
api/
server/
```

## Security Reminder

Never commit `.env`.
