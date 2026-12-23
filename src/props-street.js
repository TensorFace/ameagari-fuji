import * as T from 'three'
import { wireBatch } from './conductors.js'
import { createWorkshop, canvasMap, light, sample, seeded, PI, HALF, TAU, lerp, mix3 } from './props-kit.js'

const rubber = 0x19191f,
  wire = 0x191820,
  dark = 0x34343c,
  metal = 0x858c91,
  zinc = 0x767d81
const white = 0xd7d9d6,
  cream = 0xc6c7b9,
  orange = 0xe35c18
const black = 0x101013,
  sides = [-1, 1]

function poleTexture() {
  return canvasMap(256, 1024, (g, w, h) => {
    const rand = seeded(851)
    const pixels = g.createImageData(w, h)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4
        const f =
          130 +
          rand() * 32 +
          3 * Math.sin((x * PI) / 13) +
          3 * Math.cos((y * PI) / 146) -
          27 * Math.exp(-Math.pow((y - 997) / 75, 2))
        pixels.data[idx] = f + 3
        pixels.data[idx + 1] = f + 1
        pixels.data[idx + 2] = f - 4
        pixels.data[idx + 3] = 255
      }
    g.putImageData(pixels, 0, 0)
    for (let j = 0; j < 370; j++) {
      const x = rand() * w,
        y = rand() * h
      g.fillStyle = 'rgba(35,32,25,' + (0.012 + rand() * 0.078) + ')'
      g.fillRect(x, y, rand() * 5, rand() * 114)
    }
    for (const y of [42, 117, 197, 352, 416, 773, 897]) {
      g.fillStyle = '#3a362942'
      g.fillRect(0, y, w, 1.3)
      g.fillStyle = '#e6debc31'
      g.fillRect(0, y + 2, w, 1.4)
    }
    for (let j = 0; j < 14; j++) {
      g.fillStyle = '#39363c24'
      g.fillRect(j * 19, 0, 1, 1024)
    }
  })
}

function sticker() {
  return canvasMap(256, 512, (g, w, h) => {
    g.fillStyle = '#efe9da'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#1b435a'
    g.fillRect(0, 0, w, 92)
    g.font = 'bold 44px "Hiragino Sans",sans-serif'
    g.textAlign = 'center'
    g.fillStyle = '#e8f4f8'
    g.fillText('河口湖', 128, 59)
    g.fillStyle = '#1d2629'
    g.font = 'bold 71px sans-serif'
    g.fillText('086', 128, 182)
    g.fillRect(28, 209, 200, 7)
    g.font = 'bold 84px sans-serif'
    g.fillText('17', 128, 307)
    g.fillStyle = '#314458'
    g.font = 'bold 36px "Hiragino Sans",sans-serif'
    g.fillText('船津支線', 128, 376)
    g.fillStyle = '#ddbf2c'
    g.fillRect(0, 405, w, 108)
    for (let j = -1; j < 5; j++) {
      g.fillStyle = '#191c24'
      g.beginPath()
      g.moveTo(j * 76, 405)
      g.lineTo(j * 76 + 41, 405)
      g.lineTo(j * 76 - 21, 512)
      g.lineTo(j * 76 - 62, 512)
      g.fill()
    }
  })
}

