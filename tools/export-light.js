import * as T from 'three'
import { buildDistance } from '../src/distance.js'
import { buildStore } from '../src/store.js'
import { buildProps } from '../src/props.js'
import { buildTown } from '../src/town.js'

function exportScene() {
  const renderer = new T.WebGLRenderer()
  const distant = buildDistance()
  const scene = new T.Scene()
  buildStore(scene, {})
  buildProps(scene, {})
  buildTown(scene)
  scene.updateMatrixWorld(true)
  const target = new T.WebGLCubeRenderTarget(64, { type: T.HalfFloatType })
  const capture = new T.CubeCamera(4, 34000, target)
  capture.update(renderer, distant.scene)
  const sky = new Float32Array(64 * 64 * 3 * 6)
  const face = new Uint16Array(64 * 64 * 4)
  for (let i = 0; i < 6; i++) {
    renderer.readRenderTargetPixels(target, 0, 0, 64, 64, face, i)
    for (let k = 0; k < 4096; k++)
      for (let c = 0; c < 3; c++) sky[(i * 4096 + k) * 3 + c] = T.DataUtils.fromHalfFloat(face[k * 4 + c])
  }
  const packed = [],
    textures = new Map()
  function texture(m) {
    if (!m?.image?.width) return
    if (!textures.has(m)) {
      const cvs = document.createElement('canvas')
      cvs.width = cvs.height = 128
      const g = cvs.getContext('2d')
      g.drawImage(m.image, 0, 0, 128, 128)
      textures.set(m, g.getImageData(0, 0, 128, 128).data)
    }
    return textures.get(m)
  }
  const view = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
  const mat = new T.Matrix4(),
    tone = new T.Color(),
    base = new T.Color(),
    texel = new T.Color(),
    emit = new T.Color()
  const range = (v) => Math.max(0, Math.min(127, Math.floor(v * 128)))
  const idx = [0, 0, 0]
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.material.transparent || o.material.alphaTest > 0 || o.name === 'Garden canopy') return
    const g = o.geometry,
      m = o.material,
      p = g.attributes.position,
      c = g.attributes.color,
      uv = g.attributes.uv
    const tex = texture(m.map)
    const end = g.index ? g.index.count : p.count
    for (let inst = 0; inst < (o.count ?? 1); inst++) {
      base.copy(m.color)
      if (o.isInstancedMesh) {
        o.getMatrixAt(inst, mat)
        mat.premultiply(o.matrixWorld)
        if (o.instanceColor) {
          o.getColorAt(inst, tone)
          base.multiply(tone)
        }
        const me = mat.elements
        if (Math.abs(me[12]) > 34 || me[14] > 38 || me[14] < -36) continue
      } else mat.copy(o.matrixWorld)
      const area = new T.Vector3(),
        side = new T.Vector3()
      for (let j = 0; j < end; j += 3) {
        for (let k = 0; k < 3; k++) {
          const id = (idx[k] = g.index ? g.index.getX(j + k) : j + k)
          view[k].fromBufferAttribute(p, id).applyMatrix4(mat)
        }
        const [a, b, d] = view
        const size = area.subVectors(b, a).cross(side.subVectors(d, a)).length()
        if (size < 0.0001 && !m.isMeshBasicMaterial) continue
        tone.copy(base)
        if (c) tone.multiply(texel.fromBufferAttribute(c, idx[0]))
        if (tex && uv) {
          let u = 0,
            v = 0
          for (let i of idx) {
            u += uv.getX(i) / 3
            v += uv.getY(i) / 3
          }
          const i = (range(u % 1) + 128 * range(1 - (v % 1))) * 4
          texel.setRGB(tex[i] / 255, tex[i + 1] / 255, tex[i + 2] / 255, T.SRGBColorSpace)
          tone.multiply(texel)
        }
        emit.setRGB(0, 0, 0)
        if (m.isMeshBasicMaterial) {
          const k =
            a.y > 2.95 && a.y < 3.18 && a.z < 0.02
              ? 5.8
              : a.y > 3.0 && a.y < 3.23 && a.z > 0.1
                ? 8
                : a.y > 3.23 && a.y < 4.4 && a.z > 1.5
                  ? 1.45
                  : 1.6
          emit.copy(tone).multiplyScalar(k)
          tone.setRGB(0.07, 0.07, 0.07)
        } else {
          if (m.emissiveIntensity > 0) emit.copy(m.emissive).multiplyScalar(m.emissiveIntensity)
          tone.multiplyScalar(1 - 0.55 * m.metalness)
        }
        packed.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z, tone.r, tone.g, tone.b, emit.r, emit.g, emit.b)
      }
    }
  })
  packed.push(
    -120,
    0,
    -100,
    120,
    0,
    -100,
    -120,
    0,
    100,
    0.106,
    0.105,
    0.12,
    0,
    0,
    0,
    -120,
    0,
    100,
    120,
    0,
    -100,
    120,
    0,
    100,
    0.106,
    0.105,
    0.12,
    0,
    0,
    0
  )
  const final = new Float32Array(sky.length + packed.length)
  final.set(sky)
  final.set(packed, sky.length)
  const bytes = new Uint8Array(final.buffer)
  window.readBlock = (offset, size) => {
    const end = Math.min(bytes.length, offset + size)
    let s = ''
    for (let j = offset; j < end; j += 24576)
      s += String.fromCharCode(...bytes.subarray(j, Math.min(j + 24576, end)))
    return btoa(s)
  }
  window.bytes = bytes.length
}
try {
  exportScene()
} catch (e) {
  console.error(e.stack)
  window.failed = true
}
