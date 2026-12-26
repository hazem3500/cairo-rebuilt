#!/usr/bin/env node
// "Our data beside theirs": writes one district of the built map in the shapes the game's own data files already
// have (site/buildings.json and the terrain grids such as site/east_terrain.json), into a separate folder, so the
// game can read either. Nothing in site/ is touched.
//
//   node tools/export-game.mjs [--district downtown] [--out out/game/downtown] [--margin 300] [--with-filler]
//   reads the built map from $CAIRO_MAP_OUT (default out/data)
//
// Files written (see docs/GAME-EXPORT.md for how the game would choose between them):
//   buildings.json  one row per building: [height in dm, source letter, name, garden roof 0|1, [ring in dm, ...], style]
//   terrain.json    [[x0, y0, cell, cols, rows], [heights in dm]] in metres on the game's own frame, rows from the south
//   export.json     what was exported, the frame it is in, the height offset, the counts and the credit
//   LICENSE.md      the data licence (the terrain is Copernicus data under its own terms, stated there)
//
// Map data © OpenStreetMap contributors, ODbL 1.0; Open Buildings by Google; the terrain was produced using Copernicus
// WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the
// European Union and ESA; all rights reserved.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { decodeTile } from "../format/format.js"
import { CREDIT, decodeGround } from "../format/ground.js"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const arg = (name, fallback) => {
    const i = process.argv.indexOf(`--${name}`)
    return i < 0 ? fallback : process.argv[i + 1]
}
const district = arg("district", "downtown")
const margin = Number(arg("margin", 300))
const withFiller = process.argv.includes("--with-filler")
const dataDir = process.env.CAIRO_MAP_OUT || path.join(root, "out", "data")
const outDir = arg("out", path.join(root, "out", "game", district))
const CELL = 15 // metres between terrain nodes (the built ground's own spacing)

// The game's frame: x east and y north in metres from the middle of its map box, the same series for a degree of
// latitude and longitude that its tools/build*.py use. Its files hold decimetres, and the game draws z = -y.
const GAME = { lat: 30.049, lon: 31.241 }
const pr = (GAME.lat * Math.PI) / 180
const MY = 111132.92 - 559.82 * Math.cos(2 * pr) + 1.175 * Math.cos(4 * pr)
const MX = 111412.84 * Math.cos(pr) - 93.5 * Math.cos(3 * pr)

const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, "manifest.json"), "utf8"))
const { origin, projection } = manifest
const di = manifest.districts.findIndex(d => d.id === district)
if (di < 0) throw new Error(`no district "${district}"; the map has: ${manifest.districts.map(d => d.id).join(", ")}`)
// Our map is metres east (x) and south (z) of Tahrir Square; the game's is metres east and north of its own origin.
const toGame = (x, z) => {
    const lon = origin.lon + x / projection.metresPerDegreeLon, lat = origin.lat - z / projection.metresPerDegreeLat
    return [(lon - GAME.lon) * MX, (lat - GAME.lat) * MY]
}
const fromGame = (x, y) => {
    const lon = GAME.lon + x / MX, lat = GAME.lat + y / MY
    return [(lon - origin.lon) * projection.metresPerDegreeLon, -(lat - origin.lat) * projection.metresPerDegreeLat]
}

// zlib.crc32 of the game's tools, so the pseudo-random garden roofs match what they would have chosen.
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc32 = s => { let c = 0xffffffff; for (const b of Buffer.from(s)) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }

const SOURCE = { "osm-height": "m", "osm-levels": "f", "by-hand": "m", "open-buildings": "g", guessed: "e" }
const HOLY = new Set(["worship", "historic", "museum"])

const rows = []
let lost = 0, filler = 0
for (const t of manifest.tiles) {
    for (const b of decodeTile(fs.readFileSync(path.join(dataDir, t.file))).buildings) {
        if (b.district !== di) continue
        if (b.outline === "filler" && !withFiller) { filler++; continue }
        const pts = []
        for (let i = 0; i < b.pts.length; i += 2) {
            const [x, y] = toGame(b.pts[i], b.pts[i + 1]).map(v => Math.round(v * 10))
            const last = pts[pts.length - 1]
            if (!last || last[0] !== x || last[1] !== y) pts.push([x, y])
        }
        if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop()
        let area2 = 0, cx = 0, cy = 0
        pts.forEach(([x, y], i) => {
            const [u, v] = pts[(i + 1) % pts.length]
            const cross = x * v - u * y
            area2 += cross; cx += (x + u) * cross; cy += (y + v) * cross
        })
        if (pts.length < 3 || area2 === 0) { lost++; continue }
        if (area2 < 0) pts.reverse() // the game's rings run counter-clockwise
        const m2 = Math.abs(area2) / 200 // square metres
        const centre = [cx / (3 * area2) / 10, cy / (3 * area2) / 10]
        const h = b.height
        const style = HOLY.has(b.use) ? 3 : h > 42 ? 1 : 0
        const garden = crc32(`g${Math.round(centre[0] * 7 + centre[1])}`) % 100 < 52 && m2 > 110 && style !== 3 && h < 60 ? 1 : 0
        const src = SOURCE[b.heightFrom] === "g" && h >= 30 ? "t" : SOURCE[b.heightFrom]
        rows.push([Math.round(h * 10), src, b.name ?? b.nameAr ?? "", garden, [pts.flat()], style])
    }
}
if (!rows.length) throw new Error(`no buildings in "${district}"`)