function addPower(scene, out) {
  const b = createWorkshop(scene, 'Concrete poles and catenaries')
  const lines = wireBatch(scene)
  const { at, patch, rod, ring, box, path, oval, face, texture } = b
  const concrete = texture(poleTexture()),
    id = texture(sticker())
  const rand = seeded(1684)
  function cable(a, b, sag, r = 0.014, steps = 17) {
    const points = sample(6, (u) => {
      const p = mix3(a, b, u)
      p[1] -= 4 * sag * u * (1 - u)
      p[2] += Math.sin(PI * u) * 0.066
      return p
    })
    lines.span(points, r, steps * 2)
  }
  function wireDrops(h, s) {
    for (let i = 0; i < 4; i++) {
      const xp = s * (0.141 + i * 0.065),
        y = h - i * 0.051
      path(
        [
          [0.13 * s, y + 0.41, -0.01],
          [xp * 1.34, y + 0.23, 0.13],
          [xp * 1.62, y - 0.23, 0.12],
          [xp, y - 0.42, 0.048],
          [xp * 0.45, y - 0.21, 0.047],
          [0.145 * s, y + 0.046, 0.13],
        ],
        0.012,
        rubber,
        'rubber',
        13,
        4
      )
    }
  }
  function porcelain(x, y, z, full = true) {
    rod([x, y, z], [x, y + 0.19, z], 0.025, 0x49474a, 'zinc', 6, 0.023)
    if (full)
      for (let j = 0; j < 3; j++)
        rod(
          [x, y + 0.045 + j * 0.051, z],
          [x, y + 0.071 + j * 0.051, z],
          0.062,
          cream,
          'enamel',
          7,
          0.042,
          true
        )
    else rod([x, y + 0.035, z], [x, y + 0.155, z], 0.045, cream, 'enamel', 5)
  }
  function pole(x, z, base, top, angle, detail, street = false, transformer = false) {
    const h = top - base,
      rad = (y) => 0.195 - (0.087 * y) / h
    at([x, base, z], [0, angle, 0], () => {
      patch(
        detail ? 15 : 7,
        5,
        (u, v) => {
          const a = u * TAU,
            r = rad(v * h)
          return [Math.sin(a) * r, v * h, Math.cos(a) * r]
        },
        0xffffff,
        concrete
      )
      rod([0, 0, 0], [0, 0.117, 0], 0.222, 0x777571, 'matte', 12, 0.195)
      rod([0, h - 0.052, 0], [0, h + 0.014, 0], 0.112, zinc, 'zinc', 9)
      for (const y of [
        h - 0.34,
        h - 1.28,
        h - 2.12,
        h - 3.41,
        h - 3.83,
        h - 4.42,
        h - 4.68,
        h - 5.044,
        2.22,
        1.23,
      ]) {
        if (y <= 0) continue
        rod(
          [0, y, 0],
          [0, y + 0.039, 0],
          rad(y) + 0.011,
          0x747679,
          'steel',
          detail ? 11 : 6,
          rad(y) + 0.011,
          true
        )
      }
      for (const y of [h - 0.39, h - 2.16, h - 4.48]) {
        const w = y > h - 1 ? 0.977 : 0.685
        box([0, y, 0.035], [0.093, 0.089, w * 2], metal, 'zinc')
        for (const s of sides) {
          rod([0, y - 0.456, 0], [0, y - 0.023, s * w * 0.787], 0.025, zinc, 'zinc', 5)
          porcelain(0, y + 0.041, s * w * 0.869, detail)
        }
        if (y > h - 1) porcelain(0, y + 0.051, 0.213, detail)
      }
      if (!detail) return
      for (let i = 0; i < 12; i++) {
        const y = 2.89 + i * 0.403,
          s = i % 2 ? 1 : -1
        rod([s * 0.12, y, 0], [s * 0.256, y + 0.005, 0], 0.014, 0x8e8a82, 'zinc', 5)
        rod([s * 0.253, y - 0.012, 0], [s * 0.253, y + 0.026, 0], 0.016, 0x75716a, 'zinc', 5)
      }
      for (let i = 0; i < 4; i++) {
        const y = 0.413 + i * 0.14
        rod(
          [0, y, 0],
          [0, y + 0.142, 0],
          rad(y) + 0.007,
          i % 2 ? 0xe5ae38 : rubber,
          'matte',
          14,
          rad(y + 0.141) + 0.007,
          true
        )
      }
      patch(
        9,
        1,
        (u, v) => {
          const a = (u - 0.5) * 1.255,
            y = 1.383 + 0.462 * v,
            r = rad(y) + 0.007
          return [Math.sin(a) * r, y, Math.cos(a) * r]
        },
        0xffffff,
        id
      )
      const h2 = h - 3.92
      for (const s of sides) {
        box([s * 0.208, h2 + 0.181, 0], [0.183, 0.369, 0.335], 0x86898d, 'zinc', 0.017)
        box([s * 0.208, h2 + 0.188, 0.182], [0.164, 0.364, 0.023], 0x72797a, 'zinc')
        box([s * 0.208, h2 + 0.248, 0.196], [0.093, 0.048, 0.007], 0xbdbdb3, 'enamel')
        rod([s * 0.208, h2 + 0.136, 0.198], [s * 0.208, h2 + 0.136, 0.23], 0.013, 0x4a4c50, 'steel', 6)
        wireDrops(h2, s)
      }
      rod([0, h - 1.28, -0.166], [0, h - 4.72, -0.166], 0.026, 0x424347, 'rubber', 5)
      for (const s of sides) {
        path(
          [
            [0, h - 0.18, s * 0.85],
            [0.129, h - 0.137, s * 0.766],
            [0.221, h - 0.401, s * 0.427],
            [0.238, h - 1.411, s * 0.2],
            [0.073, h - 2.031, s * 0.594],
          ],
          0.018,
          wire,
          'rubber',
          11,
          4
        )
        path(
          [
            [0, h - 2.012, s * 0.58],
            [-0.17, h - 2.19, s * 0.67],
            [-0.242, h - 3.04, s * 0.32],
            [-0.167, h - 3.86, s * 0.12],
          ],
          0.011,
          wire,
          'rubber',
          10,
          4
        )
      }
      if (transformer) {
        const y = h - 1.755,
          zT = -0.461
        box([0, y - 0.403, -0.339], [0.29, 0.108, 0.659], metal, 'zinc')
        rod([0, y - 0.411, zT], [0, y + 0.418, zT], 0.252, 0x787f81, 'zinc', 20)
        for (let j = 0; j < 19; j++) {
          const a = (TAU * j) / 19
          box([Math.sin(a) * 0.263, y, Math.cos(a) * 0.263 + zT], [0.014, 0.705, 0.062], 0x8e9190, 'zinc', 0, [
            0,
            a,
            0,
          ])
        }
        for (const v of [y - 0.393, y + 0.404])
          rod([0, v - 0.024, zT], [0, v + 0.024, zT], 0.298, 0x9fa29f, 'zinc', 18)
        for (const s of sides) {
          porcelain(s * 0.125, y + 0.419, zT)
          path(
            [
              [s * 0.125, y + 0.597, zT],
              [s * 0.125, y + 0.832, -0.632],
              [s * 0.035, h - 0.621, -0.869],
              [0, h - 0.193, -0.85],
            ],
            0.013,
            black,
            'rubber',
            10,
            4
          )
        }
      }
      if (street) {
        const a = 7.59 - base
        path(
          [
            [0, a - 0.907, 0.149],
            [0, a - 0.233, 0.171],
            [0, a + 0.066, 0.377],
            [0, a + 0.127, 0.82],
            [0, a + 0.133, 1.584],
          ],
          0.042,
          metal,
          'zinc',
          13,
          7
        )
        rod([0, a - 0.628, 0.168], [0, a + 0.103, 0.91], 0.021, metal, 'zinc', 5)
        box([0, a - 0.681, 0.216], [0.142, 0.409, 0.127], 0x7a8289, 'zinc', 0.029)
        oval([0, a + 0.113, 1.706], [0.223, 0.097, 0.386], 0x696d70, 'zinc', [0, 0, 0], 12)
        oval([0, a + 0.047, 1.733], [0.221, 0.046, 0.362], 0x4b4d4d, 'rubber', [0, 0, 0], 12)
        oval(
          [0, a + 0.013, 1.743],
          [0.179, 0.062, 0.298],
          light(x < 0 ? 0xffd38e : 0xffe8bf, 8.7),
          'glow',
          [0, 0, 0],
          14
        )
        out.lights.push({
          type: 'street',
          x,
          y: 7.535,
          z: z + 1.733,
          color: x < 0 ? 0xffca84 : 0xffdcab,
          intensity: 38,
          distance: 14,
        })
      }
    })
    if (detail) out.colliders.push({ x1: x - 0.219, x2: x + 0.219, z1: z - 0.219, z2: z + 0.219 })
  }
  const roadside = [
    [-84, 11.76],
    [-52.38, 11.12],
    [-14, 11.41],
    [17, 11.3],
    [46.8, 11.54],
    [80.12, 11.04],
  ]
  roadside.forEach(([x, top], i) => {
    const near = i === 2 || i === 3
    pole(x, 13.5, x === -14 ? 0 : 0.12, top, 0, near, near, i === 2)
    if (i === 0) return
    const [px, ph] = roadside[i - 1]
    const rows = [
      [-0.85, -0.173, 0.853, 0.015],
      [0.213, -0.172, 0.9, 0.013],
      [0.85, -0.212, 0.919, 0.015],
      [-0.593, -1.944, 0.855, 0.016],
      [0.592, -2.002, 1.037, 0.018],
      [0.574, -4.31, 0.782, 0.021],
      [-0.581, -4.282, 0.653, 0.011],
      [-0.588, -4.37, 0.755, 0.011],
    ]
    for (const [dz, dy, sag, r] of rows)
      cable([px, ph + dy, 13.5 + dz], [x, top + dy, 13.5 + dz], sag + rand() * 0.14, r, 18)
  })
  for (const [x, z, top, from, endX] of [
    [-13.5, 3.4, 10.924, -14, -19.3],
    [15.8, 0.8, 10.25, 17, 19.49],
  ]) {
    const low = from < 0 ? 11.41 : 11.3,
      next = top - 0.284
    pole(x, z, 0, top, HALF, true, false, from < 0)
    pole(endX, -23, 0, next, HALF, false)
    pole(endX + Math.sign(x) * 4.1, -63, 0, top, HALF, false)
    for (const [dx, dh, r] of [
      [-0.85, -0.18, 0.017],
      [0.213, -0.184, 0.011],
      [0.85, -0.19, 0.014],
      [-0.58, -1.98, 0.017],
      [0.58, -1.979, 0.014],
      [-0.57, -4.3, 0.019],
      [-0.58, -4.42, 0.009],
      [0.579, -4.277, 0.012],
    ]) {
      cable([from, low + dh, 13.5 + dx], [x + dx, top + dh, z], 0.48 + rand() * 0.31, r, 13)
      cable([x + dx, top + dh, z], [endX + dx, next + dh, -23], 0.95 + rand() * 0.53, r, 15)
      cable(
        [endX + dx, next + dh, -23],
        [endX + Math.sign(x) * 4.1 + dx, top + dh, -63],
        1.15 + rand() * 0.67,
        r,
        13
      )
    }
    if (x < 0) {
      rod([-9.66, 4.316, -0.833], [-9.66, 4.939, -0.833], 0.041, zinc, 'zinc', 7)
      for (let j = 0; j < 3; j++) {
        const y = 4.672 + 0.089 * j
        rod([-9.66, y, -0.833], [-9.783, y, -0.833], 0.029, cream, 'enamel', 6)
        cable([x, top - 4.38 + j * 0.07, z], [-9.783, y, -0.833], 0.736 + 0.048 * j, 0.012, 11)
      }
    }
  }
  for (const [side, source, x, top] of [
    [-1, -14, -20.6, 9.88],
    [1, 17, 21.2, 9.46],
  ]) {
    const h = source < 0 ? 11.41 : 11.3
    pole(x, 24.13, 0.12, top, 0, false)
    for (const dz of [-0.588, 0.584]) {
      cable([source, h - 2.019, 13.5 + dz], [x, top - 1.971, 24.13 + dz], 0.794 + rand() * 0.194, 0.013, 13)
      cable([source, h - 4.31, 13.5 + dz], [x, top - 4.316, 24.13 + dz], 0.664 + rand() * 0.163, 0.012, 11)
    }
    for (const [dx, dh] of [
      [0, -1.925],
      [0.093, -1.946],
    ])
      cable([x, top + dh, 24.13 - 0.585], [side * 21.3 + dx, 4.73, 30.82], 0.616, 0.011, 9)
    out.colliders.push({ x1: x - 0.208, x2: x + 0.208, z1: 23.94, z2: 24.34 })
  }
  lines.finish()
  b.finish()
}

