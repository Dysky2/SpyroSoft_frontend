# SpyroSoft frontend

Frontend of a web app for electric car drivers in Great Britain: energy mix forecast,
the cleanest charging window and charger reservations.

Backend repository: https://github.com/Dysky2/SpyroSoft_backend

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
