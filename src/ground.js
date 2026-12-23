import * as T from 'three'
import { groundMaterial } from './groundShader.js'
import { covers, makeConcrete, makeManhole } from './groundTextures.js'

const clamp01 = (n) => Math.max(0, Math.min(1, n))
const ramp = (x, farSide) =>
  0.12 * (farSide ? clamp01((Math.abs(x + 10) - 2.05) / 0.92) : clamp01((Math.abs(x) - 14.2) / 1.52))

export function groundHeight(x, z) {
  if (z >= 13 && z < 14.8) return ramp(x, false)
  if (z >= 22 && z <= 24.5) return ramp(x, true)
  return 0
}

function pavingGeometry() {
  const pos = [],
    type = [],
    index = []
  function face(a, b, c, d, t) {
    const n = pos.length / 3
    pos.push(...a, ...b, ...c, ...d)
    type.push(t, t, t, t)
    index.push(n, n + 1, n + 2, n + 2, n + 3, n)
  }
  function slab(x0, x1, z0, z1, t, h0 = 0, h1 = 0) {
    face([x0, h0, z0], [x0, h0, z1], [x1, h1, z1], [x1, h1, z0], t)
  }
  function sidewalk(xs, far) {
    const [z0, z1] = far ? [22, 24.5] : [13, 14.8]
    for (let i = 1; i < xs.length; i++) {
      const a = xs[i - 1],
        b = xs[i],
        h0 = ramp(a, far),
        h1 = ramp(b, far)
      const apron = !far && h0 + h1 === 0
      slab(a, b, z0, z0 + 0.158, apron ? 0 : 3, h0, h1)
      slab(a, b, z0 + 0.158, z1 - 0.142, apron ? 0 : 2, h0, h1)
      slab(a, b, z1 - 0.142, z1, 3, h0, h1)
      if (h0 + h1 > 0) {
        face([a, 0, z0], [a, h0, z0], [b, h1, z0], [b, 0, z0], 4)
        face([a, 0, z1], [b, 0, z1], [b, h1, z1], [a, h0, z1], 4)
      }
    }
  }
  slab(-180, 180, -160, 13, 0)
  sidewalk([-180, -15.72, -14.2, 14.2, 15.72, 180], false)
  slab(-180, 180, 14.8, 15.05, 5)
  slab(-180, 180, 15.05, 21.75, 1)
  slab(-180, 180, 21.75, 22, 5)
  sidewalk([-180, -12.97, -12.05, -7.95, -7.03, 180], true)
  slab(-180, 180, 24.5, 175, 0)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('surface', new T.Float32BufferAttribute(type, 1))
  geo.setIndex(index)
  return geo
}

