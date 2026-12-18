# Accepted features

No cards accepted yet. Record evidence here after human review.

## Local app commands

- Start: `npm.cmd run dev`
- Test: `npm.cmd test`
- Build: `npm.cmd run build`

## 000 — Create the Where's Santa? app
- Card: requirements/000-where-is-santa.md
- Check: `$env:npm_config_offline='true'; npm.cmd test`; `$env:npm_config_offline='true'; npm.cmd run build`; senior review of the final diff; browser check of the title and h1 at `127.0.0.1`.
- Evidence: Test 1/1 passed; offline production build passed; no review findings; browser screenshot confirmed the title and h1 are both "Where's Santa?".
- Accepted by: soufianbesbiss-nag, 2026-12-18