function roadSigns() {
  return canvasMap(1536, 512, (c, w, h) => {
    c.fillStyle = '#f4f1e3'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1159ab'
    c.beginPath()
    c.roundRect(10, 10, 492, 492, 31)
    c.fill()
    c.beginPath()
    c.moveTo(256, 48)
    c.lineTo(471, 449)
    c.lineTo(39, 449)
    c.closePath()
    c.fillStyle = '#fafbf6'
    c.fill()
    c.strokeStyle = '#153a66'
    c.fillStyle = '#153a66'
    c.lineWidth = 24
    c.lineCap = 'round'
    c.beginPath()
    c.arc(256, 184, 26, 0, TAU)
    c.fill()
    const line = (x, y, ...pts) => {
      c.beginPath()
      c.moveTo(x, y)
      for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1])
      c.stroke()
    }
    line(261, 228, 237, 299, 199, 369)
    line(237, 299, 274, 322, 293, 368)
    line(252, 234, 222, 253, 198, 255)
    line(264, 233, 299, 255, 315, 293)
    for (let j = 0; j < 5; j++) c.fillRect(129 + j * 54, 394, 35, 17)
    c.fillStyle = '#e3e5de'
    c.fillRect(512, 0, 512, 512)
    c.strokeStyle = '#d82f30'
    c.lineWidth = 43
    c.beginPath()
    c.arc(768, 256, 227, 0, TAU)
    c.stroke()
    c.font = '900 241px Arial,sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillStyle = '#18386c'
    c.fillText('40', 768, 269, 388)
    c.fillStyle = '#184a95'
    c.fillRect(1024, 0, 512, 512)
    c.strokeStyle = '#fff'
    c.lineWidth = 12
    c.beginPath()
    c.roundRect(1038, 15, 482, 482, 21)
    c.stroke()
    c.font = 'bold 103px "Hiragino Sans",sans-serif'
    c.fillStyle = '#f7faf8'
    c.fillText('駐輪場', 1280, 105, 425)
    c.lineWidth = 15
    for (const x of [1167, 1396]) {
      c.beginPath()
      c.arc(x, 356, 65, 0, TAU)
      c.stroke()
    }
    line(1167, 356, 1267, 356, 1366, 254, 1217, 254, 1167, 356)
    line(1267, 356, 1196, 213)
    line(1175, 212, 1226, 212)
    line(1396, 356, 1343, 206, 1376, 206)
  })
}

