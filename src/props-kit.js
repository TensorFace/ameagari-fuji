import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const PI = Math.PI,
  TAU = PI * 2,
  HALF = PI / 2
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const sample = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i))
export const light = (c, power = 1) => new T.Color(c).multiplyScalar(power)
export const v3 = (p) => new T.Vector3(...p)
export const mix3 = (a, b, t) => a.map((c, i) => lerp(c, b[i], t))
export function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export function canvasMap(w, h, draw) {
  const cvs = document.createElement('canvas')
  cvs.width = w
  cvs.height = h
  draw(cvs.getContext('2d'), w, h)
  const map = new T.CanvasTexture(cvs)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

const colors = new Map()
function lin(col) {
  if (col?.isColor) return col
  if (!colors.has(col)) colors.set(col, new T.Color(col))
  return colors.get(col)
}
const unitBox = new T.BoxGeometry(),
  unitPlane = new T.PlaneGeometry()
const cylinders = new Map(),
  ellipsoids = new Map()
const plusY = new T.Vector3(0, 1, 0)

function material(type) {
  const shared = { vertexColors: true, side: T.DoubleSide }
  const pbr = (roughness, metalness, extra) =>
    new T.MeshStandardMaterial({ ...shared, roughness, metalness, ...extra })
  switch (type) {
    case 'paint':
      return new T.MeshPhysicalMaterial({
        ...shared,
        metalness: 0.36,
        roughness: 0.24,
        clearcoat: 1,
        clearcoatRoughness: 0.082,
        envMapIntensity: 1.25,
      })
    case 'glass':
      return pbr(0.095, 0.23, { transparent: true, opacity: 0.51, depthWrite: false, envMapIntensity: 1.65 })
    case 'mirror':
      return pbr(0.065, 0.95, { envMapIntensity: 1.32 })
    case 'steel':
      return pbr(0.33, 0.75)
    case 'rubber':
      return pbr(0.83, 0.025)
    case 'enamel':
      return pbr(0.29, 0.22)
    case 'zinc':
      return pbr(0.57, 0.39)
    case 'matte':
      return pbr(0.87, 0.008)
    case 'glow':
      return new T.MeshBasicMaterial(shared)
    default:
      throw new Error('Unknown prop surface ' + type)
  }
}

// Pretransform static parts directly into indexed vertex streams, one draw per surface.
export function createWorkshop(scene, name) {
  const buffers = new Map(),
    catalog = new Map()
  let frame = new T.Matrix4()
  const origin = [0, 0, 0],
    unit = [1, 1, 1]
  const p = new T.Vector3(),
    n = new T.Vector3()
  function localMatrix(pos, rot, scale) {
    const q = rot.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot))
    return new T.Matrix4().compose(v3(pos), q, v3(scale))
  }
  function at(pos, rot, fn) {
    const old = frame
    frame = frame.clone().multiply(localMatrix(pos, rot, unit))
    try {
      fn()
    } finally {
      frame = old
    }
  }
  function put(g, type, color, pos = origin, rot = origin, scale = unit, crop) {
    if (!buffers.has(type)) buffers.set(type, { p: [], n: [], c: [], uv: [], i: [] })
    const b = buffers.get(type),
      offset = b.p.length / 3,
      a = g.attributes
    const matrix = frame.clone().multiply(localMatrix(pos, rot, scale))
    const normal = new T.Matrix3().getNormalMatrix(matrix)
    const shade = typeof color === 'function',
      base = shade ? null : lin(color)
    for (let i = 0; i < a.position.count; i++) {
      p.fromBufferAttribute(a.position, i).applyMatrix4(matrix)
      n.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal)
      b.p.push(p.x, p.y, p.z)
      b.n.push(n.x, n.y, n.z)
      const uv = a.uv
      const u = uv ? uv.getX(i) : 0,
        v = uv ? uv.getY(i) : 0
      const c = shade ? lin(color(u, v, i, p, n)) : base
      b.c.push(c.r, c.g, c.b)
      if (crop) b.uv.push(crop[0] + u * crop[2], crop[1] + v * crop[3])
      else b.uv.push(u, v)
    }
    if (g.index) for (const i of g.index.array) b.i.push(i + offset)
    else for (let i = 0; i < a.position.count; i++) b.i.push(i + offset)
  }
  function box(pos, size, c, m = 'matte', r = 0, rot = origin) {
    if (r > 0 && Math.max(...size) > 0.083) put(new RoundedBoxGeometry(...size, 1, r), m, c, pos, rot)
    else put(unitBox, m, c, pos, rot, size)
  }
  function oval(pos, radii, c, m = 'enamel', rot = origin, segments = 16) {
    if (Math.max(...radii) < 0.018) {
      box(
        pos,
        radii.map((n) => n * 1.73),
        c,
        m,
        0,
        rot
      )
      return
    }
    if (!ellipsoids.has(segments))
      ellipsoids.set(segments, new T.SphereGeometry(1, segments, Math.max(5, segments >> 1)))
    put(ellipsoids.get(segments), m, c, pos, rot, radii)
  }
  function rod(a, b, r, c, m = 'zinc', sides = 8, tip = r, open = false) {
    const dir = v3(b).sub(v3(a)),
      len = dir.length()
    if (len < 1e-7) return
    const ratio = tip / r,
      key = [ratio, sides, open].join('/')
    if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(ratio, 1, 1, sides, 1, open))
    put(
      cylinders.get(key),
      m,
      c,
      mix3(a, b, 0.5),
      new T.Quaternion().setFromUnitVectors(plusY, dir.normalize()),
      [r, len, r]
    )
  }
  function path(points, r, c, m = 'zinc', segments = 0, sides = 5, closed = false) {
    if (points.length === 2) return rod(points[0], points[1], r, c, m, sides, r, true)
    const curve = new T.CatmullRomCurve3(points.map(v3), closed, 'centripetal')
    put(new T.TubeGeometry(curve, segments || points.length * 2, r, sides, closed), m, c)
  }
  function ring(pos, r, tube, c, m = 'steel', rot = origin, segments = 28, sides = 6) {
    put(new T.TorusGeometry(r, tube, sides, segments), m, c, pos, rot)
  }
  function patch(nu, nv, fn, c, m = 'paint', crop, reverse = false) {
    const pts = [],
      uv = [],
      idx = []
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const u = i / nu,
          v = j / nv
        pts.push(...fn(u, v))
        uv.push(u, v)
        if (i === nu || j === nv) continue
        const k = j * (nu + 1) + i,
          k2 = k + nu + 1
        if (reverse) idx.push(k, k2, k + 1, k + 1, k2, k2 + 1)
        else idx.push(k, k + 1, k2, k + 1, k2 + 1, k2)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    put(g, m, c, origin, origin, unit, crop)
  }
  function texture(map, unlit = false, params = {}) {
    const settings = { map, vertexColors: true, side: T.DoubleSide, ...params }
    return unlit
      ? new T.MeshBasicMaterial(settings)
      : new T.MeshStandardMaterial({ roughness: 0.67, metalness: 0.035, ...settings })
  }
  function face(pos, w, h, m, c = 0xffffff, rot = origin, crop) {
    put(unitPlane, m, c, pos, rot, [w, h, 1], crop)
  }
  function finish() {
    const group = new T.Group()
    group.name = name
    for (const [type, b] of buffers) {
      const g = new T.BufferGeometry()
      for (const [key, values, size] of [
        ['position', b.p, 3],
        ['normal', b.n, 3],
        ['color', b.c, 3],
        ['uv', b.uv, 2],
      ]) {
        if (key === 'uv' && !type.isMaterial) continue
        g.setAttribute(key, new T.Float32BufferAttribute(values, size))
      }
      g.setIndex(b.i)
      if (!type.isMaterial && !catalog.has(type)) catalog.set(type, material(type))
      const mat = type.isMaterial ? type : catalog.get(type)
      const mesh = new T.Mesh(g, mat)
      mesh.name = name + ' / ' + (type.isMaterial ? type.name || 'printed' : type)
      mesh.receiveShadow = !mat.isMeshBasicMaterial
      mesh.castShadow = !mat.transparent && !mat.isMeshBasicMaterial
      group.add(mesh)
    }
    scene.add(group)
    buffers.clear()
    return group
  }
  return { at, put, box, oval, rod, path, ring, patch, texture, face, finish }
}
