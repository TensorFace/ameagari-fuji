import * as T from 'three'

export const covers = [
  [-2.68, 11.43, 0.314],
  [5.71, 17.61, 0.347],
  [-16.19, 19.49, 0.344],
  [11.32, 20.85, 0.349],
]

function seeded(seed) {
  return () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
}

function surfaceCanvas(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}

function canvasMap(c, color = false) {
  const map = new T.CanvasTexture(c.canvas)
  if (color) map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// Two independent, periodically continuous fractals, exposed aggregate and its grain.
export function makeAggregate() {
  const n = 512,
    rng = seeded(587321)
  const data = new Uint8ClampedArray(n * n * 4)
  const field = new Float32Array(n * n)
  function layer(k, weight) {
    const cells = new Float32Array(k * k)
    for (let i = 0; i < cells.length; ++i) cells[i] = rng() * 2 - 1
    for (let y = 0; y < n; ++y) {
      const v = (y * k) / n,
        j = v | 0,
        y0 = j * k,
        y1 = ((j + 1) % k) * k
      const f = v - j,
        t = f * f * (3 - 2 * f)
      for (let x = 0; x < n; ++x) {
        const u = (x * k) / n,
          i = u | 0,
          i1 = (i + 1) % k
        const e = u - i,
          s = e * e * (3 - 2 * e)
        const a = cells[y0 + i] * (1 - s) + cells[y0 + i1] * s
        const b = cells[y1 + i] * (1 - s) + cells[y1 + i1] * s
        field[y * n + x] += (a + (b - a) * t) * weight
      }
    }
  }
  function flush(channel, multiplier, grit) {
    for (let i = 0; i < field.length; ++i) {
      data[i * 4 + channel] = 128 + field[i] * multiplier + grit * (rng() - 0.5)
    }
    field.fill(0)
  }
  for (let k = 0; k < 6; ++k) layer(5 << k, 0.63 ** k)
  flush(0, 81, 2)
  for (let k = 0; k < 6; ++k) layer(7 << k, 0.65 ** k)
  flush(1, 80, 2)
  layer(58, 0.42)
  layer(143, 0.91)
  layer(248, 0.68)
  flush(2, 86, 58)
  for (let i = 0; i < field.length; ++i) {
    const grain = rng()
    const dark = data[i * 4 + 2] < 69
    data[i * 4 + 3] = (dark ? 39 : 101) + grain * 115 + (grain < 0.16 ? -48 : 0)
  }
  const map = new T.DataTexture(new Uint8Array(data.buffer), n, n, T.RGBAFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// R: paint. G: oil, scuffs and tire rubber. B: patched seams and cracks.
export function makeGroundMask() {
  const c = surfaceCanvas(2048),
    rng = seeded(194204)
  c.fillStyle = '#000'
  c.fillRect(0, 0, c.canvas.width, c.canvas.height)
  const ppm = c.canvas.width / 40
  c.setTransform(ppm, 0, 0, ppm, 20 * ppm, 13 * ppm)
  c.globalCompositeOperation = 'lighter'
  function stroke(path, w, color) {
    c.beginPath()
    c.moveTo(...path[0])
    for (let i = 1; i < path.length; ++i) c.lineTo(...path[i])
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  function box(x, z, w, d, alpha = 1) {
    c.fillStyle = 'rgba(255,0,0,' + alpha + ')'
    c.fillRect(x, z, w, d)
  }
  function mark(p, w = 0.117) {
    stroke(p, w, '#f00')
  }
  function spot(x, z, rx, rz, a) {
    c.fillStyle = 'rgba(0,255,0,' + a + ')'
    c.beginPath()
    c.ellipse(x, z, rx, rz, 0, 0, Math.PI * 2)
    c.fill()
  }
  // Rounded double hairpins leave room between doors of adjoining vehicles.
  c.lineJoin = 'round'
  for (const x of [-12, -9, -6, -3, 3, 6, 9, 12]) {
    c.strokeStyle = '#f00'
    c.lineWidth = 0.106
    c.beginPath()
    c.moveTo(x - 0.129, 2.02)
    c.lineTo(x - 0.129, 7.07)
    c.arc(x, 7.07, 0.129, Math.PI, 0, true)
    c.lineTo(x + 0.129, 2.02)
    c.stroke()
  }
  c.lineCap = 'butt'
  for (const [a, b] of [
    [-12, -3],
    [3, 12],
  ]) {
    mark(
      [
        [a, 2.035],
        [b, 2.035],
      ],
      0.095
    )
    for (let x = a; x <= b; x += 3) box(x - 0.347, 7.18, 0.694, 0.108, 0.9)
  }
  for (let i = 0; i < 7; i++) box(-1.11, 1.98 + i * 0.757, 2.22, 0.35, 0.98)
  for (const x of [-1.35, 1.35]) box(x - 0.052, 1.96, 0.104, 5.29)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      mark(
        [
          [1.39 * s, 2.05 + i * 0.85],
          [2.83 * s, 2.76 + i * 0.85],
        ],
        0.095
      )
  }
  // International access mark at the bay beside the entrance.
  c.save()
  c.translate(4.45, 5.55)
  c.scale(0.92, 1.15)
  c.strokeStyle = '#f00'
  c.fillStyle = '#f00'
  c.lineWidth = 0.128
  c.lineCap = 'round'
  c.beginPath()
  c.arc(-0.22, -0.695, 0.139, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.arc(-0.18, 0.205, 0.464, 0.28, Math.PI * 1.37)
  c.stroke()
  mark(
    [
      [-0.209, -0.465],
      [-0.133, 0.052],
      [0.31, 0.052],
      [0.554, 0.462],
      [0.711, 0.387],
    ],
    0.137
  )
  mark(
    [
      [-0.158, -0.185],
      [0.194, -0.185],
    ],
    0.108
  )
  c.restore()
  // Pedestrian crossing and stop lines for left-hand traffic.
  for (let i = 0; i < 8; i++) box(-11.96, 15.19 + i * 0.854, 3.92, 0.417)
  box(-13.57, 15.21, 0.376, 3.06)
  box(-6.78, 18.55, 0.376, 3.06)
  mark(
    [
      [13.5, 20.08],
      [15.85, 19.53],
      [18.2, 20.08],
      [15.85, 20.63],
      [13.5, 20.08],
    ],
    0.148
  )
  // Local loss of marking paint. Work on red alone before laying down tire marks.
  c.save()
  c.globalCompositeOperation = 'source-over'
  const abrasion = seeded(541238)
  function worn(x, z, angle, length, width, amount) {
    c.save()
    c.translate(x, z)
    c.rotate(angle)
    const fade = c.createLinearGradient(-length * 0.57, 0, length * 0.57, 0)
    fade.addColorStop(0, 'rgba(0,0,0,0)')
    fade.addColorStop(0.46, 'rgba(0,0,0,' + 0.29 * amount + ')')
    fade.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = fade
    c.fillRect(-length * 0.57, -width * 0.56, length * 1.14, width * 1.12)
    const count = Math.ceil(length * 225 * amount)
    for (let i = 0; i < count; i++) {
      const a = abrasion() - 0.5,
        b = (abrasion() - 0.5) * (1 - 2.12 * a * a)
      const radius = (0.005 + 0.03 * abrasion() ** 2) * (0.45 + 0.6 * amount)
      const u = length * a,
        v = width * b + 0.014 * Math.sin(19 * a)
      c.fillStyle = 'rgba(0,0,0,' + (0.19 + 0.74 * abrasion()) + ')'
      c.beginPath()
      c.moveTo(u - radius, v)
      c.lineTo(u - radius * 0.25, v - radius * 0.83)
      c.lineTo(u + radius * 1.46, v - radius * 0.32)
      c.lineTo(u + radius * 0.61, v + radius * 0.58)
      c.lineTo(u - radius * 0.25, v + radius * abrasion())
      c.fill()
    }
    c.restore()
  }
  const along = Math.PI / 2
  for (const args of [
    [-3.146, 5.19, along, 0.87, 0.113, 0.95],
    [-2.87, 5.52, along, 0.44, 0.077, 0.64],
    [-2.18, 5, -0.46, 0.52, 0.082, 0.79],
    [-1.38, 4.32, along, 0.62, 0.092, 0.61],
    [-0.41, 4.43, 0.048, 0.62, 0.116, 0.87],
    [0.81, 5.15, -0.21, 0.45, 0.146, 0.61],
    [-0.79, 6.55, 0.09, 0.41, 0.13, 0.72],
    [1.33, 6.4, along, 0.43, 0.08, 0.71],
    [3.123, 6.82, along, 0.59, 0.091, 0.82],
    [5.86, 4.56, along, 0.36, 0.076, 0.56],
    [-6.05, 7.22, 0, 0.48, 0.091, 0.78],
    [9.14, 3.62, along, 0.38, 0.072, 0.72],
    [-10.35, 17.02, 0.028, 1.17, 0.178, 0.86],
    [-8.58, 16.11, 0.18, 0.67, 0.144, 0.68],
    [-9.83, 19.56, 0.03, 0.83, 0.27, 0.79],
    [-11.56, 20.58, -0.24, 0.48, 0.138, 0.53],
  ])
    worn(...args)
  c.restore()
  // Swept arcs remain after tires turn on the wet parking apron.
  c.lineCap = 'round'
  for (let t = 0; t < 16; t++) {
    const x = [-10.5, -7.5, -4.5, 4.5, 7.5, 10.5][t % 6] + rng() * 0.57 - 0.28
    const bend = rng() > 0.5 ? 1 : -1
    const r = 2.7 + rng() * 3
    const end = 6.5 + rng() * 1.68
    const start = 2.9 + rng() * 2.6
    const strength = t < 6 ? 0.078 : 0.029
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        let dr = side * 0.702 + (j - 2) * 0.036
        if (j === 4) dr = side * 0.702
        c.strokeStyle = 'rgba(0,255,0,' + (j === 4 ? strength * 0.78 : strength) + ')'
        c.lineWidth = j === 4 ? 0.181 : 0.022 + rng() * 0.011
        c.beginPath()
        c.moveTo(x + dr, start)
        c.lineTo(x + dr, end)
        c.arc(x + r * bend, end, r - dr * bend, bend === 1 ? Math.PI : 0, Math.PI / 2, bend === 1)
        c.lineTo(x + (r + 1.33) * bend, end + r - dr * bend)
        c.stroke()
      }
    }
  }
  for (const x of [-10.5, -7.5, -4.5, 4.5, 7.5, 10.5]) {
    for (let i = 0; i < 65; i++) {
      const ox = x + 0.86 * (rng() - 0.5),
        oz = 3.9 + 1.67 * rng()
      const size = 0.008 + rng() ** 4 * 0.107
      spot(ox, oz, size, size * (0.5 + rng()), 0.075 + rng() * 0.26)
    }
  }
  // Two broad turning paths retain a darker shoulder and intermittent tread ribs.
  for (const [x, z, side, strength] of [
    [-4.43, 4.08, 1, 0.34],
    [4.71, 5.42, -1, 0.217],
  ]) {
    c.save()
    c.translate(x, z)
    c.scale(side, 1)
    const fade = c.createLinearGradient(0, 0, 1.9, 5.87)
    for (const [offset, f] of [
      [0, 0],
      [0.16, 0.85],
      [0.39, 0.56],
      [0.58, 1],
      [0.87, 0.79],
      [1, 0],
    ])
      fade.addColorStop(offset, 'rgba(0,255,0,' + strength * f + ')')
    c.strokeStyle = fade
    for (const guide of [-0.69, 0.69])
      for (let j = -2; j <= 3; j++) {
        const d = guide + (j === 3 ? 0 : j * 0.036)
        c.beginPath()
        c.moveTo(d, 0)
        c.bezierCurveTo(d + 0.03, 3.18, 1.64, 5.93 - d, 6.02, 6.01 - d)
        c.lineWidth = j === 3 ? 0.196 : 0.019 + abrasion() * 0.012
        c.stroke()
      }
    c.restore()
  }
  for (const p of [
    [-1.71, 10.43, 18.5, 10.41],
    [8.37, 2, 8.53, 10.41],
    [-15.8, 6.48, -7.51, 6.4],
    [-1.71, 10.43, -8.48, 13.43],
    [-15, 20.17, -5.75, 20.33],
    [-5.75, 20.33, -5.87, 21.71],
  ]) {
    stroke(
      [
        [p[0], p[1]],
        [p[2], p[3]],
      ],
      0.043,
      'rgba(0,255,0,.45)'
    )
  }
  function fissure(x, z, a, len, w, branch = 0) {
    const pts = [[x, z]]
    let d = a
    for (let walk = 0; walk < len; ) {
      const step = 0.014 + rng() * 0.082
      d = d * 0.8 + a * 0.2 + (rng() - 0.5) * 1.04
      x += Math.cos(d) * step + (rng() - 0.5) * 0.031
      z += Math.sin(d) * step + (rng() - 0.5) * 0.029
      pts.push([x, z])
      walk += step
      if (branch < 2 && walk < len * 0.85 && rng() < 0.036) {
        fissure(
          x,
          z,
          d + (rng() > 0.5 ? 1 : -1) * (0.61 + rng() * 0.73),
          (0.18 + rng() * 0.37) * len,
          w * 0.56,
          branch + 1
        )
      }
    }
    stroke(pts, w * 3.4, 'rgba(0,255,0,.18)')
    stroke(pts, w, '#00f')
  }
  for (const p of [
    [0.3, 14.83, -1.78, 5.75, 0.024],
    [7, 12.4, -2.18, 2.72, 0.017],
    [-5, 7.73, 2.1, 4.6, 0.031],
    [-5.7, 4.38, -2.89, 4.42, 0.021],
    [5, 4.11, 0.02, 7.73, 0.019],
    [2, 20.66, -0.32, 4.39, 0.024],
    [-2, 17.58, 2.8, 5.2, 0.018],
  ])
    fissure(...p)
  for (let i = 0; i < 38; i++)
    fissure(rng() * 38 - 19, 1.6 + rng() * 22.3, rng() * Math.PI * 2, 0.6 + rng() * 3, 0.011 + rng() * 0.024)
  for (let i = 0; i < 280; i++) {
    const x = (rng() - 0.5) * 36,
      z = rng() * 22
    if ((Math.abs(x) < 12 && z < 7.38) || Math.abs(z - 14.8) < 0.8 || Math.abs(z - 22) < 0.65)
      fissure(x, z, rng() * Math.PI * 2, 0.15 + rng() * 0.55, 0.008 + rng() * 0.012)
  }
  // Wind-blown dust occupies the gutter, especially on the downstream end of each slot.
  for (const edge of [1.64, 12.84, 14.82, 21.92])
    for (let i = 0; i < 1700; i++) {
      let x = (rng() - 0.5) * 36,
        z = edge + (rng() - 0.45) * 0.35
      if (edge === 1.64 && Math.abs(x) > 10.72) continue
      spot(x, z, 0.003 + rng() * 0.056, 0.003 + rng() * 0.023, 0.21 + rng() * 0.58)
    }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const z = -12.4 + rng() * 24.6
      fissure(
        side * (15.9 + rng() * 0.62),
        z,
        (side === 1 ? Math.PI : 0) + (rng() - 0.5) * 1.47,
        0.2 + rng() * 1.7,
        0.013 + rng() * 0.025
      )
    }
    for (let i = 0; i < 1550; i++) {
      const z = -12.1 + rng() * 24.21
      const x = side * (16.29 + (rng() - 0.24) * 0.54)
      spot(x, z, 0.006 + rng() * 0.024, 0.008 + rng() * 0.058, 0.15 + rng() * 0.66)
    }
    for (let i = 0; i < 1000; i++) {
      const z = 24.88 + rng() * 0.7
      spot(side * rng() * 20, z, 0.008 + rng() * 0.058, 0.006 + rng() * 0.024, 0.16 + rng() * 0.55)
    }
  }
  // Contact and dirt around supports, curb ramps, and the bicycle stands.
  function contact(x, z, rx, rz = rx) {
    spot(x, z, rx, rz, 0.477)
    for (let i = 1; i <= 9; i++) spot(x, z, rx + i * 0.022, rz + i * 0.022, (10 - i) * 0.011)
  }
  for (const [x, z, r] of [
    [-14, 13.5, 0.203],
    [17, 13.5, 0.205],
    [-13.5, 3.4, 0.203],
    [15.8, 0.8, 0.203],
    [-12.37, 13.53, 0.102],
    [14.02, 13.69, 0.102],
    [-7.214, 22.55, 0.1],
    [13.27, -0.37, 0.096],
    [-13.534, 9.596, 0.058],
    [-12.94, 7.49, 0.217],
  ])
    contact(x, z, r)
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 5; j++) contact(s * 15.875, -2.571 + 2.514 * j, 0.061)
    for (let j = 0; j < 3; j++) {
      contact(s * (16.121 + 2.086 * j), 14.498, 0.062)
      contact(s * ((s < 0 ? 14.303 : 14.819) + 2.086 * j), 22.29, 0.062)
    }
  }
  for (let i = 0; i < 5; i++) for (const z of [-0.415, 0.452]) contact(11.372 + i * 0.742, z, 0.061)
  for (const [x, z, yaw] of [
    [11.752, 0.819, 0.152],
    [12.495, 0.815, -0.063],
    [14, 0.804, 0.117],
  ]) {
    spot(x, z, 0.257, 0.86, 0.225)
    for (const s of [-1, 1]) contact(x + Math.sin(yaw) * 0.505 * s, z + Math.cos(yaw) * 0.505 * s, 0.046, 0.103)
  }
  for (const [x, z, r] of covers) {
    contact(x, z, r + 0.023)
    for (let i = 0; i < 86; i++) {
      const a = rng() * Math.PI * 2,
        d = r + 0.013 + rng() * 0.091
      spot(
        x + d * Math.cos(a),
        z + d * Math.sin(a),
        0.009 + rng() * 0.034,
        0.01 + rng() * 0.02,
        0.12 + rng() * 0.22
      )
    }
    for (let i = 0; i < 4; i++) {
      const a = rng() * Math.PI * 2
      fissure(x + r * Math.cos(a), z + r * Math.sin(a), a, 0.06 + rng() * 0.36, 0.014)
    }
  }
  const map = canvasMap(c)
  map.flipY = false
  return map
}

