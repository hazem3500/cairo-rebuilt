#!/usr/bin/env node
// Checks the built map against data.sha256, the checksums of every file the pinned downloads and the corrections
// give. Same inputs always give the same bytes, so any difference is a change to the builder, the corrections or the
// locks (and `--write` records the new checksums once that change is meant).
//   node tools/verify-data.mjs [--write] [dir]      dir defaults to $CAIRO_MAP_OUT or out/data
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const args = process.argv.slice(2)
const write = args.includes("--write")
const dir = args.find(a => !a.startsWith("--")) ?? process.env.CAIRO_MAP_OUT ?? path.join(root, "out", "data")
const listFile = path.join(root, "data.sha256")

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)).map(f => `${e.name}/${f}`) : [e.name]))
const sums = {}
for (const f of walk(dir).filter(f => f !== "LICENSE.md").sort()) sums[f] = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, f))).digest("hex")

if (write) {
    fs.writeFileSync(listFile, Object.entries(sums).map(([f, h]) => `${h}  ${f}\n`).join(""))
    console.log(`${Object.keys(sums).length} checksums written to data.sha256`)
    process.exit(0)
}
const want = Object.fromEntries(fs.readFileSync(listFile, "utf8").trim().split("\n").map(l => [l.slice(66), l.slice(0, 64)]))
const bad = [
    ...Object.keys(want).filter(f => !(f in sums)).map(f => `missing   ${f}`),
    ...Object.keys(sums).filter(f => !(f in want)).map(f => `extra     ${f}`),
    ...Object.keys(want).filter(f => f in sums && sums[f] !== want[f]).map(f => `different ${f}`),
]
if (bad.length) { console.error(`${bad.length} files differ from data.sha256:\n  ${bad.slice(0, 40).join("\n  ")}`); process.exit(1) }
console.log(`pass: all ${Object.keys(want).length} files match data.sha256`)