// The ground on a square grid in the game's frame, found by sampling ours; the heights count up from the river.
const g = decodeGround(new Uint8Array(fs.readFileSync(path.join(dataDir, manifest.ground.file))))
const xs = rows.flatMap(r => r[4][0].filter((_, i) => i % 2 === 0)), ys = rows.flatMap(r => r[4][0].filter((_, i) => i % 2 === 1))
const x0 = Math.floor((Math.min(...xs) / 10 - margin) / CELL) * CELL, y0 = Math.floor((Math.min(...ys) / 10 - margin) / CELL) * CELL
const cols = Math.ceil((Math.max(...xs) / 10 + margin - x0) / CELL) + 1, nrows = Math.ceil((Math.max(...ys) / 10 + margin - y0) / CELL) + 1
const heights = []
for (let j = 0; j < nrows; j++)
    for (let i = 0; i < cols; i++) heights.push(Math.max(0, Math.round((g.sample(...fromGame(x0 + i * CELL, y0 + j * CELL)) - g.waterLevel) * 10)))
flattenDowntown(heights, cols, nrows, x0, y0)

const llToGame = (lat, lon) => [(lon - GAME.lon) * MX, (lat - GAME.lat) * MY]
const fcSpec = JSON.parse(fs.readFileSync(path.join(root, "corrections/forecourts.json"), "utf8"))
const fcRings = fcSpec.areas.map(a => a.ring.flatMap(([lat, lon]) => {
    const [gx, gy] = llToGame(lat, lon).map(v => Math.round(v * 10))
    return [gx, gy]
}))

fs.mkdirSync(outDir, { recursive: true })
const write = (f, v) => fs.writeFileSync(path.join(outDir, f), v)

function flattenDowntown(heights, cols, rows, x0, y0) {
    const orig = heights.slice()
    let ti = 0, tj = 0, best = 1e18
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const d = (x0 + i * CELL - (-511)) ** 2 + (y0 + j * CELL - (-510)) ** 2
        if (d < best) { best = d; ti = i; tj = j }
    }
    const tk = tj * cols + ti
    for (let pass = 0; pass < 4; pass++) {
        const n = heights.slice()
        const anchor = heights[tk]
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const k = j * cols + i
            if (k === tk || orig[k] < 12) { n[k] = heights[k]; continue }
            let sum = 0, c = 0
            for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const ii = i + di, jj = j + dj
                if (ii < 0 || ii >= cols || jj < 0 || jj >= rows) continue
                sum += heights[jj * cols + ii]; c++
            }
            let v = Math.round(orig[k] * 0.4 + (sum / c) * 0.6)
            v = Math.min(anchor + 40, Math.max(anchor - 40, v))
            n[k] = Math.max(0, v)
        }
        heights.splice(0, heights.length, ...n)
    }
    heights[tk] = orig[tk]
    for (let k = 0; k < orig.length; k++) if (orig[k] < 12) heights[k] = orig[k]
}

const compact = list => "[\n" + list.map(r => JSON.stringify(r)).join(",\n") + "\n]\n"
write("buildings.json", compact(rows))
write("terrain.json", compact([[x0, y0, CELL, cols, nrows], heights]))
write("forecourts.json", JSON.stringify({ rings: fcRings }, null, 2) + "\n")
const count = f => rows.filter(f).length
write("export.json", JSON.stringify({
    what: "One district of the built Cairo map in the shapes the game's own data files have",
    district, builtFrom: { format: manifest.format, osmDate: manifest.osmDate ?? null, version: manifest.version ?? null },
    frame: { note: "metres east (x) and north (y) of the game's origin; files hold decimetres; the game draws z = -y", lat: GAME.lat, lon: GAME.lon, metresPerDegreeLat: MY, metresPerDegreeLon: MX },
    buildings: { file: "buildings.json", count: rows.length, fillerLeftOut: withFiller ? 0 : filler, degenerateDropped: lost, bySource: Object.fromEntries(["m", "f", "g", "t", "e"].map(s => [s, count(r => r[1] === s)])) },
    terrain: { file: "terrain.json", header: "[x0, y0, cell, cols, rows] in metres, then cols * rows heights in decimetres, row by row from the south", x0, y0, cell: CELL, cols, rows: nrows,
        heightsAbove: "the river", riverBelowTahrirStreet: -g.waterLevel, note: "land counts up from the Nile, which is 0, so the game's rule that anything under 0.06 m is water holds; subtract riverBelowTahrirStreet to get metres above the street at Tahrir Square", source: "Copernicus DEM GLO-30, smoothed to bare ground" },
    credit: CREDIT,
}, null, 2) + "\n")
fs.copyFileSync(path.join(dataDir, "LICENSE.md"), path.join(outDir, "LICENSE.md"))
console.log(`${district}: ${rows.length} buildings (${filler} invented blocks left out), terrain ${cols} x ${nrows} at ${CELL} m -> ${path.relative(process.cwd(), outDir) || "."}`)
