const PI = Math.PI
const white = 0xffffff,
  ivory = 0xe9e9e4,
  dark = 0x32383c
function ceiling(b, art) {
  b.box('ceiling', 0, 3.169, -5, 19.82, 0.054, 9.996, 0xf4f2ed)
  for (let i = -16; i <= 16; i++) b.box('inside', i * 0.6, 3.137, -5, 0.008, 0.007, 9.996, 0xb8b8b3)
  for (let i = 0; i < 17; i++) b.box('inside', 0, 3.137, -0.23 - i * 0.6, 19.82, 0.007, 0.008, 0xb4b7b4)
  for (let j = 0; j < 7; ++j) {
    const z = -0.66 - j * 1.44
    for (let i = -6; i <= 6; i++) {
      if ((i === 0 && j === 0) || ((j === 2 || j === 5) && Math.abs(i) === 3)) continue
      const x = i * 1.472
      b.box('trim', x, 3.104, z, 1.31, 0.061, 0.172, 0xcccccc)
      b.box('inside', x, 3.078, z, 1.28, 0.026, 0.151, ivory)
      const power = 4.38 + ((j * 9 + i * 7) % 8) * 0.16
      const shade = (j === 4 && i === -2) || (j === 2 && i === 5) ? 0xffedda : 0xfffaf6
      for (const dz of [-0.044, 0.044]) b.box('glow', x, 3.05, z + dz, 1.216, 0.032, 0.037, shade, power, false)
    }
  }
  for (const x of [-4.416, 4.416])
    for (const z of [-3.54, -7.86]) {
      b.box('trim', x, 3.113, z, 0.914, 0.054, 0.914, 0xc9c9c4)
      b.box('inside', x, 3.079, z, 0.815, 0.027, 0.815, 0x655f55)
      b.box('inside', x, 3.065, z, 0.683, 0.033, 0.683, 0xdfdfd8)
      for (let i = -9; i <= 9; ++i) b.box('inside', x + i * 0.032, 3.046, z, 0.017, 0.009, 0.602, 0x898985)
    }
  for (const x of [-8.04, -1.01, 1.007, 8.04])
    for (const z of [-2.024, -6.65]) {
      b.cylinder('inside', x, 3.105, z, 0.07, 0.071, 0xd6d4cc)
      b.cylinder('inside', x, 3.057, z, 0.044, 0.033, 0xb6b8b7)
    }
  b.box('trim', 0, 2.935, -0.294, 0.576, 0.258, 0.109, 0xdaddd8)
  b.at(0, 2.935, -0.355, PI).plane('screen', 0, 0, 0, 0.553, 0.24, white, art.uv.exit)
}

export function fitShop(b, art, block, rng) {
  ceiling(b, art)
  gondolas(b, art, block, rng)
  chillers(b, art, block, rng)
  magazines(b, art, block, rng)
  checkout(b, art, block, rng)
  services(b, art, block, rng)
  serviceDetails(b, art)
  suspendedSigns(b, art)
  extinguisher(b, block)
}

function pouch(b, art, x, y, z, w, h, depth, id, gain, rng, packet) {
  const a = b.at(x, y, z, (rng() - 0.5) * 0.242)
  const color = art.palette[id],
    uv = art.uv['item' + id],
    label = art.details.uv['side' + id]
  const hw = w * 0.5,
    f = depth * 0.48,
    crease = h * 0.105,
    skew = (rng() - 0.5) * 0.025
  if (!packet) {
    a.box('shelf', 0, h * 0.5, 0, w, h, depth, color, gain * 0.84)
    a.plane('package', 0, h * 0.5, f + depth * 0.022, w, h, white, uv, gain * 0.89, 0, 1.12)
    for (const dir of [-1, 1])
      a.at(dir * (hw + 0.0006), h * 0.5, 0, dir * PI * 0.5).plane(
        'label',
        0,
        0,
        0,
        depth,
        h,
        white,
        label,
        gain * 0.84
      )
    return
  }
  const rows = [
    [-hw, 0, f * 0.24, 0],
    [-hw * 0.97, crease, f * 0.85, 0.11],
    [-hw * 0.93, h * 0.6, f * 1.07, 0.6],
    [-hw * 0.96 + skew, h - crease, f * 0.76, 0.9],
    [-hw + skew, h, -0.011, 1],
  ]
  for (let n = 0; n < rows.length - 1; n++) {
    const [x0, y0, z0, v0] = rows[n],
      [x1, y1, z1, v1] = rows[n + 1]
    const r0 = x0 + w,
      r1 = x1 + w
    const patch = [uv[0], uv[1] + v0 * (uv[3] - uv[1]), uv[2], uv[1] + v1 * (uv[3] - uv[1])]
    a.face(
      'package',
      [
        [x0, y0, z0],
        [r0, y0, z0],
        [r1, y1, z1],
        [x1, y1, z1],
      ],
      white,
      patch,
      gain * (0.78 + n * 0.105),
      1.06
    )
    const sideUV = [
      label[0],
      label[1] + v0 * (label[3] - label[1]),
      label[2],
      label[1] + v1 * (label[3] - label[1]),
    ]
    const bk0 = -f * (1 - 0.59 * v0 ** 4),
      bk1 = -f * (1 - 0.59 * v1 ** 4)
    a.face(
      'label',
      [
        [r0, y0, z0],
        [r0 - 0.008, y0, bk0],
        [r1 - 0.008, y1, bk1],
        [r1, y1, z1],
      ],
      white,
      sideUV,
      gain * 0.78
    )
    a.face(
      'label',
      [
        [x0 + 0.008, y0, bk0],
        [x0, y0, z0],
        [x1, y1, z1],
        [x1 + 0.008, y1, bk1],
      ],
      white,
      sideUV,
      gain * 0.76
    )
  }
  a.face(
    'shelf',
    [
      [-hw + skew, h, -0.011],
      [hw + skew, h, -0.011],
      [hw + skew - 0.008, h, -f * 0.41],
      [-hw + skew + 0.008, h, -f * 0.41],
    ],
    color,
    undefined,
    gain * 0.81
  )
}
function bottles(b, art, x, y, z, id, gain, scale, cans, rng) {
  const color = art.palette[id]
  const uv = art.uv['item' + id]
  const r = scale * (cans ? 0.035 : 0.034),
    h = scale * (cans ? 0.146 : 0.205)
  const shoulders = cans ? 0.98 : 0.76,
    narrow = cans ? 0.98 : 0.44
  const count = 8,
    angle0 = (rng() - 0.5) * 0.41
  const p = (index, t, radius) => {
    const a = (index / count - 0.25) * Math.PI * 2 + angle0
    return [x + r * radius * Math.sin(a), y + h * t, z + r * radius * Math.cos(a)]
  }
  for (let k = 0; k < count; k++) {
    const lo = p(k, 0, 1),
      hi = p(k + 1, 0, 1),
      upperLo = p(k, shoulders, 1),
      upperHi = p(k + 1, shoulders, 1)
    if (k < count / 2) {
      const du = ((uv[2] - uv[0]) * 2) / count
      b.face(
        'display',
        [lo, hi, upperHi, upperLo],
        white,
        [uv[0] + k * du, uv[1], uv[0] + (k + 1) * du, uv[3]],
        gain * (0.8 + (k === 1 ? 0.22 : 0)),
        1.03
      )
    } else b.face('shelf', [lo, hi, upperHi, upperLo], color, undefined, gain * 0.72)
    b.face(
      'trim',
      [upperLo, upperHi, p(k + 1, cans ? 1 : 0.91, narrow), p(k, cans ? 1 : 0.91, narrow)],
      cans ? 0xc8ceca : 0x9ca598,
      undefined,
      gain * 0.89
    )
    if (cans) b.face('trim', [[x, y + h, z], p(k, 1, narrow), p(k + 1, 1, narrow)], 0xcad1cd, undefined, gain)
  }
  if (!cans)
    b.cylinder(
      'shelf',
      x,
      y + 0.946 * h,
      z,
      r * 0.53,
      0.118 * h,
      [0xf0e9d6, 0x367232, 0x2f473b, color][id % 4],
      gain,
      7
    )
}

