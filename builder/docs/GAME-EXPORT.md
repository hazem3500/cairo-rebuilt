# Our data beside theirs

The game reads its map from hand-made files in `site/` (`buildings.json`, `east_terrain.json`, ...). The builder makes the
same kind of data from public sources. This exporter writes one district of it, Downtown first, in the game's own file
shapes into a separate folder, so the game can load either one. It changes nothing in `site/`.

```sh
npm run data:build                 # once: the whole map, in builder/out/data
npm run data:export                # builder/out/game/downtown/
npm --prefix builder run export -- --district zamalek --out out/game/zamalek   # any district id in the manifest
```

| File | Shape (the same as the game's) |
| --- | --- |
| `buildings.json` | `[[height, src, name, garden, [ring], style], ...]`. Height in whole decimetres, ring `[x0, y0, x1, y1, ...]` in decimetres, x east and y north of the game's origin, counter-clockwise, no closing point. `src` is `m` mapped height, `f` mapped floors, `g` read from the satellite raster, `t` the same at 30 m or more, `e` estimated. `style` is 3 for mosques, historic buildings and museums, 1 for towers over 42 m, else 0. The game's `garden` roofs are chosen by the same rule it uses. |
| `terrain.json` | `[[x0, y0, cell, cols, rows], [heights...]]` like one grid of `east_terrain.json`: metres for the header, decimetres for the heights, row by row from the south. |
| `export.json` | What was exported, the frame, the counts and the credit. |
| `LICENSE.md` | The data licence. |

Both files sit in the game's own frame (origin 30.049 N, 31.241 E, its own metres per degree), not in the builder's
frame around Tahrir Square. As a check, Downtown's buildings land a median of 3.7 m from the nearest building of the
game's own file (722 of 1,298 within 5 m), so everything else the game places still lines up.

## What the game needs to read it (done: [docs/OURS.md](../../docs/OURS.md), `?data=ours`)

1. **A data folder it can choose.** Today the game calls `fetch('buildings.json')`. With one base address in front of every
   data file (for example `?data=builder/out/game/downtown/` or a setting, empty for its own files) the same code reads
   either set. The files have the same names and shapes; only the terrain file is named differently (`terrain.json`).
2. **Terrain from one grid.** `giza.js` reads a file of several grids and builds a mesh from each; `terrain.json` is one
   such grid, so the same reader takes it. Downtown has no ground mesh in the game today (its ground is flat at 0), so
   using this one means a ground function for it (bilinear between the nodes, as `setGround` expects).
3. **A height offset.** The heights count up from the Nile, which is 0, because the game draws anything under 0.06 m as water.
   Tahrir Square's street is `riverBelowTahrirStreet` (7.24 m) above that, in `export.json`: subtract it to stand on the street level the rest of the game uses.
4. **Nothing else changes.** Streets, water, trees and the hand-built landmarks stay the game's own. Our buildings under a
   hand-built model are already cleared by the builder (`corrections/models.json`), the game's own models would need the same.

What is not exported yet: the invented filler blocks (the builder keeps them in its own tiles, the game has its own fill),
street and water layers, roofs, and colours. The garden and style fields are the only look the game takes from the data.

The terrain is Copernicus data under its own terms and the buildings are ODbL data (see `LICENSE.md` beside them and
`builder/LICENSE-DATA.md`), so they stay two files and each keeps its credit.
