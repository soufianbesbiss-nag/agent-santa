# Where's Santa?

A team workshop for learning the GitHub Copilot app. Your team builds a small web app that shows where Santa is on his Christmas route, with Node.js, React and Vite. Agents write the code; your team steers them and decides what is accepted.

## Start here

1. Fork or copy this repository for your team and open it in the Copilot App. You need Node.js 22.12+ and Git.
2. Read [`.github/copilot-instructions.md`](.github/copilot-instructions.md): the purpose and the rules every agent session follows.
3. Read [how we work on a card](requirements/README.md): the loop, checklists and rules.
4. Start with the sample card [000](requirements/000-where-is-santa.md). It creates the app with the **Where's Santa?** title and is the template for every other card. The presenter hands out the next cards.
5. Record accepted features and shared decisions in [`FEATURES.md`](FEATURES.md).

## Run the app locally

In Windows PowerShell, install dependencies with `npm.cmd install`, then start the app with `npm.cmd run dev`. Vite prints a local URL to open in your browser. In other shells, use `npm` instead of `npm.cmd`.

The app loads the Google Santa Tracker 2019 snapshot, or uses a fictional
offline route if loading fails or takes more than five seconds. Add
`?route=offline` to the local app URL to use the offline route without
requesting Google.
The map connects the selected stops and the list shows their arrival times in
UTC.

The local world map uses simplified OpenStreetMap coastline data, © OpenStreetMap
contributors, available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/).
The source is the [simplified land polygons](https://osmdata.openstreetmap.de/data/land-polygons.html)
dataset dated 2026-12-15. It was filtered to polygons over 1,000 km² in Web
Mercator, simplified at 20 km, converted to WGS84 and rounded to 0.001 degrees
using mapshaper. Its source archive SHA-256 is
`06af796eb552027a955756057273690ac877363b69bc2072177686c0940ea425`.
The map uses no remote tiles.

Agents may commit and open pull requests; a team member does the final review and merge.

## What's here

| Folder | For | Contents |
|---|---|---|
| [`requirements/`](requirements/README.md) | Teams | The loop, sample card 000 and the cards you are given |
| [`roles/`](roles/) | Teams | Prepared roles to add in Part 5: [UX/UI designer](roles/ux-ui-designer.md), [gitmoji commits](roles/gitmoji-commits.md), [QA/test engineer](roles/qa-test-engineer.md) |
| [`docs/`](docs/README.md) | Presenter | Guide, slides, requirement cards and workshop proposal |
| [`solution/`](solution/README.md) | Presenter | The worked app; it runs on its own. Don't use it during the workshop. |

## Reference links

- **Copilot App:** [quickstart](https://docs.github.com/en/enterprise-cloud@latest/copilot/get-started/quickstart-copilot-app) and [app overview](https://docs.github.com/en/enterprise-cloud@latest/copilot/concepts/copilot-surfaces/github-copilot-app).
- **Santa route for the core exercise:** [Google Santa Tracker's 2019 route file](https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b). This is a static snapshot, not live data; the app has an offline fallback. Usage terms aren't published, so the file is fetched at runtime and never stored here.
- **Optional live Santa feed:** [n8n Santa Tracker API](https://santa-tracker.n8n.io/) documents the public `GET /api/info` endpoint. It provides current/next stop and progress, not the full route, and reports a scheduled position before the journey. See the [presenter card](docs/requirements/optional-live-feed.md); this feed is not needed for the workshop.
- **Optional ISS data exercise:** [Where the ISS at? API documentation](https://wheretheiss.at/w/developer). See the [presenter card](docs/requirements/004-iss-close-pass.md); the workshop's close-pass demo uses fictional data.