function rearBottle(b, art, x, y, z, id, can, shade) {
  const r = 0.033,
    h = can ? 0.146 : 0.158
  const label = art.uv['item' + id]
  const cap = [0xf0e9d6, 0x367232, 0x2f473b, art.palette[id]][id % 4]
  const leading = [
    [-r, 0],
    [-r * 0.6, 0.026],
    [r * 0.6, 0.026],
    [r, 0],
  ]
  const xyz = (i, scale, offset) => [x + leading[i][0] * scale, y + offset, z + leading[i][1] * scale]
  for (let i = 0; i < 3; ++i) {
    const u0 = label[0] + ((label[2] - label[0]) * i) / 3
    const u1 = label[0] + ((label[2] - label[0]) * (i + 1)) / 3
    b.face(
      'display',
      [xyz(i, 1, 0), xyz(i + 1, 1, 0), xyz(i + 1, 1, h), xyz(i, 1, h)],
      white,
      [u0, label[1], u1, label[3]],
      shade
    )
    if (!can)
      b.face(
        'trim',
        [xyz(i, 1, h), xyz(i + 1, 1, h), xyz(i + 1, 0.53, 0.184), xyz(i, 0.53, 0.184)],
        0xa3aba6,
        undefined,
        shade
      )
  }
  if (can) b.top('trim', x, y + h, z, 0.063, 0.056, 0xbdc2c2, undefined, shade)
  else {
    b.plane('shelf', x, y + 0.194, z + 0.013, 0.034, 0.022, cap, undefined, shade)
    b.top('shelf', x, y + 0.205, z, 0.034, 0.029, cap, undefined, shade)
  }
}

