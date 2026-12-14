# AGENTS.md

RecordApp is a Binance P2P rate dashboard: an Express backend that scrapes P2P ads into Postgres, and a React/Vite frontend that reads those rates. The two packages are independent; run installs and commands from their own directories.

## Commands

```bash
# backend (no hot reload — restart after edits)
cd backend && npm install && npm run dev   # node src/index.js

# frontend
cd frontend && npm install && npm run dev
cd frontend && npm run lint                # only static check; no typecheck
cd frontend && npm run build
```

There is no test suite, and `backend npm test` intentionally exits 1. `backend/src/test.js` is a standalone probe (`node src/test.js`), not a test runner, and duplicates older logic — the live implementation is `src/services/binanceService.js`.

## Backend (`backend/`)

- Entry: `src/index.js`. Mounts `/prices` (rates) and `/api` (auth). On boot `initDB()` creates `prices_by_fiat` and `users` with `CREATE TABLE IF NOT EXISTS`; there are no migrations, so schema changes must be edited in `src/models/Price.js` / `src/models/User.js` and applied manually to existing DBs.
- Uses raw `pg` queries via `src/config/db.js`. `sequelize`/`pg-hstore` are installed but only referenced in commented-out code — do not introduce ORM code without an explicit decision.
- Price flow: `GET /prices/update` scrapes all fiats, `GET /prices/update/:fiat` scrapes one, both upsert into the DB; `GET /prices[/:fiat]` only reads the DB. These update endpoints are side-effectful GETs.
- Scraping lives in `src/services/` (`fetchAds` → `selectPrice` → `transform`, orchestrated by `binanceService.js`). BRL comes from Frankfurter instead of Binance. `PAN`/`ECU` reuse `USD` prices but have their own payment filters/minimums. All fiat lists, minimums, and payment filters are duplicated constants in that file.
- Auth: `POST /api/auth/google` verifies a Google ID token, creates/updates the user, and returns a 1-hour app JWT. Admin emails are hardcoded in `src/controllers/userController.js`. `src/middleware/adminOnly.js` exists but is **not mounted on any route** — protect new admin endpoints explicitly.
- Env: `dotenv` loads from the process cwd, so start from `backend/`. Required: `POSTGRES_{HOST,USER,PASSWORD,DATABASE,PORT}`, `PORT`, `FRONTEND_URL` (CORS origin), `API_URL` (Binance P2P endpoint), `GOOGLE_CLIENT_ID`, `JWT_SECRET`.
- Setting `DATABASE_URL` switches the pool to production mode with SSL (Neon); otherwise local `POSTGRES_*` values are used. `backend/vercel.json` deploys the whole app as one serverless function.

## Frontend (`frontend/`)

- Entry: `src/main.jsx` → `src/App.jsx`. React 19 + React Router 7 + Vite 7, Tailwind 3 (note `postcss.config.cjs` is CommonJS while the rest is ESM).
- `src/context/CurrencyProvider.jsx` is the data/auth hub: fetches DB prices, converts backend snake_case (`buy_price`, `sell_price`, `buy_methods`, `sell_methods`) to camelCase, computes spread, and sorts by a hardcoded fiat order. Extend that order and `binanceService.js`'s list together when adding a currency.
- URLs are absolute env values, with no Vite proxy: `VITE_API_URL` (update endpoint, e.g. `/prices/update`), `VITE_URLDB` (read endpoint, e.g. `/prices`), `VITE_BASE_URL` (backend origin used for `/api/auth/google`), `VITE_GOOGLE_CLIENT_ID`.
- Login stores `jwt`, `role`, and profile fields in `localStorage`; `PrivateRoute` is the only role gate. The Google client secret is not needed in the frontend (any `VITE_*` value is bundled publicly).

## Repo conventions

- `backend/.env` and `frontend/.env` are gitignored; never commit real credentials.
- Code, comments, and UI copy are in Spanish; keep that convention in user-facing strings.
- Branch names in use: `main`, `dev`, `backend`, `frontend`, `CurrencyTable`. Work has historically merged feature branches into `dev`/`main` via PRs; there is no CI or pre-commit config, so run lint/build manually.
