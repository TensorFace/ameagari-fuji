import * as T from 'three'
import { auxiliaryPrints, freshFoodArt, printedAtlas, randomSequence } from './store-art.js'
import { StoreFrame, storeMaterials } from './store-mesh.js'
import { fitShop } from './store-interior.js'
export { fascia } from './store-art.js'

const PI = Math.PI,
  white = 0xffffff
const steel = 0x797c80,
  light = 0xdadbd7,
  black = 0x252b30
const chromium = 0xbfc6c7,
  rubber = 0x242426

function shell(b, block) {
  b.box('pavement', 0, 0.0665, -4.375, 21.2, 0.133, 12.05, 0x938d82)
  b.top('paving', 0, 0.14, -4.375, 21.2, 12.05, 0xffffff, [0, 0, 13.25, 7.53125])
  b.box('pavement', 0, 0.074, 1.632, 21.2, 0.132, 0.036, 0x99928a)
  for (let x = -10.3; x < 10.6; x += 0.675) b.box('pavement', x, 0.074, 1.651, 0.007, 0.13, 0.004, 0x544f49)
  b.top('floor', 0, 0.145, -5, 20, 10, white)
  b.top('mat', 0, 0.151, 0.79, 2.08, 1.28, white)
  b.top('mat', 0, 0.151, -0.66, 1.91, 1.11, 0xbdbfc3)
  for (const dir of [-1, 1]) {
    b.box('inside', dir * 9.91, 1.715, -5, 0.18, 3.15, 10, 0xe6e2d7)
    b.box('inside', dir * 9.805, 0.24, -5, 0.034, 0.19, 9.9, 0x786f63)
    b.box('inside', dir * 9.797, 2.67, -5, 0.035, 0.055, 9.91, 0xa5a399)
    b.box('inside', dir * 9.795, 2.75, -5, 0.042, 0.035, 9.91, 0xddd9cf)
    const s = b.at(dir * 10.005, 0, -5, (dir * PI) / 2)
    s.plane('skin', 0, 2.17, 0, 10, 4.06, 0xc4c2b9, [0, 0, 2.3, 1])
    s.box('painted', 0, 0.278, 0.018, 10.01, 0.276, 0.042, 0x80796f)
    s.box('metal', 0, 0.433, 0.035, 10.01, 0.038, 0.065, 0x85888a)
    for (const edge of [-4.89, 4.89]) {
      s.box('metal', edge, 2.165, 0.02, 0.135, 4.05, 0.065, 0xabadaf)
      s.cylinder('painted', edge + 0.033, 2.21, 0.103, 0.044, 3.93, 0x969898)
      for (const y of [0.38, 1.62, 3.11, 4.09])
        s.cylinder('metal', edge + 0.033, y, 0.103, 0.053, 0.048, 0x77797b)
    }
    block(dir * 9.91, -5, 0.2, 10.05)
  }
  b.box('inside', 0, 1.72, -9.92, 19.98, 3.16, 0.16, 0xe3e1da)
  b.at(0, 0, -10.005, PI).plane('skin', 0, 2.17, 0, 20, 4.06, 0xc0bdb3, [0, 0, 4.6, 1])
  block(0, -9.91, 20, 0.2)
  b.box('painted', 0, 3.765, -4.3, 20.29, 1.12, 11.66, 0x797d7e)
  b.box('metal', 0, 4.369, -4.3, 20.42, 0.092, 11.77, 0x727980)
  b.box('painted', 0, 4.451, -4.3, 20.3, 0.072, 11.66, 0xa1a5a8)
  b.box('metal', 0, 4.507, -4.295, 20.47, 0.054, 11.785, 0x71777e)
  b.box('metal', 0, 4.406, 1.585, 20.43, 0.046, 0.057, 0x2f383f)
  for (let i = -7; i <= 7; i++) {
    b.box('metal', i * 1.344, 4.451, 1.537, 0.016, 0.086, 0.015, 0x414b51)
  }
  b.box('painted', 0, 3.207, 0.745, 20.38, 0.078, 1.62, 0x96968f)
  for (let i = -11; i <= 11; i++) {
    b.box('trim', i * 0.915, 3.162, 0.751, 0.016, 0.018, 1.45, 0x535251)
  }
  b.box('trim', 0, 3.164, 0.76, 20.34, 0.015, 0.013, 0x555456)
  for (let i = -4; i <= 4; i++) {
    const x = i * 2.31
    b.cylinder('metal', x, 3.153, 1.015, 0.112, 0.025, 0x484b51)
    b.box('glow', x, 3.132, 1.015, 0.14, 0.016, 0.14, 0xffe8cc, 3.28, false)
  }
}