function pricing(b, art, w, y, z, count, rng, gain = 1, section = -1, start = 0) {
  b.box('trim', 0, y, z, w, 0.044, 0.019, 0xe8e7db, gain)
  b.box('shelf', 0, y - 0.021, z + 0.005, w, 0.009, 0.014, 0x888f91, gain)
  const trim = Math.min(0.107, (w / count) * 0.78)
  for (let k = 0; k < count; k++) {
    const x = -w * 0.5 + ((k + 0.5) * w) / count
    const id = Math.floor(rng() * 8)
    const label =
      section === 1 || section === 2
        ? 'foodPrice' + (3 * (section - 1) + (((start + Math.floor(k / 3)) % 8) % 3))
        : 'price' + id
    b.plane('package', x, y, z + 0.0102, trim, 0.031, white, art.uv[label], gain * 1.02)
    if (rng() < 0.12 && section < 0) {
      b.plane(
        'package',
        x - 0.007,
        y - 0.041,
        z + 0.018,
        0.088,
        0.039,
        white,
        art.uv['price' + (id % 3) * 3],
        gain,
        0.13
      )
    }
  }
}
function shelfUnit(b, art, width, count, theme, rng, top = true) {
  b.box('shelf', 0, 0.231, 0.172, width - 0.04, 0.173, 0.326, 0x656767)
  b.box('shelf', 0, 1.002, 0.029, width, 1.546, 0.058, 0xc5c2b4)
  for (const x of [-width * 0.5 + 0.011, width * 0.5 - 0.011]) {
    b.box('trim', x, 0.989, 0.073, 0.025, 1.584, 0.034, 0xb1b6b7)
    for (let m = 0; m < 14; ++m) b.box('trim', x, 0.375 + m * 0.095, 0.092, 0.008, 0.045, 0.005, 0x515355)
  }
  for (let j = 0; j < count; ++j) {
    const y = 0.321 + j * (1.436 / count)
    const depth = 0.394 - 0.018 * j
    const gain = 0.78 + 0.044 * j
    b.box('shelf', 0, y, depth * 0.5, width - 0.01, 0.036, depth, 0xe2e2db, gain)
    b.box('shelf', 0, y + 0.026, depth - 0.143, width - 0.032, 0.012, depth - 0.131, 0x7b7974, gain * 0.73)
    const amt = Math.round(width / (0.127 + rng() * 0.04))
    const stride = (width - 0.036) / amt
    const base = Math.floor(rng() * 8)
    const packet = (theme + j) % 4 !== 0
    const gap = rng() < 0.23 ? Math.floor(rng() * amt) : -1
    const start = 16 + ((theme + j) % 6) * 8
    for (let i = 0; i < amt; i++) {
      const id = start + ((base + Math.floor(i / (j % 2 ? 2 : 3))) % 8)
      const x = (i + 0.5 - amt * 0.5) * stride
      const h = (1.436 / count - 0.047) * (0.73 + 0.23 * rng())
      const w = stride * (0.829 + 0.123 * rng())
      const d = 0.092 + 0.018 * rng()
      const z = depth - 0.079 - (i === gap ? 0.11 : rng() * 0.016)
      if (i !== gap) {
        b.box(
          'shelf',
          x,
          y + 0.021 + h * 0.465,
          depth * 0.37,
          w * 0.97,
          h * 0.93,
          depth * 0.47,
          art.palette[id],
          gain * 0.64
        )
        if (i === 0 || i === amt - 1) {
          const dir = i === 0 ? -1 : 1
          for (const f of [0.254, 0.486])
            b.at(x + dir * (w * 0.485 + 0.0006), y + 0.021 + h * 0.465, depth * f, dir * PI * 0.5).plane(
              'label',
              0,
              0,
              0,
              depth * 0.229,
              h * 0.927,
              white,
              art.details.uv['side' + id],
              gain * 0.62
            )
        }
      }
      pouch(b, art, x, y + 0.021, z, w, h, d, id, gain, rng, packet)
    }
    pricing(b, art, width, y + 0.005, depth, Math.round(width / 0.23), rng, gain)
  }
  if (top) {
    b.box('shelf', 0, 1.789, 0.132, width, 0.038, 0.26, 0xc6c5bf)
    b.box('trim', 0, 1.79, 0.262, width, 0.026, 0.016, 0x8f9496)
  }
}
function gondolas(b, art, block, rng) {
  const xs = [-3.72, -1.29, 1.29, 3.82, 6.38]
  for (let i = 0; i < xs.length; ++i) {
    const x = xs[i],
      center = -5.25,
      bays = i === 0 ? 3 : 4
    const length = 1.078 * bays
    block(x, center + 0.186, 0.82, length + 0.37)
    for (const dir of [-1, 1]) {
      const frame = b.at(x, 0, center, (dir * PI) / 2)
      for (let n = 0; n < bays; n++) {
        const side = frame.at((n + 0.5 - bays * 0.5) * 1.078, 0, 0)
        shelfUnit(side, art, 1.074, (n + i) % 3 === 1 ? 6 : 5, i * 2 + (dir > 0 ? 1 : 0) + n, rng)
      }
    }
    const front = b.at(x, 0, center + length / 2)
    shelfUnit(front, art, 0.812, 5, i * 3, rng, false)
    front.box('shelf', 0, 1.744, 0.19, 0.811, 0.044, 0.38, ivory)
    if (i % 2 === 0) {
      for (const px of [-0.282, 0.282]) front.box('trim', px, 1.834, 0.143, 0.014, 0.206, 0.014, 0x868b8b)
      front.box('shelf', 0, 1.955, 0.147, 0.799, 0.171, 0.026, 0xe4e0d8)
      front.plane('package', 0, 1.953, 0.164, 0.783, 0.145, white, art.uv['aisle' + [4, 1, 2, 4, 4][i]], 1.07)
    } else {
      const q = front.at(i === 1 ? -0.317 : 0.317, 0, 0.173)
      q.cylinder('trim', 0, 1.949, 0, 0.008, 0.41, 0x616a70, 1, 6)
      q.plane('poster', 0, 2.001, 0.011, 0.207, 0.285, white, art.uv['ad' + i], 1.37)
    }
    const back = b.at(x, 0, center - length / 2 - 0.007, PI)
    back.box('shelf', 0, 1.001, 0, 0.75, 1.541, 0.027, 0xaca99b)
    back.plane('package', 0, 1.165, 0.019, 0.484, 0.676, white, art.uv['ad' + ((i + 2) % 5)])
  }
}
function deliTray(b, art, id) {
  const w = 0.168,
    h = 0.154,
    tilt = 0.87,
    rise = h * Math.cos(tilt),
    run = h * Math.sin(tilt)
  b.box('shelf', 0, rise * 0.44, -run * 0.835, w * 0.97, rise * 0.87, 0.048, 0x34312d, 0.8)
  b.box('shelf', 0, 0.012, -run * 0.5, w, 0.023, run + 0.025, 0x35261c)
  const left = -w * 0.5,
    right = w * 0.5
  b.face(
    'shelf',
    [
      [left, 0.014, 0.005],
      [right, 0.014, 0.005],
      [right, rise + 0.014, 0.005 - run],
      [left, rise + 0.014, 0.005 - run],
    ],
    0x26221f
  )
  for (const side of [-1, 1]) {
    const x = side * w * 0.5
    const rim = [
      [x, 0.014, 0.005],
      [x, 0.014, -0.035],
      [x, 0.014 + rise, -0.035 - run],
      [x, 0.014 + rise, 0.005 - run],
    ]
    b.face('shelf', side === 1 ? rim : rim.reverse(), 0x32241c)
  }
  b.plane(
    'food',
    0,
    0.015 + rise * 0.5,
    0.006 - run * 0.5,
    w - 0.006,
    h - 0.005,
    white,
    art.fresh.uv['meal' + id],
    1.14,
    tilt
  )
  b.box('trim', 0, 0.017 + rise, 0.005 - run, w, 0.005, 0.007, 0xd8d5c8)
}
function onigiri(b, art, id) {
  const r = 0.057,
    h = 0.118,
    f = 0.027
  const ink = id === 6 ? 0xf0eadc : 0x233127
  const tip = [0, h, 0],
    left = [-r, 0, f],
    right = [r, 0, f]
  b.face('shelf', [left, right, tip], ink, undefined, 0.99)
  b.face('shelf', [right, [r, 0, -f], tip], 0xd9d8c9, undefined, 0.96)
  b.face('shelf', [[-r, 0, -f], left, tip], 0xeeeeeb)
  b.face('shelf', [[r, 0, -f], [-r, 0, -f], tip], 0x464b47)
  b.face(
    'trim',
    [
      [-r, 0, f + 0.001],
      [-r + 0.007, 0, f + 0.001],
      [0, h + 0.004, 0.001],
    ],
    0xe9eade
  )
  b.face(
    'trim',
    [
      [r - 0.007, 0, f + 0.001],
      [r, 0, f + 0.001],
      [0, h + 0.004, 0.001],
    ],
    0xe9eade
  )
  b.plane('food', 0, 0.041, 0.021, 0.056, 0.066, white, art.fresh.uv['seal' + id], 1.2, 0.227)
  b.box('shelf', 0, 0.118, 0, 0.018, 0.021, 0.011, 0xc7392c)
}
function frozenCup(b, art, id) {
  const uv = art.fresh.uv['cup' + id]
  const point = (n, j) => {
    const r = j ? 0.052 : 0.042,
      a = (n / 10 - 0.25) * 2 * PI
    return [Math.sin(a) * r, j * 0.083, Math.cos(a) * r]
  }
  for (let n = 0; n < 10; n++) {
    const x0 = uv[0] + ((n % 5) * (uv[2] - uv[0])) / 5
    b.face(
      'food',
      [point(n, 0), point(n + 1, 0), point(n + 1, 1), point(n, 1)],
      white,
      [x0, uv[1], x0 + (uv[2] - uv[0]) / 5, uv[3]],
      1.06
    )
  }
  b.cylinder('shelf', 0, 0.083, 0, 0.055, 0.009, 0xece6d9, 0.92, 10)
}
function cooler(b, art, count, span, section, rng, opaque = false) {
  const w = count * span
  b.box('trim', 0, 1.267, 0.127, w, 2.244, 0.251, 0xb9b9b1)
  b.box('shelf', 0, 1.336, 0.263, w - 0.067, 1.844, 0.042, 0x717471, 0.91)
  b.box('trim', 0, 0.269, 0.402, w, 0.233, 0.804, 0x737979)
  b.box('trim', 0, 0.414, 0.423, w, 0.069, 0.836, 0xc0c5c4)
  b.box('inside', 0, 2.34, 0.399, w, 0.25, 0.795, 0xeceae1)
  b.box('trim', 0, 2.483, 0.402, w + 0.01, 0.043, 0.804, 0xa4aaaa)
  b.box('glow', 0, 2.204, 0.692, w - 0.056, 0.034, 0.09, 0xf5fbff, 3.31, false)
  for (let i = 0; i < count; i++) {
    const x = span * (i + 0.5 - count * 0.5)
    const bay = b.at(x, 0, 0)
    for (let k = 0; k < 5; k++)
      bay.box('trim', 0, 0.196 + k * 0.036, 0.81, span - 0.072, 0.014, 0.014, 0x414b50)
    bay.box('trim', -span * 0.5, 1.312, 0.497, 0.027, 1.782, 0.542, 0x6f7477)
    bay.box('glow', -span * 0.5 + 0.029, 1.326, 0.691, 0.016, 1.703, 0.022, 0xe6f7ff, 2.05, false)
    if (!opaque) {
      bay.box('trim', -span * 0.5, 1.317, 0.775, 0.054, 1.802, 0.057, 0x363b41)
      bay.box('trim', -span * 0.5 + 0.017, 1.317, 0.806, 0.01, 1.8, 0.008, 0xbec4c7)
      bay.plane('chilled', 0, 1.319, 0.777, span - 0.041, 1.74, 0xd5edf9)
      const hx = span * 0.5 - 0.059
      bay.box('trim', hx, 1.206, 0.854, 0.029, 0.596, 0.029, 0x545a5c)
      bay.box('trim', hx - 0.009, 1.208, 0.869, 0.007, 0.575, 0.004, 0xc5cccb)
      bay.plane('label', hx - 0.068, 1.568, 0.785, 0.036, 0.089, white, art.details.uv.push, 1.19)
      for (const yy of [0.455, 2.181]) bay.box('trim', 0, yy, 0.787, span - 0.044, 0.023, 0.016, 0x60676a)
      for (const y of [0.921, 1.491]) bay.box('trim', hx, y, 0.813, 0.028, 0.028, 0.104, 0x595e63)
    }
    for (let j = 0; j < 6; j++) {
      const y = 0.466 + j * 0.281
      bay.box('shelf', 0, y, 0.49, span - 0.028, 0.028, 0.416, 0xe3e7e6)
      const slots = section === 1 ? 4 : opaque ? 6 : 9
      const step = (span - 0.098) / slots
      const start = Math.floor(rng() * 16)
      for (let k = 0; k < slots; k++) {
        const px = (k + 0.5 - slots * 0.5) * step
        const id = section === 3 ? 10 + ((start + Math.floor(k / 3)) % 6) : (start + Math.floor(k / 3)) % 16
        const h = 0.078 + rng() * 0.03
        const can = j === 4 || id % 5 === 3
        if (!opaque) {
          rearBottle(bay, art, px, y + 0.017, 0.552, id, can, 0.8)
          rearBottle(bay, art, px, y + 0.017, 0.463, id, can, 0.6)
        } else bay.box('shelf', px, y + h * 0.5 + 0.015, 0.404, step * 0.86, h, 0.191, 0x75736b, 0.57)
        if (rng() < 0.025) continue
        if (opaque) {
          const a = bay.at(px, y + 0.014, section === 1 ? 0.671 : 0.624, (rng() - 0.5) * 0.103)
          if (section === 1) deliTray(a, art, id % 8)
          else if (section === 2) {
            onigiri(a, art, id % 8)
            if (k % 3 !== 1) onigiri(a.at(0, 0, -0.067), art, id % 8)
          } else {
            frozenCup(a, art, id % 8)
            if (k % 3 !== 0 || j % 2) frozenCup(a.at(0, 0.088, 0), art, id % 8)
          }
        } else
          bottles(bay, art, px, y + 0.017, 0.633 + rng() * 0.028, id, 1.32, 0.954 + rng() * 0.104, can, rng)
      }
      pricing(bay, art, span - 0.049, y + 0.011, 0.699, section === 2 ? 6 : 4, rng, 1.13, section, start)
    }
  }
  for (const x of [-w * 0.5, w * 0.5]) b.box('trim', x, 1.313, 0.499, 0.04, 1.83, 0.597, 0x666b70)
  b.plane('screen', 0, 2.346, 0.8, Math.min(w * 0.73, 1.15), 0.21, white, art.uv['aisle' + section], 1.03)
  for (const dir of [-1, 1]) {
    const x = dir * (w * 0.25 + 0.33)
    b.box('shelf', x, 2.39, 0.796, w * 0.5 - 0.72, 0.014, 0.011, section === 1 ? 0xb15722 : 0x397e95)
    b.box('shelf', x, 2.32, 0.796, w * 0.5 - 0.72, 0.008, 0.011, 0xa6a89f)
    b.box('shelf', x, 2.3, 0.796, w * 0.5 - 0.72, 0.008, 0.011, 0x9e9991)
  }
}
function chillers(b, art, block, rng) {
  const rear = [
    [-8.035, 3, 1, true],
    [-5.105, 4, 2, true],
    [-1.736, 4, 0, false],
    [1.651, 4, 0, false],
    [5.015, 4, 3, false],
    [7.96, 3, 7, true],
  ]
  for (const [x, count, id, open] of rear) {
    cooler(b.at(x, 0, -9.828), art, count, 0.83, id, rng, open)
    block(x, -9.387, count * 0.83 + 0.04, 0.889)
  }
  for (let i = 0; i < 2; ++i) {
    const z = -2.69 - i * 3.318
    cooler(b.at(9.798, 0, z, -PI * 0.5), art, 4, 0.82, i ? 1 : 7, rng, true)
    block(9.375, z, 0.883, 3.32)
  }
}

