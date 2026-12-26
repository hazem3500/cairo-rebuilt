// Where the built map is (builder/out/data, or $CAIRO_MAP_OUT) and how tests that need it behave without it.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { test } from "node:test"

export const dataDir = process.env.CAIRO_MAP_OUT || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out", "data")
export const dataPath = file => path.join(dataDir, file)
export const haveData = fs.existsSync(dataPath("manifest.json"))
/** A test about the built map: skipped, with the reason, until `npm run data:build` has made it. */
export const built = (name, fn) => test(name, { skip: haveData ? false : "no built map yet: run npm run data:build" }, fn)
