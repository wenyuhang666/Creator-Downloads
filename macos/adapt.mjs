// The Windows ZIP has a pinned digest. Use the Mac disk API for its one
// free-space lookup without changing the backup policy or archive format.
import { readFile, writeFile } from "node:fs/promises"

const original = await readFile("Creator-base.mjs", "utf8")
const lookup = "statfsSync(directory)"
if (original.split(lookup).length !== 2 || !original.includes("needed + 128 * 1024 * 1024"))
  throw Error("Review the disk adapter for this release")
const source =
  'import {macDiskSpace} from "./macos/disk-space.ts";\n' +
  original.replace(lookup, "macDiskSpace(directory)")
await writeFile("Creator-input.mjs", source, { flag: "wx" })
