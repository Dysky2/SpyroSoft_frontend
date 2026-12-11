# SpyroSoft frontend

[![CI](https://github.com/Dysky2/SpyroSoft_frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Dysky2/SpyroSoft_frontend/actions/workflows/ci.yml)

Frontend of a web app for electric car drivers in Great Britain: energy mix forecast,
the cleanest charging window and charger reservations.

Live app: http://51.68.140.22:10392

Backend repository: https://github.com/Dysky2/SpyroSoft_backend

## Features

Three tabs (the active one is kept in the URL: `#mix`, `#window`, `#reservations`):

- **Energy mix:** share of each source and of clean energy for today, tomorrow and the day after,
  as a stacked chart and a table, with the cleanest day marked.
- **Charging window:** pick 1–6 hours and get the cleanest start, end and clean energy share
  in the next 48 hours.
- **Reservations:** book a charger, see and cancel your reservations, and check a calendar
  of booked slots.

All times are shown in UK time. Backend errors are shown as plain-language messages.

## Running

Requirements: Node.js 20+ and a running backend.

```bash
npm install
cp .env.example .env    # optional: set BACKEND_URL if the backend is not on localhost:8080
npm run dev             # http://localhost:5173
```

Other commands: `npm run build`, `npm run lint` (oxlint), `npm test` (Vitest, no backend needed).

Code: `src/api/` is the only place that calls the backend, `src/views/` has one view per tab,
`src/lib/` holds plain functions (time conversion, validation, `.ics`), `src/components/` shared states.

**Docker:** the image (`ghcr.io/dysky2/spyrosoft_frontend`) is nginx serving the build and forwarding
`/api` to `BACKEND_URL` (default `http://dysky_spyrosoft_backend:8080`). CI builds it after green
tests on `main`; the server only pulls it.

## Extras

- **"Book this window":** one click from the charging window result opens the reservation form
  already filled in; only the charger is left to choose.
- **Add to calendar (.ics)** for every upcoming reservation, built in the browser without a library.
- **Light / dark mode switch**, starting from the system setting.
- **Layout for phones and desktops:** one column on a phone, a 3-day calendar instead of a week.

## Tests

The calculations live in the backend, so the frontend's risk is in showing and sending data
correctly. I test first: **time handling** (UK time ↔ UTC, a one-hour mistake would book the wrong
slot), **the reservation form** (the only place that writes data, including the 409 conflict message)
and **error messages** for every backend code. Views that only display data are checked by hand.

Stack: Vitest, React Testing Library (tests act like a user) and MSW (mocks the backend at the
network level, so the real `src/api/` code runs). CI runs lint, tests and build on every push.

## Decisions

- **Mantine** for components, forms, dates, charts and dark mode in one library, so the app looks
  consistent with little CSS. **TanStack Query** for loading, errors and refreshing data.
  **FullCalendar** for the calendar instead of writing a week grid by hand.
- **Everything in UK time**, not the browser's zone: the grid data, the days and the users are British.
  The form converts UK time to UTC before sending, also on clock change days.
- **Mistakes are prevented, not only reported:** charging time is six buttons, start times are
  half-hour slots, past slots are disabled. A taken slot is only known by the backend, so its
  error is shown in the form.
- **Charts:** one green accent, colours checked for colour blindness in both modes; coal, imports and
  "other" share one grey series, but the table lists all nine sources.
- **The calendar shows one charger at a time**, loads only the visible week, and marks own slots green
  and others grey. The backend never says who booked a slot.
- **Every error has a "Try again" button**, cancelling asks for confirmation, and after a cancel
  the list is reloaded from the backend.
- **Relative `/api` URLs, no API address in the build.** Vite proxies `/api` in development and the
  image's nginx does it in production, so the browser sees one origin: no CORS and the `HttpOnly`
  cookie just works. Alternative: `VITE_API_URL`, rejected because it is fixed at build time.
- **Hosted on my own VPS together with the backend and the database**, see the backend README.
