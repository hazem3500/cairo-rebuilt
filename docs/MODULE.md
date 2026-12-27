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

`site/module-demo.html` is a complete page: its own `OrbitControls`, a cube that walks on `groundAt`/`topAt`, and the credits. `?life=1` adds a person, a cleared circle, markers and a horn button; `?sound=1` turns the city's sound on, with a volume slider and a mute button.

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
| `sound` | `false` (default) or `true`: the city's own sound (see "Sound"). |
| `data` | `'ours'` swaps the guessed Downtown buildings and ground for the ones made by `builder/` (see [OURS.md](OURS.md)). Default: the game's own files. The game and the demo read it from `?data=ours`. |
| `districts` | Which far parts to load. `['giza']` is the only optional one today; leave it out for everything, pass `[]` to skip the pyramids. |
| `hour` | Starting time of day in hours (default 16.25). |
| `focus` | A `Vector3` to stream around for the first picture. Default: the ground under the camera. |
| `size` | `[width, height]` in CSS pixels. Default: the canvas size. |
| `detail` | How much is drawn: `'full'` (default), `'laptop'`, `'phone'`, or an object `{name, drawDistance, lodBias, shadows, crowd, defer}` (see "Detail"). A touch device with `streaming: 'low'` and no `detail` gets `'phone'`. |
| `streaming` | How fast tiles are built while you move: `'low'`, or `{radius, ms, perFrame}` (see "Streaming"). Default: as the game does it. |
| `THREE` | Optional. Your `three` namespace. It must be the same copy the city's files import (see "One copy of three.js"); otherwise `loadCity` throws. |
| `onProgress(label, 0..1)` | Loading text. |
| `on` | `{giza, more, done, gizaFailed, names, ready}`: callbacks for the far parts arriving. Also `city.on(name, fn)`. |

It resolves to `city`. `city.dispose()` removes everything the city added to the scene, frees it, undoes the patches to three.js that the speed controller made, and closes the audio context.

## One copy of three.js

The city's files import `three` by its bare name, so a page with one import map entry (or a bundler) gives the city and the page the same copy: map `three` and `three/addons/utils/BufferGeometryUtils.js` to your own. Pass the namespace as `THREE` and `loadCity` checks it is that copy and fails with a clear message if it is not (two copies make `instanceof` fail in ways that are hard to trace). The city's reflections use only public three.js calls, but it patches three's shader chunks (`ShaderChunk`) for shadows and night light, which touches every lit material on the page, yours too.

**Release.** The city is made for three.js r170, the version in `package.json`. On r187 it starts and the shaders compile, but lit surfaces come out black, even with shadows off: `light.js` rewrites chunks (`lights_fragment_begin`, `shadowmap_*`, `transmission_fragment`) and hooks the shadow map's private parts (`_viewports`, `map`, `updateMatrices`), and r187 reworked both. Porting that is a piece of work of its own. `site/module-demo.html?three=./some/three.module.js` loads another release in the demo, to try it.

## Drawing order

The street layers and the facade group (render orders 5 to 26, up to 59 while the speed controller is on) draw in that order, and the street layers sit behind walls and roofs but are not tested against your objects when the speed controller is off, so anything of yours at the default render order is drawn first and can be painted over. Set `object.renderOrder = city.hostRenderOrder` (100) on your opaque objects: they draw after the whole city, still depth-tested against buildings and bridges. Transparent objects always draw after opaque ones, so they only need the same number to sort among themselves. `site/module-demo.html?compare` adds a second cube at the default order next to the first.

## Streaming

Tiles are built on the main thread in slices, which is where long frames come from while moving fast. `streaming` sets the slice: `ms` (time per frame, default 4), `perFrame` (most tiles built per frame, default no limit) and `radius` (metres around the camera that get detailed tiles, default 3000, 1300 on a phone). `'low'` is `{radius: 1300, ms: 2, perFrame: 1}`. `city.streaming({...})` changes it later and returns the current values; `?streaming=low` does it on the demo page. Lower values mean fewer long frames and more pop-in when you fly fast.

