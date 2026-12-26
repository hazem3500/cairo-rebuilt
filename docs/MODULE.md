# The city as a module

Any three.js page can load the Cairo of this project and keep its own game, menus and controls. The page owns the renderer, the camera, the controls and the loop; the city owns the ground, buildings, places, people and traffic, light, streaming and the picture chain.

Units are metres. x is east, y is up, z is south, and (0, 0) is the same place as in the game (latitude 30.049, longitude 31.241). Headings point along `(sin a, cos a)` in x, z.

```js
import {loadCity} from './city.js';

const city = await loadCity({renderer, camera, base: './', onProgress: (label, p) => {}});
renderer.setAnimationLoop(now => {
  if (!city.beat(now)) return;          // optional: holds an even beat
  city.frame(dt, focus, camera);        // focus: a Vector3 the city streams around
  city.render();                        // through the post chain
});
```

`site/module-demo.html` is a complete page: its own `OrbitControls`, a cube that walks on `groundAt`/`topAt`, and the credits.

A page needs an import map for `three` and `three/addons/utils/BufferGeometryUtils.js` (see the demo). Nothing heavy runs at import time: every data file is fetched after `loadCity` is called, from the folder in `base`.

## loadCity(options)

| Option | Meaning |
|---|---|
| `renderer` | Your `WebGLRenderer` (required). The city sets its tone mapping, shadow map and pixel ratio. |
| `camera` | Your `PerspectiveCamera` (required). Put it where the first picture should look before you call. Its far plane is raised to 24 km. |
| `scene` | Optional. The city adds its sky, lights and fog to it. A new one is made when missing. |
| `base` | Folder or address that holds the data files. Default: next to the page. |
| `phone` | `true` gives the light city. Default: decided from the device (`?light` and `?full` in the address override it). |
| `quality` | `'auto'` (default, a speed controller picks) or `0`, `1`, `2` to pin a preset. |
| `life` | `true` (default). People, cats and traffic. |
| `sound` | `false` (default). See "Not provided yet". |
| `districts` | Which far parts to load. `['giza']` is the only optional one today; leave it out for everything, pass `[]` to skip the pyramids. |
| `hour` | Starting time of day in hours (default 16.25). |
| `focus` | A `Vector3` to stream around for the first picture. Default: the ground under the camera. |
| `size` | `[width, height]` in CSS pixels. Default: the canvas size. |
| `streaming` | How fast tiles are built while you move: `'low'`, or `{radius, ms, perFrame}` (see "Streaming"). Default: as the game does it. |
| `THREE` | Optional. Your `three` namespace. It must be the same copy the city's files import (see "One copy of three.js"); otherwise `loadCity` throws. |
| `onProgress(label, 0..1)` | Loading text. |
| `on` | `{giza, more, done, gizaFailed}`: callbacks for the far parts arriving. Also `city.on(name, fn)`. |

It resolves to `city`. `city.dispose()` removes everything the city added to the scene, frees it, undoes the patches to three.js that the speed controller made, and closes the audio context.

## One copy of three.js

The city's files import `three` by its bare name, so a page with one import map entry (or a bundler) gives the city and the page the same copy: map `three` and `three/addons/utils/BufferGeometryUtils.js` to your own. Pass the namespace as `THREE` and `loadCity` checks it is that copy and fails with a clear message if it is not (two copies make `instanceof` fail in ways that are hard to trace). The city's reflections use only public three.js calls, but it patches three's shader chunks (`ShaderChunk`) for shadows and night light, which touches every lit material on the page, yours too.

**Release.** The city is made for three.js r170, the version in `package.json`. On r187 it starts and the shaders compile, but lit surfaces come out black, even with shadows off: `light.js` rewrites chunks (`lights_fragment_begin`, `shadowmap_*`, `transmission_fragment`) and hooks the shadow map's private parts (`_viewports`, `map`, `updateMatrices`), and r187 reworked both. Porting that is a piece of work of its own. `site/module-demo.html?three=./some/three.module.js` loads another release in the demo, to try it.

