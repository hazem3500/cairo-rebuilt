import { centroid, inside } from "./geo.mjs"

export function forecourtRings(spec, project) {
    return (spec.areas ?? []).map(a => {
        const ring = a.ring.map(([lat, lon]) => project(lat, lon))
        return { id: a.id, note: a.note ?? "", ring }
    })
}

export function inForecourt(rings, x, z) {
    return rings.some(f => inside(f.ring, x, z))
}