function magazines(b, art, block, rng) {
  const center = 6.363,
    z = -0.582,
    width = 3.72
  block(center, z, width, 0.856)
  b.box('shelf', center, 0.231, z, width - 0.087, 0.17, 0.706, 0x474a4c)
  b.box('shelf', center, 0.751, z, width, 1.074, 0.098, 0xb9b9b1)
  b.box('trim', center, 1.313, z, width, 0.043, 0.145, 0xb4b9ba)
  for (const dir of [1, -1]) {
    const frame = b.at(center, 0, z, dir > 0 ? 0 : PI)
    for (let n = 0; n < 4; n++) {
      const y = 0.297 + n * 0.21,
        depth = 0.412 - n * 0.084
      const height = 0.302,
        tilt = 0.256
      frame.box('shelf', 0, y - 0.013, depth * 0.5, width, 0.033, depth, 0xdfdcd2)
      frame.box('trim', 0, y + 0.033, depth, width, 0.065, 0.018, 0x878b8b)
      frame.box('shelf', 0, y + 0.075, depth + 0.003, width, 0.017, 0.017, 0xb3bbb7)
      const count = 16
      for (let k = 0; k < count; k++) {
        const x = ((k + 0.5 - count * 0.5) * (width - 0.028)) / count
        const h = height * (0.94 + rng() * 0.075),
          w = 0.208 + rng() * 0.011
        const lean = tilt + (rng() - 0.5) * 0.074,
          edge = depth - 0.033
        const centerZ = edge - Math.sin(lean) * h * 0.5
        const centerY = y + Math.cos(lean) * h * 0.5
        const mag = frame.at(x, centerY, centerZ, (rng() - 0.5) * 0.033)
        const id = (k + Math.floor(n * 2 + rng() * 3.16)) % 12
        mag.plane('shelf', 0, 0, -0.013, w + 0.005, h + 0.003, 0xd6d1bf, undefined, 0.94, lean)
        mag.plane('package', 0, 0, 0.002, w, h, white, art.uv['book' + id], 1.02, lean)
        const top = Math.cos(lean) * h * 0.5,
          back = Math.sin(lean) * h * 0.5
        mag.face(
          'shelf',
          [
            [-w / 2, top, -back + 0.002],
            [w / 2, top, -back + 0.002],
            [w / 2, top, -back - 0.013],
            [-w / 2, top, -back - 0.013],
          ],
          0xece5ca
        )
        for (const side of [-1, 1]) {
          const px = side * w * 0.5
          const face = [
            [px, -top, back],
            [px, -top, back - 0.013],
            [px, top, -back - 0.013],
            [px, top, -back],
          ]
          mag.face('shelf', side === 1 ? face : face.reverse(), 0xede7d9)
        }
      }
    }
    for (let k = 0; k <= 4; k++) {
      const x = (k * 0.25 - 0.5) * width
      frame.box('trim', x, 0.791, 0.077, 0.024, 1.08, 0.122, 0x8f9597)
      for (let level = 0; level < 4; level++) {
        const reach = 0.413 - level * 0.084
        frame.box('trim', x, 0.323 + level * 0.21, reach * 0.5, 0.017, 0.089, reach, 0x8e9393)
      }
    }
    frame.plane('package', 0, 1.407, 0.055, 0.943, 0.161, white, art.uv.aisle5, 1.2)
    frame.box('shelf', 0, 1.407, 0.023, 0.96, 0.176, 0.053, 0x868f98)
  }
  for (const x of [2.238, 2.855]) {
    block(x, -0.395, 0.569, 0.407)
    b.box('shelf', x, 0.238, -0.395, 0.557, 0.186, 0.391, 0x404749)
    const count = x > 2.5 ? 9 : 7
    for (let i = 0; i < count; ++i) {
      const y = 0.321 + 0.061 * i
      const a = b.at(x, y, -0.395, (rng() - 0.5) * 0.046)
      a.box('shelf', 0, 0.042, 0, 0.487, 0.064, 0.32, 0x1a5868)
      a.box('shelf', 0, 0.076, 0, 0.535, 0.022, 0.364, 0x368598)
      for (const edge of [-0.176, 0.176]) a.box('shelf', 0, 0.096, edge, 0.463, 0.017, 0.025, 0x263d45)
      if (i !== count - 1) continue
      a.box('shelf', 0, 0.09, 0, 0.45, 0.012, 0.293, 0x244850)
      for (const p of [-1, 1]) {
        for (let j = -9; j <= 9; ++j) a.box('shelf', j * 0.025, 0.173, p * 0.165, 0.01, 0.151, 0.012, 0x368598)
        for (let j = -6; j <= 6; ++j) a.box('shelf', p * 0.241, 0.173, j * 0.025, 0.012, 0.151, 0.01, 0x368598)
        a.box('shelf', 0, 0.257, p * 0.17, 0.511, 0.027, 0.021, 0x4590a2)
        a.box('shelf', p * 0.245, 0.257, 0, 0.022, 0.027, 0.34, 0x4590a2)
        a.box('trim', 0, 0.276, p * 0.142, 0.462, 0.013, 0.014, 0x283b42)
      }
    }
  }
}