## Drawing order

The street layers and the facade group (render orders 5 to 26, up to 59 while the speed controller is on) draw without depth tests, in that order, so anything of yours at the default render order is drawn first and painted over. Set `object.renderOrder = city.hostRenderOrder` (100) on your opaque objects: they draw after the whole city, still depth-tested against buildings and bridges. Transparent objects always draw after opaque ones, so they only need the same number to sort among themselves. `site/module-demo.html?compare` adds a second cube at the default order next to the first.

## Streaming

Tiles are built on the main thread in slices, which is where long frames come from while moving fast. `streaming` sets the slice: `ms` (time per frame, default 4), `perFrame` (most tiles built per frame, default no limit) and `radius` (metres around the camera that get detailed tiles, default 3000, 1300 on a phone). `'low'` is `{radius: 1300, ms: 2, perFrame: 1}`. `city.streaming({...})` changes it later and returns the current values; `?streaming=low` does it on the demo page. Lower values mean fewer long frames and more pop-in when you fly fast.

## Solids

- `solidsNear(x, z, r)` → `[{ring, base, top, kind, name?, noAnchor?, noPerch?}]`. `ring` is a `Float32Array` of x, z pairs running clockwise seen from above with north up, so the outward normal of the edge a→b is `(b.z - a.z, a.x - b.x)`. `base` and `top` are heights in metres. `kind` is `'building'`, `'landmark'` (an invisible stand-in for a modelled landmark), `'deck'` or `'pier'`. Landmark stand-ins carry `noAnchor` and `noPerch`: they are rough. Only the outer ring of a building is given; courtyards are not holes.
- `polesNear(x, z, r)` → `[{x, z, r, y0, y1, rings?}]` for minarets and the Cairo Tower. `rings` lists `{y, r}` steps up the shaft.
- `onSolids(fn)` / `onSolidsRemoved(fn)` return an unsubscribe function. `fn(solids)` is called when solids arrive later (the landmark stand-ins and Giza). All of Cairo's solids stay for the whole session, so `onSolidsRemoved` is never called today.
- `topAt(x, z)`: the roof, a low bridge deck, or the ground.
- `insideBuilding(x, z)` → boolean.
- `raycast(origin, dir, maxDist)` → `{point, normal, solid, distance} | null`. `solid` is `null` for the ground.

## Ground and water

`groundAt(x, z)`, `isWater(x, z)` (false outside the mapped area), `waterLevel` (the Nile surface, -3.5 m), `surfaceAt(x, z)` → `'asphalt' | 'setts' | 'pavement' | 'dirt' | 'floor' | 'water'`. `surfaceAt` is worked out from the street under you, the old quarter and what stands around; it does not tell grass from dirt yet.

## Streets and places

- `streetsNear(x, z, r)` → `[{pts, width, cls, name?, nameAr?, oneway?}]`. `pts` is a `Float32Array` of x, z pairs. `cls` is `'path'`, `'street'`, `'avenue'` or `'highway'`.
- `streetAt(x, z)` → `{name, nameAr, district, districtAr}`. The map has no district borders: `district` is the nearest of a short list of well-known districts, or `''`.
- `placesNear(x, z, r)` → the named shops and cafes of the map `[{id, kind, name, nameAr, x, y, z}]`. Ids are stable.
- `isQuiet(x, z)`: true in mosque courts and prayer areas.
- `city.landmarks` → `[{id, name, nameAr, x, y, z, facing}]`. `facing` is the heading that looks at the landmark from the place the game starts a ride.
- `city.origin` → `{lat, lon}` of the world's (0, 0).

## Light

