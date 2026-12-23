import fs from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { PNG } from 'pngjs'
import { zlibSync } from 'fflate'
import { resolve } from 'node:path'
const [directory = 'elevation', out = 'src/elevation.js'] = process.argv.slice(2)
const x0 = 14502,
  y0 = 6465,
  nx = 8,
  ny = 6
const width = nx * 256,
  height = ny * 256
const cells = new Float32Array(width * height)
fs.mkdirSync(directory, { recursive: true })
const jobs = Array.from({ length: nx * ny }, (_, i) => [i % nx, Math.floor(i / nx)])
async function acquire() {
  while (jobs.length) {
    const [x, y] = jobs.shift(),
      path = resolve(directory, x0 + x + '-' + (y0 + y) + '.png')
    if (!fs.existsSync(path)) {
      const url = 'https://cyberjapandata.gsi.go.jp/xyz/dem_png/14/' + (x0 + x) + '/' + (y0 + y) + '.png'
      await promisify(execFile)('curl', ['--fail', '-sS', '--retry', '3', '--max-time', '25', url, '-o', path])
    }
    const png = PNG.sync.read(fs.readFileSync(path))
    if (png.width !== 256) throw Error(path)
    for (let i = 0; i < 65536; i++) {
      const j = i * 4,
        h = (png.data[j] * 65536 + png.data[j + 1] * 256 + png.data[j + 2]) * 0.01
      if (h > 4200 || h < 200) throw Error('unexpected elevation ' + h + ' in ' + path)
      cells[255 - (i % 256) + (nx - 1 - x) * 256 + (ny * 256 - 1 - y * 256 - (i >> 8)) * width] = h
    }
  }
}
await Promise.all([acquire(), acquire(), acquire()])
const data = new Uint8Array(cells.length * 2)
let hi = 0,
  peak = 0
for (let i = 0; i < cells.length; i++) {
  if (cells[i] > hi) {
    hi = cells[i]
    peak = i
  }
  const h = Math.round(cells[i] * 4),
    l = i % width ? Math.round(cells[i - 1] * 4) : 0,
    u = i >= width ? Math.round(cells[i - width] * 4) : 0,
    c = l && u ? Math.round(cells[i - width - 1] * 4) : 0
  const dd = h - l - u + c
  data[i] = dd & 255
  data[i + cells.length] = (dd >> 8) & 255
}
console.log('Highest point', hi, 'column', peak % width, 'row', Math.floor(peak / width))
const b64 = Buffer.from(zlibSync(data, { level: 9 })).toString('base64')
fs.writeFileSync(
  out,
  '// Created by editing GSI elevation tiles DEM10B. https://maps.gsi.go.jp/development/ichiran.html#dem\nexport const terrain={width:' +
    width +
    ',height:' +
    height +
    ',spacing:7.792,base64:"' +
    b64 +
    '"}\n'
)
console.log('Encoded bytes', b64.length)
