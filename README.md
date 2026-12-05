# Library Seat Booking — WeChat Mini Program

A library seat reservation system built as a **WeChat Mini Program**, with an optional WeChat Cloud Development backend.

## Features

- **Login** with student ID + name (stored locally)
- **Seat map booking**: 3 floors, 5 areas, 110 seats; three time slots per day (08:00–12:00 / 13:00–17:00 / 18:00–22:00); bookable up to 3 days ahead
- **Conflict protection**: the same seat cannot be double-booked for the same day and time slot
- **My bookings**: view and cancel; past bookings are automatically marked completed
- **Admin panel** (password protected): overview of all bookings
- Demo data is seeded on first launch so the seat map is explorable immediately

## Architecture

- Front end: native Mini Program pages (`pages/index`, `pages/seat`, `pages/mine`, `pages/admin`)
- `utils/config.js` — floors, areas, seats and time slots are data-driven; adjust the layout by editing config only
- `utils/store.js` — local-storage data layer used by default, so the app runs with zero backend setup
- `cloudfunctions/` — optional cloud backend: `bookSeat` checks conflicts in the cloud database before writing; `initData` seeds demo data. Set `CLOUD_ENV_ID` in `utils/config.js` to switch from local mode to cloud mode

## Quick start

1. Install WeChat DevTools.
2. Import this folder as a Mini Program project (a test AppID works).
3. Compile and preview — no backend configuration is needed in local mode.

## Notes

- The seat layout and time slots are defaults for demonstration; change them in `utils/config.js` to match a real library.
