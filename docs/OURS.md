# Our Downtown beside theirs (`?data=ours`)

The game's Downtown is hand-made and partly guessed: its buildings are outlines with estimated heights and its ground is flat.
`builder/` makes the same district from public data (real outlines, a height for each, the ground from a satellite model). This
option lets either one run in the same game: **theirs stays the default**, and nothing below loads unless it is asked for.

```
index.html?data=ours            the game
module-demo.html?data=ours      the module demo
loadCity({data: 'ours'})        a page that loads the city as a module
```

## What changes inside Downtown

| | Theirs (default) | `data: 'ours'` |
|---|---|---|
| Buildings | the game's own file | our outlines and heights, drawn by the game's own facade, shop, sign and roof code, so they still look like its city |
| Ground | flat at 0 | our ground, 0 at the street of Tahrir Square (the builder's heights count up from the Nile; 7.24 m is taken off) |
| Landmarks | hand-built models | unchanged: where one stands, our building under it is left out, so nothing is drawn twice |
| Streets, water, trees, lamps, people | the game's | the game's; the flat street and park layers are cut into pieces of 25 m or less inside our area and lie on our ground |

How the swap works (`site/data/ours/ours.js`, loaded only on request and called from `site/city.js` before the buildings are registered):

- **Their buildings** inside the area our buildings cover (40 m cells, one cell of margin) are dropped, except the landmark stand-ins
  and the buildings the Harb square model re-cuts. The rest of the city is untouched.
- **Our buildings** are added to the same list, in the same row shape (`[height dm, source, name, garden, [ring], style]`), so
  walls, windows, shops, solids, `topAt` and `solidsNear` read them like any other. A building of ours is left out when its middle
  lies in a landmark footprint (their model's volume, or the outline of a building a model replaced), when a footprint's middle lies
  in it, or when a quarter of its corners do.
- **The ground** is `wrap(theirs)`: our height inside the exported grid, handed back to theirs over the outer 250 m of it, which
  keeps the ground continuous with the flat city around. It is held at -3 m at the river, where the water is drawn and tested on its own.
  `groundAt`, building bases, trees, people and the bike all read it.
- **Flat layers** (`land`, streets, parks) are cut so that no edge inside our area is longer than 25 m (shared edges are cut at the
  same point, so there are no cracks) and each corner is lifted to the ground. The river bank walls follow it too.

## What it loads

Nothing more than the default unless asked: `data/ours/downtown/` holds `buildings.json` (108 KB), `terrain.json` (67 KB) and
`export.json` (2 KB), fetched once at start in the same step as the other data files, and only with `?data=ours`. Downtown is a
single 2.5 x 1.8 km area, so one file is smaller than the tile manifest a split would need; the buildings are still drawn in 500 m
tiles around the camera like all others, so a phone builds only what is near it. The flat layers grow by the cut triangles (about
30,000 for the land) while ours is on.

## Where the data comes from

`npm run data:build` then `npm run data:export` write the folder ([builder/docs/GAME-EXPORT.md](../builder/docs/GAME-EXPORT.md));
copy it to `site/data/ours/downtown/` (`buildings.json`, `terrain.json`, `export.json`, `LICENSE.md`). The buildings are ODbL data and
the ground is Copernicus data under its own terms: see the `LICENSE.md` beside them and [CREDITS.md](../CREDITS.md). The module's
`city.credits` adds the line when the option is on.

## Known limits

- The ground is a 15 m grid of a surface model smoothed to bare ground, and in the dense middle of Downtown it still reads a few
  metres high (it climbs about 10 m from Tahrir to the old Ezbekiya area). The game's streets and landmarks were made for a flat
  city, so on that slope they follow the ground but their own heights (bridges, landmark models) do not.
- Outside Downtown nothing changes: the edge blends over 250 m.
- The invented filler blocks along real streets are left out of the export, so a few gaps show where only a guess stood.

## Heights that are guesses or spikes

Applied in `swap` (`site/data/ours/ours.js`) when our buildings come in, before anything is drawn:

- **Our guesses (`e`).** If one of their buildings matches (centre within 6 m and footprint ratio 0.6 to 1.6, or more than half of ours overlapped), take its height. Otherwise cap ours at the median of our measured neighbours (`m`, `f`, `g`, `t`) within 60 m; with none that close, widen to 120 m, then 250 m.
- **Raster spikes (`g`, `t`).** On a footprint under 120 m² and taller than twice the median of measured neighbours within 40 m, take the matching building of theirs, else that median.
- Mapped heights (`m`, `f`) are never changed.