## Detail

`loadCity({detail})` and `city.setDetail(detail)` say how much of the city is drawn. The name sets a whole bundle; an object overrides single numbers (`city.setDetail({lodBias: .5})` keeps the current name).

| Name | What it is for | Draw distance | Near models swap | Shadows | Crowd |
|---|---|---|---|---|---|
| `'full'` (default) | the game's own picture, unchanged | x1 | x1 | all four maps | x1 |
| `'laptop'` | a laptop with shared graphics: small textures, shorter view | x.5 | x.35 | the two near maps | x.22 |
| `'phone'` | the light city: the phone textures and counts, the shortest view | x.4 | x.25 | the two near maps | x.25 |

- `drawDistance`: times the view distance. The haze moves with it, so the edge stays hidden. Tiles are also built to that distance only.
- `lodBias`: times the distance at which near things switch to their light twin or fade out: landmark models, the light twins of shop and prop sets, street clutter. Smaller means sooner.
- `shadows`: `'full'`, `'near'` (the two maps around the camera; farther away is lit) or `'off'`.
- `crowd`: times the people and traffic, through the same call the game uses.
- `defer`: start the heavy extras (people and car models, far landmarks, the lions, the harbour, cats, the road to the pyramids) only after the first picture. On for `'laptop'` and `'phone'`, off for `'full'`.
- `'phone'` also loads the phone textures and sets `city.phone`. `'laptop'` and `'full'` keep the device's own setting. `setDetail` changes the numbers above at any time, not the textures or counts chosen at load.
- `props`: times the radius of façade props (balconies, shutters, awnings, laundry, AC units). 1 / .35 / .3.
- `peopleLod`: times the distances at which people drop to a lighter body and, farther out, a third, lightest one. 1 / .4 / .4.
- `buildingLod`: times the distance up to which buildings are drawn with their full shape; beyond it, and beyond 1500 m x this at full, they are the plain far boxes. 1 / .4 / .35. Landmarks swap to their far twins .75 sooner when it is below 1.
- Light details (`'laptop'`, `'phone'`) use `_s` / `_xs` texture variants and the split data below.
- `city.detail` is the current setting.

### First load

`'laptop'` and `'phone'` load only what is near the camera before the first picture and stream the rest after it. The city's corrections (the old-city fixes, Nile, trees, Tahrir, Gezira and the harbour, which in `'full'` run in the browser over every building and street) are made once, offline, by `tools/bake-patches.mjs` and read from four files: `layers_p.json` (every layer but the three big ground ones), `buildings_p.json` and `streets_p.json` (already corrected, points as steps), and `patch_meta.json` (what is left over: removed buildings, street types, the Gezira paved test, the Tahrir cut and posts). The ground layers that are big (minor streets, sides, walks) come in `lay_<i>_<j>.json` squares of 500 m, fetched by distance from the camera (`layers_idx.json` lists them); only the squares within about 380 m of the view are waited for. Tahrir, the Nile, Gezira and the harbour start after the picture unless the camera is already near them. `trees_c.json` comes first and `trees_gf.json` after; the poster, advert and wear textures start once the first picture is out. `'full'` still reads the original `layers.json`, `buildings.json` and `trees.json` and runs the corrections live, so it looks and costs as before. `node tools/split-data.mjs OUTDIR` writes all of the above (it needs `three`, so run it on a build machine) and `test/split.mjs` checks the files against a fresh bake and that every ground triangle is in a square. About 2.9 MB reach the first picture on both details at the Al-Azhar view.

To see a street-level pair for a detail: `node tools/bench.mjs OUT --details=laptop --walk` walks between Al-Azhar and Al-Muizz and takes two pictures a second apart (`NAME-street-a.png`, `NAME-street-b.png`).

## Solids

