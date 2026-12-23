import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { FloatType } from 'three'
import { zlibSync } from 'fflate'
import fs from 'node:fs'

const [cloud, evening, out = 'src/sky-data.js'] = process.argv.slice(2)
function hdr(path) {
  const src = fs.readFileSync(path)
  const m = new HDRLoader()
    .setDataType(FloatType)
    .parse(src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength))
  if (m.width !== 4096 || m.height !== 2048) throw Error('Please use the 4K .hdr')
  return m.data
}
function log(x) {
  return Math.min(255, Math.max(0, Math.round((Math.log2(Math.max(0.001, x)) + 3) * 28)))
}
function pack(a) {
  return Buffer.from(zlibSync(a, { level: 9 })).toString('base64')
}
const sky = hdr(cloud),
  dusk = hdr(evening),
  density = new Uint8Array(4096 * 1024 * 2),
  glow = new Uint8Array(1024 * 256 * 4)
for (let y = 0; y < 1024; y++)
  for (let x = 0; x < 4096; x++) {
    const j = (x + y * 4096) * 4
    density[j / 2] = log(sky[j] * 0.6 + sky[j + 1] * 0.4)
    density[j / 2 + 1] = Math.max(0, Math.min(48, Math.round(28 + Math.log2(sky[j] / sky[j + 2]) * 15)))
    if (!(x % 4 || y % 4)) {
      const a = ((y >> 2) * 1024 + (x >> 2)) * 4
      for (let c = 0; c < 3; c++) {
        let s = 0
        for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) s += dusk[j + (u + v * 4096) * 4 + c]
        glow[a + c] = log(s / 16)
      }
      glow[a + 3] = 255
    }
  }
fs.writeFileSync(
  out,
  '// CC0 | Kloppenheim 06 & Qwantani Dusk 2 (Pure Sky), Greg Zaal / Jarod Guest, Poly Haven.\nexport const cloudData="' +
    pack(density) +
    '"\nexport const glowData="' +
    pack(glow) +
    '"\n'
)