export function makeConcrete() {
  const c = surfaceCanvas(512, 256),
    rng = seeded(551229)
  const buf = c.createImageData(512, 256)
  for (let y = 0; y < 256; ++y)
    for (let x = 0; x < 512; ++x) {
      const i = (512 * y + x) * 4
      const p =
        160 +
        (rng() - 0.5) * 38 -
        (rng() < 0.042 ? 53 : 0) +
        Math.sin(x * 0.085) * Math.cos(y * 0.033) * 5 +
        Math.sin(y * 0.12 + x * 0.015) * 3.1
      buf.data[i] = p + 4
      buf.data[i + 1] = p + 3
      buf.data[i + 2] = p + 1
      buf.data[i + 3] = 255
    }
  c.putImageData(buf, 0, 0)
  for (let i = 0; i < 1800; i++) {
    const x = rng() * 512,
      y = rng() * 256
    c.fillStyle = 'rgba(42,34,20,' + (0.08 + rng() * 0.42) + ')'
    c.fillRect(x, y, rng() * 3, rng() * 3)
  }
  for (let i = 0; i < 140; i++) {
    c.fillStyle = 'rgba(77,65,57,' + (0.04 + rng() * 0.07) + ')'
    c.fillRect(rng() * 512, 0, rng() ** 3 * 18, 36 + rng() * 159)
  }
  const fade = c.createLinearGradient(0, 0, 0, 256)
  fade.addColorStop(0, 'rgba(61,50,26,.08)')
  fade.addColorStop(0.7, 'rgba(43,38,24,.08)')
  fade.addColorStop(1, 'rgba(37,36,34,.66)')
  c.fillStyle = fade
  c.fillRect(0, 0, 512, 256)
  const map = canvasMap(c, true)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

export function makeManhole() {
  const c = surfaceCanvas(512),
    rng = seeded(991345)
  c.translate(256, 256)
  function ring(r, w, color) {
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  c.fillStyle = '#302f2f'
  c.fillRect(-256, -256, 512, 512)
  ring(247, 11, '#776e61')
  ring(236, 7, '#16191e')
  ring(228, 5, '#8c8072')
  for (let r = 193; r > 87; r -= 26) {
    const n = Math.floor(r * 0.17)
    for (let i = 0; i < n; i++) {
      c.rotate((Math.PI * 2) / n)
      c.fillStyle = '#9b9486'
      c.fillRect(-14, r - 7, 28, 14)
      c.fillStyle = '#645f57'
      c.fillRect(-14, r - 6, 28, 13)
      c.fillStyle = '#343538'
      c.fillRect(-6, r - 1, 12, 4)
    }
    c.rotate(0.23)
  }
  c.resetTransform()
  c.translate(256, 256)
  ring(87, 5, '#918778')
  ring(75, 2, '#847e6d')
  c.strokeStyle = '#918a78'
  c.lineJoin = 'round'
  c.lineWidth = 9
  c.beginPath()
  c.moveTo(-60, 17)
  c.lineTo(-29, -9)
  c.lineTo(-12, -38)
  c.lineTo(15, -38)
  c.lineTo(30, -10)
  c.lineTo(58, 17)
  c.stroke()
  c.beginPath()
  c.moveTo(-31, -10)
  c.lineTo(-12, -19)
  c.lineTo(6, -12)
  c.lineTo(17, -19)
  c.lineTo(28, -11)
  c.stroke()
  c.fillStyle = '#a29a83'
  c.font = 'bold 21px sans-serif'
  c.textAlign = 'center'
  c.fillText('汚　水', 0, 43)
  for (const x of [-214, 214]) {
    c.fillStyle = '#191d22'
    c.fillRect(x - 8, -27, 16, 54)
    c.fillStyle = '#58554f'
    c.fillRect(x - 5, -17, 10, 34)
  }
  for (let i = 0; i < 33000; i++) {
    c.fillStyle = rng() > 0.42 ? 'rgba(0,0,0,.16)' : 'rgba(245,218,181,.16)'
    c.fillRect(rng() * 512 - 256, rng() * 512 - 256, rng() * 2.5, rng() * 3)
  }
  return canvasMap(c, true)
}

// Cellular mineral chips. XY encodes their local surface tilt. Z is stone color and W is wet sparkle.
export function makeGravel() {
  const n = 512,
    cells = 117,
    rng = seeded(875046)
  const seeds = new Float32Array(cells * cells * 5)
  const bytes = new Uint8ClampedArray(n * n * 4)
  for (let i = 0; i < seeds.length; i += 5) {
    seeds[i] = 0.035 + rng() * 0.93
    seeds[i + 1] = 0.035 + rng() * 0.93
    seeds[i + 2] = rng()
    seeds[i + 3] = rng() - 0.5
    seeds[i + 4] = rng() - 0.5
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x * cells) / n,
        v = (y * cells) / n
      let d1 = 8,
        d2 = 8,
        idx = 0,
        dx = 0,
        dz = 0
      for (let j = (v | 0) - 1; j <= (v | 0) + 1; j++)
        for (let i = (u | 0) - 1; i <= (u | 0) + 1; i++) {
          const q = 5 * (((i + cells) % cells) + ((j + cells) % cells) * cells)
          const a = u - i - seeds[q],
            b = v - j - seeds[q + 1]
          const d = a * a + b * b
          if (d < d1) {
            d2 = d1
            d1 = d
            idx = q
            dx = a
            dz = b
          } else if (d < d2) d2 = d
        }
      const edge = Math.min(1, (Math.sqrt(d2) - Math.sqrt(d1)) * 5.2)
      const face = edge * (0.35 + 0.65 * seeds[idx + 2])
      const p = (y * n + x) * 4
      const nx = dx * (1 - edge) + seeds[idx + 3] * 0.67
      const nz = dz * (1 - edge) + seeds[idx + 4] * 0.67
      bytes[p] = 127.5 + nx * 161 + (rng() - 0.5) * 42
      bytes[p + 1] = 127.5 + nz * 161 + (rng() - 0.5) * 42
      bytes[p + 2] = 45 + face * 175 + (rng() - 0.5) * 53
      bytes[p + 3] = 94 + edge * 57 + nz * 135 + (rng() - 0.5) * 104
    }
  const tex = new T.DataTexture(new Uint8Array(bytes.buffer), n, n, T.RGBAFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}
