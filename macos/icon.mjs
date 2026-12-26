import { mkdir, readFile } from "node:fs/promises"
import sharp from "sharp"

const art = await readFile("mark.svg", "utf8")
const paths = art.slice(art.indexOf(">") + 1, art.lastIndexOf("</svg>"))
const icon = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 64 64"><rect fill="#faf8ee" stroke="#dddcd2" stroke-width=".5" x="4" y="4" width="56" height="56" rx="13"/><g fill="none" transform="translate(11.6 13) scale(.88)">${paths}</g></svg>`,
)
await mkdir("Creator.iconset")
for (const side of [16, 32, 128, 256, 512]) {
  for (const scale of [1, 2]) {
    await sharp(icon)
      .resize(side * scale)
      .png()
      .toFile(`Creator.iconset/icon_${side}x${side}${scale === 1 ? "" : "@2x"}.png`)
  }
}
