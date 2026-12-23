import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { tourLength } from '../src/tour.js'

const input = pathToFileURL(resolve(process.argv[2] || 'Fuji.html')).href
const output = resolve(process.argv[3] || 'Walk.mp4')
if (existsSync(output)) throw Error('Choose a new video filename. The destination already exists.')
const fps = 30
const frames = Math.round(tourLength * fps)
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
let encoder
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1 })
  const problems = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(msg.text())
  })
  // Freeze only this capture page after normal startup. Advance the same walker
  // and HDR pipeline at fixed intervals, independently of encoder throughput.
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) =>
      raf((t) => {
        if (!window.recording) callback(t)
      })
  })
  await page.goto(input + '#inspect')
  await page.waitForFunction(() => window.failed || document.querySelector('#loading').hidden, null, {
    timeout: 60000,
  })
  if (problems.length) throw Error(problems.join('\n'))
  await page.evaluate(() => {
    window.recording = true
    const { world, walker } = window.app
    world.resize(innerWidth, innerHeight, 1, 4, 0.8)
    walker.setTour(true)
    for (let i = 0; i < 4; i++) world.render(0, 0.15)
  })
  encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-n',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'scale=1920:1080:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=limited',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'fast',
      '-crf',
      '17',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-colorspace',
      'bt709',
      '-metadata',
      'title=Ameagari | The 39-second walk',
      output,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  )
  let failure
  encoder.on('error', (err) => {
    failure = err
  })
  encoder.stdin.on('error', (err) => {
    failure = err
  })
  const closed = new Promise((resolve) => encoder.once('close', resolve))
  for (let i = 0; i < frames; i++) {
    if (failure) throw failure
    if (problems.length) throw Error(problems.join('\n'))
    const result = await page.evaluate(
      ([i, fps]) => {
        const { world, walker } = window.app
        const t = i / fps
        if (i > 0) walker.tick(1 / fps, t)
        if (walker.tourTime < 0) throw Error('Route blocked at ' + t)
        world.render(t, 1 / fps)
        const data = world.renderer.domElement.toDataURL('image/jpeg', 0.95)
        return data.slice(data.indexOf(',') + 1)
      },
      [i, fps]
    )
    if (!encoder.stdin.write(Buffer.from(result, 'base64'))) await once(encoder.stdin, 'drain')
    if (i % 120 === 0)
      console.log(
        'Frame',
        i,
        '/',
        frames,
        await page.evaluate(() => app.stats().position.map((n) => n.toFixed(2)))
      )
  }
  encoder.stdin.end()
  if ((await closed) !== 0) throw Error('Video encoder exited early')
  if (problems.length) throw Error(problems.join('\n'))
  console.log('Rendered', frames, 'frames,', tourLength, 'seconds')
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill()
  await browser.close()
}