function register(b, art, id) {
  b.box('counter', 0, 1.084, 0, 0.439, 0.104, 0.335, 0x484f53)
  b.box('counter', 0, 1.145, 0, 0.412, 0.041, 0.312, 0xb4b7b4)
  b.box('trim', 0, 1.238, -0.065, 0.065, 0.204, 0.078, 0x393f43)
  b.box('counter', 0, 1.437, -0.058, 0.442, 0.327, 0.071, dark)
  b.plane('screen', 0, 1.44, -0.021, 0.399, 0.272, white, art.uv['screen' + id], 1.06)
  b.at(0, 1.437, -0.101, PI).plane('screen', 0, 0, 0, 0.393, 0.256, white, art.uv.screen0, 0.68)
  b.box('glow', 0.178, 1.295, -0.017, 0.016, 0.005, 0.007, 0xa0f476, 1.18)
  b.box('counter', -0.282, 1.116, 0.045, 0.14, 0.173, 0.231, 0x484b4b)
  b.box('trim', -0.282, 1.206, 0.045, 0.114, 0.009, 0.039, 0x151b1a)
  b.box('counter', -0.282, 1.218, 0.022, 0.098, 0.046, 0.007, 0xeceadf)
  b.box('counter', 0.214, 1.103, 0.238, 0.143, 0.14, 0.139, 0x30393b)
  b.plane('screen', 0.214, 1.171, 0.28, 0.123, 0.083, white, art.uv.screen0, 0.82, 0.522)
  for (let i = -1; i <= 1; ++i)
    for (let j = 0; j < 3; ++j)
      b.box(
        'trim',
        0.214 + i * 0.031,
        1.078 + j * 0.023,
        0.31,
        0.026,
        0.016,
        0.009,
        j === 0 && i === 1 ? 0x54b878 : 0x9d9e99
      )
  b.box('counter', 0, 1.047, 0.324, 0.225, 0.017, 0.12, 0x066d7d)
  b.box('counter', 0, 1.055, 0.324, 0.193, 0.006, 0.101, 0x094d62)
  b.box('trim', 0.282, 1.116, -0.134, 0.074, 0.155, 0.072, 0x47494b)
  b.box('counter', 0.282, 1.201, -0.112, 0.095, 0.059, 0.117, 0x383c3e)
  b.box('glow', 0.282, 1.195, -0.052, 0.062, 0.014, 0.006, 0xff3427, 0.83)
}
function hotCase(b, art, rng) {
  b.box('trim', 0, 1.089, 0, 0.828, 0.112, 0.474, 0x747678)
  b.box('trim', 0, 1.704, 0, 0.814, 0.081, 0.467, 0x747677)
  for (const x of [-0.393, 0.393])
    for (const z of [-0.209, 0.209]) b.box('trim', x, 1.388, z, 0.022, 0.569, 0.029, 0x939594)
  b.plane('chilled', 0, 1.397, 0.225, 0.78, 0.53, white)
  b.plane('chilled', 0, 1.397, -0.225, 0.78, 0.53, white)
  for (const dir of [-1, 1])
    b.at(dir * 0.39, 1.397, 0, dir * PI * 0.5).plane('chilled', 0, 0, 0, 0.419, 0.53, white)
  for (let i = 0; i < 3; ++i) {
    const y = 1.156 + i * 0.166
    b.box('glow', 0, y + 0.145, 0.153, 0.766, 0.012, 0.024, 0xffb763, 2.9, false)
    b.box('trim', 0, y, 0, 0.767, 0.019, 0.396, 0xc2a079)
    for (let j = 0; j < 6; j++) {
      const x = (j - 2.5) * 0.12
      for (let k = 0; k < 2; k++) {
        const food = b.at(x, y + 0.048, -0.091 + k * 0.181, (rng() - 0.5) * 0.45)
        food.cylinder(
          'counter',
          0,
          0.004,
          0,
          0.042,
          0.073,
          [0xc36c20, 0xe9a343, 0xc38839][i],
          1.21,
          10,
          'z',
          0.038
        )
        food.cylinder('counter', -0.014, 0.018, 0.021, 0.032, 0.086, 0xeaa044, 1.19, 8, 'z', 0.023)
        for (let k = 0; k < 9; k++) {
          const r = 0.003 + rng() * 0.008
          food.cylinder(
            'counter',
            (rng() - 0.5) * 0.047,
            0.003 + rng() * 0.03,
            0.047 + rng() * 0.014,
            r,
            0.021,
            [0x914b1b, 0xc7771b, 0xfad069][k % 3],
            1.29,
            5,
            'z',
            r * 0.46
          )
        }
      }
      if (j % 2 === 1)
        b.plane('package', x - 0.065, y - 0.011, 0.229, 0.12, 0.035, white, art.uv['price' + j], 1.2)
    }
  }
  b.plane('package', 0, 1.708, 0.237, 0.422, 0.066, white, art.uv.aisle1, 1.45)
}
function checkout(b, art, block, rng) {
  const x = -4.156,
    z = -1.451
  block(x, z, 4.054, 0.841)
  const counter = b.at(x, 0, z)
  counter.box('counter', 0, 0.215, 0, 3.97, 0.139, 0.755, 0x403a33)
  counter.box('counter', 0, 0.623, 0, 4.002, 0.699, 0.781, 0xb49a75)
  counter.box('counter', 0, 0.978, 0, 4.061, 0.107, 0.836, 0xf2ebda)
  counter.box('trim', 0, 0.898, 0.399, 4.008, 0.056, 0.021, 0x89867a)
  for (let i = -10; i <= 10; i++) counter.box('counter', i * 0.182, 0.582, 0.394, 0.006, 0.56, 0.011, 0x8b775e)
  for (const axis of [-1, 1]) {
    counter.box('counter', axis * 1.217, 0.6, 0.41, 0.706, 0.373, 0.041, 0x8e765b)
    counter.plane(
      'food',
      axis * 1.217,
      0.6,
      0.434,
      0.676,
      0.343,
      white,
      art.fresh.uv[axis > 0 ? 'coupon3' : 'coupon0'],
      1.02
    )
  }
  register(counter.at(0.936, 0, -0.068), art, 0)
  register(counter.at(-0.916, 0, -0.068), art, 2)
  hotCase(counter.at(0.014, 0, -0.046), art, rng)
  const bay = counter.at(-1.678, 0, -0.019)
  bay.box('counter', 0, 1.076, 0, 0.546, 0.08, 0.423, 0x58595a)
  for (let i = 0; i < 3; i++) {
    const y = 1.084 + 0.1 * i
    bay.box('shelf', 0, y, 0.177 - i * 0.13, 0.527, 0.066, 0.111, 0x8e6741)
    for (let j = -2; j <= 2; j++)
      pouch(
        bay,
        art,
        j * 0.093,
        y + 0.033,
        0.177 - i * 0.13,
        0.086,
        0.137,
        0.065,
        (16 + rng() * 36) | 0,
        0.96,
        rng,
        false
      )
  }
  for (const dx of [-1.01, 1.01]) counter.box('trim', dx * 0.51, 2.834, -0.076, 0.009, 0.615, 0.009, 0x595a54)
  counter.box('shelf', 0, 2.468, -0.076, 1.37, 0.281, 0.046, 0xdad9cd)
  counter.plane('screen', 0, 2.468, -0.048, 1.339, 0.252, white, art.uv.aisle6)
  counter.at(0, 2.468, -0.104, PI).plane('screen', 0, 0, 0, 1.339, 0.252, white, art.uv.aisle6)
  block(-6.35, -2.984, 2.87, 0.57)
  const back = b.at(-6.35, 0, -2.984)
  back.box('counter', 0, 0.585, 0, 2.837, 0.88, 0.513, 0x99938b)
  back.box('trim', 0, 1.032, 0, 2.895, 0.046, 0.57, 0xbfc2b9)
  for (const x of [-0.98, -0.31, 0.36, 1.03]) back.box('counter', x, 0.626, 0.256, 0.633, 0.739, 0.02, 0xbcb7a9)
  for (const x of [-0.907, -0.189]) {
    const m = back.at(x, 0, 0.021)
    m.box('trim', 0, 1.276, 0, 0.653, 0.439, 0.47, 0x929694)
    m.box('counter', -0.062, 1.281, 0.236, 0.468, 0.308, 0.021, 0x302f2a)
    m.box('chilled', -0.062, 1.281, 0.25, 0.424, 0.262, 0.018, 0x7a7a65)
    m.plane('screen', 0.24, 1.371, 0.241, 0.117, 0.078, white, art.uv.screen0)
    for (let n = 0; n < 3; n++) m.box('trim', 0.237, 1.195 + n * 0.044, 0.244, 0.097, 0.033, 0.011, 0x4d514f)
  }
  back.box('counter', 0.792, 1.493, -0.051, 1.193, 0.881, 0.307, 0x6f6357)
  for (let k = 0; k < 6; k++) {
    const v = 1.065 + k * 0.142
    back.box('shelf', 0.792, v, 0.066, 1.181, 0.018, 0.218, ivory)
    for (let j = 0; j < 15; ++j) {
      const px = 0.229 + j * 0.079
      const id = (j + k * 4) % 8
      back.box('shelf', px, v + 0.063, 0.122, 0.071, 0.113, 0.079, art.palette[id])
      back.plane('package', px, v + 0.063, 0.163, 0.071, 0.113, white, art.uv['item' + (id + 16)])
    }
  }
}