function furniture(scene, out) {
  const b = createWorkshop(scene, 'Roadside hardware')
  const { at, rod, ring, oval, patch, box, face, texture, path } = b
  const notices = texture(roadSigns(), false, { emissiveMap: null, emissive: 0x060810 })
  function post(x, z, h, base = 0) {
    rod([x, base, z], [x, h, z], 0.046, 0xbfc1c1, 'zinc', 9, 0.039)
    rod([x, base, z], [x, base + 0.096, z], 0.107, 0x9c9990, 'matte', 10, 0.084)
    for (const y of [0.39, 0.61])
      rod([x, y + base, z], [x, y + 0.096 + base, z], 0.047, 0xf2d166, 'enamel', 8, 0.047, true)
    out.colliders.push({ x1: x - 0.088, x2: x + 0.088, z1: z - 0.088, z2: z + 0.088 })
  }
  for (const [kind, x, z, base, yaw, y, h] of [
    [0, -12.368, 13.529, 0, 0.864, 2.85, 0.67],
    [1, 14.022, 13.69, 0, -0.987, 2.835, 0.684],
    [0, -7.214, 22.549, 0.097, -1.972, 2.84, 0.648],
    [2, 13.27, -0.371, 0, -0.37, 1.688, 0.421],
  ]) {
    post(x, z, y + 0.175, base)
    at([x, y, z], [0, yaw, 0], () => {
      if (kind !== 1) {
        box([0, 0, 0.056], [h + 0.014, h + 0.014, 0.031], 0xb0b3ab, 'zinc', 0.012)
        face([0, 0, 0.074], h, h, notices, 0xffffff, [0, 0, 0], [kind / 3 + 0.001, 0.001, 0.331, 0.998])
      } else {
        rod([0, 0, 0.024], [0, 0, 0.069], h * 0.502, 0xbfc2bf, 'zinc', 30)
        const disc = new T.CircleGeometry(h * 0.5, 34)
        b.put(disc, notices, 0xffffff, [0, 0, 0.074], [0, 0, 0], [1, 1, 1], [0.334, 0.002, 0.332, 0.996])
      }
      for (const sy of sides) {
        box([0, sy * 0.128, 0.035], [h * 0.78, 0.042, 0.024], metal, 'zinc')
        rod([0, sy * 0.128 - 0.026, 0], [0, sy * 0.128 + 0.023, 0], 0.05, 0x575f62, 'steel', 8, 0.05, true)
      }
    })
  }

  const mirrorX = -13.534,
    mirrorZ = 9.596
  at([mirrorX, 0, mirrorZ], [0, 0.61, 0], () => {
    rod([0, 0, 0], [0, 3.311, 0], 0.052, orange, 'enamel', 11, 0.043)
    for (const y of [0.362, 0.564, 1.519])
      rod([0, y, 0], [0, y + 0.063, 0], 0.055, 0xe6c382, 'enamel', 10, 0.055, true)
    box([0, 1.743, 0.063], [0.147, 0.536, 0.018], cream, 'enamel', 0.007)
    const tag = texture(
      canvasMap(128, 512, (c) => {
        c.fillStyle = '#f3e2b1'
        c.fillRect(0, 0, 128, 512)
        c.fillStyle = '#b72518'
        c.font = 'bold 96px "Hiragino Sans",sans-serif'
        c.textAlign = 'center'
        '左右注意'.split('').forEach((t, i) => c.fillText(t, 64, 114 + 123 * i, 116))
      })
    )
    face([0, 1.743, 0.075], 0.137, 0.526, tag)
    rod([0, 2.895, 0.002], [0, 2.879, 0.217], 0.058, dark, 'zinc', 9)
    at([0, 2.87, 0.219], [0.194, 0, 0], () => {
      oval([0, 0, -0.035], [0.404, 0.404, 0.092], 0x913512, 'enamel', [0, 0, 0], 21)
      oval([0, 0, 0.039], [0.382, 0.382, 0.093], 0xd1d8d7, 'mirror', [0, 0, 0], 24)
      ring([0, 0, 0.034], 0.393, 0.026, orange, 'enamel', [0, 0, 0], 36, 6)
      patch(
        19,
        1,
        (u, v) => {
          const a = lerp(-1.273, 1.273, u),
            r = 0.408 + 0.026 * v
          return [Math.sin(a) * r, Math.cos(a) * r, 0.028 + v * 0.152 * (1 - 0.42 * Math.abs(a))]
        },
        orange,
        'enamel'
      )
    })
  })
  out.colliders.push({ x1: mirrorX - 0.096, x2: mirrorX + 0.096, z1: mirrorZ - 0.096, z2: mirrorZ + 0.096 })
  for (const s of sides) {
    for (const [z, start, count] of [
      [14.498, 16.121, 13],
      [22.29, s < 0 ? 14.303 : 14.819, 10],
    ]) {
      const length = 2.086
      for (let n = 0; n <= count; n++) {
        const x = s * (start + n * length)
        rod([x, 0.111, z], [x, 0.994, z], 0.061, 0xc8c4ba, 'enamel', 7, 0.056)
        rod([x, 0.904, z], [x, 0.996, z], 0.058, 0xe7af46, 'enamel', 7, 0.057, true)
        box([x, 0.819, z + 0.064], [0.083, 0.081, 0.038], z > 20 ? white : 0xfac159, 'enamel')
      }
      const startX = s * start,
        endX = s * (start + count * length)
      for (const y of [0.457, 0.816]) {
        rod([startX, y, z], [endX, y, z], 0.044, 0xbabbb1, 'enamel', 7)
        for (let i = 0; i < count; i++) {
          const x0 = s * (start + length * i + 0.273)
          rod([x0, y, z], [x0 + s * 0.162, y, z], 0.046, 0xc6a536, 'enamel', 7, 0.046, true)
        }
      }
      out.colliders.push({
        x1: Math.min(startX, endX) - 0.06,
        x2: Math.max(startX, endX) + 0.06,
        z1: z - 0.07,
        z2: z + 0.07,
      })
    }
    const x = s * 15.875
    for (let i = 0; i < 6; i++) {
      const z = -2.571 + 2.514 * i
      rod([x, 0, z], [x, 0.822, z], 0.065, 0xbab8ac, 'zinc', 8, 0.059)
      rod([x, 0.77, z], [x, 0.85, z], 0.067, 0xf1a340, 'enamel', 8)
    }
    const profile = [
      [0, 0.38],
      [-0.051, 0.427],
      [-0.055, 0.477],
      [0.013, 0.536],
      [0.013, 0.58],
      [-0.051, 0.641],
      [-0.051, 0.707],
      [0.008, 0.752],
    ]
    patch(
      5,
      7,
      (u, v) => {
        const [dx, y] = profile[Math.round(7 * v)]
        return [x + s * (dx - 0.074), y, -2.786 + 12.96 * u]
      },
      0xc4beb1,
      'zinc'
    )
    for (let i = 0; i < 6; i++) {
      const z = -2.571 + 2.514 * i
      for (const y of [0.474, 0.66]) rod([x - s * 0.128, y, z], [x - s * 0.15, y, z], 0.024, metal, 'steel', 6)
    }
    out.colliders.push({ x1: x - 0.172, x2: x + 0.172, z1: -2.785, z2: 10.179 })
  }
  b.finish()
}