- `solidsNear(x, z, r)` → `[{ring, base, top, kind, name?, noAnchor?, noPerch?}]`. `ring` is a `Float32Array` of x, z pairs running clockwise seen from above with north up, so the outward normal of the edge a→b is `(b.z - a.z, a.x - b.x)`. `base` and `top` are heights in metres. `kind` is `'building'`, `'landmark'` (an invisible stand-in for a modelled landmark), `'deck'` or `'pier'`. Landmark stand-ins carry `noAnchor` and `noPerch`: they are rough. Only the outer ring of a building is given; courtyards are not holes.
- `polesNear(x, z, r)` → `[{x, z, r, y0, y1, rings?}]` for minarets and the Cairo Tower. `rings` lists `{y, r}` steps up the shaft.
- `onSolids(fn)` / `onSolidsRemoved(fn)` return an unsubscribe function. `fn(solids)` is called when solids arrive later (the landmark stand-ins and Giza), and `onSolidsRemoved`'s `fn(solids)` when buildings are unloaded again: the solids that were taken away are passed (the same objects `solidsNear` gave before). From then on `solidsNear`, `insideBuilding`, `topAt` and `raycast` no longer see them. A host that keeps its own copy of the solids (for a physics world, say) drops them there. The city itself unloads through `city.core.removeB(indices)`, which does all of this; the building list keeps its numbers.
- `topAt(x, z)`: the roof, a low bridge deck, or the ground.
- `insideBuilding(x, z)` → boolean.
- `raycast(origin, dir, maxDist)` → `{point, normal, solid, distance} | null`. `solid` is `null` for the ground.

## Ground and water

`groundAt(x, z)`, `isWater(x, z)` (false outside the mapped area), `waterLevel` (the Nile surface, -3.5 m), `surfaceAt(x, z)` → `'asphalt' | 'setts' | 'pavement' | 'dirt' | 'floor' | 'water'`. `surfaceAt` is worked out from the street under you, the old quarter and what stands around; it does not tell grass from dirt yet.

## Streets and places