function services(b, art, block, rng) {
  const atm = b.at(-7.047, 0, -0.645, PI)
  block(-7.047, -0.645, 0.936, 0.776)
  atm.box('counter', 0, 0.195, 0, 0.895, 0.104, 0.719, 0x3b444b)
  atm.box('counter', 0, 0.641, 0, 0.891, 0.817, 0.706, 0xc2c7c3)
  atm.box('counter', 0, 0.625, 0.358, 0.809, 0.696, 0.012, 0xdadbd6)
  atm.box('trim', 0, 0.926, 0.369, 0.724, 0.023, 0.016, 0x404847)
  for (let k = 0; k < 5; k++) atm.box('trim', -0.217, 0.339 + k * 0.024, 0.369, 0.275, 0.009, 0.008, 0x646865)
  atm.cylinder('trim', 0.341, 0.784, 0.372, 0.02, 0.018, 0x6f7e80, 0.98, 12, 'z')
  atm.box('counter', 0, 1.643, -0.215, 0.911, 1.237, 0.291, 0xb42421)
  atm.box('counter', 0, 1.084, 0.204, 0.917, 0.123, 0.389, 0xe5e2d9)
  atm.box('counter', 0, 1.454, -0.018, 0.787, 0.69, 0.118, 0x4e5153)
  atm.plane('screen', 0, 1.522, 0.045, 0.541, 0.361, white, art.uv.screen1)
  atm.box('counter', 0.204, 1.152, 0.227, 0.239, 0.029, 0.251, 0x29434b)
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 4; j++) {
      atm.box(
        'counter',
        0.204 + i * 0.062,
        1.176,
        0.152 + j * 0.05,
        0.053,
        0.018,
        0.041,
        j === 3 ? [0xcf5451, 0xe3bc34, 0x42975a][i + 1] : 0xbfbfc1
      )
    }
  atm.box('trim', 0, 1.265, 0.051, 0.416, 0.068, 0.038, 0x252b2c)
  atm.box('glow', 0, 1.268, 0.072, 0.355, 0.012, 0.003, 0x4cd383, 0.61)
  atm.box('counter', -0.304, 1.989, -0.061, 0.053, 0.027, 0.043, 0x24272a)
  atm.cylinder('trim', -0.304, 1.989, -0.037, 0.011, 0.009, 0x263341, 0.8, 8, 'z')
  atm.box('counter', 0, 2.224, -0.135, 0.954, 0.266, 0.469, 0xd22b26)
  atm.plane('screen', 0, 2.221, 0.104, 0.86, 0.206, white, art.uv.atm)
  for (let j = 0; j < 3; j++) {
    atm.box('counter', -0.194, 1.012 + 0.078 * j, 0.383, 0.306, 0.043, 0.065, dark)
    atm.box('glow', -0.194, 1.012 + 0.078 * j, 0.419, 0.29, 0.009, 0.008, 0x56cf87, 0.9)
  }
  for (const dir of [-1, 1]) {
    atm.box('counter', dir * 0.421, 1.599, 0.063, 0.084, 0.93, 0.636, 0xbd2726)
    atm.box('counter', dir * 0.421, 1.092, 0.289, 0.084, 0.154, 0.233, 0xbd2726)
  }
  const copier = b.at(-8.458, 0, -0.75, PI)
  block(-8.458, -0.75, 1.196, 0.897)
  copier.box('counter', 0, 0.684, 0, 1.103, 1.077, 0.852, 0xdfded2)
  for (let j = 0; j < 4; ++j) {
    copier.box('trim', 0, 0.365 + j * 0.192, 0.433, 1.064, 0.009, 0.021, 0x8c928a)
    copier.box('counter', 0, 0.418 + j * 0.192, 0.453, 0.377, 0.045, 0.033, 0x5a6464)
  }
  copier.box('counter', 0, 1.25, 0, 1.179, 0.061, 0.908, 0xb1b3b1)
  copier.box('counter', -0.099, 1.311, -0.097, 0.851, 0.084, 0.677, 0xdfdfd5)
  copier.box('counter', 0.349, 1.397, 0.383, 0.364, 0.246, 0.137, dark)
  copier.plane('screen', 0.349, 1.397, 0.457, 0.338, 0.219, white, art.uv.screen3)
  const cafe = b.at(-9.346, 0, -4.708, PI * 0.5)
  block(-9.346, -4.708, 0.91, 3.92)
  cafe.box('counter', 0, 0.61, 0, 3.888, 0.927, 0.812, 0x856e58)
  cafe.box('counter', 0, 0.231, 0.331, 3.89, 0.166, 0.167, 0x524b45)
  for (let i = -3; i <= 3; i++) {
    const px = 0.547 * i
    cafe.box('counter', px, 0.679, 0.42, 0.533, 0.718, 0.025, 0x957859)
    cafe.box('trim', px + 0.153, 0.926, 0.451, 0.127, 0.021, 0.032, 0x979b98)
  }
  cafe.box('trim', 0, 1.099, 0.004, 3.932, 0.056, 0.885, 0xd0c3b1)
  cafe.box('counter', 0, 1.752, -0.351, 3.917, 1.36, 0.119, 0xb8a78c)
  cafe.box('counter', 0, 2.339, -0.251, 3.966, 0.279, 0.438, 0x40281d)
  cafe.plane('screen', 0, 2.338, -0.027, 1.831, 0.229, white, art.uv.cafe)
  for (const x of [-1.156, -0.447, 0.264]) {
    const m = cafe.at(x, 0, 0.071)
    m.box('counter', 0, 1.611, -0.087, 0.632, 0.976, 0.543, 0x282625)
    m.box('trim', 0, 1.555, 0.18, 0.528, 0.837, 0.064, 0x857b69)
    m.box('counter', 0, 1.371, 0.229, 0.395, 0.361, 0.064, 0x242323)
    m.box('trim', 0, 1.477, 0.316, 0.147, 0.093, 0.171, 0xb3b6b3)
    for (const xx of [-0.035, 0.035]) m.cylinder('trim', xx, 1.406, 0.347, 0.016, 0.057, 0x454b4d, 1, 9)
    m.box('trim', 0, 1.192, 0.302, 0.438, 0.039, 0.212, 0xb7b8b0)
    for (let j = -7; j <= 7; j++) m.box('trim', j * 0.025, 1.213, 0.304, 0.014, 0.005, 0.177, 0x353330)
    m.box('counter', 0, 1.983, 0.193, 0.391, 0.064, 0.057, 0x231b19)
    m.plane('package', 0, 1.983, 0.226, 0.371, 0.054, white, art.uv.cafe, 1.31)
    m.plane('screen', 0, 1.765, 0.223, 0.358, 0.206, white, art.uv.screen2)
    m.box('glow', 0, 1.553, 0.252, 0.338, 0.015, 0.023, 0xffbd70, 1.89)
  }
  cafe.plane('package', 1.32, 1.754, -0.271, 0.579, 0.81, white, art.uv.ad0)
  for (let i = 0; i < 6; ++i) {
    const x = 0.854 + 0.161 * i
    const count = Math.floor(3 + 8 * rng())
    for (let j = 0; j < count; j++)
      cafe.cylinder('counter', x, 1.184 + j * 0.025, 0.189, 0.043, 0.115, 0xf4efe4, 1, 9, 'y', 0.06)
  }
}

