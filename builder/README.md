# The data builder

Rebuilds the Cairo map data from public downloads, so the map does not depend on files someone made once by hand. It reads
OpenStreetMap (through Overpass, as it was on a pinned date), Google's Open Buildings v3 footprints, the Open Buildings 2.5D
Temporal heights and the Copernicus GLO-30 ground, checks each download against a checksum in this repository, applies the hand
corrections in [`corrections/`](corrections/README.md), and writes a small documented tile format. It needs only
[Node.js](https://nodejs.org) 20 or newer and has no packages to install.

## What it makes

About 206,000 buildings (real outlines, a height for each, where each came from), every street and bridge, the Nile, parks,
squares, lamps, trees, shops, entrances, 21 districts with their character, hand-built landmark models (the Citadel, the Cairo
Tower, the Egyptian Museum, the Sultan Hassan and Al-Rifai mosques, Al-Azhar, Bab Zuweila, Qasr el-Nil bridge, the Giza pyramids),
and the bare ground under all of it: 119 km² around Tahrir Square and across Giza to the pyramids, 145 tiles of 1 km, 13 MB.
Every building says where its outline and its height came from.

<!-- stats:start (written by npm run build, don't edit by hand) -->
| Of 206,273 buildings | Count | Share |
| --- | ---: | ---: |
| Real outlines (OpenStreetMap, Open Buildings or added by hand) | 188,457 | 91.4% |
| Real heights (mapped in OpenStreetMap, set by hand, or read from Open Buildings' height raster) | 162,539 | 78.8% |
| Invented (filler blocks along real streets) | 17,816 | 8.6% |

Of the real heights, 908 are mapped or set by hand and 161,631 are read from the raster. **Checked against 876 Cairo buildings with a mapped height or floor count, the raster's heights are off by 8.4 m on average (median 6.0 m, bias −4.6 m); the district guess they replace was off by 14.7 m.** Those mapped buildings lean toward big landmarks and offices, so small houses may do worse: see [docs/height-check.md](docs/height-check.md).

OpenStreetMap as of 2026-12-01, Open Buildings v3 (outlines) and 2.5D Temporal 2023 (heights). Every building in the tiles says where its outline and its height came from.

**The ground** is the Copernicus DEM GLO-30 smoothed to bare ground on a 15 m grid: from the Nile, 7.2 m below Tahrir Square (its banks 4.4 m above the water), to 178 m above it at the Muqattam edge of the map. See [docs/FORMAT.md](docs/FORMAT.md#the-ground).

**Street level** (format 1.4, from what OSM already tags): 3,243 trees (808 spaced along 68 mapped tree rows), 454 street lamps, 2,936 places (237 mosques, 255 cafés, 40 bakeries, 105 pharmacies, 12 koshary shops, 921 shops, 47 metro stations and 47 entrances), 560 building entrances, 709 zebra crossings and speed bumps. Of 32,662 street pieces, 49 say their width, 310 their lanes, 828 their surface and 67 their sidewalks: the rest take the class default. What is missing is listed in [docs/osm-gaps.md](docs/osm-gaps.md#street-level).
<!-- stats:end -->

## The one command

From the repository root:

```sh
npm run data:map        # fetch the pinned downloads (first time only), then build
```

or the two steps apart: `npm run data:fetch` and `npm run data:build`. The map is written to `builder/out/data/` (git ignores it; it
is a build product, 13 MB, so publish it as a release file or from a static host rather than keeping it in git). `npm run data:export`
writes one district in the game's own file shapes ([docs/GAME-EXPORT.md](docs/GAME-EXPORT.md)).

Fetching takes a few minutes and needs the network: Open Buildings' polygons come as one 1.3 GB file per S2 cell, of which only
the footprints inside the area are kept (about 37 MB of text); the heights come from two 1.5 GB GeoTIFFs of which a small reader of our own
fetches only the blocks over the area, with range requests; the ground is one block of the Copernicus DEM (about 650 KB). Building takes
about a minute and a half. To move to newer OpenStreetMap data change `osmDate` in `pipeline/area.json` and run
`node pipeline/fetch.mjs --update`.

### Where the downloads are kept

| Variable | Holds | Default |
| --- | --- | --- |
| `CAIRO_MAP_CACHE` | the OpenStreetMap layers (`areas.json`, `buildings.json`, `roads.json`, ...) | `builder/.cache/osm` |
| `CAIRO_MAP_OB_CACHE` | the Open Buildings footprints inside the area | `builder/.cache/open-buildings` |
| `CAIRO_MAP_HEIGHTS_CACHE` | the height grid read from the 2.5D Temporal rasters | `builder/.cache/heights` |
| `CAIRO_MAP_DEM_CACHE` | the Copernicus ground block | `builder/.cache/dem` |
| `CAIRO_MAP_OUT` | where the finished map is written | `builder/out/data` |

Set them to keep the downloads outside the checkout, so a clean or a fresh clone does not fetch again. A download is used only if its
SHA-256 matches the one in `pipeline/osm.lock.json`, `open-buildings.lock.json`, `heights.lock.json` or `ground.lock.json`;
otherwise the build stops and says which file differs.

## Is it the same map?

The same pinned date, downloads and corrections always give the same bytes. `data.sha256` lists the checksum of every file of the
map (145 tiles, the base layer, both grounds, the models, the manifest), and

```sh
npm run data:verify     # compares builder/out/data with data.sha256
```

says `pass: all 159 files match` or lists what differs. The list was made from a build of this folder's code, and the files it names are
identical to the ones the original `cairo-map` repository published (same tiles, byte for byte). If you change the builder or the corrections on purpose,
run `node tools/verify-data.mjs --write` inside `builder/` and commit the new list with the change.

## Tests

```sh
npm test                # the game's own test, then the builder's
npm run data:test       # the builder's only
```

Tests of the code run anywhere. Tests of the built map (the tiles decode and add up, no footprint overlaps a building or a street, the
published height error matches the data, the pyramids stand on the ground, the Downtown export) are skipped, with a message, until
`npm run data:build` has made the map. A full run reads `pass 49`, `fail 0`, `skipped 0`.

## The formats

[docs/FORMAT.md](docs/FORMAT.md) describes the tile files (`format/format.js` reads and writes them with no dependencies), the ground
file (`format/ground.js`), the manifest and the model files. `npm run geojson` (inside `builder/`) exports the whole map as GeoJSON for QGIS
or geojson.io. The first program to read this format was a small three.js loader in the original `cairo-map` repository; the game in
this fork has its own reader.

## Corrections

[`corrections/`](corrections/README.md) holds what OpenStreetMap cannot or should not hold, applied on top of it on every build: a better
height, a roof, a name, a missing building (`features.csv`, `added.geojson`), the districts and their character, the landmark list, where
each hand-built model stands, and the plateaus the ground is levelled to (the Citadel's rock, the pyramids' terrace).
Fixing OpenStreetMap itself is better still: [docs/osm-gaps.md](docs/osm-gaps.md) (written by every build) lists what is missing here.

Hand-built landmarks are plain parts files in [`models/`](models/), each with a `SOURCES.md` that names every reference and its licence.
`npm run check-model` (inside `builder/`) checks them for gaps, cuts and triangle budgets; [docs/MODELLING.md](docs/MODELLING.md) says how to make one.
The rule that keeps the data open: only freely licensed sources, never anything copied or traced from Google Maps, Apple Maps, Bing or
any other map or photo whose licence does not allow it.

## How good are the heights

Most heights come from a satellite raster, not a survey. [docs/height-check.md](docs/height-check.md) compares them with every building that
OpenStreetMap maps a height or floor count for, with the method and the full list; the build rewrites it. [docs/ROADMAP.md](docs/ROADMAP.md)
keeps the original project's ranked list of what would make the data more real next.

## Licences

Three licences, kept apart (full sources per layer in [LICENSE-DATA.md](LICENSE-DATA.md) and in the repository's [CREDITS.md](../CREDITS.md)):

| What | Licence |
| --- | --- |
| The combined map data (tiles, base layer, models, `corrections/`): OpenStreetMap, Open Buildings footprints and heights, district text | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (Open Buildings is offered under CC BY 4.0 or ODbL; this database takes the ODbL). Credit "© OpenStreetMap contributors · Open Buildings by Google"; share changed versions under the same licence |
| The ground (`ground.bin`, `ground-giza.bin`) | Copernicus WorldDEM-30 licence, a separate file, never merged into the ODbL tiles. Credit and no-liability notice in [LICENSE-DATA.md](LICENSE-DATA.md) |
| The code (`pipeline/`, `format/`, `tools/`, `test/`) and the hand-written parts files in `models/` (our own work; the models the build places on OSM outlines become part of the ODbL database) | [MIT](../LICENSE) |