- `streetsNear(x, z, r)` → `[{pts, width, cls, name?, nameAr?, oneway?}]`. `pts` is a `Float32Array` of x, z pairs. `cls` is `'path'`, `'street'`, `'avenue'` or `'highway'`.
- `streetAt(x, z)` → `{name, nameAr, district, districtAr}`. The map has no district borders: `district` is the nearest of a short list of well-known districts, or `''`. Names are OSM's. At the Al-Azhar and Al-Muizz crossing OSM names both carriageways Gawhar Al Qa'ed, so that is what `streetAt` returns there (the Al-Azhar way ends at the crossing; see the OSM gaps). The Al-Azhar tunnel lines no longer give their name to the street above them, and a lane west of Al-Muizz that OSM tags with Al-Muizz's name has no name here.
- `placesNear(x, z, r)` → the named places of the map `[{id, kind, name, nameAr, x, y, z, cuisine?, osm?}]`. Ids are stable. Around the old city (Al-Azhar, Al-Muizz, Bab Zuweila) the list also holds real OpenStreetMap places: `kind` is `'bakery'`, `'pastry'`, `'confectionery'`, `'restaurant'`, `'fast_food'`, `'cafe'`, `'mosque'` or `'koshary'`, `osm` is the element (`'n123'` node, `'w123'` way) and `cuisine` is OSM's `cuisine` tag when it has one. Nothing is invented: OSM has only two bakeries there and both have no name (`name` is `''`), and no koshary shop within 1 km (the nearest are about 1.7 km away). Both are listed in `builder/docs/osm-gaps.md`. Where a sign of the game's own marks the same place (within 12 m, same name) the OSM kind, cuisine and ref are put on that place.
- `isQuiet(x, z)`: true in mosque courts and prayer areas.
- Al-Muizz Street south of Al-Azhar to Bab Zuweila is in `streetsNear` (class `'path'`, 6 m wide, `streetAt` names it) and drawn on the pedestrian paving. The two building footprints that stood on it were taken out (like `removeBuilding`, so `onSolidsRemoved` does not fire for them: they never existed for the module's questions). The data comes from `site/oldcity.json`, made by `node tools/old-city.mjs` from OSM at the pinned date (`--check` tells whether the file is current); the hand parts are in `builder/corrections/old-city.json`.
- `kerbAt(x, z)` → the kerb height in metres under that point, `0` when none. It is `city.kerbHeight` (0.15 m) on the 2.4 m of pavement beside the roadway of a street, avenue or highway, and `0` on the roadway, on paths and plazas, on bridge decks, in water and inside buildings. The street data holds no kerb outlines, so this is worked out from the street list and kerbs are not drawn as geometry. A host that wants to step a character up or down uses the value as the height of the step.
- `city.landmarks` → `[{id, name, nameAr, x, y, z, facing}]`. `facing` is the heading that looks at the landmark from the place the game starts a ride. Bab Zuweila (`id: 'bab-zuweila'`, باب زويلة, from OSM way `w775853319`) is one of them; its mosques are `kind: 'mosque'` in `placesNear`.
- `city.origin` → `{lat, lon}` of the world's (0, 0).

## Light

`setTime(hours)`, `city.sun` (`{dir: Vector3, color}`; `dir` points to the sun), `city.night` (0..1), `city.uniforms` (the shared shader uniforms), `city.shade(material, {instanced})` (gives a material the city's fog, night and look).

## Every frame

- `city.frame(dt, focus, camera, mode?)` streams around `focus`, and runs life, traffic and light. It returns `true` when the picture needs drawing. It never moves an object you added. `mode` is for games: `{riding, flying, rider, moto, bird, blur}`. `blur` (0 to 1) overrides the motion-blur strength, which is otherwise .62 riding, .5 flying and .32 otherwise; a camera that turns fast (a swing) looks sharper around .2.
- `city.render()` draws through the post chain. `city.addToPost(object3d)` adds your object to the city's scene so it is drawn in that chain.
- `city.resize(w?, h?)` after the canvas changes size.
- `city.beat(now)` holds an even beat on screens with a high refresh rate. Optional.
- `city.stats()` → `{camera: {calls, triangles, scene: {calls, triangles}, post: {calls, triangles}}, shadow: {calls, triangles, age, mean: {calls, triangles}}}`. `camera` is everything the last picture drew (the shadow maps too, when it redrew them); `scene` is the city's own pass and `post` the picture chain. `shadow.calls` and `.triangles` are from the last picture that drew shadows (they no longer read 0 in settled pictures), `age` is how many pictures ago that was, and `mean` the average per picture.
- `city.quality` and `city.setQuality('auto' | 0 | 1 | 2)`. The auto controller works through `frame`/`render`.
- `city.audio` → `{context, output, setVolume(v), mute(bool), volume, muted}`. `context` and `output` are an audio context of yours and a gain node connected to its speakers: connect your own sounds to `output` and duck it as you like (they are made when first asked for, so ask after a click or key press). `setVolume` and `mute` are for the city's own sound (below) and make nothing.
- `city.near(x, z, radius)` → `{people, cars}`: who is there now. A person is `{x, y, z, heading, speed, kid}`, a car `{x, y, z, heading, speed, length, width, parked}` (moving cars first, then parked ones). Only what the city has made appear at that moment, which is within about 130 to 290 m of the camera, and not your own `addPerson` people. `heading` and `speed` are in metres and seconds, like yours.

## People and traffic for a host game

The city's people and cars are drawn and moved by the city. A game on top of it can keep them away, add its own characters, and make them react. All places are `x` east, `z` south, in metres.

```js
// keep a circle clear: the city's people and cars do not walk or drive in (cars stop short of it, people who stand in it leave)
const clear = city.keepClear(x, z, 12);          // → {move(x, z, radius?), remove()}
clear.move(x2, z2);                              // follow your player
clear.remove();

// a character of the page, drawn as one of the city's own people (same bodies, clothes, walk and standing)
const me = city.addPerson({x, z, heading: 0, look: 'woman'});   // look: 'man' | 'woman' | 'kid' (default: any)
// height (metres, default: the model's own) and pose: 'stand' (default), 'sit', 'wave' or 'carry' (a tray with tea glasses)
const waiter = city.addPerson({x, z, look: 'man', height: 1.8, pose: 'carry'});
waiter.pose('wave');                             // change it later; 'sit' sits on a seat of 0.45 m unless you give another (seat: 0.45 in addPerson, or waiter.pose('sit', 0.45)); under 0.2 m they sit on the ground
waiter.height(1.65);
const lookout = city.addPerson({x, z, y: 14.2, pose: 'wave'});   // y: the metres above the sea the feet stand at (the scale of groundAt), for a balcony or a roof; without y they follow the ground
lookout.move(x, z, heading, 14.2);               // the fourth number moves them to another height; pass -Infinity to go back to the ground
me.move(x, z);                                   // put them there; they walk (play the walking pose) when you move them, and face the way they go
me.move(x, z, heading);                          // or face a heading
me.face(heading);
me.remove();

// a horn, a bell or a fright at a point
const {people, cars} = city.react(x, z, 40, 'horn');
```

- Poses are baked from the licensed Rocketbox clips of the city's own people (see CREDITS.md); no new asset. `'sit'` is the sitting clip, `'wave'` the idle clip with the right arm raised and the forearm swaying, `'carry'` the idle (or, moving, the slow walk) with both arms forward holding a brass tray with two tea glasses. An unknown pose throws before anything is taken. `height` scales the person; sitting people rest on the seat height you give.
- `keepClear` can be called at any time, also while the people are still loading: the zone counts at once, and whoever was standing in it is sent away as soon as the people are there.
- `keepClear` also makes sure nothing of the city's walks into a person added with `addPerson`: they are solid to the traffic, and the crowd walks round them. Parked cars stay where they are. Circles do not stop your own objects or the motorcycle.
- `addPerson`: at most 12 at a time (it throws when none is left). They appear once the people have loaded (a moment after `loadCity` resolves), and are seen as far as the crowd is drawn (130 to 230 m). `heading` points along `(sin a, cos a)` in x, z.
- `react(x, z, radius, kind)` returns how many people and cars answered. `'horn'` (default): people who stand look towards it, people within half the radius step aside, drivers in the radius brake for a moment and some honk back. `'bell'`: people look, nobody moves, drivers carry on. `'scare'`: everyone in range steps away quickly and drivers brake. People who sit, play ball or are crossing the road are left alone. The honk-back is a sound, so it is heard only when the city's sound is on (`sound: true`, see below); with `sound: false` the drivers still brake and still honk back, as the `'honk'` event (below).

## Markers

```js
const m = city.marker({x, z, y: 3, colour: 0x4ad2ff, size: 6});   // y: default just above the ground; size: metres across
m.move(x2, z2);  m.move(x2, z2, y2);  m.colour('#ff8a3c');  m.remove();
```

A soft glow that breathes. It is one flat square that turns to the camera, with a shared texture and additive blending: no lights, no shadows, no fog, so dozens are cheap on a phone. It is drawn at `city.hostRenderOrder` (after the whole city, still hidden behind buildings). `dispose()` removes the ones that are left.

## Events

`city.on(name, fn)` (and the `on` option) returns an unsubscribe function.

- `'ready'`: `fn(part)` once for each part that a light detail loads after the first picture: `'names'` (street names, so `streetAt` and the names in `streetsNear` answer), `'quiet'` (quiet courts), `'tahrir'`, `'nile'`, `'gezira'`, `'harbour'` and `'giza'`. A part that was already near the camera at the start is loaded before the first picture and still announces itself. `'names'` is also its own event (`city.on('names', fn)`). Until then `streetAt` gives `name: ''` and `streetsNear` leaves names out; neither remembers that answer, so asking again afterwards gives the name.
- `'athan'`: `fn({playing, prayer})`. `playing: true` when the city's clock (`setTime`) passes the time of a prayer (`prayer` is `'dhuhr'`, `'asr'`, `'maghrib'` or `'isha'`), `playing: false` when the call is over: after its length (206 s of real time), or when the clock moves more than an hour on. Use it to turn down your own radio or music. It works with `sound: false` too, and then there is no audio from the city at all, only the event. Dawn is left out, as in the game, because there is no dawn recording yet. A jump of the clock over a prayer by more than three quarters of an hour does not count. `city.dispose()` ends a call that is playing.

- `'honk'`: `fn({x, z})`. A driver answers a `react('horn')` (see above) from that place. It fires with `sound: false` too; with sound on, the horn is also heard.

```js
city.on('athan', ({playing}) => radio.volume = playing ? 0.15 : 1);
```

## Sound

```js
const city = await loadCity({renderer, camera, sound: true});
city.audio.setVolume(0.5);   // 0 to 1 (up to 1.5)
city.audio.mute(true);
```

`sound: true` gives the ambience of the quarter you are in (traffic, horns, voices, birds, the river), vendors and the call to prayer, from the position of the camera. It needs nothing of the game's page: no mute button, sliders or menus, and every control that is not there is left alone. It starts on the first click, key press or touch on the page (a browser allows no sound before one), loads its recordings after that (about 2 MB), and follows `city.setTime`: the call is played when the clock passes a prayer time, so a page that does not move the clock hears no call. `setVolume` and `mute` fade over a moment. `city.dispose()` removes its listeners and closes its audio context. A phone gets the louder, limited chain the game uses. The honk-back of `react('horn')` is heard here too.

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
| `marker.js`, `athan.js` | `city.marker`, and the `'athan'` event |
| `base.js` | the folder data files are loaded from |
| `oldcity.js`, `oldcity.json` | the old city's added street, footprints taken out, places and Bab Zuweila (`tools/old-city.mjs` makes the json) |
| `device.js`, `places.js` | device checks, and the named places and their coordinates |
| `moto-module.js` | `createMoto` |
| `app.js`, `index.html` | the game on top: bike, kite, free camera, menus, controls, sound, save |

`city.core` is the escape hatch the game uses (the scene, the life system, the lists of buildings). It is not part of the interface and can change.

## Taking a building away

`city.removeBuilding(id)` or `city.removeBuilding(x, z)` removes one building (by its number in the building list, or the one at that point; a solid from `solidsNear` is accepted too) and returns its solid, or `null` when nothing is there. It wraps `core.removeB`, so `onSolidsRemoved` fires with that solid. The drawn tile is rebuilt without it, and the street detail around the camera (balconies, shop boards, awnings, washing lines) is worked out again so nothing stays hanging where it stood.

## Not provided yet

- three.js r187 (lit surfaces draw black; see "One copy of three.js").
- The dark blurred bars in a grid along streets at roof level, and shadows on walls far from their casters, reported on an Apple M1 laptop: not reproduced in the module demo on r170 at roof level, so the cause is not found. The shadow code fits four nested maps (`light.js`); a host that sees it can send the three.js release and a screenshot.
- A page without the game's controls needs no time slider (the crowd and the sound read `city.setTime`'s last value).
- `surfaceAt` cannot name grass, and `streetAt`'s districts are a short list.

## Next

Each of these needs a bit of work in the city first:

- `deckAt(x, z)`: the bridge code knows decks; it needs a small public read of its cells. Drawn kerbs (geometry) need kerb outlines in the street data. (`kerbAt` is done.)
- `life.density(v)`: how many people and cars there are. (`near`, `keepClear`, `react` and `addPerson` are done; see "People and traffic for a host game".)
- `signFor(id, {ar, en})`: street and shop signs are drawn from one texture atlas; a sign for a new place needs an entry in it.
- `sound.duck(amount)`: a short fade of the city's sound that comes back by itself (`setVolume` and `mute` do the rest). The `'athan'` event is done.
