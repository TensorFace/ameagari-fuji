import { createWorkshop, PI, HALF, TAU, sample, clamp, lerp, light, canvasMap } from './props-kit.js'

const black = 0x101218,
  rubber = 0x16171a,
  satin = 0x34383f,
  silver = 0xa2adb1,
  chrome = 0xe2eaeb
const sides = [-1, 1]
const step = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const offset = (p, d) => p.map((v, i) => v + d[i])

function numberPlate(k) {
  return canvasMap(512, 258, (g, w, h) => {
    g.fillStyle = k ? '#ffc52c' : '#e8eee6'
    g.fillRect(0, 0, w, h)
    g.lineWidth = 4
    g.strokeStyle = k ? '#d69527' : '#b4bcb4'
    g.beginPath()
    g.roundRect(7, 7, w - 14, h - 14, 15)
    g.stroke()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = k ? '#131716' : '#143c34'
    g.font = 'bold 55px "Hiragino Sans",sans-serif'
    g.fillText(k ? '富士山 ５８２' : '山 梨 ３３０', w * 0.5, 53)
    g.font = 'bold 56px "Hiragino Sans",sans-serif'
    g.fillText(k ? 'そ' : 'ね', 55, 154)
    g.font = '600 134px "Arial Narrow",sans-serif'
    g.fillText(k ? '62-18' : '37-76', 288, 172, 380)
    for (const x of [60, w - 60]) {
      g.beginPath()
      g.arc(x, 39, 10, 0, TAU)
      g.fillStyle = '#82908d'
      g.fill()
      g.beginPath()
      g.arc(x - 2, 36, 6, 0, TAU)
      g.fillStyle = '#eaebe6'
      g.fill()
    }
  })
}

function wheels(b, k, S) {
  const { at, patch, rod, ring, box, oval } = b
  const { axle, r, track } = S
  for (const side of sides)
    for (const z of [-axle, axle]) {
      at([side * track, r, z], [0, side * HALF, 0], () => {
        const half = k ? 0.084 : 0.107,
          rim = k ? 0.18 : 0.232,
          face = half - 0.006
        const profile = [
          [-half + 0.021, rim - 0.01],
          [-half, rim + 0.012],
          [-half, r - 0.042],
          [-half + 0.014, r - 0.009],
          [-half + 0.026, r],
          [-0.032, r],
          [-0.028, r - 0.006],
          [-0.024, r],
          [0.026, r],
          [0.03, r - 0.006],
          [0.034, r],
          [half - 0.022, r],
          [half - 0.006, r - 0.017],
          [half + 0.002, r - 0.044],
          [half, rim + 0.009],
          [half - 0.012, rim - 0.002],
        ]
        patch(
          28,
          profile.length - 1,
          (u, v) => {
            const a = u * TAU,
              [z, radius] = profile[Math.round(v * (profile.length - 1))]
            return [Math.cos(a) * radius, Math.max(-r, Math.sin(a) * radius), z]
          },
          rubber,
          'rubber'
        )
        ring([0, 0, half], rim + 0.014, 0.0028, 0x24262b, 'rubber', [0, 0, 0], 24, 4)
        rod([0, 0, -half], [0, 0, half - 0.043], rim, 0x22262b, 'zinc', 24)
        rod([0, 0, face - 0.04], [0, 0, face - 0.034], rim * 0.76, 0x6b6862, 'steel', 24)
        ring([0, 0, face], rim - 0.007, 0.009, k ? chrome : silver, 'steel', [0, 0, 0], 26, 5)
        box([rim * 0.6, 0, face - 0.029], [0.045, rim * 0.8, 0.032], k ? 0x27292d : 0x942929, 'enamel')
        if (k) {
          rod([0, 0, face - 0.037], [0, 0, face - 0.014], rim * 0.9, 0x959b94, 'steel', 24)
          for (let j = 0; j < 9; j++) {
            const a = (j * TAU) / 9
            oval(
              [Math.cos(a) * rim * 0.68, Math.sin(a) * rim * 0.68, face - 0.009],
              [0.024, 0.038, 0.008],
              0x22252a,
              'matte',
              [0, 0, a],
              8
            )
          }
          rod([0, 0, face - 0.01], [0, 0, face + 0.003], rim * 0.52, 0xc3c9bf, 'steel', 20, rim * 0.45)
          ring([0, 0, face - 0.006], rim * 0.89, 0.008, 0xd9d9ce, 'enamel', [0, 0, 0], 24, 5)
        } else {
          for (let j = 0; j < 5; j++) {
            const a = (j * TAU) / 5
            at([0, 0, 0], [0, 0, a], () => {
              for (const t of sides) {
                const corners = [
                  [0.019 * t, 0.035, face + 0.007],
                  [0.043 * t, 0.073, face - 0.004],
                  [0.088 * t, rim * 0.87, face],
                  [0.064 * t, rim * 0.9, face + 0.004],
                  [0.011 * t, 0.084, face + 0.011],
                  [0, 0.045, face + 0.012],
                ]
                patch(
                  2,
                  2,
                  (u, v) => {
                    const i = Math.round(v * 2),
                      a = corners[i],
                      c = corners[5 - i]
                    return [
                      lerp(a[0], c[0], u),
                      lerp(a[1], c[1], u),
                      lerp(a[2], c[2], u) + Math.sin(PI * u) * 0.003,
                    ]
                  },
                  0xb4bec4,
                  'steel'
                )
                rod([0, 0.043, face - 0.008], [t * 0.075, 0.202, face - 0.009], 0.012, 0x444a51, 'steel', 5)
              }
            })
          }
        }
        rod(
          [0, 0, face - 0.012],
          [0, 0, face + 0.014],
          k ? 0.049 : 0.051,
          k ? 0xa9b0b3 : 0x454951,
          'steel',
          16,
          0.044
        )
        for (let j = 0; j < (k ? 4 : 5); j++) {
          const a = (TAU * j) / (k ? 4 : 5)
          const x = Math.cos(a) * 0.033,
            y = Math.sin(a) * 0.033
          rod([x, y, face + 0.014], [x, y, face + 0.02], 0.0068, silver, 'steel', 6)
        }
        rod([0, 0, face + 0.014], [0, 0, face + 0.02], 0.023, k ? chrome : 0x23282f, 'steel', 14)
      })
    }
}

