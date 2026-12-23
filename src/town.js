import * as T from 'three'

function randomStream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function crownTexture(kind) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d'),
    r = randomStream(3907 + kind)
  function stroke(x, y, x1, y1, w) {
    ctx.strokeStyle = '#7a7066'
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x1, y1)
    ctx.stroke()
  }
  function leaf(x, y, a, size, shade) {
    ctx.fillStyle = 'rgb(' + shade + ',' + Math.floor(shade * 1.03) + ',' + Math.floor(shade * 0.84) + ')'
    ctx.beginPath()
    ctx.ellipse(x, y, size, size * (0.24 + 0.45 * r()), a, 0, Math.PI * 2)
    ctx.fill()
  }
  function twig(x, y, a, l, w, depth) {
    const x1 = x + l * Math.cos(a),
      y1 = y + l * Math.sin(a)
    stroke(x, y, x1, y1, w)
    if (depth > 0) {
      const k = depth === 1 ? 4 : 3
      for (let j = 0; j < k; j++) {
        const f = 0.46 + r() * 0.54
        twig(
          x + (x1 - x) * f,
          y + (y1 - y) * f,
          a + (j - (k - 1) / 2) * (0.41 + r() * 0.6),
          l * (0.54 + r() * 0.24),
          w * 0.57,
          depth - 1
        )
      }
    }
    if (depth < 2) {
      const shade = 74 + r() * 75 + (512 - y1) * 0.18
      for (let j = 0; j < 12; j++) {
        const a1 = r() * 6.28,
          b = 23 * r()
        leaf(
          x1 + b * Math.cos(a1),
          y1 + b * Math.sin(a1),
          a + 1.9 * (r() - 0.5),
          3 + 6 * r(),
          Math.floor(shade + r() * 40)
        )
      }
    }
  }
  if (kind === 1) {
    stroke(255, 492, 254, 25, 3)
    for (let j = 0; j < 147; j++) {
      const u = r(),
        y = 29 + u * 373
      const side = j % 2 ? 1 : -1,
        l = (1.5 + 192 * u ** 0.9) * (0.57 + 0.52 * r())
      const angle = (r() - 0.41) * 0.45 + 0.125 + u * 0.18
      const y1 = y + angle * l
      stroke(255, y, 255 + side * l, y1, 2)
      for (let i = 0; i < 45; i++) {
        const t = r(),
          dx = side * (r() * 29 + 5) * (0.09 + u * 0.86),
          dy = (r() - 0.44) * 18
        const x = 255 + t * side * l,
          y2 = y + (y1 - y) * t - 11 * Math.sin(t * 3.14)
        stroke(x, y2, x + dx, y2 + dy, 1.3)
        for (let q = 0; q < 7; q++) {
          const b = r()
          leaf(
            x + b * dx,
            y2 + b * dy + r() * 8 - 0.5,
            side * (r() - 0.53) * 1.5,
            1 + r() * 4.3,
            Math.floor(101 + r() * 119)
          )
        }
      }
    }
  } else if (kind === 2) {
    for (let i = 0; i < 22; i++) {
      const x = 46 + r() * 420,
        l = 36 + 405 * r() ** 1.75,
        s = r() * 10 + 9
      let px = x,
        py = 10 + r() * 47
      for (let j = 0; j < l / s; j++) {
        const a = px + r() * 37 - 18,
          b = py + r() * s * 0.76 + s * 0.26
        stroke(px, py, a, b, 2.2)
        const theta = (j % 2 ? 1 : -1) * (0.32 + r() * 0.85)
        const size = (6 + r() * 10) * Math.min(1.2, (l - j * s) / 53 + 0.45)
        leaf(a + Math.sin(theta) * size * 0.5, b, theta, size, 135 + Math.floor(110 * r()))
        px = a
        py = b
      }
    }
  } else {
    for (let k = 0; k < 6; k++) twig(256, 341, -2.93 + k * 0.47, 89 + 40 * r(), 7, 4)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function plaster(r) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  c.fillStyle = '#d6d4cc'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 350; i++) {
    c.fillStyle = 'rgba(48,37,29,' + 0.05 * r() + ')'
    c.fillRect(r() * 512, 0, r() * 12, 50 + r() * 455)
  }
  for (let j = 0; j < 8; j++) {
    c.fillStyle = '#a4a19d'
    c.fillRect(0, j * 64, 512, 1.6)
    c.fillStyle = '#ebe9e1'
    c.fillRect(0, j * 64 + 2, 512, 1)
  }
  const img = c.getImageData(0, 0, 512, 512)
  for (let i = 0; i < img.data.length; i += 4) {
    const k = 30 * r() - 15
    for (let j = 0; j < 3; j++) img.data[i + j] += k
  }
  c.putImageData(img, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.repeat.set(3, 4)
  return map
}