`setTime(hours)`, `city.sun` (`{dir: Vector3, color}`; `dir` points to the sun), `city.night` (0..1), `city.uniforms` (the shared shader uniforms), `city.shade(material, {instanced})` (gives a material the city's fog, night and look).

## Every frame

- `city.frame(dt, focus, camera, mode?)` streams around `focus`, and runs life, traffic and light. It returns `true` when the picture needs drawing. It never moves an object you added. `mode` is for games: `{riding, flying, rider, moto, bird}`.
- `city.render()` draws through the post chain. `city.addToPost(object3d)` adds your object to the city's scene so it is drawn in that chain.
- `city.resize(w?, h?)` after the canvas changes size.
- `city.beat(now)` holds an even beat on screens with a high refresh rate. Optional.
- `city.stats()` → `{camera: {calls, triangles}, shadow: {calls, triangles}}`. The shadow numbers are from the last picture that drew shadows.
- `city.quality` and `city.setQuality('auto' | 0 | 1 | 2)`. The auto controller works through `frame`/`render`.
- `city.audio` → `{context, output}`: an audio context and a gain node that is connected to its speakers. Connect your sounds to `output` and duck it as you like.

## Credits

`city.credits` is an array of strings (the same facts as [CREDITS.md](../CREDITS.md)). The map data is under ODbL and some sounds and models need credit: **keep them visible on screen** in any page that uses the module.

## The motorcycle

`site/moto-module.js` is the bike as a separate piece:

```js
import {createMoto} from './moto-module.js';
const moto = await createMoto(city, {phone});
moto.place(x, z, heading);
moto.step(dt, {thr, brk, steer, hand});  // 0..1, 0..1, -1..1, 0|1
moto.pose(); moto.camera(dt);            // chase and first-person camera (moto.view(), drag with moto.look(dx, dy))
moto.sound.set(true); moto.sound.tick();
moto.state                               // {position, velocity, heading, speed, lean, air} (live)
moto.wall(x, y) / moto.touch(x, y, a) / moto.footing(x, y)   // the tests the physics uses (y points north here)
```

The fork's own game uses it.

## What is where

| File | Part |
|---|---|
| `city.js` | `loadCity`: the city, from the old start-up |
| `city-api.js` | the questions above (solids, streets, surface, places) |
| `credits.js` | `city.credits` |
| `base.js` | the folder data files are loaded from |
| `device.js`, `places.js` | device checks, and the named places and their coordinates |
| `moto-module.js` | `createMoto` |
| `app.js`, `index.html` | the game on top: bike, kite, free camera, menus, controls, sound, save |

`city.core` is the escape hatch the game uses (the scene, the life system, the lists of buildings). It is not part of the interface and can change.

## Not provided yet

- three.js r187 (lit surfaces draw black; see "One copy of three.js").
- The dark blurred bars in a grid along streets at roof level, and shadows on walls far from their casters, reported on an Apple M1 laptop: not reproduced in the module demo on r170 at roof level, so the cause is not found. The shadow code fits four nested maps (`light.js`); a host that sees it can send the three.js release and a screenshot.
- A page without the game's controls needs no time slider any more (the crowd reads `city.setTime`'s last value), but `sound: true` still does (see below).
- `sound: true` (the ambient city and the call to prayer). That code still reads the game's page controls (the time slider, the crowd slider, the sound button). It needs a small split before a module page can switch it on. `city.audio` is there for your own sounds meanwhile.
- `onSolidsRemoved` never fires (nothing unloads yet).
- `surfaceAt` cannot name grass, and `streetAt`'s districts are a short list.

## Next

Each of these needs a bit of work in the city first:

- `kerbAt(x, z)` and `deckAt(x, z)`: the bridge code knows decks and kerbs; they need a small public read of its cells.
- `life.near(x, z, r)`, `life.react(...)`, `life.keepClear(x, z, r)`, `life.density(v)`, `life.addPerson(...)`: the crowd system is internal; it needs an interface for outside actors (who is near, scare or stop people, clear a spot, set how many, add one).
- `signFor(id, {ar, en})`: street and shop signs are drawn from one texture atlas; a sign for a new place needs an entry in it.
- `sound.athan(false)` or athan start and end callbacks, and `sound.duck(amount)`: part of the sound split above.