function bodywork(b, k, S) {
  const { patch, box, rod, oval, path, at } = b
  const { W, L, r, axle, paint, roof } = S
  const radius = k ? 0.323 : 0.375,
    sill = k ? 0.174 : 0.147,
    corner = k ? 0.176 : 0.242
  const front = k ? 0.815 : 0.934,
    rear = k ? -1.518 : -1.642
  const fw = k ? 0.468 : 0.224,
    rw = k ? -1.38 : -0.819,
    rh = k ? 1.515 : 1.348
  const bottomW = k ? 0.648 : 0.783,
    topW = k ? 0.58 : 0.593
  const bevel = k ? 0.055 : 0.064
  const curl = (t) => 1 - Math.sqrt(Math.max(0, 1 - clamp(t) * clamp(t)))
  const shellZ = (z, t) =>
    z - Math.sign(z) * (k ? 0.044 : 0.067) * step(L - 0.235, L, Math.abs(z)) * curl((t - 0.84) / 0.16)
  const hood = (z) =>
    k
      ? 0.924 + 0.017 * Math.cos((z + 0.7) * 1.5) - 0.068 * step(0.69, L, z) - 0.019 * step(-1.38, -L, z)
      : 0.913 -
        0.147 * step(-0.72, L, z) -
        0.063 * step(1.52, L, z) +
        0.044 * step(-0.6, -1.91, z) +
        0.025 * step(-2.09, -L, z)
  const arch = (z) => Math.abs(Math.abs(z) - axle)
  const archFall = (z) => (k ? 0.027 * step(0.65, 0.05, arch(z)) : 0.056 * step(0.75, 0.06, arch(z)))
  const innerY = (z) => {
    const d = arch(z)
    return d <= radius ? r + Math.sqrt(Math.max(0, radius * radius - d * d)) : sill
  }
  const edgeWidth = (z) => {
    const q = clamp((Math.abs(z) - L + corner) / corner)
    const fillet = corner * (1 - Math.sqrt(Math.max(0, 1 - q * q)))
    return W - fillet - (k ? 0.007 : 0.018) * step(0.1, L, z)
  }
  function sideX(z, y) {
    const t = clamp((y - sill) / (hood(z) - sill))
    const roll = (k ? 0.025 : 0.037) * step(0.61, 1, t) + (k ? 0.026 : 0.037) * step(0.25, 0, t)
    const crease = (k ? 0.007 : 0.017) * Math.exp(-Math.pow((t - 0.68) * 12, 2))
    const bottom = (k ? 0.003 : 0.012) * Math.exp(-Math.pow((t - 0.14) * 21, 2))
    const shoulder = bevel * curl(1 + (y - hood(z)) / bevel)
    return (
      edgeWidth(z) -
      roll -
      shoulder +
      crease +
      bottom -
      (k ? 0.018 : 0.036) * Math.pow(Math.sin(t * PI), 2) * (1 - step(0.82, 0.03, arch(z)))
    )
  }
  function deck(z, x) {
    const u = clamp(Math.abs(x / sideX(z, hood(z))))
    const crown = (k ? 0.042 : 0.051) * (1 - u * u) + archFall(z) * Math.pow(Math.sin(PI * u * 0.93), 4)
    return hood(z) + crown
  }
  const axis = [front, rear]
  for (let i = 0; i <= 28; i++) axis.push(lerp(-L + corner, L - corner, i / 28))
  for (const s of sides) {
    for (let i = 0; i <= 9; i++) axis.push(s * (L - corner + corner * Math.sin((i / 9) * HALF)))
    axis.push(s * (axle - radius - 0.001), s * (axle + radius + 0.001))
    for (let i = 0; i <= 18; i++) axis.push(s * (axle - radius * Math.cos((i / 18) * PI)))
  }
  const zs = [...new Set(axis.map((v) => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b)
  const zAt = (u) => zs[Math.round(u * (zs.length - 1))]
  const layers = [0, 0.088, 0.153, 0.232, 0.38, 0.548, 0.62, 0.698, 0.752, 0.818, 0.883, 0.941, 0.975, 0.994, 1]
  const shades = layers.map((t) => light(paint, 0.53 + 0.47 * step(0, 0.53, t)))
  for (const s of sides) {
    patch(
      zs.length - 1,
      layers.length - 1,
      (u, v) => {
        const z = zAt(u),
          t = layers[Math.round((layers.length - 1) * v)],
          y = lerp(innerY(z), hood(z), t)
        return [s * sideX(z, y), y, shellZ(z, t)]
      },
      (u, v) => shades[Math.round((layers.length - 1) * v)],
      'paint',
      null,
      s > 0
    )
    for (const a of [-axle, axle]) {
      const arc = sample(18, (t) => {
        const z = a - radius * Math.cos(PI * t),
          y = r + radius * Math.sin(PI * t)
        return [s * (sideX(z, y) + 0.001), y, z]
      })
      arc.unshift([s * sideX(a - radius, sill), sill, a - radius])
      arc.push([s * sideX(a + radius, sill), sill, a + radius])
      path(arc, k ? 0.016 : 0.008, k ? 0x242628 : paint, k ? 'rubber' : 'paint', 24, 5)
      patch(
        arc.length - 1,
        1,
        (u, v) => {
          const [x, y, z] = arc[Math.round(u * (arc.length - 1))]
          return [lerp(x, s * (W - 0.31), v), y, z]
        },
        black,
        'rubber'
      )
      rod([s * (W - 0.339), r, a], [s * (W - 0.284), r, a], r - 0.003, black, 'rubber', 18)
    }
    const beltZ = sample(28, (u) => lerp(-L + corner, L - corner, u))
    path(
      beltZ.map((z) => [s * (sideX(z, hood(z) - 0.117) + 0.0005), hood(z) - 0.117, z]),
      0.0035,
      k ? 0xb1c0bb : 0x334350,
      'paint',
      29,
      4
    )
    const doorEnds = k ? [-0.897, -0.052, 0.838] : [-0.863, 0.86]
    for (const z of doorEnds) {
      const low = Math.max(innerY(z) + 0.042, sill + 0.043)
      path(
        sample(16, (t) => {
          const zz = z + (z < 0 ? 0.052 : -0.015) * Math.pow(1 - t, 4),
            y = lerp(low, hood(zz), t)
          return [s * (sideX(zz, y) + 0.001), y, zz]
        }),
        0.0037,
        k ? 0x4a5652 : 0x131820,
        'rubber',
        19,
        4
      )
    }
    for (const z of k ? [-0.7, 0.119] : [-0.663]) {
      const y = hood(z) - 0.091,
        x = s * sideX(z, y)
      oval([x, y, z], [0.007, 0.042, 0.103], k ? 0x7d8a85 : 0x1c2630, 'paint', [0, 0, 0], 10)
      box([x + s * 0.014, y + 0.009, z], [0.025, 0.03, 0.157], k ? silver : paint, k ? 'steel' : 'paint', 0.01)
      box([x + s * 0.024, y + 0.009, z + 0.04], [0.006, 0.003, 0.022], black, 'rubber')
    }
    box(
      [s * (W - 0.054), sill + 0.016, 0],
      [0.085, 0.065, 2 * (axle - radius)],
      k ? 0x23282d : satin,
      'rubber',
      0.014
    )
    const fuelZ = k ? -1.087 : -1.39
    if (s < 0) {
      path(
        sample(20, (t) => {
          const y = hood(fuelZ) - 0.141 + 0.086 * Math.sin(t * TAU),
            z = fuelZ + 0.092 * Math.cos(t * TAU)
          return [s * (sideX(z, y) + 0.001), y, z]
        }).slice(0, -1),
        0.0026,
        k ? 0x526664 : black,
        'rubber',
        22,
        4,
        true
      )
    }
  }
  box([0, (sill + 0.46) / 2, 0], [W * 2 - 0.506, 0.46 - sill, L * 2 - 0.18], black, 'rubber', 0.023)
  for (const s of sides) {
    const end = zs.filter((z) => (s > 0 ? z >= front : z <= rear))
    patch(
      end.length - 1,
      14,
      (u, v) => {
        const z = end[Math.round(u * (end.length - 1))],
          x = (v * 2 - 1) * sideX(z, hood(z))
        return [x, deck(z, x), shellZ(z, 1)]
      },
      paint,
      'paint'
    )
    const jamb = zs.filter((z) => z >= rear && z <= front)
    patch(
      jamb.length - 1,
      2,
      (u, v) => {
        const z = jamb[Math.round(u * (jamb.length - 1))],
          x = s * lerp(bottomW - 0.021, sideX(z, hood(z)), v)
        return [x, deck(z, x), z]
      },
      paint,
      'paint',
      null,
      s < 0
    )
    patch(
      jamb.length - 1,
      2,
      (u, v) => {
        const z = jamb[Math.round(u * (jamb.length - 1))],
          x = s * (bottomW - 0.02)
        return [x, lerp(0.342, deck(z, x), v), z]
      },
      0x181b1d,
      'rubber'
    )
    patch(
      14,
      layers.length - 1,
      (u, v) => {
        const z = s * L,
          t = layers[Math.round((layers.length - 1) * v)],
          x1 = (2 * u - 1) * sideX(z, hood(z)),
          y = lerp(sill, deck(z, x1), t)
        return [
          (2 * u - 1) * sideX(z, lerp(sill, hood(z), t)),
          y,
          shellZ(z, t) + s * 0.018 * Math.sin(u * PI) * Math.sin(t * PI),
        ]
      },
      paint,
      'paint',
      null,
      s < 0
    )
  }
  for (const s of sides) {
    const hoodSeam = sample(21, (t) => {
      const z = lerp(k ? 0.829 : 0.98, L - 0.037, t),
        x = s * (sideX(z, hood(z)) - (k ? 0.075 : 0.17))
      return [x, deck(z, x) + 0.002, shellZ(z, 1)]
    })
    path(hoodSeam, 0.0037, k ? 0x434d4e : black, 'rubber', 22, 4)
  }
  const hoodEdge = L - 0.037,
    hoodWidth = sideX(hoodEdge, hood(hoodEdge)) - (k ? 0.075 : 0.17)
  path(
    sample(16, (t) => {
      const x = (2 * t - 1) * hoodWidth
      return [x, deck(hoodEdge, x) + 0.0018, shellZ(hoodEdge, 1)]
    }),
    0.0032,
    k ? 0x434d4e : black,
    'rubber',
    18,
    4
  )
  const roofY = (u, x) => rh - 0.025 * Math.pow(x / topW, 2) - (k ? 0.031 : 0.063) * Math.pow((u - 0.46) * 2, 2)
  function window(u, v, s, extra = 0) {
    const w = lerp(bottomW, topW, v) + 0.011 * Math.sin(PI * v)
    const z = lerp(lerp(rear, rw, v), lerp(front, fw, v), u)
    const x = s * (w + extra)
    const baseZ = lerp(rear, front, u),
      y = lerp(deck(baseZ, s * bottomW) - 0.009, roofY(u, s * topW), v)
    return [x, y, z]
  }
  function screen(q, v, s, d = 0) {
    const z0 = s > 0 ? front : rear,
      z1 = s > 0 ? fw : rw
    const u = (q + 1) / 2,
      x = q * (lerp(bottomW, topW, v) + 0.011 * Math.sin(PI * v))
    const arc = (1 - q * q) * (k ? 0.083 : 0.12)
    const z = lerp(z0, z1, v) + s * (arc * (1 - 0.23 * v) + 0.022 * Math.sin(PI * v) + d)
    const y = lerp(deck(z0, q * bottomW) - 0.01, roofY(s > 0 ? 1 : 0, q * topW), v)
    return [x, y, z]
  }
  const inspection = b.texture(
    canvasMap(512, 256, (g) => {
      const date = k ? '8' : '9',
        month = k ? '10' : '4'
      g.fillStyle = k ? '#ede8be' : '#def3f4'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = k ? '#d4c464' : '#80bdcb'
      g.fillRect(10, 10, 236, 236)
      g.fillStyle = '#eff0dd'
      g.fillRect(19, 19, 218, 218)
      g.fillStyle = '#343e42'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = 'bold 27px sans-serif'
      g.fillText('自動車検査', 126, 49)
      g.font = '900 135px Arial,sans-serif'
      g.fillText(month, 128, 148)
      g.font = 'bold 48px Arial,sans-serif'
      g.fillText(date, 208, 202)
      g.fillStyle = '#87a756'
      g.fillRect(256, 0, 256, 128)
      g.fillStyle = '#46749b'
      g.fillRect(256, 128, 256, 128)
      for (const j of [0, 1]) {
        g.lineWidth = 5
        g.strokeStyle = '#ecf3db'
        g.beginPath()
        g.ellipse(384, 64 + 128 * j, 118, 55, 0, 0, TAU)
        g.stroke()
        g.fillStyle = '#f2f5e4'
        g.font = 'bold 22px "Hiragino Sans",sans-serif'
        g.fillText(j ? '低排出ガス車' : '燃費基準達成車', 384, 76 + 128 * j)
        g.fillStyle = '#fce485'
        g.fillText(j ? '★ ★ ★ ★' : '★ ★ ★', 384, 40 + 128 * j)
      }
    }),
    false,
    { roughness: 0.64 }
  )
  patch(
    4,
    3,
    (u, v) => screen(-0.856 + 0.094 * u, 0.81 + 0.106 * v, 1, 0.0038),
    0xffffff,
    inspection,
    [0.002, 0.004, 0.496, 0.992]
  )
  for (const j of [0, 1]) {
    patch(
      5,
      2,
      (u, v) => screen(-0.679 - 0.167 * u, 0.12 + 0.073 * j + v * 0.052, -1, 0.004),
      0xffffff,
      inspection,
      [0.502, 0.504 - 0.5 * j, 0.496, 0.493]
    )
  }
  const windshieldColor = k ? 0x23303a : 0x1c2835
  const coatedRoof = k ? roof : paint
  for (const s of sides) {
    patch(13, 6, (u, v) => window(u, v, s), windshieldColor, 'glass', null, s > 0)
    patch(15, 6, (u, v) => screen(2 * u - 1, v, s), windshieldColor, 'glass', null, s < 0)
    for (const edge of sides) {
      patch(2, 8, (u, v) => screen(edge * (0.914 + u * 0.057), v, s, 0.004), 0x141820, 'rubber')
      path(
        sample(8, (v) => screen(edge * 0.942, v, s, 0.006)),
        0.006,
        0x262931,
        'rubber',
        9,
        4
      )
    }
    for (const edge of [0, 1]) {
      patch(
        16,
        1,
        (u, v) => screen((2 * u - 1) * 0.971, edge ? 1 - 0.071 * v : 0.054 * v, s, 0.004),
        0x11151b,
        'rubber'
      )
      path(
        sample(18, (u) => window(u, edge, s, 0.006)),
        0.017,
        black,
        'rubber',
        18
      )
      path(
        sample(18, (u) => screen(2 * u - 1, edge, s, 0.006)),
        0.018,
        black,
        'rubber',
        18
      )
    }
    for (const e of [0, 1]) {
      const r0 = e ? (k ? 0.039 : 0.036) : k ? 0.061 : 0.145,
        r1 = e ? 0.043 : k ? 0.08 : 0.28
      patch(
        3,
        8,
        (u, v) =>
          window(e ? 1 - u * lerp(r0, r1, v) : u * lerp(r0, r1, v), v, s, 0.008 + 0.008 * Math.sin(u * PI)),
        paint,
        'paint'
      )
      path(
        sample(8, (v) => window(e ? 1 - lerp(r0, r1, v) : lerp(r0, r1, v), v, s, 0.009)),
        0.009,
        0x13191c,
        'rubber',
        9,
        5
      )
      const points = sample(9, (v) => window(e, v, s, 0.003))
      path(points, e ? 0.034 : 0.049, paint, 'paint', 10, 8)
      for (const edge of [0, 1]) {
        oval(
          window(e, edge, s, 0.002),
          e ? [0.034, 0.028, 0.031] : [0.049, 0.034, 0.043],
          edge ? coatedRoof : paint,
          'paint',
          [0, 0, 0],
          10
        )
      }
    }
    patch(4, 8, (u, v) => window((k ? 0.624 : 0.451) + u * 0.049, v, s, 0.008), 0x181d23, 'enamel')
    const waist = sample(20, (u) => window(u, 0, s, 0.017))
    path(waist, 0.009, k ? silver : 0x353e48, 'steel', 22, 5)
    const lead = window(0.942, 0.078, s, 0.006)
    const ex = s * (W + 0.081),
      ey = lead[1] + 0.066,
      ez = lead[2] - 0.055
    rod(lead, [ex, ey - 0.014, ez], 0.031, black, 'rubber', 7, 0.027)
    oval([ex, ey, ez], [0.112, 0.069, 0.079], coatedRoof, 'paint', [0, s * 0.17, 0])
    oval([ex, ey, ez - 0.047], [0.098, 0.057, 0.041], satin, 'rubber', [0, s * 0.17, 0])
    oval([ex, ey + 0.001, ez - 0.054], [0.09, 0.049, 0.037], silver, 'mirror', [0, s * 0.17, 0])
    path(
      sample(6, (t) => [ex + s * (0.058 + t * 0.044), ey - 0.012, ez + 0.065 - 0.047 * t]),
      0.006,
      0xf8dec2,
      'enamel',
      7,
      4
    )
  }
  patch(
    18,
    12,
    (u, v) => {
      const q = v * 2 - 1
      const x = q * topW,
        z = lerp(screen(q, 1, -1)[2], screen(q, 1, 1)[2], u)
      return [x, roofY(u, x) + 0.006, z]
    },
    coatedRoof,
    'paint'
  )
  for (const side of sides) {
    path(
      sample(16, (u) => offset(window(u, 1, side), [0, -0.003, 0])),
      0.037,
      coatedRoof,
      'paint',
      17,
      8
    )
    path(
      sample(16, (t) => offset(screen(t * 2 - 1, 1, side), [0, 0.002, 0])),
      0.023,
      coatedRoof,
      'paint',
      18,
      7
    )
    const pivot = side > 0 ? 0.09 : -0.79,
      mid = pivot + 0.336
    const blade = (t) =>
      screen(mid + 0.712 * (t - 0.5), 0.113 + 0.036 * (t - 0.5) + 0.012 * Math.sin(t * PI), 1, 0.012)
    const anchor = screen(pivot, 0.022, 1, 0.021)
    oval(anchor, [0.021, 0.015, 0.015], 0x2b3035, 'rubber', [0, 0, 0], 8)
    path(
      [
        anchor,
        screen(pivot + 0.084, 0.064, 1, 0.025),
        screen(mid - 0.095, 0.092, 1, 0.024),
        offset(blade(0.5), [0, 0.005, 0.012]),
      ],
      0.0075,
      0x22252a,
      'enamel',
      8,
      5
    )
    path(sample(9, blade), 0.008, 0x0d0e10, 'rubber', 11, 5)
    path(
      sample(7, (t) => offset(blade(0.169 + t * 0.656), [0, 0.004, 0.006 + 0.007 * Math.sin(t * PI)])),
      0.0047,
      0x60646a,
      'zinc',
      8,
      4
    )
  }
  if (k) {
    const rearBlade = (t) => screen(0.223 - 0.687 * t, 0.097 + 0.045 * t, -1, 0.013)
    path(sample(9, rearBlade), 0.008, black, 'rubber', 10, 4)
    path(
      [
        screen(0.301, 0.033, -1, 0.019),
        screen(0.212, 0.068, -1, 0.021),
        offset(rearBlade(0.5), [0, 0.007, -0.01]),
      ],
      0.009,
      0x30343a,
      'enamel',
      7,
      4
    )
  }
  for (let i = 1; i <= 8; i++)
    path(
      sample(9, (t) => screen((t * 2 - 1) * 0.94, 0.1 + 0.09 * i, -1, 0.003)),
      0.0014,
      0x554139,
      'matte',
      10,
      3
    )
  if (k) {
    rod([0.48, 1.512, -1.092], [0.48, 1.76, -1.26], 0.008, rubber, 'rubber', 5, 0.004)
  } else {
    oval([0, rh - 0.029, -0.59], [0.045, 0.068, 0.113], paint, 'paint', [-0.22, 0, 0], 10)
    const spoiler = (u, v) => {
      const q = u * 2 - 1,
        x = q * 0.73,
        z = -1.988 - 0.205 * v + 0.072 * Math.pow(q, 4)
      const t = 1 - Math.pow(q, 6)
      return [x, deck(z, x) + t * (0.002 + 0.039 * v * v), shellZ(z, 1) - 0.019 * v * t]
    }
    patch(21, 5, spoiler, paint, 'paint')
    patch(
      21,
      2,
      (u, v) => {
        const p = spoiler(u, 1)
        return [p[0], p[1] - 0.071 * v, p[2] + 0.047 * v]
      },
      paint,
      'paint'
    )
    path(
      sample(20, (t) => spoiler(t, 1)),
      0.011,
      paint,
      'paint',
      20,
      5
    )
  }
  const insideY = k ? 0.96 : 0.946
  box([0, 0.432, -0.286], [bottomW * 2 - 0.05, 0.139, front - rear - 0.102], 0x17181c, 'rubber')
  box([0, 0.657, front - 0.117], [bottomW * 2 - 0.024, 0.316, 0.281], 0x1c2024, 'rubber', 0.039)
  box([0, 0.696, rear + 0.196], [bottomW * 2 - 0.014, 0.439, 0.493], 0x23252a, 'rubber', 0.047)
  for (const s of sides) {
    const z = s > 0 ? front : rear
    patch(
      12,
      2,
      (u, v) => {
        const x = (2 * u - 1) * bottomW
        return [x, lerp(0.582, deck(z, x), v), z]
      },
      0x17191b,
      'rubber'
    )
  }
  oval([-0.323, 0.84, front - 0.162], [0.201, 0.089, 0.137], satin, 'rubber', [0, 0, 0], 12)
  box([0, 0.555, 0.032], [0.117, 0.139, 0.531], 0x1d2229, 'rubber', 0.031)
  rod([-0.317, insideY + 0.047, 0.333], [-0.313, 0.706, front - 0.12], 0.032, rubber, 'rubber', 7)
  for (const s of sides)
    rod(
      [-0.317, insideY + 0.047, 0.333],
      [-0.317 + s * 0.151, insideY + 0.06, 0.333],
      0.015,
      rubber,
      'rubber',
      5
    )
  for (const x of [-0.319, 0.319]) {
    box([x, insideY - 0.126, -0.243], [0.434, 0.603, 0.158], 0x272729, 'matte', 0.072, [-0.14, 0, 0])
    box([x, insideY + 0.226, -0.305], [0.232, 0.166, 0.129], 0x262728, 'matte', 0.056, [-0.123, 0, 0])
    box([x, insideY + 0.115, k ? -1.055 : -0.958], [0.219, 0.146, 0.123], 0x28292b, 'matte', 0.046)
    box([x, 0.763, k ? -1.042 : -0.946], [0.457, 0.607, 0.167], 0x222325, 'matte', 0.046)
    box([x, 0.538, -0.066], [0.429, 0.104, 0.465], 0x272728, 'matte', 0.041)
  }
  b.ring([-0.317, insideY + 0.047, 0.333], 0.163, 0.017, rubber, 'rubber', [-0.54, 0, 0], 22, 5)
  rod([0, rh - 0.025, fw], [0, rh - 0.109, fw + 0.014], 0.012, satin, 'rubber', 5)
  box([0, rh - 0.119, fw + 0.005], [0.23, 0.069, 0.032], rubber, 'rubber', 0.012)
}

function projectorMap() {
  return canvasMap(640, 186, (g, w, h) => {
    const shell = g.createLinearGradient(0, 0, 0, h)
    for (const [u, c] of [
      [0, '#080c11'],
      [0.19, '#182331'],
      [0.37, '#293d52'],
      [0.64, '#0a1019'],
      [0.83, '#102133'],
      [1, '#040709'],
    ])
      shell.addColorStop(u, c)
    g.fillStyle = shell
    g.fillRect(0, 0, w, h)
    g.save()
    g.strokeStyle = '#486074'
    g.lineWidth = 3
    for (let i = 0; i < 19; i++) {
      g.beginPath()
      g.moveTo(22 + i * 31, 21)
      g.lineTo(51 + i * 31, 133)
      g.stroke()
    }
    g.restore()
    for (const x of [149, 332]) {
      const lens = g.createRadialGradient(x, 80, 0, x, 80, 77)
      for (const [u, c] of [
        [0, '#ffffff'],
        [0.32, '#f1f8ff'],
        [0.57, '#c2e1ff'],
        [0.64, '#81a1bc'],
        [0.68, '#203040'],
        [0.8, '#0c1625'],
        [0.87, '#7a93ab'],
        [0.91, '#344c64'],
        [1, '#09121a'],
      ])
        lens.addColorStop(u, c)
      g.fillStyle = lens
      g.beginPath()
      g.ellipse(x, 80, 79, 73, 0, 0, TAU)
      g.fill()
    }
    g.fillStyle = '#d7efff'
    g.beginPath()
    g.moveTo(43, 141)
    g.lineTo(447, 134)
    g.lineTo(601, 85)
    g.lineTo(560, 127)
    g.lineTo(453, 155)
    g.lineTo(76, 162)
    g.closePath()
    g.fill()
    g.fillStyle = '#bc5918'
    g.fillRect(548, 33, 50, 8)
  })
}

function endPanels(b, k, S) {
  const { box, rod, oval, ring, patch, path, face, texture, at } = b
  const { L, W, paint } = S
  const plateMap = numberPlate(k)
  const plate = texture(plateMap, false, {
    roughness: 0.35,
    emissiveMap: plateMap,
    emissive: k ? 0x4d4331 : 0x686963,
  })
  const warm = light(0xffedc7, 6.7)
  const hotRed = light(0xff1a06, 6.7),
    red = light(0xff0a03, 2.4),
    amber = light(0xff7a1a, 1.35)
  for (const s of sides) {
    at([0, 0, L * s], [0, s > 0 ? 0 : PI, 0], () => {
      const y = k ? (s > 0 ? 0.34 : 0.471) : s > 0 ? 0.377 : 0.541
      const z = k ? 0.052 : s > 0 ? 0.044 : 0.057
      box([0, y, z - 0.019], [0.373, 0.204, 0.041], black, 'rubber', 0.012)
      box([0, y, z + 0.002], [0.342, 0.176, 0.009], k ? 0xe8bb3b : 0xf3f4e8, 'enamel', 0.003)
      face([0, y, z + 0.007], 0.33, 0.166, plate)
      if (s < 0) {
        box([0, y + 0.119, z - 0.011], [0.336, 0.027, 0.043], black, 'rubber', 0.005)
        for (const side of sides)
          box([side * 0.092, y + 0.103, z + 0.003], [0.056, 0.006, 0.014], light(0xfffadf, 2.1), 'glow')
      }
      const badgeY = k ? (s > 0 ? 0.654 : 0.805) : s > 0 ? 0.595 : 0.794
      oval([0, badgeY, 0.028], [0.058, 0.044, 0.021], 0x273140, 'enamel')
      ring([0, badgeY, 0.046], 0.036, 0.005, silver, 'steel', [0, 0, 0], 16, 4)
      path(
        [
          [-0.026, badgeY - 0.013, 0.05],
          [0, badgeY + 0.019, 0.051],
          [0.027, badgeY - 0.013, 0.05],
        ],
        0.005,
        chrome,
        'steel',
        4,
        5
      )
    })
  }
  if (k) {
    box([0, 0.241, L - 0.033], [1.302, 0.142, 0.1], 0x27292b, 'rubber', 0.043)
    box([0, 0.343, L - 0.012], [0.87, 0.211, 0.094], black, 'rubber', 0.043)
    for (let j = 0; j < 5; j++) box([0, 0.277 + j * 0.037, L + 0.037], [0.794, 0.009, 0.007], 0x48494b, 'zinc')
    for (let j = -3; j <= 3; j++) box([j * 0.107, 0.349, L + 0.042], [0.008, 0.16, 0.008], 0x2b2a29, 'zinc')
    box([0, 0.654, L + 0.001], [1.132, 0.235, 0.068], 0x818988, 'steel', 0.033)
    for (const y of [0.573, 0.737]) {
      box([0, y, L + 0.027], [0.95, 0.058, 0.021], 0x15171b, 'rubber', 0.009)
      for (const sign of sides) box([0, y + sign * 0.019, L + 0.039], [0.909, 0.007, 0.009], chrome, 'steel')
      for (let j = -6; j <= 6; j++) box([j * 0.071, y, L + 0.041], [0.007, 0.054, 0.007], 0xd7d7cc, 'steel')
    }
    for (const s of sides) {
      const x = s * 0.527,
        y = 0.651,
        z = L - 0.014
      rod([x, y, z - 0.125], [x, y, z + 0.032], 0.149, 0x74827e, 'steel', 26, 0.14)
      ring([x, y, z + 0.035], 0.134, 0.011, chrome, 'mirror', [0, 0, 0], 36, 6)
      ring([x, y, z + 0.047], 0.123, 0.0035, 0x4a4d51, 'steel', [0, 0, 0], 30, 4)
      for (let j = 0; j < 13; j++) {
        const a = (TAU * j) / 13
        rod(
          [x + 0.079 * Math.cos(a), y + 0.079 * Math.sin(a), z + 0.062],
          [x + 0.102 * Math.cos(a), y + 0.102 * Math.sin(a), z + 0.057],
          0.0019,
          0xc7c6bc,
          'mirror',
          4,
          0.0012,
          true
        )
      }
      oval([x, y, z + 0.041], [0.124, 0.124, 0.026], light(0xffebc3, 1.12), 'glow')
      ring([x, y, z + 0.056], 0.109, 0.007, warm, 'glow', [0, 0, 0], 26, 4)
      oval([x, y + 0.009, z + 0.065], [0.065, 0.058, 0.017], warm, 'glow')
      for (let i = 0; i < 6; i++) {
        const a = PI * 1.28 + i * 0.098
        oval(
          [x + 0.092 * Math.cos(a), y + 0.092 * Math.sin(a), z + 0.071],
          [0.009, 0.011, 0.006],
          amber,
          'glow',
          [0, 0, 0],
          6
        )
      }
      box([s * (W - 0.015), 0.719, 1.02], [0.021, 0.036, 0.087], 0xeec387, 'enamel', 0.009)
      box([s * 0.57, 0.742, -L + 0.019], [0.169, 0.286, 0.104], 0x592a2c, 'enamel', 0.047)
      box([s * 0.57, 0.785, -L - 0.036], [0.147, 0.144, 0.037], red, 'glow', 0.018)
      box([s * 0.57, 0.679, -L - 0.036], [0.135, 0.035, 0.039], 0xe5ddc5, 'enamel', 0.012)
      for (let j = -1; j <= 1; j++)
        box([s * 0.57, 0.785 + j * 0.034, -L - 0.057], [0.116, 0.014, 0.007], hotRed, 'glow')
      box([s * 0.577, 0.304, -L + 0.006], [0.117, 0.043, 0.044], 0x891a18, 'enamel', 0.012)
    }
    box([0, 0.24, -L + 0.027], [1.279, 0.142, 0.099], 0x292b2c, 'rubber', 0.042)
    box([0, 0.718, -L - 0.022], [0.742, 0.027, 0.024], chrome, 'steel', 0.008)
    box([0, 1.39, -1.47], [0.302, 0.025, 0.035], 0x921d16, 'enamel', 0.007)
    rod([-0.39, 0.173, -L + 0.12], [-0.39, 0.173, -L - 0.02], 0.042, 0x535354, 'steel', 13)
    rod([-0.39, 0.173, -L - 0.02], [-0.39, 0.173, -L - 0.021], 0.032, black, 'rubber', 12)
  } else {
    box([0, 0.286, L - 0.015], [1.08, 0.263, 0.079], black, 'rubber', 0.038)
    for (let j = 0; j < 6; j++) box([0, 0.205 + j * 0.036, L + 0.027], [0.948, 0.009, 0.009], 0x3d4147, 'zinc')
    box([0, 0.164, L - 0.075], [1.526, 0.064, 0.224], satin, 'rubber', 0.025)
    const bumper = (u, v) => {
      const q = u * 2 - 1,
        x = 0.836 * q
      const z = -L - 0.029 - 0.038 * Math.sin(PI * v) + 0.129 * Math.pow(Math.abs(q), 7)
      const plateRecess = 1 - step(0.208, 0.364, Math.abs(x))
      const y = 0.167 + v * (0.459 + 0.036 * step(0.2, 0.62, Math.abs(x)))
      return [x, y, z + 0.043 * plateRecess * step(0.4, 0.5, y)]
    }
    patch(32, 9, bumper, paint, 'paint')
    for (const v of [0, 1])
      patch(32, 1, (u, t) => offset(bumper(u, v), [0, 0.023 * t, 0.089 * t]), paint, 'paint')
    const trim = (u) =>
      0.355 + 0.062 * step(0.317, 0.49, Math.abs(u * 2 - 1)) - 0.091 * step(0.817, 1, Math.abs(u * 2 - 1))
    patch(
      26,
      3,
      (u, v) => {
        const q = u * 2 - 1
        return [0.771 * q, lerp(0.159, trim(u), v), -L - 0.074 + 0.048 * Math.pow(q, 6) + 0.018 * (1 - v)]
      },
      0x1f2127,
      'rubber'
    )
    path(
      sample(22, (u) => [0.771 * (u * 2 - 1), trim(u), -L - 0.078 + 0.048 * Math.pow(u * 2 - 1, 6)]),
      0.011,
      0x343743,
      'steel',
      24,
      4
    )
    box([0, 0.816, -L - 0.009], [1.152, 0.104, 0.064], 0x15171d, 'enamel', 0.029)
    box([0, 0.928, -L - 0.013], [0.295, 0.014, 0.016], 0x7b1214, 'enamel')
    for (let i = -3; i <= 3; i++)
      box([i * 0.119, 0.226, -L - 0.071], [0.013, 0.116, 0.063], satin, 'rubber', 0.005)
    const headlights = texture(projectorMap(), true)
    for (const s of sides) {
      const head = (u, v) => {
        const x = 0.365 + 0.442 * u + 0.02 * v
        const y = 0.544 + 0.041 * u + (0.136 - 0.032 * u) * v
        const q = clamp((y - 0.595) / 0.111)
        const d = Math.max(0, x - (0.644 - 0.035 * q))
        const turn = 0.242 - Math.sqrt(Math.max(0, 0.242 * 0.242 - d * d))
        return [s * x, y, L + 0.021 - turn - 0.022 * q * q + 0.004 * Math.sin(PI * v)]
      }
      patch(16, 6, head, light(0xffffff, 4.62), headlights)
      for (const edge of [0, 1]) {
        patch(
          16,
          1,
          (u, v) => {
            const p = head(u, edge)
            return [p[0] * (1 - v * 0.071), p[1] + v * (edge ? 0.011 : -0.015), p[2] - v * 0.089]
          },
          satin,
          'enamel'
        )
        patch(
          5,
          1,
          (u, v) => {
            const p = head(edge, u)
            return [p[0] * (1 - v * 0.048), p[1], p[2] - v * 0.087]
          },
          satin,
          'enamel'
        )
      }
      box([s * 0.655, 0.315, L - 0.048], [0.226, 0.177, 0.119], black, 'rubber', 0.048)
      box([s * 0.661, 0.307, L + 0.013], [0.151, 0.017, 0.012], silver, 'steel')
      const back = (u, v, delta = 0) => {
        const x = 0.372 + 0.46 * u + 0.062 * v - 0.027 * v * v
        const y = 0.721 + 0.049 * u + 0.153 * v - 0.039 * Math.pow(u, 5)
        const d = Math.max(0, x - 0.631),
          inset = 0.242 - Math.sqrt(Math.max(0, 0.242 * 0.242 - d * d))
        const z = -L - 0.033 + inset + 0.006 * v + delta
        return [s * x, y, z]
      }
      patch(14, 5, (u, v) => back(u, v), 0x430d15, 'enamel')
      for (const edge of [0, 1]) {
        patch(
          13,
          1,
          (u, v) => {
            const p = back(u, edge)
            return [p[0] * (1 - v * 0.037), p[1] + v * (edge ? 0.009 : -0.009), p[2] + v * 0.113]
          },
          0x201821,
          'enamel'
        )
        patch(
          5,
          1,
          (u, v) => {
            const p = back(edge, u)
            return [p[0] * (1 - v * 0.037), p[1], p[2] + v * 0.109]
          },
          0x21151d,
          'enamel'
        )
      }
      for (const v of [0, 1])
        path(
          sample(13, (u) => back(u, v, 0.002)),
          0.008,
          black,
          'rubber',
          14,
          4
        )
      patch(14, 3, (u, v) => back(0.064 + 0.83 * u, 0.303 + 0.43 * v, -0.006), 0x170f16, 'enamel')
      const tail = [
        back(0.046, 0.176, -0.012),
        back(0.363, 0.173, -0.014),
        back(0.673, 0.19, -0.013),
        back(0.78, 0.301, -0.014),
        back(0.84, 0.504, -0.014),
        back(0.853, 0.893, -0.014),
        back(0.714, 0.904, -0.015),
        back(0.488, 0.885, -0.014),
        back(0.196, 0.845, -0.014),
      ]
      path(tail, 0.019, red, 'glow', 20, 5)
      path(
        tail.map((p) => offset(p, [0, 0, -0.013])),
        0.011,
        hotRed,
        'glow',
        23,
        5
      )
      for (let i = 1; i <= 7; i++)
        oval(back(0.11 + i * 0.085, 0.32, -0.008), [0.012, 0.011, 0.01], red, 'glow', [0, 0, 0], 6)
      path(
        [
          back(0, 0, 0.003),
          [s * 0.318, 0.677, -L - 0.018],
          [s * 0.283, 0.652, -L - 0.018],
          [s * 0.12, 0.647, -L - 0.024],
          [0, 0.647, -L - 0.024],
        ],
        0.004,
        black,
        'rubber',
        9
      )
      box([s * 0.627, 0.466, -L - 0.052], [0.159, 0.032, 0.045], 0x95151a, 'enamel', 0.015)
      rod([s * 0.579, 0.233, -L + 0.126], [s * 0.579, 0.233, -L - 0.111], 0.078, 0xa9adb0, 'steel', 20)
      rod([s * 0.579, 0.233, -L - 0.111], [s * 0.579, 0.233, -L - 0.114], 0.066, black, 'rubber', 20)
      ring([s * 0.579, 0.233, -L - 0.113], 0.073, 0.006, silver, 'steel', [0, 0, 0], 20, 4)
      box([s * 0.451, 0.694, -L - 0.022], [0.097, 0.024, 0.009], s === 1 ? 0x852327 : 0xb3b9c2, 'steel')
    }
  }
}

// Wet highlights stay fixed to the parked panels. Derivatives fade unresolved droplets.
function rainBeads(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clearcoat_normal_fragment_maps>',
      `
      #include <clearcoat_normal_fragment_maps>
      vec3 carPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 carN=abs(inverseTransformDirection(normal,viewMatrix));
      vec2 tiles=(carN.y>max(carN.x,carN.z)?carPos.xz:carN.x>carN.z?carPos.zy:carPos.xy)*73.;
      vec2 cell=floor(tiles);
      vec3 j=fract(cell.xyx*vec3(.1083,.1071,.1337));
      j+=dot(j,j.yzx+33.19);
      vec3 rnd=fract((j.xxy+j.yzz)*j.zyx);
      vec2 drop=fract(tiles)-.5-(rnd.xy-.5)*.59;
      float resolved=1.-smoothstep(.12,.52,max(length(dFdx(tiles)),length(dFdy(tiles))));
      float wetMask=(1.-smoothstep(.0,.033*rnd.z+.001,dot(drop,drop)))*step(.31,rnd.z);
      vec2 ripple=vec2(dFdx(wetMask),dFdy(wetMask))*resolved;
      normal=normalize(normal+vec3(ripple*.31,0.));
      #ifdef USE_CLEARCOAT
        clearcoatNormal=normalize(clearcoatNormal+vec3(ripple*.46,0.));
        float grit=(1.-smoothstep(.14,.438,carPos.y))*(.61+.39*rnd.y);
        roughnessFactor+=grit*.104;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.083,.072,.057),.132*grit);
      #endif
    `
    )
  }
}

