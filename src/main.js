import * as T from 'three'
import { makeWorld } from './world.js'
import { walking } from './walk.js'

const $ = (s) => document.querySelector(s)
const loading = $('#loading')
const next = () => new Promise((resolve) => requestAnimationFrame(resolve))
async function stage(text, value) {
  $('#status').textContent = text
  $('#meter i').style.width = value * 100 + '%'
  await next()
}
async function run() {
  const canvas = $('#view'),
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')))
    throw Error('Enable hardware acceleration and use a browser that supports WebGL 2 and floating-point render targets.')
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false })
  renderer.info.autoReset = false
  renderer.setPixelRatio(1)
  renderer.setSize(innerWidth, innerHeight, false)
  const world = await makeWorld(renderer, stage)
  await stage('Adjusting camera exposure', 0.95)
  let quality = 0,
    saved = false,
    scale = 1,
    started = false
  const levels = ['Auto', 'High', 'Performance']
  const walker = walking(world, {
    save: () => {
      saved = true
    },
    cycle: () => {
      quality = (quality + 1) % 3
      resize()
      return levels[quality]
    },
  })
  let windowMs = 0,
    frames = 0,
    mean = 0,
    slow = 0
  function resize() {
    const w = Math.max(innerWidth, 1),
      h = Math.max(innerHeight, 1)
    const d = Math.min(devicePixelRatio, quality === 1 ? 2 : 1.6)
    const mp = quality === 1 ? 4.15 : quality === 2 ? 0.85 : walker.mobile ? 1.04 : 2.08
    scale = Math.min(d, Math.sqrt((mp * 1e6) / (w * h)))
    if (quality === 0 && slow) scale *= slow === 1 ? 0.84 : 0.7
    world.resize(
      w,
      h,
      scale,
      quality === 2 || (quality === 0 && slow >= 2) ? 0 : 4,
      quality === 2 ? 0.46 : quality === 1 ? 0.8 : 0.64
    )
    walker.viewFov()
    windowMs = 0
    frames = 0
  }
  resize()
  if (walker.preset === 0) walker.jump(0)
  let then = performance.now(),
    elapsed = 0,
    lastDraw = 0
  function frame(now) {
    if (document.hidden) {
      then = now
      requestAnimationFrame(frame)
      return
    }
    const resting = walker.idle > 6500 && started && !saved
    if (resting && now - lastDraw < 40) {
      requestAnimationFrame(frame)
      return
    }
    const ms = now - then,
      dt = Math.min(0.092, Math.max(0.001, ms * 0.001))
    then = lastDraw = now
    elapsed += dt
    walker.tick(dt, elapsed)
    world.render(elapsed, dt)
    if (!resting && ms > 2 && elapsed > 1.4) {
      windowMs += Math.min(250, ms)
      frames++
      if (windowMs > 2500) {
        mean = (1000 * frames) / windowMs
        frames = windowMs = 0
        if (quality === 0 && mean < 29 && slow < 2) {
          slow++
          resize()
        }
      }
    }
    if (saved) {
      saved = false
      canvas.toBlob((blob) => {
        if (!blob) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = 'Fuji-' + Date.now() + '.png'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      })
    }
    requestAnimationFrame(frame)
  }
  window.addEventListener('resize', resize)
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    loading.hidden = false
    loading.style.opacity = 1
    $('#status').textContent = 'Graphics interrupted. Waiting for WebGL to recover…'
  })
  canvas.addEventListener('webglcontextrestored', () => location.reload())
  if (location.hash === '#inspect') {
    window.app = {
      world,
      walker,
      stats: () => ({
        position: world.camera.position.toArray(),
        walked: walker.travel,
        fps: mean,
        quality,
        scale,
        exposure: world.fx.readMeter(),
        draws: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        size: [canvas.width, canvas.height],
        shaders: renderer.info.programs.length,
      }),
    }
  }
  frame(performance.now())
  await next()
  $('#meter i').style.width = '100%'
  loading.style.opacity = '0'
  setTimeout(() => {
    loading.hidden = true
    walker.start()
    started = true
  }, 690)
}
run().catch((e) => {
  window.failed = true
  $('#status').textContent = e.message
  console.error(e)
})