function sign(b) {
  const brandWidth = 5.16,
    total = 20.38,
    h = 0.94,
    center = 3.812
  const sideWidth = (total - brandWidth) / 8
  b.box('trim', 0, center, 1.48, total + 0.065, 1.056, 0.25, 0x99aaba)
  b.box('metal', 0, 3.282, 1.54, total + 0.113, 0.052, 0.26, 0x373d42)
  b.box('metal', 0, 4.33, 1.545, total + 0.085, 0.06, 0.27, 0x8794a0)
  function pane(x, width, label, tint) {
    const z = label ? 1.664 : 1.634
    b.plane(label ? 'fascia' : 'panel', x, center, z, width, h, tint)
    b.box('glow', x, center + h * 0.5 + 0.011, z - 0.029, width, 0.022, 0.089, 0xb7cfeb, 1.2, false)
    b.box('glow', x, center - h * 0.5 - 0.012, z - 0.023, width, 0.024, 0.079, 0xa6bdce, 1.11, false)
    const edge = x - width * 0.5
    b.box('trim', edge, center, z + 0.007, 0.038, h + 0.067, 0.054, 0xc4cdd4)
    b.box('glow', edge - 0.002, center, z + 0.036, 0.026, h + 0.022, 0.008, 0xbecfe1, 1.63, false)
  }
  const colors = [0xf7f9ff, 0xfefbf8, 0xf7fbff, 0xfafafb]
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      pane(
        dir * (brandWidth / 2 + (i + 0.5) * sideWidth),
        sideWidth,
        false,
        colors[(i + (dir === 1 ? 2 : 0)) % 4]
      )
    const end = b.at(dir * (total / 2 + 0.034), 0, 0.82, dir * PI * 0.5)
    end.box('painted', 0, center, 0, 1.68, h + 0.095, 0.075, 0x89939c)
    end.plane('panel', 0, center, 0.041, 1.632, h, 0xf1f5ff)
    end.box('trim', -0.821 * dir, center, 0.029, 0.047, h + 0.074, 0.075, 0x99a4b3)
  }
  pane(0, brandWidth, true, white)
  b.box('glow', brandWidth * 0.5, center, 1.69, 0.032, h + 0.022, 0.018, 0xafbecf, 1.47, false)
  b.box('glow', total * 0.5, center, 1.663, 0.038, h + 0.022, 0.016, 0xbecfe1, 1.32, false)
}

