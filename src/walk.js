import * as T from 'three'
import { groundHeight } from './ground.js'
import { route, tourLength } from './tour.js'

const clamp = T.MathUtils.clamp
const places = [
  ['Across the road', 4.25, 23.8, 0.095, 0.078, 49],
  ['Crosswalk', -10.18, 21.78, -0.386, 0.06, 54],
  ['Parking lot', -4.46, 12.6, -0.243, 0.036, 58],
  ['Vending machines', -10.67, 5.67, -0.62, 0.02, 63],
  ['Entrance', 0, 3.9, 0, 0.028, 64],
  ['Store aisles', 0.03, -1.58, 0, -0.087, 64],
]
export function walking(world, ui) {
  const canvas = world.renderer.domElement
  const camera = world.camera
  const byId = (id) => document.getElementById(id)
  const panel = byId('keys'),
    hint = byId('hint'),
    help = byId('help'),
    stick = byId('stick')
  const mobile = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && innerWidth < 900)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const player = new T.Vector3(),
    speed = new T.Vector2(),
    input = new T.Vector2(),
    pad = new T.Vector2()
  const held = new Set(),
    radius = 0.205
  const colliders = world.colliders
  let yaw = 0,
    pitch = 0,
    aimYaw = 0,
    aimPitch = 0,
    step = 0,
    base = 0,
    fov = 49,
    zoom = 49,
    travel = 0
  let lastAction = performance.now(),
    hideTimer,
    drag = null,
    moved = false
  let preset = 0,
    tourTime = -1,
    freeLook = false,
    lockPending = false
  let noticeTimer = 0
  const notice = byId('notice')
  function unlockedLook(value) {
    lockPending = false
    freeLook = value
    canvas.style.cursor = value ? 'none' : ''
    clearTimeout(noticeTimer)
    notice.hidden = !value
    if (value)
      noticeTimer = setTimeout(() => {
        notice.hidden = true
      }, 2600)
  }
  function lockFailed() {
    if (lockPending && panel.hidden && tourTime < 0) unlockedLook(true)
  }
  function altitude(x, z) {
    if (x >= -10.6 && x <= 10.6 && z >= -10.4 && z <= 1.65) return z < 0 ? 0.145 : 0.14
    return groundHeight(x, z)
  }
  function free(x, z) {
    if (Math.abs(x) > 16.21 || z > 24.32 || z < -12.94) return false
    for (const a of colliders) {
      const dx = x - clamp(x, a.x1, a.x2),
        dz = z - clamp(z, a.z1, a.z2)
      if (dx * dx + dz * dz < radius * radius) return false
    }
    return true
  }
  const tourButton = byId('tour')
  const startLabel = tourButton.textContent
  function setTour(active) {
    if (active) {
      jump(0)
      resetKeys()
      if (document.pointerLockElement) document.exitPointerLock()
      hint.style.opacity = 0
      help.style.opacity = mobile ? 0.6 : 0
    }
    tourTime = active ? 0 : -1
    tourButton.textContent = active ? 'Stop walk' : startLabel
  }
  function showPanel(v) {
    unlockedLook(false)
    panel.hidden = !v
    help.hidden = v
    hint.hidden = true
    if (v) {
      document.exitPointerLock?.()
      held.clear()
      stopStick()
      speed.set(0, 0)
    } else canvas.focus({ preventScroll: true })
    stick.hidden = v || !mobile
  }
  function viewFov() {
    const a = camera.aspect
    const initial = places[preset][5]
    const target = 0.5 + (preset === 0 ? 0.245 : 0) * T.MathUtils.smoothstep(a, 0.91, 1.38)
    const fit = Math.max(initial, T.MathUtils.radToDeg(2 * Math.atan(target / Math.max(0.42, a))))
    const y = fit + fov - initial
    camera.fov = clamp(y, 31, 104)
    camera.updateProjectionMatrix()
  }
  function pose() {
    const isMoving = Math.min(1, speed.length() / 1.5) * (reduced ? 0.12 : 1)
    const roll = isMoving * (Math.sin(step) * 0.007 + Math.cos(2 * step + 0.8) * 0.0025)
    const sway = 0.026 * Math.sin(step) * isMoving
    const up = (0.031 * Math.sin(2 * step + 0.24) + 0.006 * Math.cos(step)) * isMoving
    camera.position.set(player.x + sway * Math.cos(yaw), 1.6 + base + up, player.z - sway * Math.sin(yaw))
    camera.rotation.set(
      pitch + 0.0036 * isMoving * Math.cos(2 * step),
      yaw + 0.0039 * isMoving * Math.sin(step),
      roll,
      'YXZ'
    )
    player.y = camera.position.y
  }
  function jump(i) {
    const [, x, z, y, p, f] = places[i]
    if (tourTime >= 0) setTour(false)
    preset = i
    aimYaw = yaw = y
    if (i === 0 && camera.aspect < 1.4) aimYaw = yaw = 0.157
    aimPitch = pitch = p
    player.set(x, 0, z)
    speed.set(0, 0)
    zoom = fov = f
    base = altitude(x, z)
    viewFov()
    pose()
    showPanel(false)
    lastAction = performance.now()
  }
  function resetKeys() {
    unlockedLook(false)
    held.clear()
    drag = null
    stopStick()
    speed.set(0, 0)
  }
  function activity() {
    lastAction = performance.now()
    hint.style.opacity = '0'
    if (!mobile) help.style.opacity = '0'
  }
  function flash() {
    help.style.opacity = '.83'
    clearTimeout(hideTimer)
    if (!mobile)
      hideTimer = setTimeout(() => {
        help.style.opacity = '0'
      }, 2900)
  }
  function look(x, y) {
    if (tourTime >= 0) setTour(false)
    const sensitivity = 0.00225 * (camera.fov / 56)
    aimYaw -= x * sensitivity
    aimPitch = clamp(aimPitch - y * sensitivity, -1.43, 1.48)
    activity()
  }
  function tick(dt, t) {
    const lastStride = Math.floor((step + 1.1) / Math.PI)
    const key = (code) => Number(held.has(code))
    if (panel.hidden && tourTime >= 0) {
      tourTime += dt
      const [x, z, pan, tilt, angle] = route(tourTime)
      if (!free(x, z)) {
        setTour(false)
        return
      }
      const d = Math.hypot(x - player.x, z - player.z)
      travel += d
      step += d * 3.92
      player.set(x, 0, z)
      speed.set(0, Math.min(1.47, d / Math.max(dt, 0.001)) * 0.73)
      const narrow = camera.aspect < 1.4 ? 0.062 * (1 - T.MathUtils.smoothstep(tourTime, 0, 4)) : 0
      yaw = aimYaw = pan + narrow
      pitch = aimPitch = tilt
      fov = zoom = angle
      viewFov()
      base = T.MathUtils.damp(base, altitude(x, z), 15, dt)
      activity()
      if (tourTime >= tourLength) setTour(false)
    } else if (panel.hidden) {
      const dx = key('ArrowRight') - key('ArrowLeft'),
        dy = key('ArrowDown') - key('ArrowUp')
      if (dx || dy) look(dx * dt * 600, dy * dt * 530)
      input.set(key('KeyD') - key('KeyA') + pad.x, key('KeyW') - key('KeyS') - pad.y)
      input.clampLength(0, 1)
      if (input.lengthSq()) activity()
      input.multiplyScalar(key('ShiftLeft') || key('ShiftRight') ? 3.68 : mobile ? 2.24 : 1.67)
      speed.lerp(input, 1 - Math.exp(-dt * (input.lengthSq() ? 12 : 17)))
      yaw = T.MathUtils.damp(yaw, aimYaw, 32, dt)
      pitch = T.MathUtils.damp(pitch, aimPitch, 32, dt)
      const s = Math.sin(yaw),
        c = Math.cos(yaw)
      let x = (c * speed.x - s * speed.y) * dt,
        z = (-s * speed.x - c * speed.y) * dt
      const beforeX = player.x,
        beforeZ = player.z
      const subdivisions = Math.ceil(Math.max(Math.abs(x), Math.abs(z)) / 0.061) || 1
      for (let i = 0; i < subdivisions; i++) {
        if (free(player.x + x / subdivisions, player.z)) player.x += x / subdivisions
        if (free(player.x, player.z + z / subdivisions)) player.z += z / subdivisions
      }
      const dist = Math.hypot(player.x - beforeX, player.z - beforeZ)
      step += dist * 3.83
      travel += dist
      if (dist < 0.00001) speed.set(0, 0)
      base = T.MathUtils.damp(base, altitude(player.x, player.z), 18, dt)
      if (Math.abs(zoom - fov) > 0.001) {
        fov = T.MathUtils.damp(fov, zoom, 15, dt)
        viewFov()
      }
    }
    const stride = Math.floor((step + 1.1) / Math.PI)
    if (lastStride !== stride && base < 0.06) {
      const side = stride % 2 ? 0.092 : -0.092
      const sy = Math.sin(yaw),
        cy = Math.cos(yaw)
      world.footfall(player.x + cy * side - sy * 0.2, player.z - sy * side - cy * 0.2, t)
    }
    pose()
  }
  function stopStick() {
    pad.set(0, 0)
    stick.firstElementChild.style.transform = ''
  }
  function steer(e) {
    if (tourTime >= 0) setTour(false)
    const b = stick.getBoundingClientRect()
    pad.set((e.clientX - b.left - b.width / 2) / 41, (e.clientY - b.top - b.height / 2) / 41)
    if (pad.length() < 0.1) pad.set(0, 0)
    pad.clampLength(0, 1)
    stick.firstElementChild.style.transform = 'translate(' + pad.x * 33 + 'px,' + pad.y * 33 + 'px)'
    activity()
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    steer(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) steer(e)
  }
  stick.onlostpointercapture = stick.onpointerup = stick.onpointercancel = stopStick
  canvas.onpointerdown = (e) => {
    if (!panel.hidden) {
      showPanel(false)
      return
    }
    if (document.pointerLockElement || e.button !== 0) return
    if (freeLook) {
      unlockedLook(false)
      flash()
      return
    }
    if (tourTime >= 0) setTour(false)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, travel: 0 }
    moved = false
    canvas.setPointerCapture(e.pointerId)
    activity()
  }
  canvas.onpointermove = (e) => {
    if (freeLook && e.pointerType === 'mouse') {
      look(e.movementX, e.movementY)
      return
    }
    if (!drag) {
      if (e.pointerType === 'mouse' && !document.pointerLockElement) flash()
      return
    }
    if (e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag.x = e.clientX
    drag.y = e.clientY
    drag.travel += Math.hypot(dx, dy)
    moved = drag.travel > 3
    const k = e.pointerType === 'touch' ? 1.95 : 1.26
    look(dx * k, dy * k)
  }
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas) look(e.movementX, e.movementY)
  })
  canvas.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    if (!moved && e.pointerType === 'mouse') {
      if (!canvas.requestPointerLock) {
        unlockedLook(true)
        return
      }
      lockPending = true
      try {
        canvas.requestPointerLock()?.catch(lockFailed)
      } catch {
        lockFailed()
      }
    }
  }
  canvas.onpointercancel = canvas.onlostpointercapture = () => {
    drag = null
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  document.addEventListener('pointerlockchange', () => {
    unlockedLook(false)
    if (!document.pointerLockElement) {
      resetKeys()
      flash()
    } else activity()
  })
  document.addEventListener('pointerlockerror', lockFailed)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (tourTime >= 0) setTour(false)
      zoom = clamp(zoom + clamp(e.deltaY * 0.025, -5, 5), 32, 83)
      activity()
    },
    { passive: false }
  )
  window.addEventListener('blur', resetKeys)
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape') {
      if (document.pointerLockElement) document.exitPointerLock?.()
      showPanel(false)
      setTour(false)
      return
    }
    if (e.code === 'KeyT' && !e.repeat) {
      showPanel(false)
      setTour(tourTime < 0)
      return
    }
    if (e.code === 'KeyH' || e.key === '?') {
      if (!e.repeat) showPanel(panel.hidden)
      return
    }
    if (/^Digit[1-6]$/.test(e.code)) {
      if (!e.repeat) jump(+e.code.at(-1) - 1)
      return
    }
    if (!panel.hidden) return
    if (e.code === 'KeyF' && !e.repeat) {
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen?.().catch(() => {})
      return
    }
    if (/^(Arrow|Key[WASD]|Shift)/.test(e.code)) {
      if (tourTime >= 0) setTour(false)
      held.add(e.code)
      e.preventDefault()
      activity()
    }
  })
  window.addEventListener('keyup', (e) => held.delete(e.code))
  help.onclick = () => showPanel(true)
  byId('close').onclick = () => showPanel(false)
  places.forEach(([name], i) => {
    const b = document.createElement('button')
    const key = document.createElement('kbd')
    key.textContent = String(i + 1)
    b.append(key, name)
    b.onclick = () => jump(i)
    byId('spots').append(b)
  })
  tourButton.onclick = () => {
    showPanel(false)
    setTour(tourTime < 0)
  }
  byId('capture').onclick = () => {
    showPanel(false)
    ui.save()
  }
  byId('quality').onclick = (e) => {
    e.target.textContent = 'Quality · ' + ui.cycle()
  }
  if (mobile) {
    hint.textContent = 'Move with the stick · Swipe to look · Tap ? for controls'
    canvas.setAttribute(
      'aria-label',
      'A convenience store near Mount Fuji. Use the stick to walk and swipe to look around.'
    )
    byId('guide').classList.add('touch')
    byId('guide').textContent =
      'Use the left stick to walk and swipe to look. Either action ends the guided walk.'
  }
  jump(0)
  function start() {
    hint.hidden = false
    hint.style.opacity = 1
    flash()
    setTimeout(() => {
      hint.style.opacity = 0
    }, 4700)
  }
  return {
    tick,
    player,
    start,
    viewFov,
    jump,
    free,
    mobile,
    setTour,
    get freeLook() {
      return freeLook
    },
    get tourTime() {
      return tourTime
    },
    get idle() {
      return performance.now() - lastAction
    },
    get travel() {
      return travel
    },
    get preset() {
      return preset
    },
  }
}
