# 001 — Show Santa's route

**Part 4 · one session · split in Plan mode**

## User need

As a visitor, I want to open a small web app that shows Santa's start, end and stops on a world map and in a list, so I can understand the route and know where the data comes from.

## Starting state

- Card `000` is accepted and the app showing **Where's Santa?** exists at the repository root.
- The app is built with Node.js 22.12+, React and Vite.
- No route map, route loader or route contract is accepted yet.

**You may change:** everything at the repository root except `docs/`, `requirements/`, `roles/` and `solution/`. Record shared decisions and evidence in `FEATURES.md`.

## Shared decisions

- Use Leaflet/OpenStreetMap for the world map. The map needs no API key or account.
- Connect the route stops with a line and show one marker per stop.
- Use a fictional offline route containing a few stops of the team's choice.
- Represent a stop with `id`, `name`, `latitude`, `longitude` and `arrival` UTC milliseconds.

## About the data

- Google's route file is a static 2019 snapshot: [santa_en.json](https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b).
- The response shape is `{ destinations: [...] }`, with about 420 items.
- Read only `id`, `city`, `arrival`, `location.lat` and `location.lng`. Ignore all other fields.
- The first and last destinations are both Santa's Village. Drop the return so the end marker does not sit on the start.
- Fetch the route at runtime. Never copy it into the repository.
- Tests use synthetic data with the same `{ destinations: [...] }` shape.
- Do not use Google's `info` endpoint or today's date: route times must remain repeatable and fixed to 24–25 December 2019.

## Acceptance criteria

1. The page shows a Leaflet world map below the **Where's Santa?** heading. Leaflet tiles and the route require no API key or account. The only remote request is the Google route file.
2. With the network available, the app shows a sample of 12 stops from the Google route: the first, the last and evenly spaced stops in between. Invalid destinations are skipped.
3. On a network error, an HTTP error, invalid data or after 5 seconds, the app shows a small fictional offline route. `?route=offline` skips the network.
4. While loading, the page says **Loading Santa's route…**. Once loaded, a source line says either **Route: Google Santa Tracker, 2019 snapshot (12 of N stops). Not live.** with a link to the source, or **Route: offline demo fixture (Google route unavailable).**
5. A list titled **Santa's route** shows the stops in travel order, with name and arrival as day, month and time in UTC, for example **24 Dec 10:00 UTC**. The first stop is **Start**, the last **End**, and stops in between are numbered 1, 2, 3, …
6. The map connects the stops with a line and shows one marker per stop. Start and end markers look different from the stops in between.
7. Tests cover route mapping, invalid entries, sampling, fallback and the list with a different set of stops. At least one browser check covers `?route=offline`. Tests never use the network.
8. `FEATURES.md` records the accepted position representation, route source, offline fixture and any new commands.

## Check

Run tests and the production build, then use `/review`. Launch the app and check it once normally and once with `?route=offline`. Record acceptance evidence in `FEATURES.md` only after the team accepts the result.