function front(b, art, block) {
  const uv = art.uv
  b.box('inside', -8.315, 1.679, -0.052, 3.37, 3.07, 0.12, 0xe0dfd8)
  b.plane('skin', -8.315, 1.684, 0.015, 3.37, 3.08, 0xdfded9)
  b.box('painted', -8.315, 0.312, 0.048, 3.37, 0.34, 0.081, 0x898986)
  b.box('painted', 9.835, 1.679, -0.052, 0.33, 3.07, 0.123, 0xc6c7c1)
  for (const [l, r] of [
    [-10, -0.92],
    [0.92, 10],
  ])
    block((l + r) * 0.5, -0.007, r - l, 0.145)
  for (const [l, r] of [
    [-6.63, -1.84],
    [1.84, 9.68],
  ]) {
    const cx = (l + r) / 2,
      w = r - l,
      count = Math.round(w / 1.58)
    b.box('painted', cx, 0.248, -0.017, w, 0.21, 0.184, 0x858581)
    b.box('trim', cx, 0.378, 0.012, w, 0.07, 0.126, steel)
    b.box('trim', cx, 3.116, 0.002, w, 0.09, 0.135, 0xa8afb1)
    b.box('trim', cx, 2.455, 0.004, w, 0.054, 0.078, 0x636869)
    b.plane('glass', cx, 1.747, 0.008, w, 2.71, white)
    for (let i = 0; i <= count; i++) {
      const x = l + (i * w) / count
      const th = i === 0 || i === count ? 0.114 : i === 3 ? 0.158 : 0.049
      b.box('trim', x, 1.666, 0.008, th, 2.99, 0.13, i === 3 ? 0x858687 : 0x606568)
      b.box('trim', x - th * 0.35, 1.688, 0.077, 0.012, 2.896, 0.006, 0x9fa5a5)
      b.box('trim', x + th * 0.4, 1.688, 0.077, 0.009, 2.896, 0.006, 0x35393b)
      if (i < count)
        b.plane('film', x + (w / count) * 0.5, 1.205, 0.025, w / count - 0.018, 0.09, 0xc4dfff, uv.stripe)
    }
  }
  for (const x of [-0.92, 0.92]) {
    const s = Math.sign(x)
    b.box('trim', x, 1.351, -0.035, 0.063, 2.41, 0.087, 0x626665)
    b.box('trim', x * 1.5, 0.18, -0.028, 0.9, 0.061, 0.104, 0x6a7174)
    b.plane('glass', x * 1.5, 1.324, -0.026, 0.9, 2.32, white)
    b.plane('film', x * 1.5, 1.205, -0.018, 0.899, 0.09, 0xc4dfff, uv.stripe)
    b.box('trim', s * 1.823, 1.695, 0.037, 0.081, 3.035, 0.125, 0x666a69)
  }
  b.box('trim', 0, 2.511, 0.047, 3.72, 0.195, 0.23, 0x868c8c)
  b.box('metal', 0, 2.417, 0.107, 3.68, 0.03, 0.117, 0x2a3032)
  b.box('trim', 0, 3.105, 0.037, 3.68, 0.082, 0.126, 0x929897)
  b.plane('glass', 0, 2.855, 0.025, 3.65, 0.49, white)
  b.box('trim', 0, 2.84, 0.018, 0.056, 0.46, 0.111, 0x747c7c)
  b.box('trim', 0, 2.497, 0.19, 0.284, 0.115, 0.079, 0x23262a)
  b.box('glow', 0.069, 2.486, 0.231, 0.014, 0.015, 0.006, 0x7cff79, 0.91)
  for (const z of [0.092, 0.126]) b.box('metal', 0, 0.156, z, 3.662, 0.014, 0.023, 0x737c81)
  b.box('metal', 0, 3.017, 0.306, 3.34, 0.023, 0.024, 0x66655e)
  for (const x of [-1.58, -0.81, 0, 0.81, 1.58]) {
    b.box('metal', x, 3.095, 0.306, 0.012, 0.146, 0.013, 0x92989a)
    b.box('trim', x, 3.007, 0.33, 0.043, 0.057, 0.012, 0xc6c2b7)
  }
  b.plane('poster', 0, 2.737, 0.312, 3.21, 0.562, white, uv.banner, 1.46)
  b.at(0, 2.737, 0.308, PI).plane('poster', 0, 0, 0, 3.21, 0.562, white, uv.banner, 0.91)
  for (const [x, y, id, width, height, strength] of [
    [-5.83, 1.76, 'ad0', 0.65, 0.907, 0.86],
    [-4.31, 2.084, 'ad2', 0.425, 0.595, 1.04],
    [-3.72, 2.084, 'ad1', 0.425, 0.595, 0.98],
    [-2.42, 0.829, 'pay', 0.693, 0.693, 1.18],
    [-1.365, 0.757, 'ad3', 0.414, 0.584, 1],
    [1.331, 0.755, 'ad1', 0.412, 0.577, 1.06],
    [2.301, 1.744, 'ad2', 0.601, 0.839, 1.1],
    [4.563, 1.648, 'ad4', 0.438, 0.61, 1.07],
    [7.685, 2.054, 'ad1', 0.546, 0.765, 1.05],
    [8.582, 2.054, 'ad0', 0.546, 0.765, 0.98],
  ]) {
    b.plane('poster', x, y, 0.044, width, height, white, uv[id], strength)
    b.at(x, y, 0.042, PI).plane('poster', 0, 0, 0, width, height, white, uv[id], strength * 1.22)
    for (const dx of [-0.41, 0.41])
      b.box('painted', x + dx * width, y + height * 0.496, 0.047, 0.044, 0.019, 0.003, 0xf4edda, 0.86)
  }
  const camera = b.at(1.679, 2.936, 0.254, -0.42)
  camera.box('trim', 0, 0.174, 0, 0.094, 0.118, 0.094, 0xb4b8bb)
  camera.cylinder('painted', 0, 0.091, 0, 0.11, 0.069, 0xe0dfd8, 1, 18)
  camera.cylinder('trim', 0, 0.043, 0, 0.077, 0.055, 0x232a2e, 1, 18, 'y', 0.099)
  camera.cylinder('trim', 0, 0.006, 0, 0.042, 0.039, 0x1f2932, 1, 18, 'y', 0.077)
  camera.cylinder('trim', 0, 0.031, 0.082, 0.025, 0.013, 0x526b77, 1, 12, 'z')
}