function bikeRack(scene, out) {
  const b = createWorkshop(scene, 'Bicycle parking')
  const { at, rod, ring, oval, box, path } = b
  for (let i = 0; i < 5; i++) {
    const x = 11.372 + i * 0.742
    path(
      [
        [x, 0, -0.415],
        [x, 0.642, -0.415],
        [x, 0.738, -0.346],
        [x, 0.738, 0.383],
        [x, 0.642, 0.452],
        [x, 0, 0.452],
      ],
      0.026,
      0x9b9e99,
      'steel',
      15,
      6
    )
    for (const z of [-0.415, 0.452]) rod([x, 0, z], [x, 0.038, z], 0.071, 0x737573, 'zinc', 9)
  }
  for (const [x, z, yaw, paint, basket] of [
    [11.752, 0.819, 0.152, 0x936a47, true],
    [12.495, 0.815, -0.063, 0x3f5d69, false],
    [14, 0.804, 0.117, 0x762627, true],
  ]) {
    at([x, 0, z], [0, yaw, 0], () => {
      for (const direction of sides) {
        const Z = direction * 0.505
        at([0, 0.322, Z], [0, HALF, 0], () => {
          ring([0, 0, 0], 0.304, 0.018, rubber, 'rubber', [0, 0, 0], 28, 5)
          ring([0, 0, 0], 0.283, 0.009, 0xbfc4c3, 'steel', [0, 0, 0], 28, 4)
          rod([0, 0, -0.043], [0, 0, 0.043], 0.023, zinc, 'steel', 7)
          for (let n = 0; n < 14; n++) {
            const a = (n * TAU) / 14
            rod(
              [0, 0, (n % 2 ? 1 : -1) * 0.024],
              [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0],
              0.0018,
              0xb5baba,
              'steel',
              3,
              0.0018,
              true
            )
          }
          path(
            sample(13, (u) => {
              const a = u * PI + 0.218
              return [Math.cos(a) * 0.339, Math.sin(a) * 0.339, 0]
            }),
            0.013,
            0x999b96,
            'zinc',
            14,
            4
          )
        })
      }
      const seat = [0, 0.838, 0.174],
        crank = [0, 0.257, 0.045],
        neck = [0, 0.716, -0.355]
      for (const s of sides) {
        const rear = [s * 0.038, 0.322, 0.505],
          front = [s * 0.038, 0.322, -0.505]
        rod(rear, seat, 0.012, paint, 'enamel', 6)
        rod(rear, crank, 0.012, paint, 'enamel', 6)
        rod(front, neck, 0.016, paint, 'enamel', 6)
        rod([s * 0.025, 0.329, 0.504], [s * 0.087, 0.198, 0.199], 0.006, zinc, 'steel', 5)
        rod([s * 0.03, 0.322, 0.505], [s * 0.09, 0, 0.526], 0.009, zinc, 'steel', 5)
      }
      rod(seat, crank, 0.023, paint, 'enamel', 7)
      path([crank, [0, 0.31, -0.143], [0, 0.512, -0.292], neck], 0.026, paint, 'enamel', 10, 6)
      if (!basket) rod([0, 0.67, 0.144], neck, 0.016, paint, 'enamel', 6)
      rod(neck, [0, 0.938, -0.295], 0.019, zinc, 'steel', 6)
      path(
        [
          [-0.265, 0.962, -0.156],
          [-0.207, 0.958, -0.291],
          [0, 0.945, -0.31],
          [0.206, 0.954, -0.291],
          [0.264, 0.971, -0.156],
        ],
        0.014,
        white,
        'steel',
        11,
        5
      )
      for (const s of sides)
        rod([s * 0.265, 0.965, -0.139], [s * 0.245, 0.96, -0.221], 0.019, rubber, 'rubber', 6)
      oval([0, 0.866, 0.176], [0.098, 0.039, 0.159], 0x2a2020, 'rubber', [0, 0, 0], 10)
      rod([0, 0.838, 0.172], [0, 0.733, 0.152], 0.022, metal, 'steel', 6)
      ring([0.047, 0.257, 0.045], 0.088, 0.009, zinc, 'steel', [0, HALF, 0], 14, 4)
      rod([0.054, 0.175, 0.042], [0.054, 0.307, 0.519], 0.006, black, 'rubber', 4)
      rod([0.054, 0.344, 0.048], [0.054, 0.347, 0.505], 0.006, black, 'rubber', 4)
      for (const s of sides) {
        rod([s * 0.049, 0.257, 0.045], [s * 0.061, 0.257 + s * 0.139, 0.045], 0.009, metal, 'steel', 5)
        box([s * 0.09, 0.257 + s * 0.139, 0.045], [0.078, 0.021, 0.051], rubber, 'rubber')
      }
      box([0, 0.679, 0.443], [0.151, 0.022, 0.398], 0x939596, 'zinc')
      for (const s of sides) {
        rod([s * 0.038, 0.322, 0.505], [s * 0.067, 0.674, 0.598], 0.007, zinc, 'steel', 5)
        rod([s * 0.063, 0.679, 0.251], [s * 0.012, 0.684, 0.102], 0.007, zinc, 'steel', 5)
        rod([s * 0.031, 0.323, -0.502], [s * 0.084, 0.661, -0.576], 0.006, zinc, 'steel', 4)
      }
      box([0, 0.685, 0.645], [0.118, 0.042, 0.025], 0x941e1c, 'enamel')
      ring([0, 0.67, -0.576], 0.046, 0.008, 0xc3c8c9, 'steel', [0, 0, 0], 12, 4)
      oval([0, 0.671, -0.577], [0.043, 0.042, 0.026], 0xd3d3bb, 'enamel', [0, 0, 0], 8)
      if (basket) {
        rod([0, 0.711, -0.351], [0, 0.741, -0.561], 0.011, dark, 'zinc', 4)
        box([0, 0.733, -0.545], [0.282, 0.015, 0.205], dark, 'zinc')
        for (const s of sides) {
          rod([s * 0.181, 0.971, -0.684], [s * 0.181, 0.971, -0.418], 0.008, dark, 'zinc', 5)
          rod([-0.181, 0.971, -0.551 + s * 0.133], [0.181, 0.971, -0.551 + s * 0.133], 0.008, dark, 'zinc', 5)
          for (let j = -3; j <= 3; j++)
            rod(
              [j * 0.044, 0.733, -0.545 + s * 0.093],
              [j * 0.055, 0.971, -0.551 + s * 0.133],
              0.0039,
              dark,
              'zinc',
              4
            )
          for (let j = -2; j <= 2; j++)
            rod(
              [s * 0.141, 0.733, -0.545 + j * 0.046],
              [s * 0.181, 0.971, -0.551 + j * 0.059],
              0.0039,
              dark,
              'zinc',
              4
            )
          for (let j = 1; j <= 3; j++) {
            const w = 0.141 + 0.01 * j,
              dd = 0.099 + 0.008 * j,
              y = 0.732 + 0.06 * j
            rod([s * w, y, -0.548 - dd], [s * w, y, -0.548 + dd], 0.003, dark, 'zinc', 4)
            rod([-w, y, -0.548 + s * dd], [w, y, -0.548 + s * dd], 0.003, dark, 'zinc', 4)
          }
        }
      }
    })
    out.colliders.push({ x1: x - 0.224, x2: x + 0.224, z1: z - 0.852, z2: z + 0.852 })
  }
  out.colliders.push({ x1: 11.322, x2: 14.425, z1: -0.45, z2: 0.49 })
  b.finish()
}

export function addStreet(scene, out) {
  addPower(scene, out)
  furniture(scene, out)
  bikeRack(scene, out)
}