function suspendedSigns(b, art) {
  const list = [
    [-5.83, 2.45, -5.31, 1.08, 0, -0.17],
    [-2.04, 2.49, -6.22, 1.16, 1, 0.05],
    [3.98, 2.39, -4.63, 0.94, 2, -0.11],
    [7.6, 2.44, -2.87, 1.17, 3, -0.16],
  ]
  for (const [x, y, z, w, id, a] of list) {
    const h = w * (201 / 512),
      s = b.at(x, y, z, a)
    for (const edge of [-0.38, 0.38]) {
      const len = 3.14 - (y + h / 2)
      s.box('trim', edge * w, h / 2 + len / 2, 0, 0.008, len, 0.008, 0x888482)
    }
    for (const dy of [-1, 1]) s.box('shelf', 0, dy * h * 0.5, 0, w + 0.025, 0.014, 0.018, 0xb1b3af)
    s.plane('food', 0, 0, 0.002, w, h, white, art.fresh.uv['coupon' + id], 1.11)
    s.at(0, 0, -0.002, PI).plane('food', 0, 0, 0, w, h, white, art.fresh.uv['coupon' + id], 1.11)
  }
}
function extinguisher(b, block) {
  const a = b.at(-2.019, 0.145, -0.219, PI)
  block(-2.019, -0.219, 0.221, 0.258)
  a.box('shelf', 0, 0.02, 0, 0.218, 0.04, 0.249, 0x8c231f)
  a.cylinder('counter', 0, 0.217, 0, 0.075, 0.356, 0xb02117, 1, 16)
  a.cylinder('counter', 0, 0.411, 0, 0.075, 0.044, 0xb71617, 1, 16, 'y', 0.031)
  a.cylinder('trim', 0, 0.46, 0, 0.021, 0.055, 0x727c7c)
  a.box('counter', 0.035, 0.492, 0, 0.126, 0.026, 0.024, 0xc7331e)
  a.box('counter', 0, 0.255, 0.073, 0.081, 0.154, 0.008, 0xe7e4d4)
  for (let i = 0; i < 5; i++)
    a.box('counter', 0, 0.205 + i * 0.022, 0.078, 0.06, 0.008, 0.004, i === 4 ? 0xba2525 : 0x515459)
  a.cylinder('counter', -0.083, 0.3, -0.013, 0.012, 0.286, 0x323031, 1, 8)
  a.box('counter', -0.052, 0.445, -0.013, 0.08, 0.021, 0.018, 0x25272a)
}

