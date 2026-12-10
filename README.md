# SpyroSoft frontend

Frontend of a web app for electric car drivers in Great Britain: energy mix forecast,
the cleanest charging window and charger reservations.

Backend repository: https://github.com/Dysky2/SpyroSoft_backend

## Running

Requirements: Node.js 20+ and a running backend.

```bash
npm install
cp .env.example .env    # optional: set BACKEND_URL if the backend is not on localhost:8080
npm run dev             # http://localhost:5173
```

| Command | What |
|---------|------|
| `npm run dev` | development server |
| `npm run build` | type check and production build to `dist/` |
| `npm run lint` | oxlint |

## Decisions

### Libraries

- **React 19 + TypeScript (strict) + Vite.** Fast development server and build, types catch
  mismatches with the backend API early.
- **Mantine** for UI components. One library gives cards, forms, modals, notifications,
  date pickers (`@mantine/dates`), charts (`@mantine/charts`, built on Recharts) and dark mode,
  so the app looks consistent without writing much CSS. Alternatives: Tailwind (more work, every
  component written by hand) and MUI (heavier, more configuration).
- **FullCalendar** (`@fullcalendar/react`) for the reservation calendar. Its week view with hours
  shows booked slots out of the box and works on phones. Writing my own week grid would mean more
  code and more chances for time zone bugs.
- **TanStack Query** for data from the API. It handles loading and error states, caching and
  refreshing (e.g. the reservation list after creating or cancelling one), which would otherwise
  be repeated by hand in every view.

### API address

- **The app always calls relative `/api/...` URLs; there is no API URL baked into the build.**
  In development the Vite dev server proxies `/api` to the backend (`BACKEND_URL` in `.env`).
  In production a reverse proxy serves the frontend and `/api` on one domain.
  The browser always sees a single origin, so there is no CORS setup and the backend's `HttpOnly`
  `client_id` cookie works without `credentials: "include"`. The same build runs in every
  environment. Alternative: a `VITE_API_URL` variable, rejected because it is fixed at build time
  and would require CORS with credentials.
