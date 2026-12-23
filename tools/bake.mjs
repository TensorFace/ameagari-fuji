import { chromium } from 'playwright'
import { build } from 'esbuild'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { zlibSync } from 'fflate'

const installed = dirname(fileURLToPath(import.meta.url))
const root = process.argv[2] ? resolve(process.argv[2]) : resolve(installed, '..')
const scratch = resolve(process.argv[3] || '.light')
fs.mkdirSync(scratch, { recursive: true })
const buffer = resolve(scratch, 'world.bin'),
  binary = resolve(scratch, 'trace'),
  sh = resolve(scratch, 'sh.bin')
const bundle = await build({
  entryPoints: [resolve(root, 'tools/export-light.js')],
  nodePaths: [resolve(installed, 'node_modules'), resolve(installed, '../node_modules')],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2022',
})
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
try {
  const page = await browser.newPage()
  page.on('console', (m) => console.log(m.text()))
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const length = await page.evaluate(() => window.bytes)
  if (!length) throw Error('Scene export failed')
  const f = fs.openSync(buffer, 'w')
  for (let offset = 0; offset < length; offset += 1048576) {
    const block = await page.evaluate((i) => window.readBlock(i, 1048576), offset)
    fs.writeSync(f, Buffer.from(block, 'base64'))
  }
  fs.closeSync(f)
} finally {
  await browser.close()
}
execFileSync(
  process.env.CXX || 'c++',
  ['-O3', '-std=c++17', '-pthread', resolve(root, 'tools/trace.cpp'), '-o', binary],
  { stdio: 'inherit' }
)
execFileSync(binary, [buffer, sh, process.env.SAMPLES || '1024'], { stdio: 'inherit' })
const data = fs.readFileSync(sh)
fs.writeFileSync(
  resolve(root, 'src/irradiance.js'),
  '// Linear first-order spherical harmonics. Generated with tools/bake.mjs\nexport const coefficients="' +
    Buffer.from(zlibSync(data, { level: 9 })).toString('base64') +
    '"\n'
)
