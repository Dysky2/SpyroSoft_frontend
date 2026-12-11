# SpyroSoft frontend

[![CI](https://github.com/Dysky2/SpyroSoft_frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Dysky2/SpyroSoft_frontend/actions/workflows/ci.yml)

Frontend of a web app for electric car drivers in Great Britain: energy mix forecast,
the cleanest charging window and charger reservations.

Live app: http://51.68.140.22:10392

Backend repository: https://github.com/Dysky2/SpyroSoft_backend

## Features

The app has three tabs (the active one is kept in the URL: `#mix`, `#window`, `#reservations`):

- **Energy mix:** the average share of each energy source and the total clean energy share
  for today, tomorrow and the day after tomorrow, as a stacked chart and a table.
- **Charging window:** pick 1–6 hours and see the cleanest time to charge in the next 48 hours:
  start, end and the average clean energy share. One click opens the booking form for it.
- **Reservations:** book one of the chargers for 1–6 hours, see upcoming and past reservations,
  cancel one, add it to your calendar, and check a week calendar of booked slots per charger.

All times are shown in UK time. Errors from the backend are shown as plain-language messages.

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
| `npm test` | tests (Vitest), no backend needed |

### Project structure

| Folder | What |
|--------|------|
| `src/api/` | the only place that calls the backend: types matching the API contract, `fetch` wrapper, error messages |
| `src/views/` | one view per tab and its parts (form, list, calendar) |
| `src/lib/` | plain functions without React: time formatting and conversion, form validation, `.ics` file |
| `src/components/` | shared loading, empty and error states |
| `src/test/` | test setup: MSW server and a render helper with all providers |

### Docker

The image (`ghcr.io/dysky2/spyrosoft_frontend`) is nginx serving the production build. It also
forwards `/api` to the backend given in `BACKEND_URL` (default `http://dysky_spyrosoft_backend:8080`,
the backend service in the same Docker Compose network).

```bash
docker build -t spyrosoft_frontend .
docker run -p 10392:80 -e BACKEND_URL=http://<backend-ip>:<port> spyrosoft_frontend
```

After lint and tests pass on `main`, GitHub Actions builds the image and pushes it to GHCR
(`latest` and the commit SHA). The server only pulls it: `docker compose pull && docker compose up -d`.

## Extras

Beyond the task requirements:

- **"Book this window".** The charging window result has a button that opens the reservation form
  with the window's date, start time and charging time already filled in; only the charger is left
  to choose. Finding the cleanest time and booking it are one flow, not two separate pages.
- **Add to calendar (.ics).** Every upcoming reservation can be downloaded as an iCalendar file
  that Google Calendar, Apple Calendar and Outlook import. The file is built in the browser
  (`src/lib/ics.ts`, no library: the format is a few lines of text). The reservation id is the
  event's UID, so importing it twice does not create a duplicate.
- **Light / dark mode switch** in the header. The app starts with the system setting and remembers
  a manual choice. Chart colours were validated for both modes.
- **Layout for phones and desktops.** Day cards and form fields go from one column on a phone to
  two or three on wider screens, and the booking calendar shows 3 days instead of a week on a phone.

## Tests

**What matters most and why:** the calculations live in the backend, so the frontend's risk is in
showing and sending data correctly. I test first:

1. **Time handling.** The app shows UK time but the backend works in UTC. A one-hour mistake
   (summer time, the clock change day) would book the wrong slot without any visible error.
2. **The reservation form**, because it is the only place that writes data: validation, the exact
   JSON sent to the backend, and the conflict message when a slot is taken.
3. **Error messages.** The user must get a clear message for every backend error code,
   not a raw error.

Views that only display data (charts, tables) are checked by hand in the browser: a test would
mostly repeat the markup.

- `src/lib/*.test.ts`: formatting of dates, times and percentages in UK time (also summer time and
  the clock change day), converting the form's UK time to UTC, form validation, splitting
  reservations into upcoming and history.
- `src/lib/ics.test.ts`: the calendar file (UTC times, escaping, CRLF line endings).
- `src/api/api.test.ts`: turning backend errors into `ApiError` codes and user-facing messages.
- `src/views/ReservationForm.test.tsx`: the reservation form as a user sees it: missing fields,
  a successful booking (checks the exact JSON sent to the backend), booking a charging window
  that filled the form in, and the 409 conflict message.

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, lint, tests and build on every push
and pull request.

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

- **Vitest + React Testing Library + MSW for tests.** Vitest reuses the Vite config, so tests need
  no separate build setup. Testing Library drives components the way a user does (by labels and
  roles, not by internal state). MSW mocks the backend at the network level, so the real `fetch`
  code in `src/api/` runs in tests too. Tests check the most important logic (time zones,
  validation, error messages) and the reservation form, not every view: the views mostly display
  data, and a test for each would cost more than it protects.

### Look and charts

- **One accent colour (green, as in clean energy), the rest neutral**, Inter font and one card style,
  all set once in `theme.ts`. The app should be clear first, decorative second.
- **Chart colours were checked for colour blindness**, not picked by eye: each pair of neighbouring
  segments in the stacked chart stays distinguishable for protanopia and deuteranopia, in light
  and dark mode separately (each mode has its own shades in `styles.css`).
- **Coal, imports and "other" share one grey series in the chart.** Nine colours cannot all be told
  apart, and these three are small and not clean. The table under the chart still lists all nine
  sources, so no number is hidden, and the table does not rely on colour at all.
- **A big number instead of a ring chart** for the daily clean energy share: one value reads best as
  text; a ring would add decoration without information.

### Charging window

- **All times are shown in UK time (`Europe/London`), not in the browser's time zone.** The grid
  data and the "today / tomorrow" days are British, and so are the users. A visitor abroad sees
  the same hours as the chargers' clocks, and the result card says so.
- **Charging time is picked with six buttons (1–6 h), and the result loads right away.** There is
  no form or submit button, because only six values are valid: nothing can be entered wrong.

### Reservation form

- **Date and start time are entered in UK time** and converted to UTC before sending
  (`dayjs` with the `timezone` plugin, so clock change days are handled). This matches how every
  other time in the app is shown.
- **The start time is a list of half-hour slots** (`00:00`, `00:30`, …), because the backend only
  accepts starts on the hour or half past. Slots already in the past are disabled for today, so the
  most common mistake cannot be made at all.
- **The form checks what it can before sending** (charger, date and time chosen, start not in the
  past), but the backend stays the source of truth: a booked slot is only known there, and its
  `RESERVATION_CONFLICT` error is shown in the form as a readable message.

### My reservations

- **Two lists: upcoming and history.** Upcoming means active and not yet ended, soonest first;
  an ongoing reservation is there too (marked "In progress"), because the backend still allows
  cancelling it. History holds cancelled and finished ones, latest first.
- **Cancelling asks for confirmation** in a dialog, because it cannot be undone.
- **After a cancel the list is reloaded from the backend, also when the cancel failed.** An error
  such as "already finished" means the list on screen is out of date, so it is refreshed instead of
  being patched by hand.

### Booking calendar

- **A week view of one charger at a time** (three days on phones). Booked slots only make sense per
  charger, and a full week of hours does not fit on a narrow screen.
- **Only the visible range is loaded** (`from`/`to` of the current week), so moving between weeks
  asks the backend for just that week.
- **The calendar runs in UK time** (`timeZone: 'Europe/London'`, supported by FullCalendar 7 without
  extra plugins), like the rest of the app.
- **Own reservations are green, other people's grey**, with a legend above. The backend only says
  `mine: true/false`, never who booked a slot, so nothing private leaks to other users.

### Loading, empty and error states

- **Skeletons where the shape is known** (energy mix, charging window), so the page does not jump
  when data arrives; a small spinner elsewhere.
- **Every failed request shows a readable message and a "Try again" button.** Most failures are
  temporary (server unreachable, forecast unavailable), so the user can retry without reloading
  the page. Requests are also retried once automatically before the error is shown.
- **Empty lists say what to do next** (e.g. "Book a charger above") instead of showing nothing.

### API address

- **The app always calls relative `/api/...` URLs; there is no API URL baked into the build.**
  In development the Vite dev server proxies `/api` to the backend (`BACKEND_URL` in `.env`).
  In production the frontend's nginx serves the app and `/api` on one address.
  The browser always sees a single origin, so there is no CORS setup and the backend's `HttpOnly`
  `client_id` cookie works without `credentials: "include"`. The same build runs in every
  environment. Alternative: a `VITE_API_URL` variable, rejected because it is fixed at build time
  and would require CORS with credentials.
- **In production the frontend's nginx forwards `/api` to the backend**, just like the Vite proxy
  in development. The frontend container works on its own (one port, one origin), so the backend
  does not need a public port. An HTTPS proxy, if added later, would need only one rule. The backend address is an environment variable, so the
  same image runs anywhere.
