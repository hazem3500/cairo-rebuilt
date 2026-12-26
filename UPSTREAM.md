# Upstream

This fork follows [shoukryhamza-maker/cairo-rebuilt](https://github.com/shoukryhamza-maker/cairo-rebuilt).

Current upstream version: `ec6b482dbd7ef8d61de2238562fb08433218cf22` (2026-12-26).

To take in newer upstream work: `git fetch https://github.com/shoukryhamza-maker/cairo-rebuilt main`, merge it, and update the line above.

## How this fork differs from upstream

The city was split from the game so other three.js pages can load it (see [docs/MODULE.md](docs/MODULE.md)).

- `site/app.js` used to hold both. The city half moved to `site/city.js` (`loadCity`); `app.js` is now only the game on top of it. When upstream changes `app.js`, apply the change by hand to whichever of the two now holds that code: city, ground, buildings, light, streaming and the frame go in `city.js`; the bike, kite, menus, controls and taps stay in `app.js`.
- New files, which upstream does not have: `city.js`, `city-api.js`, `credits.js`, `base.js`, `device.js`, `places.js`, `moto-module.js`, `module-demo.html`, `OrbitControls.js` (three.js 0.170, for the demo), `docs/MODULE.md`, `test/api.mjs`.
- One-line edits in upstream files: `import {fetch} from './base.js'` in the files that fetch their own data (`ads`, `cats`, `clutter`, `khan`, `lions`, `moto`, `real`, `sound`, `stores`, `vehicles`, `wear`); `moto.js` also returns `footing`; `ui.js` takes `AR` from `places.js`.
