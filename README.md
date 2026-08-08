# Win Predict AI

React port of [win-predict-ai](https://github.com/onlyzoran/win-predict-ai) — tournament win probability explorer.

## Development

```bash
npm install
npm run dev
```

Data sources:

- **Manifest:** `VITE_LEAGUES_URL` (admin API, e.g. `http://202.71.15.138/api/leagues.json`)
- **Predictions:** `VITE_DATA_BASE_URL` ([win-predict-ai-data](https://github.com/onlyzoran/win-predict-ai-data) on GitHub Pages)

## Build

```bash
npm run build
npm run preview
```

Hosted on the VPS at `http://202.71.15.138/ai-win-predict/`. See [deploy/README.md](deploy/README.md) for Nginx, secrets, and the release pipeline.
