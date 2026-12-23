import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const project = path.dirname(fileURLToPath(import.meta.url))
const root = process.argv[2] ? path.resolve(process.argv[2]) : project
const src = path.join(root, 'src')
const entry = process.env.SCENE_ENTRY || path.join(src, 'main.js')
const bundle = await build({
  entryPoints: [entry],
  nodePaths: [path.join(project, 'node_modules')],
  bundle: true,
  write: false,
  minify: true,
  charset: 'utf8',
  format: 'iife',
  legalComments: 'inline',
  target: 'es2022',
})
const html = fs.readFileSync(path.join(src, 'template.html'), 'utf8')
const licenses = [
  fs.readFileSync(path.join(root, 'LICENSE'), 'utf8'),
  fs.readFileSync(path.join(root, 'NOTICE.md'), 'utf8'),
  ...['three', 'fflate'].map((pkg) =>
    fs.readFileSync(path.join(project, 'node_modules', pkg, 'LICENSE'), 'utf8')
  ),
].join('\n')
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const output = html.replace('<!--APP-->', () => '<script>\n/*\n' + licenses + '\n*/\n' + script + '\n</script>')
fs.writeFileSync(process.env.SCENE_OUT || path.join(root, 'Fuji.html'), output)
console.log((Buffer.byteLength(output) / 1048576).toFixed(2) + ' MiB — standalone HTML')