function slidingLeaf(direction, art, materials) {
  const leaf = new T.Group()
  leaf.name = 'AOBA / automatic door ' + (direction < 0 ? 'L' : 'R')
  const b = new StoreFrame(),
    x = direction * 0.46
  b.plane('glass', x, 1.3, 0.091, 0.901, 2.154, white)
  b.plane('film', x, 1.205, 0.1, 0.906, 0.092, 0xd1e8ff, art.uv.stripe)
  b.plane('poster', x, 1.417, 0.104, 0.269, 0.085, white, art.uv.door, 1.35)
  b.at(x, 1.417, 0.08, PI).plane('poster', 0, 0, 0, 0.269, 0.085, white, art.uv.door)
  for (const y of [0.21, 2.368]) b.box('trim', x, y, 0.092, 0.92, 0.107, 0.068, 0x797e80)
  for (const dx of [-0.441, 0.441]) b.box('trim', x + dx, 1.288, 0.092, 0.041, 2.251, 0.064, 0x7b8182)
  b.box('trim', direction * 0.012, 1.292, 0.132, 0.019, 2.248, 0.016, 0x24282a)
  b.commit(leaf, materials)
  return leaf
}

function bins(b, art, block) {
  block(3.475, 0.405, 1.73, 0.56)
  const accents = [0x844729, 0x296f9e, 0x3f8254]
  for (let i = 0; i < 3; i++) {
    const x = 2.899 + i * 0.572
    b.top('contact', x, 0.1425, 0.398, 0.934, 0.918, white, undefined, 0.78)
    b.box('painted', x, 0.184, 0.401, 0.509, 0.087, 0.52, 0x3c4247)
    b.box('painted', x, 0.573, 0.401, 0.551, 0.722, 0.53, 0xaaa9a1)
    b.box('trim', x, 0.962, 0.401, 0.565, 0.069, 0.552, 0x5c6364)
    b.box('painted', x, 1.075, 0.386, 0.563, 0.191, 0.52, 0x969c9c)
    b.box('painted', x, 1.18, 0.383, 0.57, 0.03, 0.535, 0xbdc3c2)
    b.box('painted', x, 1.082, 0.653, 0.433, 0.128, 0.028, accents[i])
    if (i === 0) b.box('painted', x, 1.087, 0.675, 0.357, 0.082, 0.016, 0x151c1d)
    else
      for (const d of [-0.092, 0.092])
        b.cylinder('painted', x + d, 1.088, 0.673, 0.049, 0.023, 0x101917, 0.84, 16, 'z')
    b.plane('poster', x, 0.805, 0.673, 0.427, 0.192, 0xe4e3e1, art.uv['bin' + i])
    b.box('trim', x + 0.203, 0.523, 0.672, 0.021, 0.089, 0.021, 0x474b4c)
    b.box('trim', x - 0.229, 0.487, 0.668, 0.009, 0.44, 0.004, 0x85898a)
    b.box('trim', x, 0.271, 0.668, 0.467, 0.012, 0.004, 0x6c7071)
  }
}

