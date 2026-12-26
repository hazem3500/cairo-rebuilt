1	# Corrections
2	
3	Hand fixes that survive every rebuild. The pipeline reads OpenStreetMap first, then applies these files on top, so a
4	correction here wins over both OSM and the pipeline's guesses. Everything here is part of the map's database and is
5	shared under the ODbL 1.0 like the rest of it (see [`../LICENSE-DATA.md`](../data/LICENSE.md)).
6	
7	**Best of all, fix OpenStreetMap itself** when the real world is what's wrong (a missing building, a wrong name, a
8	missing `height` or `building:levels`): everyone benefits, and the next rebuild picks it up. Use these files for what
9	OSM can't or shouldn't hold, or while an OSM fix waits.
10	
11	**Only add what you know first-hand or from a freely licensed source.** Never copy or trace from Google Maps, Google
12	Earth, Street View, Apple Maps or any other commercial map or photo: their terms don't allow it, and it would make the
13	whole map unusable for everyone.
14	
15	| File | What it fixes |
16	| --- | --- |
17	| `features.csv` | One row per OSM element (`w123` way, `r456` relation, `n789` node): a better `height` or `min_height` in metres, `levels`, a `roof` (`flat`, `gabled`, `hipped`, `pyramidal`, `dome`, `onion`, `skillion`, `round`), a `use` (`building`, `worship`, `historic`, `tower`, `civic`, `museum`, `kiosk`), `name_en`, `name_ar`, `hide` (`yes` drops it), and a `note` saying how you know. Leave a cell empty to keep the OSM value. |
18	| `added.geojson` | Buildings OSM doesn't have yet: polygons in longitude/latitude with `height` (metres), and optionally `roof`, `use`, `name_en`, `name_ar`, `source` (how you know). Draw them in any GeoJSON editor. |
19	| `models.json` | Hand-built 3D models (parts files under `models/`): where each stands, its heading, and the OSM elements it replaces (they are hidden when the map is built). `far` lists models outside the tiles (the Giza pyramids) with the height of their ground above Tahrir, and `farGround` the valley floor under them. |
20	| `ground.json` | Plateaus: a ring from OSM inside which the ground is one level, with a skirt that blends back to the DEM (the Citadel's rock spur). |
21	| `landmarks.json` | The named places the map points at, and the extras some of them need (the Cairo Tower's shaft). |
| `forecourts.json` | Open ground and landmark aprons where no building should stand: hand rings in latitude and longitude. The build drops OSM and Open Buildings footprints whose centre lies inside; the Downtown game export carries the same rings. |
22	| `old-city.json` | The old city around Al-Azhar and Bab Zuweila: Al-Muizz Street south of Al-Azhar (OSM way ids), how much of a footprint on it counts as blocking, the lane that carries the wrong name, the kinds of places to take from OSM, and the OSM gaps listed in `docs/osm-gaps.md`. Read by `tools/old-city.mjs`, which writes the game's `site/oldcity.json`. |
| `districts.json` | Each district: its border (OSM neighbourhood polygons by way id, or a hand-drawn ring), its era and what its buildings look like (wall palette, roof colour, material, roof shapes), the height range used only where a height is guessed, and how fully its street frontage is filled. See below. |
23	
24	Find an element's id by clicking it on https://www.openstreetmap.org (the "Query features" tool), or read it from the
25	`osm` field of a building in the built tiles.
26	
27	After editing, rebuild with `npm run data:build` (or `npm run build` inside `builder/`) and check it with `npm run data:test`.
28	
29	## districts.json
30	
31	A building (and a point on a street) takes the **first** district in the file whose border holds it. Outside every
32	border it takes the district with the nearest border within 300 m, else the one whose border `source` is `none`.
33	
34	```
35	{ "id", "name", "ar", "style",
36	  "era":     "when it was built and what it looks like, one line",
37	  "about":   "what the cited source says, in a sentence",
38	  "sources": [ { "title", "url", "licence" } ],       // freely licensed only (Wikipedia is CC BY-SA 4.0)
39	  "border":  { "source": "osm", "ways": [OSM way ids], "north": lat, "south": lat, "note": "which polygons" }
40	          or { "source": "hand", "rings": [ [[lat, lon], ...] ], "note": "why OSM has none" }
41	          or { "source": "none" },
42	  "walls": ["#rrggbb", ...], "roof": "#rrggbb", "material": "brick|stone|concrete|plaster",
43	  "roofs": { "flat": 0.7, "hipped": 0.3 },            // shares for untagged small buildings (under 350 m2)
44	  "height": [low, high],                             // metres, only for heights that are guessed
45	  "fill": 0..1, "rows": 1|2, "tight": true }         // filler density, how many blocks deep, narrower blocks
46	```
47	
48	- **Borders.** OSM has no qism boundaries here, only neighbourhood (shiakha) and island polygons, which the pipeline
49	  fetches as the pinned `districts` layer (same date and lock as the other layers, `pipeline/queries.mjs`). Each
50	  district lists the polygons that belong to it. `north` / `south` cut a polygon at a latitude: Gezira is the island's
51	  OSM polygon south of 30.0535 N, Zamalek the same polygon after it. A `hand` ring is for a place OSM has no polygon
52	  for; none is used today. The build log says which source each district's border came from.
53	- **Character.** Eras and descriptions come from the Wikipedia pages in `sources` (CC BY-SA 4.0; paraphrased, nothing
54	  copied). The palettes, roof colours and roof shares are our reading of them, not measurements: change them freely
55	  and say why in the pull request.
56	- **What it never touches.** A height, floor count, `roof:shape`, `building:colour`, `building:material` or `roof:colour`
57	  from OSM (or a hand correction) wins over everything here, and the district `height` range only fills heights that
58	  are guessed. Measured heights are not changed.
59	