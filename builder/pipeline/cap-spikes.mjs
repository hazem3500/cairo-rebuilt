import { area, centroid } from "./geo.mjs"

const MAX_A = 120
const MIN_H = 15
const CELL = 45

/** Tiny footprints whose height came from the raster alone, capped to the median of neighbouring blocks (see docs/height-check.md). */
export function capRasterSpikes(buildings) {
    const buckets = new Map()
    for (const b of buildings) {
        if (b.outline === "filler" || b.flags & 1) continue
        const [cx, cz] = centroid(b.pts)
        const k = `${Math.floor(cx / CELL)}_${Math.floor(cz / CELL)}`
        if (!buckets.has(k)) buckets.set(k, [])
        buckets.get(k).push(b)
    }
    let capped = 0
    for (const b of buildings) {
        if (b.height < MIN_H || Math.abs(area(b.pts)) >= MAX_A) continue
        if (b.heightFrom !== "open-buildings") continue
        const [cx, cz] = centroid(b.pts)
        const hs = []
        for (let di = -1; di <= 1; di++)
            for (let dj = -1; dj <= 1; dj++) {
                for (const n of buckets.get(`${Math.floor(cx / CELL) + di}_${Math.floor(cz / CELL) + dj}`) ?? []) {
                    if (n === b || Math.abs(area(n.pts)) < 40) continue
                    if (n.heightFrom === "open-buildings" && Math.abs(area(n.pts)) < MAX_A) continue
                    hs.push(n.height)
                }
            }
        if (hs.length < 2) continue
        hs.sort((a, b) => a - b)
        const med = hs[hs.length >> 1]
        if (b.height <= med + 0.5) continue
        b.height = Math.max(2.5, Math.round(med * 2) / 2)
        capped++
    }
    return { capped }
}