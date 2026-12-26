import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { built, dataDir } from "./helpers.js"

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "tools", "export-game.mjs")

built("the game export writes buildings and terrain in the game's shapes", () => {
    const out = fs.mkdtempSync(path.join(process.env.TMPDIR || os.homedir(), "cmexport-"))
    try {
        execFileSync("node", [script, "--district", "downtown", "--out", out], { env: { ...process.env, CAIRO_MAP_OUT: dataDir } })
        const rows = JSON.parse(fs.readFileSync(path.join(out, "buildings.json"), "utf8"))
        const [head, heights] = JSON.parse(fs.readFileSync(path.join(out, "terrain.json"), "utf8"))
        const info = JSON.parse(fs.readFileSync(path.join(out, "export.json"), "utf8"))
        assert.equal(rows.length, info.buildings.count)
        assert.ok(rows.length > 1000)
        for (const [h, src, name, garden, rings, style] of rows) {
            assert.ok(Number.isInteger(h) && h > 0, "height in whole decimetres")
            assert.ok("mfgte".includes(src) && typeof name === "string" && (garden === 0 || garden === 1) && [0, 1, 3].includes(style))
            const r = rings[0]
            assert.ok(r.length >= 6 && r.length % 2 === 0 && r.every(Number.isInteger))
            let a = 0
            for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]
            assert.ok(a > 0, "rings run counter-clockwise, like the game's")
        }
        // The frame is the game's: Downtown lies a kilometre or two from its origin, not tens of kilometres.
        const [x0, y0, cell, cols, nrows] = head
        assert.ok(Math.abs(x0) < 3000 && Math.abs(y0) < 3000 && cell === 15)
        assert.equal(heights.length, cols * nrows)
        assert.ok(heights.every(v => Number.isInteger(v) && v >= 0) && heights.some(v => v === 0) && heights.some(v => v > 30))
        assert.ok(fs.existsSync(path.join(out, "LICENSE.md")))
    } finally {
        fs.rmSync(out, { recursive: true, force: true })
    }
})