function bumperGeometry() {
  const p = [],
    uv = []
  function bevel(y, x, z, a) {
    return [
      [x - a, y, z],
      [x, y, z - a],
      [x, y, -z + a],
      [x - a, y, -z],
      [-x + a, y, -z],
      [-x, y, -z + a],
      [-x, y, z - a],
      [-x + a, y, z],
    ]
  }
  const ring = [
    bevel(0.002, 0.279, 0.085, 0.014),
    bevel(0.011, 0.285, 0.09, 0.015),
    bevel(0.107, 0.253, 0.058, 0.016),
    bevel(0.115, 0.243, 0.05, 0.013),
  ]
  for (let j = 1; j < ring.length; j++) {
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8
      const a = ring[j - 1][i],
        b = ring[j - 1][k],
        c = ring[j][k],
        d = ring[j][i]
      p.push(...a, ...b, ...d, ...b, ...c, ...d)
      const l = Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.58
      const u = a[1] / 0.115,
        v = c[1] / 0.115
      uv.push(0, u, l, u, 0, v, l, u, l, v, 0, v)
    }
  }
  const top = ring[3]
  for (let i = 0; i < 8; i++) {
    const a = top[i],
      b = top[(i + 1) % 8]
    p.push(...a, ...b, 0, 0.115, 0)
    uv.push(0.5 + a[0] * 1.94, 0.5 - a[2] * 3, 0.5 + b[0] * 1.94, 0.5 - b[2] * 3, 0.5, 0.5)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

function groundFurniture(scene) {
  let seed = 830354
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const stone = makeConcrete()
  const concrete = new T.MeshStandardMaterial({
    map: stone,
    roughness: 0.83,
    metalness: 0.015,
    side: T.DoubleSide,
  })
  const zinc = new T.MeshStandardMaterial({ color: 0x807d76, metalness: 0.74, roughness: 0.36 })
  const charcoal = new T.MeshStandardMaterial({ color: 0x191921, metalness: 0.33, roughness: 0.67 })
  const amber = new T.MeshStandardMaterial({
    color: 0xffb730,
    emissive: 0xffab22,
    emissiveIntensity: 0.19,
    roughness: 0.255,
    metalness: 0.13,
  })
  const yellow = new T.MeshStandardMaterial({
    color: 0xe1b551,
    roughness: 0.64,
    emissive: 0xe29d21,
    emissiveIntensity: 0.037,
  })
  const iron = makeManhole()
  const casting = new T.MeshStandardMaterial({
    map: iron,
    bumpMap: iron,
    bumpScale: 0.009,
    metalness: 0.53,
    roughness: 0.4,
  })
  const leaves = new T.MeshStandardMaterial({ color: 0xad672d, roughness: 0.65, side: T.DoubleSide })
  const batches = new Map(),
    cursor = new T.Object3D()
  const cube = new T.BoxGeometry(1, 1, 1)
  const round = new T.CylinderGeometry(1, 1, 1, 8)
  const stud = new T.CylinderGeometry(0.72, 1, 1, 6)
  stud.setDrawRange(0, 6 * 9)
  const disc = new T.CircleGeometry(1, 52)
  const lip = new T.TorusGeometry(1, 0.014, 5, 48)
  const leaf = new T.BufferGeometry()
  leaf.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.5, 0, 0, -0.17, 0.55, -0.43, 0.2, 0.24, -0.45, 0.5, 0, 0, 0.13, 0.41, 0.49, -0.24, 0.63, 0.33, 0,
        0.89, 0,
      ],
      3
    )
  )
  leaf.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6])
  leaf.computeVertexNormals()
  const block = bumperGeometry()
  function add(g, m, x, y, z, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0, shade = 1) {
    const k = g.id + '-' + m.id
    if (!batches.has(k)) batches.set(k, { g, m, matrices: [], shades: [] })
    const batch = batches.get(k)
    cursor.position.set(x, y, z)
    cursor.rotation.set(rx, ry, rz)
    cursor.scale.set(w, h, d)
    cursor.updateMatrix()
    batch.matrices.push(cursor.matrix.clone())
    batch.shades.push(shade)
  }
  for (const bay of [-10.5, -7.5, -4.5, 4.5, 7.5, 10.5]) {
    for (const sign of [-1, 1]) {
      const x = bay + 0.69 * sign,
        z = 2.85
      add(block, concrete, x, 0, z, 1, 1, 1, 0, 0, 0, 0.77 + 0.22 * rand())
      add(cube, charcoal, x, 0.004, z, 0.57, 0.007, 0.177)
      add(cube, charcoal, x, 0.063, z + 0.074, 0.188, 0.046, 0.009, -0.325)
      add(cube, amber, x, 0.064, z + 0.079, 0.169, 0.029, 0.007, -0.325)
      for (const side of [-1, 1]) {
        add(round, charcoal, x + 0.17 * side, 0.115, z, 0.0175, 0.002, 0.0175)
        add(round, zinc, x + 0.17 * side, 0.117, z, 0.0104, 0.007, 0.0104)
        add(cube, zinc, x + 0.081 * side, 0.064, z + 0.084, 0.004, 0.011, 0.004, -0.325)
      }
    }
  }
  for (const [x, z, r] of covers) {
    add(disc, charcoal, x, 0.003, z, r + 0.033, r + 0.033, 1, -Math.PI / 2)
    add(disc, zinc, x, 0.005, z, r + 0.012, r + 0.012, 1, -Math.PI / 2)
    add(disc, casting, x, 0.008, z, r, r, 1, -Math.PI / 2, 0, rand() * 1.2 - 0.6)
    add(lip, zinc, x, 0.008, z, r + 0.005, r + 0.005, r, -Math.PI / 2)
  }
  // Drain inlets have a recessed frame, bearing bars, transverse ties and corner fixings.
  function grate(x, z, turned = false) {
    function part(g, m, u, y, v, w, h, d, shade = 1) {
      add(
        g,
        m,
        x + (turned ? v : u),
        y,
        z + (turned ? u : v),
        turned ? d : w,
        h,
        turned ? w : d,
        0,
        0,
        0,
        shade
      )
    }
    part(cube, charcoal, 0, 0.002, 0, 0.715, 0.006, 0.207)
    for (const s of [-1, 1]) {
      part(cube, zinc, 0, 0.007, s * 0.101, 0.716, 0.008, 0.014)
      part(cube, zinc, s * 0.346, 0.007, 0, 0.023, 0.009, 0.21)
      part(cube, zinc, 0, 0.005, s * 0.037, 0.687, 0.009, 0.006)
      for (const t of [-1, 1]) part(round, charcoal, s * 0.346, 0.012, t * 0.072, 0.006, 0.004, 0.006)
    }
    for (let i = -12; i <= 12; i++)
      part(cube, zinc, i * 0.0264, 0.008, 0, 0.008, 0.008, 0.194, 0.58 + 0.42 * rand())
    for (let i = 0; i < 7; i++) {
      const a = (rand() - 0.5) * 1.37,
        b = (rand() - 0.5) * 0.259
      const u = x + (turned ? b : a),
        v = z + (turned ? a : b)
      add(
        leaf,
        leaves,
        u,
        Math.abs(a) < 0.349 ? 0.012 : 0.001,
        v,
        0.029 + rand() * 0.055,
        0.006,
        0.013 + rand() * 0.033,
        0,
        rand() * 3.14,
        0,
        0.19 + rand() * 0.77
      )
    }
  }
  for (const z of [14.927, 21.877]) {
    for (let j = -6; j <= 6; j++) {
      const x = j * 4.24 + (z > 20 ? -0.86 : 1.64)
      grate(x, z)
    }
  }
  for (const s of [-1, 1]) for (const z of [-8.66, -2.15, 5.02, 11.42]) grate(s * 16.355, z, true)
  for (let i = -2; i <= 2; i++) {
    grate(i * 10.4 - 2.14, 25.212)
    grate(i * 7.3, -13.282)
  }
  for (const z of [14.19, 14.49, 22.31, 22.61]) {
    for (let j = 0; j < 12; j++) {
      const x = -11.65 + j * 0.3
      const tint = 0.65 + rand() * 0.27
      add(cube, yellow, x, 0.005, z, 0.295, 0.012, 0.295, 0, 0, 0, tint)
      for (let u = -2; u <= 2; u++)
        for (let v = -2; v <= 2; v++)
          add(stud, yellow, x + u * 0.056, 0.014, z + v * 0.056, 0.012, 0.006, 0.012, 0, 0, 0, tint + 0.065)
    }
  }
  for (const b of batches.values()) {
    const mesh = new T.InstancedMesh(b.g, b.m, b.matrices.length)
    const shade = new T.Color()
    b.matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, shade.setScalar(b.shades[i]))
    })
    mesh.receiveShadow = true
    mesh.name = 'Street hardware'
    mesh.userData.noMirror = b.g !== block && b.m !== amber
    scene.add(mesh)
  }
}

export function buildGround(scene, ctx) {
  const mat = groundMaterial(ctx.reflection)
  const mesh = new T.Mesh(pavingGeometry(), mat)
  mesh.userData.noMirror = true
  mesh.name = 'Rain-wet carriageway and parking apron'
  scene.add(mesh)
  groundFurniture(scene)
  return mesh
}
