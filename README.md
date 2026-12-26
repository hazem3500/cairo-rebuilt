# Cairo, rebuilt

> **This is a fork.** The original project is [**Cairo, rebuilt**](https://github.com/shoukryhamza-maker/cairo-rebuilt)
> by **Hamza Shoukry** ([live](https://cairo-rebuilt.pages.dev)); the world, its code, models, textures and sounds are
> his work, under the licences in [CREDITS.md](CREDITS.md). This fork adds a city module other three.js pages can load,
> and a data builder that remakes the map data from public downloads (OpenStreetMap, Open Buildings, Copernicus
> ground). The upstream version this fork follows is noted in [UPSTREAM.md](UPSTREAM.md).

A playable 3D Cairo that runs in the browser. Ride a motorcycle, fly as a black kite, or just look around, from Khan el-Khalili across the Nile to the pyramids.

**Play it: https://cairo-rebuilt.pages.dev**

![Riding through Cairo](docs/ride.jpg)

- About 240,000 buildings. Nearly 90,000 have real outlines; the rest fill real built-up blocks along real streets.
- Three ways to move: a motorcycle, a bird with real glide physics (lift, stall, gusts, warm rising air), and a free camera.
- People, cats, camels, feluccas, traffic, day and night, and the call to prayer at Cairo's real prayer times.
- Works on phones and computers, and offline once saved. Computers with shared graphics get a lighter city; add `?full` to the address for the full one, `?light` for the lighter one.

![Flying over the Egyptian Museum](docs/fly.jpg)

## Run it

You need [Node.js](https://nodejs.org). There is nothing to install or build.

```
npm start
```

Then open http://localhost:8080. Opening `index.html` by double-clicking will not work, because browsers block this kind of page without a server.

To put your own copy online, upload the `site` folder to any static host. The preview picture and address at the top of `site/index.html` point to the original site, so change those.

## Find your way around

It is plain JavaScript with [three.js](https://threejs.org), with no bundler. Units are metres: x is east, y is up, z is south.

| File in `site/` | What it does |
|---|---|
| `city.js` | The city as a module: ground, buildings, time of day, streaming, the frame (see [docs/MODULE.md](docs/MODULE.md)) |
| `app.js` | The game on top of the city: start-up, the main loop, menus, controls |
| `moto.js`, `bird.js`, `controls.js` | The motorcycle, the kite, the free camera |
| `life.js`, `crowd.js`, `vehicles.js`, `cats.js` | People, traffic and animals |
| `facade.js`, `stores.js`, `clutter.js`, `wear.js` | Walls, shops, street objects, dust and dirt |
| `landmarks.js`, `giza.js`, `plateau.js`, `gem.js`, `khan.js`, `tahrir.js`, `gezira.js`, `nile.js` | The places |
| `light.js`, `post.js` | Shadows, headlights, reflections, film look |
| `sound.js` | Everything you hear |
| `ui.js`, `load.js`, `offline.js`, `sw.js` | Interface, loading screen, offline play |

Some files end in `.json` but hold other data, such as sound or packed 3D models. That is on purpose: a few hosts only serve common file types.

- `npm run pack` rebuilds the list of files used for offline play. Run it after any change in `site/`.
- `npm install && npm test` flies the bird without graphics and prints its glide, turn, dive and landing figures, then runs the data builder's tests.

`tools/` also holds the Python scripts that made the data and models. They are kept as a record. They expect downloaded map data and local folders that are not included here, so they will not run as they are.

## Rebuild the map data

[`builder/`](builder/README.md) remakes the map from public downloads (OpenStreetMap at a pinned date, Google's Open Buildings footprints and heights, the Copernicus ground) with checksums, so anyone can check the data and improve it. It needs only Node.js 20 or newer.

```
npm run data:map       # fetch the pinned downloads, then build into builder/out/data
npm run data:verify    # the result matches the checksums in builder/data.sha256
npm run data:export    # one district (Downtown) in the shapes the game's own files have
```

The game still plays from the files in `site/`; the export is there so it can be pointed at either ([how](builder/docs/GAME-EXPORT.md)).

## How accurate is it?

Streets, bridges and many outlines come from OpenStreetMap, and heights from satellite estimates. Those estimates stop at 30 m, so some towers are taller in real life. Facades, shop names, people and traffic are invented. Landmarks were modelled by hand from photographs and published sizes. Please don't use it for navigation or surveying.

## Contributing

Fixes are welcome, above all from people who know Cairo: a wrong statue, a missing street, a sign that reads oddly in Arabic. Open an issue with the place and, if you can, a link to an openly licensed photo.

## License

The code and original models are under the [MIT License](LICENSE). The map data is under the Open Database License, and a few sounds and models have licenses of their own. **Read [CREDITS.md](CREDITS.md) before you reuse the data**: it says who must be credited.