function condensers(b, block) {
  block(10.323, -4.5, 0.646, 3.04)
  for (let i = 0; i < 3; ++i) {
    const a = b.at(10.325, 0, -3.5 - i, PI * 0.5)
    a.top('contact', 0, 0.1418, -0.011, 1.18, 0.816, white, undefined, 0.52)
    for (const x of [-0.298, 0.298]) {
      a.top('contact', x, 0.1427, -0.011, 0.336, 0.748, white, undefined, 0.87)
      a.box('pavement', x, 0.193, 0, 0.118, 0.106, 0.491, 0x929087)
      a.box('metal', x, 0.257, 0, 0.082, 0.029, 0.448, 0x696d6b)
    }
    a.box('painted', 0, 0.601, -0.011, 0.88, 0.66, 0.421, 0xb3b2a9)
    a.box('painted', 0, 0.946, -0.011, 0.893, 0.04, 0.439, 0xc8c8bc)
    a.cylinder('metal', -0.098, 0.608, 0.204, 0.291, 0.032, 0x787c79, 1, 38, 'z')
    a.cylinder('painted', -0.098, 0.608, 0.222, 0.273, 0.016, 0x343938, 1, 38, 'z')
    a.cylinder('metal', -0.098, 0.608, 0.237, 0.06, 0.032, 0x838581, 1, 18, 'z')
    for (let k = -10; k <= 10; k++) {
      const w = Math.sqrt(0.271 * 0.271 - (k * 0.025) ** 2) * 2
      a.box('metal', -0.098, 0.608 + k * 0.025, 0.241, w, 0.006, 0.006, 0xb3b4a9)
      if (k % 4 === 0) a.box('metal', -0.098 + k * 0.025, 0.608, 0.244, 0.006, w, 0.006, 0xacada4)
    }
    a.box('metal', 0.239, 0.611, 0.203, 0.011, 0.627, 0.014, 0x82857e)
    a.box('painted', 0.338, 0.807, 0.204, 0.123, 0.054, 0.011, 0x456986)
    for (let n = 0; n < 6; n++) a.box('metal', 0.338, 0.414 + n * 0.025, 0.204, 0.123, 0.012, 0.012, 0x686f70)
    a.cylinder('painted', 0.43, 1.519, -0.207, 0.034, 2.125, 0xa29c8e)
    a.cylinder('painted', 0.43, 2.567, -0.25, 0.035, 0.137, 0x978f7f, 1, 10, 'z')
  }
  const s = b.at(10.029, 0, -6.782, PI * 0.5)
  s.box('painted', 0, 1.51, 0.103, 0.54, 0.706, 0.196, 0x94989a)
  s.box('metal', 0, 1.51, 0.205, 0.504, 0.672, 0.011, 0x8a8d89)
  s.box('metal', 0.18, 1.5, 0.217, 0.042, 0.086, 0.028, 0x4b4c4c)
  for (const x of [-0.19, 0.15]) {
    s.cylinder('metal', x, 0.68, 0.09, 0.016, 1.077, 0x6f7477)
    s.cylinder('metal', x, 2.87, 0.09, 0.016, 2.087, 0x696f74)
  }
}

export function buildStore(scene, ctx = {}) {
  const art = printedAtlas(),
    rng = randomSequence(49582)
  art.fresh = freshFoodArt()
  art.details = auxiliaryPrints()
  const group = new T.Group(),
    b = new StoreFrame(),
    colliders = []
  group.name = 'AOBA MART'
  scene.add(group)
  const block = (x, z, w, d) =>
    colliders.push({ x1: x - w * 0.5, x2: x + w * 0.5, z1: z - d * 0.5, z2: z + d * 0.5 })
  shell(b, block)
  sign(b)
  front(b, art, block)
  bins(b, art, block)
  condensers(b, block)
  fitShop(b, art, block, rng)
  const materials = storeMaterials(art, colliders)
  const triangleCount = b.commit(group, materials)
  const leaves = [-1, 1].map((s) => slidingLeaf(s, art, materials))
  group.add(...leaves)
  let state = 0,
    wait = 0
  return {
    group,
    colliders,
    triangleCount,
    update(cameraPosition, dtSeconds) {
      const near = Math.abs(cameraPosition.x) < 1.44 && Math.abs(cameraPosition.z) < 2.28
      wait = near ? 1.18 : Math.max(0, wait - dtSeconds)
      const next = T.MathUtils.clamp(state + (wait ? 1.9 : -1.08) * dtSeconds, 0, 1)
      if (next === state) return
      state = next
      const displacement = 0.913 * state * state * (3 - 2 * state)
      leaves[0].position.x = -displacement
      leaves[1].position.x = displacement
    },
  }
}