function serviceDetails(b, art) {
  const uv = art.details.uv
  const wall = b.at(-9.791, 0, -2.04, Math.PI * 0.5)
  wall.box('counter', 0, 1.62, 0, 1.263, 0.912, 0.038, 0x5a5045)
  wall.box('counter', 0, 1.62, 0.024, 1.214, 0.858, 0.018, 0xcbac79)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.389,
      y = [1.648, 1.687, 1.607][i]
    wall.plane('label', x, y, 0.036, 0.347, 0.496, white, uv['notice' + i])
    for (const dx of [-0.131, 0.131])
      wall.cylinder('counter', x + dx, y + 0.221, 0.041, 0.009, 0.015, i % 2 ? 0xe84c31 : 0x2b7197, 1, 6, 'z')
  }
  wall.plane('food', -0.262, 1.302, 0.038, 0.513, 0.181, white, art.fresh.uv.coupon2)
  wall.box('trim', -0.62, 1.418, 0.057, 0.024, 2.496, 0.019, 0xb5b4af)
  wall.box('counter', -0.603, 0.515, 0.078, 0.117, 0.157, 0.035, 0xe0dfda)
  for (const y of [0.48, 0.55]) wall.box('trim', -0.607, y, 0.096, 0.068, 0.015, 0.014, 0x565a5a)
  const c = b.at(-2.581, 1.032, -1.461)
  const tray = c.at(0.005, 0, 0.22, -0.088)
  tray.box('counter', 0, 0.029, 0, 0.46, 0.058, 0.241, 0x60412f)
  tray.box('trim', 0, 0.058, 0.119, 0.47, 0.041, 0.014, 0xaa7445)
  tray.plane('package', 0, 0.043, 0.128, 0.186, 0.053, white, art.uv.price2)
  for (let j = 0; j < 5; j++) {
    const t = tray.at((j - 2) * 0.086, 0.055, 0.031, ((j % 3) - 1) * 0.061)
    const h = 0.129 + 0.017 * (j % 2),
      id = [16, 47, 21, 32, 31][j]
    t.box('counter', 0, h / 2, -0.048, 0.076, h, 0.138, art.palette[id])
    t.plane('package', 0, h / 2, 0.023, 0.076, h, white, art.uv['item' + id], 1.24)
    t.at(0.039, h / 2, -0.048, Math.PI / 2).plane('label', 0, 0, 0, 0.138, h, white, uv['side' + id])
    t.top('package', 0, h + 0.001, -0.048, 0.076, 0.138, white, art.uv['item' + id])
  }
  const bag = c.at(0.103, 0, -0.161, -0.13)
  bag.box('counter', 0, 0.126, 0, 0.171, 0.252, 0.105, 0xb99665)
  bag.top('counter', 0, 0.127 * 2, 0, 0.158, 0.093, 0x533a28)
  bag.plane('label', 0, 0.126, 0.054, 0.169, 0.249, white, uv.bag)
  for (const z of [-0.042, 0.042]) {
    for (const x of [-0.042, 0.042]) bag.box('counter', x, 0.281, z, 0.007, 0.059, 0.006, 0xb48c5b)
    bag.box('counter', 0, 0.309, z, 0.091, 0.008, 0.006, 0xb48c5b)
  }
  const stack = c.at(-0.15, 0, -0.173, 0.062)
  for (let i = 0; i < 5; i++)
    stack
      .at(0.003 * (i % 2), 0, i * 0.002, i * 0.019)
      .box('counter', 0, i * 0.006 + 0.003, 0, 0.202, 0.006, 0.16, i % 2 ? 0xd2ae76 : 0xe5cda4)
  stack.top('label', 0, 0.031, 0, 0.182, 0.135, white, uv.bag, 1.06)
  stack.cylinder('counter', 0.026, 0.041, 0.032, 0.007, 0.134, 0x25446a, 1, 7, 'x')
  const side = b.at(-2.149, 0.592, -1.451, Math.PI * 0.5)
  side.box('counter', 0, 0, 0, 0.748, 0.591, 0.018, 0x8c7052)
  side.box('counter', 0, 0, 0.011, 0.711, 0.55, 0.011, 0xc6a77e)
  side.plane('label', -0.16, 0, 0.02, 0.295, 0.43, white, uv.notice1)
  side.plane('label', 0.163, 0.017, 0.02, 0.294, 0.425, white, uv.notice0)
  const stand = b.at(-4.9598, 1.628, -2.98, Math.PI * 0.5)
  stand.plane('label', 0.031, -0.082, 0, 0.271, 0.395, white, uv.notice2)
  stand.plane('food', 0.031, 0.196, 0, 0.269, 0.105, white, art.fresh.uv.coupon1)
  const stock = b.at(-4.925, 0.602, -2.982, Math.PI * 0.5)
  stock.box('counter', 0, 0.018, 0, 0.49, 0.669, 0.022, 0xada698)
  for (let j = 0; j < 3; j++) {
    stock.box('trim', 0, -0.212 + j * 0.217, 0.018, 0.472, 0.009, 0.008, 0x615e56)
    stock.box('trim', 0, -0.147 + j * 0.217, 0.031, 0.119, 0.022, 0.033, 0x777778)
  }
  const atm = b.at(-6.582, 0, -0.614, PI / 2)
  atm.plane('label', 0, 1.574, 0, 0.362, 0.523, white, uv.notice0)
  atm.plane('poster', 0, 0.7, -0.013, 0.392, 0.39, white, art.uv.pay)
}