function curtain(r) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(214, 50, 12, 230, 90, 306)
  grad.addColorStop(0, '#fffcf1')
  grad.addColorStop(0.54, '#e9e3db')
  grad.addColorStop(1, '#aba197')
  g.fillStyle = grad
  g.fillRect(0, 0, 512, 384)
  for (let x = 0; x < 512; x++) {
    g.fillStyle =
      'rgba(43,29,37,' +
      Math.min(0.51, 0.284 + 0.14 * Math.cos(x * 0.197) + 0.089 * Math.sin(x * 0.339) + 0.072 * r()) +
      ')'
    g.fillRect(x, 0, 1, 384)
  }
  for (let i = 0; i < 20; i++) {
    const x = r() * 612 - 50,
      h = r() * 136
    g.fillStyle = 'rgba(59,40,32,.10)'
    g.fillRect(x, 384 - h, 16 + r() * 52, h)
  }
  g.fillStyle = '#100e1728'
  g.fillRect(0, 0, 512, 27)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}
function radialTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let j = 0; j <= 24; j++) {
    const q = j / 24
    grad.addColorStop(q, 'rgba(255,255,255,' + Math.exp(-5 * q) * (1 - q) + ')')
  }
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
function winterBough() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 1024
  const g = c.getContext('2d'),
    r = randomStream(71622)
  function shoot(x, y, a, l, w, n) {
    const dx = Math.cos(a) * l,
      dy = Math.sin(a) * l
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + dx * 0.45 + r() * l * 0.125, y + dy * 0.51 + r() * l * 0.09)
    g.lineTo(x + dx, y + dy)
    g.lineWidth = Math.max(0.95, w)
    g.strokeStyle = '#797379'
    g.stroke()
    if (n > 0) {
      const branches = 2 + Number(r() < 0.49)
      for (let k = 0; k < branches; k++) {
        const t = k === 0 ? 1 : r() * 0.53 + 0.37
        const theta = k === 0 ? (r() - 0.49) * 0.7 : (k === 1 ? -1 : 1) * (0.25 + 0.71 * r())
        shoot(x + dx * t, y + dy * t, a + theta, l * (0.52 + 0.29 * r()), w * 0.61, n - 1)
      }
    } else if (r() < 0.38) {
      for (let k = 0; k < 6; k++) {
        g.fillStyle = r() > 0.5 ? '#ada093' : '#847668'
        g.beginPath()
        g.ellipse(x + dx + r() * 21 - 10, y + dy + r() * 21 - 10, 4 + r() * 4, 3, r() * 6, 0, 6.29)
        g.fill()
      }
    }
  }
  for (let i = 0; i < 6; i++) shoot(512, 875, -2.36 + i * 0.318, 175 + r() * 56, 15 + r() * 4, 7)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function buildTown(scene) {
  const orn = randomStream(21993)
  const curtainMat = new T.MeshBasicMaterial({ map: curtain(orn) })
  const winterMat = new T.MeshBasicMaterial({ map: winterBough(), side: T.DoubleSide, alphaTest: 0.18 })
  const dish = new T.CircleGeometry(0.5, 20)
  const halo = new T.MeshBasicMaterial({
    map: radialTexture(),
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const r = randomStream(731193),
    choose = (a) => a[Math.floor(r() * a.length)]
  const group = new T.Group()
  group.name = '富士北麓 • residential lanes'
  scene.add(group)
  const gable = new T.BufferGeometry()
  gable.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], 3))
  gable.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.33], 2))
  gable.computeVertexNormals()
  const cube = new T.BoxGeometry(1, 1, 1)
  const boxMaterial = new T.MeshStandardMaterial({ roughness: 0.89 })
  const siding = new T.MeshStandardMaterial({ map: plaster(r), roughness: 0.92 })
  const roof = new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 })
  const glow = new T.MeshBasicMaterial()
  const treeMat = new T.MeshBasicMaterial({ map: crownTexture(0), alphaTest: 0.41, side: T.DoubleSide })
  const sugiMat = new T.MeshBasicMaterial({ map: crownTexture(1), alphaTest: 0.4, side: T.DoubleSide })
  const ivyMat = new T.MeshBasicMaterial({ map: crownTexture(2), alphaTest: 0.27, side: T.DoubleSide })
  const trunk = new T.CylinderGeometry(0.7, 1, 1, 6)
  const plane = new T.PlaneGeometry(1, 1)
  const fill = new T.Color()
  const batches = new Map(),
    obj = new T.Object3D(),
    base = new T.Object3D(),
    tmp = new T.Matrix4()
  function place(g, m, c, k = 1) {
    const id = g.id + ':' + m.id
    if (!batches.has(id)) batches.set(id, { g, m, mat: [], rgb: [] })
    const b = batches.get(id)
    obj.updateMatrix()
    b.mat.push(tmp.multiplyMatrices(base.matrix, obj.matrix).clone())
    b.rgb.push(fill.set(c).clone().multiplyScalar(k))
  }
  function axis(x, y, z, yaw) {
    base.position.set(x, y, z)
    base.rotation.set(0, yaw, 0)
    base.updateMatrix()
  }
  function box(x, y, z, w, h, d, c, m = boxMaterial, rx = 0, ry = 0, rz = 0, k = 1) {
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    place(cube, m, c, k)
  }
  function branch(x, y, z, u, v, w, radius) {
    const dir = new T.Vector3(u - x, v - y, w - z)
    obj.position.set((x + u) / 2, (y + v) / 2, (z + w) / 2)
    obj.scale.set(radius, dir.length(), radius)
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
    place(trunk, boxMaterial, 0x443c36)
  }
  function foliage(x, y, z, w, h, angle, mat, color, k, twist = 0) {
    obj.position.set(x, y, z)
    obj.scale.set(w, h, 1)
    obj.rotation.set(0.09 * (r() - 0.5), angle, twist, 'YXZ')
    place(plane, mat, color, k)
  }
  function tree(x, z, h, pine = false, near = false) {
    axis(x, 0, z, 0)
    const c = choose([0x19272c, 0x242b33, 0x18232e, 0x252931, 0x222f2f])
    if (near && !pine && orn() < 0.45) {
      branch(0, 0.02, 0, 0.09, 0.46 * h, 0.12, h * 0.017)
      for (let k = 0; k < 3; k++)
        foliage(
          0.03,
          h * 0.56,
          0,
          h * 0.87,
          h * 1.11,
          k * 1.047,
          winterMat,
          0x202435,
          0.92,
          (orn() - 0.5) * 0.13
        )
      return
    }
    if (pine) {
      branch(0, 0, 0, 0, 0.72 * h, 0, h * 0.012)
      const a = r() * Math.PI
      for (let i = 0; i < 3; i++)
        foliage(
          0,
          0.55 * h,
          0,
          h * (0.42 + r() * 0.18),
          1.04 * h,
          a + i * 1.047,
          sugiMat,
          c,
          1.12 + r() * 0.62,
          (r() - 0.5) * 0.09
        )
      return
    }
    const b = h * (0.52 + 0.19 * r())
    branch(0, 0, 0, 0.2, b, 0.04, h * 0.017)
    const count = near ? 16 : 8
    for (let i = 0; i < count; i++) {
      const a = i * 2.399 + 0.18 * r(),
        s = (0.04 + (0.24 * i) / count) * h
      const u = Math.sin(a) * s,
        w = Math.cos(a) * s
      const y = h * (0.79 + 0.2 * r()) - 0.94 * s
      if (i % 2 === 0 || near) branch(0.1, h * 0.32, 0, u, y, w, h * (0.0042 + 0.003 * r()))
      const d = h * (0.24 + 0.16 * r())
      foliage(u, y, w, d, d * (0.61 + 0.44 * r()), a, treeMat, c, 0.85 + r(), (r() - 0.5) * 0.6)
      foliage(u, y, w, d * 0.86, d * 0.85, a + 1.47, treeMat, c, 0.82 + r(), (r() - 0.5) * 0.6)
    }
  }

  function windowPane(x, y, z, w, h, angle, near, lit) {
    const s = Math.sin(angle),
      c = Math.cos(angle)
    function part(a, b, offset, width, height, depth, color, m = boxMaterial, k = 1) {
      box(x + c * a + s * offset, y + b, z - s * a + c * offset, width, height, depth, color, m, 0, angle, 0, k)
    }
    const ink = choose([0x36373a, 0x534839, 0x313339])
    part(0, 0, 0.045, w + 0.13, h + 0.127, 0.115, ink)
    const tint = lit
      ? choose([0xffcb81, 0xffdfa5, 0xffb46a, 0xffead2, 0xb6d6f1])
      : choose([0x29344a, 0x182336, 0x314056])
    const k = lit ? 0.37 + 1.15 * r() : 0.47 + r() * 0.5
    part(0, 0, 0.108, w, h, 0.015, tint, curtainMat, k)
    part(0, 0, 0.14, 0.043, h, 0.067, ink)
    if (!near) return
    part(0, 0.5 * h + 0.099, 0.175, w + 0.34, 0.069, 0.38, 0x373d45, roof)
    part(0, -h * 0.5 - 0.065, 0.131, w + 0.24, 0.057, 0.269, 0x4c4944)
    part(0, 0.095 * h, 0.122, w, 0.024, 0.038, ink)
    if (lit) part(0, 0.39 * h, 0.125, w, 0.057, 0.02, ink)
    if (!lit && r() < 0.4) for (let j = -5; j <= 5; j++) part(0, (j * h) / 11, 0.14, w, 0.078, 0.041, 0x534d47)
  }

  function yard(x, z, yaw, w, d, h) {
    axis(x, 0, z, yaw)
    const face = d * 0.5
    box(0, 0.023, face + 1.64, w + 0.62, 0.044, 3.72, 0x67696b, siding)
    box(0.03, 0.137, face + 0.43, 1.67, 0.27, 1.14, 0x686663)
    box(0.03, 0.083, face + 1.12, 1.83, 0.16, 0.31, 0x7b7a74)
    for (const s of [-1, 1]) {
      const far = s * (w * 0.5 - 0.48)
      box(far, 0.61, face + 0.182, 0.49, 0.36, 0.25, 0x777975)
      box(far, 0.65, face + 0.32, 0.42, 0.16, 0.043, 0x414146)
      box(far, 0.57, face + 0.349, 0.12, 0.027, 0.018, 0x909699)
      box(far + 0.26, 0.97, face + 0.138, 0.037, 1.94, 0.046, 0x797872)
      box(far + 0.26, 1.92, face + 0.1, 0.12, 0.181, 0.136, 0x8d9093)
      const e = s * (1.24 + orn() * 0.25)
      if (orn() < 0.62) {
        box(e, 0.415, face + 0.38, 0.82, 0.623, 0.392, 0x9a9893)
        for (let l = -6; l <= 6; l++)
          box(e - 0.082, 0.416 + l * 0.039, face + 0.58, 0.493, 0.017, 0.015, 0x313942)
        box(e + 0.242, 0.53, face + 0.58, 0.13, 0.044, 0.026, 0x454654)
        box(e + 0.245, 0.41, face + 0.58, 0.012, 0.533, 0.03, 0x616065)
        for (const t of [-1, 1]) box(e + t * 0.285, 0.068, face + 0.38, 0.099, 0.136, 0.343, 0x626260)
      }
      box(s * (w * 0.5 - 0.54), h * 0.68, face + 0.064, 0.117, 0.31, 0.091, 0x5a5b5d)
    }
    const a = orn() > 0.5 ? 1 : -1
    const gardenW = w * 0.29
    box(a * gardenW, 0.18, face + 2.63, 2.72, 0.35, 0.64, 0x50423e)
    for (let i = 0; i < 19; i++) {
      const b = 0.42 + 0.6 * orn()
      foliage(
        a * gardenW + orn() * 2.42 - 1.21,
        0.244 + b * 0.39,
        face + 2.63 + orn() * 0.25,
        b,
        b * 1.09,
        orn() * 1.7,
        treeMat,
        orn() < 0.67 ? 0x2a3837 : 0x535245,
        0.66 + orn() * 0.4
      )
    }
    for (let i = 0; i < 5; i++) {
      const x = -a * (1.22 + 0.373 * i)
      const h = 0.241 + 0.31 * orn()
      box(x, h * 0.5, face + 1.26, 0.294, h, 0.32, orn() > 0.5 ? 0x8d5a44 : 0xa49887)
      box(x, h, face + 1.26, 0.325, 0.051, 0.36, 0x605651)
      for (let j = 0; j < 2; j++) foliage(x, h + 0.16, face + 1.26, 0.46, 0.54, j * 1.5, treeMat, 0x3d523c, 0.9)
    }
    box(0.865, 1.94, face + 0.12, 2.43, 2.39, 0.016, 0xffbf75, halo, 0, 0, 0, 0.371)
    box(0.865, 0.048, face + 1.06, 2.6, 0.003, 2.19, 0xffba80, halo, 0, 0, 0, 0.25)
    if (orn() < 0.6) {
      box(-w * 0.5 + 0.76, h - 0.12, face + 0.41, 0.08, 1.14, 0.07, 0x545553)
      obj.position.set(-w * 0.5 + 0.76, h + 0.31, face + 0.451)
      obj.scale.set(0.518, 0.496, 1)
      obj.rotation.set(-0.571, 0, 0.07)
      place(dish, roof, 0xb0b0aa)
      box(-w * 0.5 + 0.76, h + 0.15, face + 0.59, 0.029, 0.036, 0.29, 0x37393a)
    }
  }
  function distantEnd(s) {
    axis(s * 98, 0, 18.4, (-s * Math.PI) / 2)
    box(-4.94, 2.89, 0, 0.167, 5.78, 0.167, 0x595c62)
    box(-2.97, 5.53, 0, 4.06, 0.137, 0.136, 0x5a5f65)
    box(-1.64, 5.3, 0.087, 1.49, 0.53, 0.18, 0x222730)
    for (let i = 0; i < 3; i++) {
      obj.position.set(-2.12 + 0.48 * i, 5.3, 0.196)
      obj.scale.set(0.316, 0.316, 1)
      obj.rotation.set(0, 0, 0)
      const lit = s === 1 ? i === 2 : i === 0
      place(dish, glow, lit ? (i === 2 ? 0xfe260c : 0x29ebba) : 0x161c25, lit ? 8 : 1)
    }
    for (let i = 0; i < 17; i++) {
      const z = -45 - orn() * 19,
        x = (orn() - 0.5) * 48
      box(x, 1.76, z, 6.1 + 5 * orn(), 5 + orn() * 4, 9, 0x555969)
      for (let k = -1; k < 2; k++)
        box(
          x + k * 2.43,
          3.28,
          z + 4.56,
          1.3,
          1.17,
          0.044,
          orn() < 0.18 ? 0xffbf78 : 0x293345,
          glow,
          0,
          0,
          0,
          0.37
        )
    }
    for (let i = 0; i < 4; i++) {
      const x = ((i % 2) - 1) * 7 + 3.5,
        z = 29 + i * 13
      box(x, 2.84, z, 0.098, 5.68, 0.098, 0x65676b)
      box(x, 5.68, z, 0.4, 0.17, 0.3, 0xffce8d, glow, 0, 0, 0, 6)
      box(x, 5.68, z + 0.19, 2.68, 2.42, 0.01, 0xffba67, halo, 0, 0, 0, 1.5)
    }
  }

  function house(x, z, yaw, near, stories = 2) {
    axis(x, 0, z, yaw)
    const w = 6.35 + 2.1 * r(),
      d = 6 + 2 * r(),
      h = stories * 2.72 + 0.32
    const wall = choose([0xcac4af, 0xcec9be, 0xd2cec6, 0x918b82, 0x666d77, 0xbeb7a4, 0xa69a8b])
    const tile = choose([0x383843, 0x232c3a, 0x544846, 0x273640, 0x323741])
    const wooden = choose([0x4b413b, 0x565252, 0x434447])
    const pitch = 0.25 + r() * 0.25
    const span = d / 2 + 0.46
    const edge = h + span * Math.tan(pitch)
    box(0, h / 2, 0, w, h, d, wall, siding, 0, 0, 0, near ? 0.74 : 0.61)
    box(0, 0.27, 0, w + 0.13, 0.54, d + 0.13, 0x797976)
    box(0, h - 0.118, 0, w + 0.14, 0.238, d + 0.14, wooden)
    for (const s of [-1, 1]) {
      const a = s * pitch
      box(0, (h + edge) * 0.5, s * span * 0.5, w + 1.04, 0.16, span / Math.cos(pitch) + 0.035, tile, roof, a)
      box(0, h - 0.06, s * span, w + 1.1, 0.19, 0.122, 0x303036)
      const count = near ? 17 : 6
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count
        box(0, edge + 0.064 - (edge - h) * t, s * span * t, w + 1.12, 0.073, 0.086, tile, roof, a)
      }
      obj.position.set(s * (w * 0.5 + 0.001), h, 0)
      obj.rotation.set(0, (s * Math.PI) / 2, 0)
      obj.scale.set(2 * span, edge - h, 1)
      place(gable, siding, wall, 0.72)
      if (near) {
        for (let k = -12; k <= 12; k++)
          box(
            (k * (w + 1)) / 24,
            (h + edge) * 0.5 + 0.091,
            s * span * 0.5,
            0.039,
            0.034,
            span / Math.cos(pitch),
            0x313844,
            roof,
            a
          )
        box(s * (w / 2 - 0.17), h / 2, d / 2 + 0.093, 0.073, h, 0.075, wooden)
        box(s * (w / 2 - 0.17), h - 0.21, d / 2 + 0.245, 0.073, 0.075, 0.371, wooden)
      }
    }
    box(0, edge + 0.113, 0, w + 1.15, 0.225, 0.25, tile, roof)
    for (let floor = 0; floor < stories; floor++) {
      for (const s of [-1, 1]) {
        windowPane(s * w * 0.264, 1.65 + floor * 2.72, d / 2, 1.78, 1.36, 0, near, r() < 0.42)
        if (near || r() < 0.38)
          windowPane(s * w * 0.5, 1.65 + floor * 2.72, 0, 1.3, 1.1, s * Math.PI * 0.5, near, r() < 0.28)
      }
    }
    box(0, 1.28, d * 0.5 + 0.062, 1.28, 2.25, 0.14, wooden)
    if (near) {
      for (let j = -4; j < 5; j++) box(0.122 * j, 1.4, d * 0.5 + 0.145, 0.025, 1.74, 0.038, 0x292932)
      box(0.41, 1.325, d * 0.5 + 0.185, 0.029, 0.418, 0.052, 0xa7a6a7)
      box(0, 2.5, d * 0.5 + 0.42, 2.147, 0.1, 1.08, tile, roof)
      box(0, 0.094, d * 0.5 + 0.51, 1.63, 0.19, 0.95, 0x939188)
      box(0.865, 1.94, d * 0.5 + 0.15, 0.124, 0.24, 0.137, 0xffd495, glow, 0, 0, 0, 2.25)
      if (stories > 1 && r() > 0.29) {
        box(0.35, 3.06, d * 0.5 + 0.45, w - 0.41, 0.22, 1.08, wall)
        box(0.35, 4.09, d * 0.5 + 0.93, w - 0.41, 0.078, 0.069, wooden)
        for (let j = -17; j <= 17; j++)
          box(0.35 + ((w - 0.5) * j) / 34, 3.58, d * 0.5 + 0.92, 0.035, 1, 0.044, wooden)
        for (const s of [-1, 1]) box(0.35 + s * (w - 0.75) * 0.5, 1.55, d * 0.5 + 0.84, 0.087, 3, 0.095, wooden)
      }
    }
    if (near) yard(x, z, yaw, w, d, h)
    if (r() > 0.28) {
      const a = -w * 0.24
      box(a, edge + 0.96, 0, 0.043, 2.32, 0.043, 0x30313a)
      box(a, edge + 2.02, 0, 1.61, 0.032, 0.042, 0x262732)
      for (let k = -3; k <= 3; k++) box(a + k * 0.21, edge + 2.02, 0, 0.021, 0.025, 0.68 + 0.045 * k, 0x272b35)
      box(a, edge + 1.5, 0, 0.9, 0.031, 0.046, 0x333440)
    }
  }
  function wall(x, z, yaw, w, h) {
    axis(x, 0, z, yaw)
    const patina = randomStream(1 + Math.floor((x + 42.37) * 147.5 + z * 963))
    const n = Math.floor(w / 0.404),
      m = Math.ceil(h / 0.2)
    box(0, h * 0.5, 0, w, h, 0.14, 0x454852)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const tint = (0.69 + 0.29 * r()) * (0.69 + 0.31 * Math.min(1, j * 0.61))
        box(
          ((i - (n - 1) * 0.5) * w) / n,
          ((j + 0.5) * h) / m,
          0,
          w / n - 0.007,
          h / m - 0.008,
          0.164,
          0x91908d,
          boxMaterial,
          0,
          0,
          0,
          tint
        )
      }
    box(0, h + 0.052, 0, w + 0.058, 0.105, 0.228, 0x66686b)
    for (let i = 0; i < w / 2.7; i++) {
      const b = 0.35 + patina() * 0.9,
        x = (patina() - 0.5) * (w - 0.86)
      obj.position.set(x, h + 0.19 - b * 0.5, 0.136)
      obj.rotation.set(0, 0, patina() * 0.11 - 0.055)
      obj.scale.set(0.58 * b + patina() * 0.44, b, 1)
      place(plane, ivyMat, patina() < 0.7 ? 0x31443c : 0x3d4031, 1.21)
    }
    for (let i = 0; i < Math.ceil(w * 2.3); i++) {
      const x = (r() - 0.5) * w,
        b = 0.45 + r() * 0.93
      foliage(
        x,
        h + 0.03,
        -0.41 - r() * 0.36,
        b * 1.42,
        b * 0.76,
        r() * 0.44,
        treeMat,
        choose([0x1d3036, 0x273635, 0x383727]),
        1.21
      )
    }
  }
  for (let j = -6; j <= 6; j++) {
    const x = j * 10.4
    house(x + r(), 33 + r() * 1.8, Math.PI, Math.abs(x) < 28, r() < 0.3 ? 1 : 2)
    if (Math.abs(j) >= 2)
      house(x + Math.sign(x) * 1.55 + r(), 5 - r() * 2.5, 0, Math.abs(j) < 4, r() < 0.33 ? 1 : 2)
    house(x - 1 + 2 * r(), -20 - r() * 6, 0, false, Math.abs(j) < 1 ? 1 : r() < 0.26 ? 1 : 2)
    if (Math.abs(x) < 28) {
      wall(x + 2.1, 25.66, Math.PI, 5.8, 1.1)
      wall(x - 4.1, 25.66, Math.PI, 1.82, 1.1)
      tree(x + 3.3, 27.08, 3.55 + r() * 3.15, r() < 0.27, true)
    }
  }
  for (const s of [-1, 1]) {
    distantEnd(s)
    for (let j = 0; j < 5; j++) {
      house(s * (21.38 + j * 11), -7.4, s > 0 ? -0.13 : 0.08, j < 2, r() < 0.18 ? 1 : 2)
      house(s * (76 + j * 12), 5, 0, false, 2)
      house(s * (74 + j * 12), 32, Math.PI, false, 2)
    }
    wall(s * 16.8, -0.74, s * -Math.PI * 0.5, 26, 1.18)
    for (let j = 0; j < 8; j++) {
      const z = -13 + j * 3.1
      tree(s * (17.6 + r()), z, 4 + r() * 5.8, r() < 0.57, j > 2)
    }
    for (let i = 0; i < 34; i++) tree(s * (21 + r() * 69), -14 + r() * 19, 4.5 + r() * 8.1, r() < 0.35)
    for (let i = 0; i < 40; i++) tree(s * (22 + r() * 84), 27 + r() * 14, 3.7 + r() * 11.25, r() < 0.48)
  }
  wall(0, -13.7, 0, 33.4, 1.17)
  for (let i = 0; i < 98; i++) {
    const x = r() * 130 - 65,
      z = -32 - 24 * r()
    tree(x, z, (Math.abs(x) < 8 ? 3 : 6) + 7 * r(), r() < 0.28)
  }
  for (let i = 0; i < 48; i++) tree(orn() * 61 - 31, 40 + 7 * orn(), 4.7 + 6 * orn(), orn() < 0.32)
  for (let j = -2; j <= 2; j++) {
    const x = j * 10.4
    axis(x - 1.03, 0, 25.665, Math.PI)
    box(0, 0.735, 0, 0.36, 1.47, 0.33, 0x636566)
    box(0, 1.424, 0, 0.399, 0.098, 0.379, 0x929593)
    box(0, 1.054, 0.207, 0.335, 0.254, 0.099, 0x474747)
    box(0, 1.112, 0.266, 0.271, 0.031, 0.033, 0x141922)
    box(0, 1.293, 0.172, 0.215, 0.102, 0.03, 0xc1b99d)
    for (let i = 0; i < 3; i++) box((i - 1) * 0.055, 1.295, 0.189, 0.026, 0.042, 0.006, 0x4c483f)
    for (let i = 0; i < 16; i++) {
      const k = orn(),
        t = 0.11 * k + 0.035
      foliage(-0.28 - 5.64 * orn(), 0.34 * t, 0.13, t * 1.28, t * 1.29, 0.5 * orn(), treeMat, 0x495248, 1.27)
    }
    for (let i = 0; i < 5; i++) {
      const a = 0.32 + i * 0.407
      box(a, 0.14, -1.82, 0.4, 0.065, 3.41, 0x8b8b8c)
      box(a, 0.086, -0.07, 0.397, 0.068, 0.22, 0x6a6964, boxMaterial, 0.41)
    }
    if (j % 2 === 0) {
      box(0.65, 0.64, -1.13, 1.62, 1.17, 0.036, 0x565557)
      for (let i = 0; i < 12; i++) box(0.65, 0.116 + 0.097 * i, -1.105, 1.62, 0.031, 0.049, 0x2f3032)
      for (let side of [-1, 1]) box(0.65 + side * 0.8, 0.693, -1.1, 0.083, 1.27, 0.064, 0x757578)
    }
  }
  for (const { g, m, mat, rgb } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, mat.length)
    mesh.name = m === treeMat || m === sugiMat ? 'Garden canopy' : 'Neighbourhood'
    for (let i = 0; i < mat.length; i++) {
      mesh.setMatrixAt(i, mat[i])
      mesh.setColorAt(i, rgb[i])
    }
    mesh.userData.town = true
    if (m === halo) mesh.renderOrder = 3
    mesh.matrixAutoUpdate = false
    group.add(mesh)
  }
  return { group }
}
