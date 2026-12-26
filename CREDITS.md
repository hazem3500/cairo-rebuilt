# Credits and licenses

The [MIT License](LICENSE) covers the code and the models, textures and sounds made for this project. The items below belong to others and keep their own terms. If you publish a copy or a new version, keep these credits visible. The game shows them under Settings.

## Map data

| What | From | License |
|---|---|---|
| Streets, bridges, water, places and most building outlines | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| More building outlines | Microsoft, through the UN Egypt Buildings layer | ODbL 1.0 |
| Building heights | [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), 2023 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Ground height | AWS Terrain Tiles by Mapzen, with SRTM data courtesy of the U.S. Geological Survey | Open, credit asked |
| Downtown buildings and ground with `?data=ours` (`site/data/ours/downtown/`) | The builder's export of Downtown: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and Open Buildings by Google for the buildings (ODbL 1.0); the ground is produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Licence text in `site/data/ours/downtown/LICENSE.md` | Buildings ODbL 1.0; ground the Copernicus WorldDEM-30 licence, a separate file |

The data builder in [`builder/`](builder/README.md) remakes map data from the downloads below. Its output is a separate set of files, listed layer by layer in [`builder/LICENSE-DATA.md`](builder/LICENSE-DATA.md). All of it is credited "© OpenStreetMap contributors · Open Buildings by Google", and the ground adds the Copernicus line.

| What (built by `builder/`) | From | License | Data as of |
|---|---|---|---|
| Building outlines, heights, floors, roof shapes and names; streets, bridges, rail, water, parks, squares, places; the district borders (neighbourhood and island polygons) | [OpenStreetMap](https://www.openstreetmap.org/copyright), read through Overpass at a pinned date (`builder/pipeline/osm.lock.json`) | ODbL 1.0 | 2026-12-01 |
| Street level: what each street is made of, trees, street lamps, shops and amenities, metro stations and entrances, building entrances, speed bumps and crossings | OpenStreetMap | ODbL 1.0 | 2026-12-01 |
| Building outlines where OpenStreetMap has none, kept at confidence 0.70 or more and cut back from OSM buildings and streets | [Google Open Buildings](https://sites.research.google/gr/open-buildings/) v3 (S2 cell 145), published 2023-06-23 | Offered under CC BY 4.0 or ODbL 1.0; the database takes the ODbL | v3 |
| Building heights where OpenStreetMap has none: the median of the raster's building cells inside each outline (presence 0.50 or more, never the raster's 100 m cap) | [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) v1, the 2023 raster, which holds *Copernicus Sentinel data (2016-2023) processed by the European Space Agency* | Offered under CC BY 4.0 or ODbL 1.0; the database takes the ODbL | imagery of 2023 |
| The bare ground under the map (`ground.bin`, `ground-giza.bin`), smoothed from the surface model | Copernicus DEM GLO-30 (the free and open Public instance, 2021 release, from the AWS Open Data bucket `copernicus-dem-30m`). Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30. | Copernicus WorldDEM-30 licence, not the ODbL: a separate file, with this credit and notice | read 2026-12-25 and 2026-12-26 |
| District character (era, wall palette, roof colour, material): our reading of the descriptions in Wikipedia's pages for Downtown Cairo, Garden City, Zamalek, Roda Island, Abdeen Palace, Boulaq, Islamic Cairo, Dokki, Agouza, Old Cairo, Coptic Cairo, Fustat, Mokattam, Manshiyat Naser, City of the Dead, Mohandiseen and Giza (paraphrased; facts only) | Wikipedia | CC BY-SA 4.0 for the sources; our file is ODbL 1.0 | 2026-12-25 and 2026-12-26 |
| Hand-built landmark models: the Citadel, the Cairo Tower, the Egyptian Museum, the Sultan Hassan and Al-Rifai mosques, Al-Azhar, Bab Zuweila, Qasr el-Nil bridge, the Giza pyramids and the Sphinx | Made for this project from OSM outlines and published dimensions; photographs only looked at, each listed with its author and license in `builder/models/*/SOURCES.md` | Parts files MIT; the models the build places on OSM outlines are part of the ODbL database | 2026-12-25 |
| Estimated heights where nothing above has one, and filler blocks along real streets | Rules in `builder/pipeline/` and the district ranges in `builder/corrections/districts.json`; marked `guessed` and `filler` in the tiles | ODbL 1.0 (derived) | every build |

Nothing was copied or traced from Google Maps, Bing, Apple Maps or any other commercial map, photo or 3D model.

The files in `site/` that hold map data are a database made from OpenStreetMap, so **they are offered under ODbL 1.0, not MIT**. These are `buildings`, `streets`, `layers`, `names`, `nile`, `trees`, `gezira`, `tahrir`, `harb_near`, `gem`, `plateau`, `soundmap`, `giza_*`, `fill_*`, the terrain files and `data/ours/` (which keeps its own `LICENSE.md`). If you improve this data and publish the result, you must share your improved data under ODbL too.

## Models and textures

| What | From | License |
|---|---|---|
| People, the rider's body and clothes, camels, and motion capture | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), © 2020 Microsoft, recombined and edited | [MIT](licenses/microsoft-rocketbox-MIT.txt) |
| Wall, ground and sky photographs | [Poly Haven](https://polyhaven.com) | CC0 |

Landmarks, statues, lions, cats, trees, vehicles, shops and posters were modelled or drawn for this project. Photographs were used for looking and measuring only.

## Sound

| What | From | License |
|---|---|---|
| Call to prayer, recorded in Khan el-Khalili | [3bagbrew](https://freesound.org/people/3bagbrew/sounds/511003/), trimmed | CC0 |
| Crowd voices | [Arabic Speech Commands Dataset](https://github.com/abdulkaderghandoura/arabic-speech-commands-dataset), Abdulkader Ghandoura and others, layered | CC BY 4.0 |
| Dogs and rooster | ESC-10, part of [ESC-50](https://github.com/karolpiczak/ESC-50), K. J. Piczak; recordings by rickyjezz, magnus589, UnderlinedDesigns, jsbarrett and cocoricosound | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

Every other sound is made by code.

## Software and lettering

| What | From | License |
|---|---|---|
| three.js 0.170 (`three.module.min.js`, `BufferGeometryUtils.js`) | [three.js authors](https://threejs.org) | [MIT](licenses/three.js-MIT.txt) |
| Interface font: Alexandria | [The Alexandria Project Authors](https://github.com/Gue3bara/Alexandria) | [SIL OFL 1.1](licenses/alexandria-font-OFL.txt) |
| Letters on signs, drawn as shapes | El Messiri, Aref Ruqaa, Changa, Tajawal, Cairo, Lalezar, Lemonada, Rakkas, Reem Kufi | SIL OFL 1.1 |