export function addVehicles(scene, out) {
  for (const k of [true, false]) {
    const S = k
      ? {
          W: 0.74,
          L: 1.7,
          axle: 1.22,
          r: 0.277,
          track: 0.642,
          paint: 0xc0d0c6,
          roof: 0xf4f0dc,
          x: -7.5,
          z: 4.4,
        }
      : {
          W: 0.906,
          L: 2.25,
          axle: 1.325,
          r: 0.319,
          track: 0.766,
          paint: 0x43566e,
          roof: 0x49586e,
          x: 7.5,
          z: 4.55,
        }
    const b = createWorkshop(scene, k ? 'Kei' : 'Coupe')
    b.at([S.x, 0, S.z], [0, k ? 0 : PI, 0], () => {
      bodywork(b, k, S)
      wheels(b, k, S)
      endPanels(b, k, S)
    })
    const group = b.finish()
    group.traverse((object) => {
      if (object.name.endsWith('/ paint') || object.name.endsWith('/ glass')) rainBeads(object.material)
    })
    out.colliders.push({
      x1: S.x - S.W - 0.045,
      x2: S.x + S.W + 0.045,
      z1: S.z - S.L - 0.045,
      z2: S.z + S.L + 0.045,
    })
    for (const s of sides) {
      out.lights.push(
        {
          type: 'headlight',
          x: S.x + s * (k ? 0.531 : 0.62),
          y: k ? 0.657 : 0.65,
          z: k ? 6.205 : 2.242,
          color: k ? 0xffefd2 : 0xe8f3ff,
          intensity: k ? 11 : 7,
          distance: k ? 6 : 3,
          direction: [0, -0.19, k ? 1 : -1],
        },
        {
          type: 'taillight',
          x: S.x + s * (k ? 0.57 : 0.62),
          y: k ? 0.785 : 0.816,
          z: k ? 2.608 : 6.892,
          color: 0xff1707,
          intensity: k ? 1.3 : 3.8,
          distance: 3.4,
          direction: [0, -0.28, k ? -1 : 1],
        }
      )
    }
  }
}
