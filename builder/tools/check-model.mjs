// Checks a model's parts file: gaps, intersections, floating and sunk parts, triangle count.
//   node tools/check-model.mjs models/citadel/parts.json            (flat ground)
//   node tools/check-model.mjs --all                                 (every model in models/)
// Exits 1 with the list of problems. The same check runs in `npm test`.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildGeometry } from "../format/model-geometry.js"
import { checkModel } from "../format/model-check.js"

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const arg = process.argv[2]
if (!arg) { console.error("usage: node tools/check-model.mjs <model.json> | --all"); process.exit(2) }
const files = arg === "--all"
    ? fs.readdirSync(path.join(here, "models")).flatMap(d => fs.readdirSync(path.join(here, "models", d)).filter(f => f === "parts.json" || f === "far.json").map(f => path.join(here, "models", d, f))).sort()
    : [arg]
let failed = false
for (const file of files) {
    const spec = JSON.parse(fs.readFileSync(file, "utf8"))
    const g = buildGeometry(spec)
    const r = checkModel(spec, g)
    const byKind = {}
    for (const p of g.parts) byKind[p.group] = (byKind[p.group] ?? 0) + p.tris
    console.log(`${spec.name}: ${r.parts} parts, ${r.triangles} triangles (budget ${r.budget})`)
    console.log(Object.entries(byKind).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `  ${k}: ${v}`).join("\n"))
    if (r.problems.length) { console.error(`${r.problems.length} problems:\n  ` + r.problems.join("\n  ")); failed = true }
    else console.log("no gaps, cuts, floating or sunk parts")
}
process.exit(failed ? 1 : 0)
