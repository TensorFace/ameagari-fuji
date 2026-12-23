import * as T from 'three'
import { buildDistance } from './distance.js'
import { buildStore } from './store.js'
import { buildGround } from './ground.js'
import { buildProps } from './props.js'
import { lens } from './lens.js'
import { buildTown } from './town.js'
import { illuminate } from './light.js'

export function makeMirror() {
  const rt = new T.WebGLRenderTarget(256, 128, {
    type: T.HalfFloatType,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  const mirror = new T.PerspectiveCamera()
  const bias = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  const forward = new T.Vector3(),
    up = new T.Vector3()
  const reflection = {
    map: { value: rt.texture },
    matrix: { value: new T.Matrix4() },
    size: { value: new T.Vector2() },
  }
  function aim(source) {
    mirror.position.copy(source.position)
    mirror.position.y *= -1
    source.getWorldDirection(forward)
    forward.y *= -1
    up.set(0, 1, 0).applyQuaternion(source.quaternion)
    up.y *= -1
    mirror.up.copy(up)
    mirror.lookAt(forward.add(mirror.position))
    mirror.fov = T.MathUtils.radToDeg(2 * Math.atan(1.12 * Math.tan(T.MathUtils.degToRad(source.fov * 0.5))))
    mirror.aspect = source.aspect
    mirror.near = 0.06
    mirror.far = 240
    mirror.updateProjectionMatrix()
    mirror.updateMatrixWorld(true)
    reflection.matrix.value.copy(bias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
  }
  function resize(w, h) {
    rt.setSize(w, h)
    reflection.size.value.set(w, h)
  }
  return { rt, mirror, reflection, aim, resize }
}

function captureSurroundings(renderer, distance, scene, omit) {
  renderer.autoClear = true
  const skyRT = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType })
  const skyCamera = new T.CubeCamera(5, 34000, skyRT)
  skyCamera.position.set(0, 1.62, 6)
  skyCamera.update(renderer, distance.scene)
  const generator = new T.PMREMGenerator(renderer)
  const env = generator.fromCubemap(skyRT.texture)
  scene.environment = env.texture
  scene.environmentIntensity = 0.52
  scene.background = skyRT.texture
  for (const obj of omit) obj.visible = false
  const proxyFloor = new T.Mesh(new T.PlaneGeometry(500, 500), new T.MeshBasicMaterial({ color: 0x323647 }))
  proxyFloor.rotation.x = -Math.PI / 2
  scene.add(proxyFloor)
  const probes = []
  const localRT = new T.WebGLCubeRenderTarget(192, { type: T.HalfFloatType })
  const capture = new T.CubeCamera(0.08, 240, localRT)
  for (const [label, x, y, z] of [
    ['Kei', -7.5, 1.19, 4.4],
    ['Coupe', 7.5, 1.06, 4.55],
  ]) {
    const vehicle = scene.getObjectByName(label)
    if (!vehicle) continue
    vehicle.visible = false
    capture.position.set(x, y, z)
    capture.update(renderer, scene)
    vehicle.visible = true
    const reflection = generator.fromCubemap(localRT.texture)
    probes.push(reflection)
    vehicle.traverse((o) => {
      if (!o.material?.isMeshStandardMaterial) return
      o.material.envMap = reflection.texture
      o.material.envMapIntensity *= 0.82
      o.material.needsUpdate = true
    })
  }
  const glass = scene.getObjectByName('AOBA / glass')?.material
  if (glass) {
    capture.position.set(0, 1.55, 0.218)
    capture.update(renderer, scene)
    const probe = generator.fromCubemap(localRT.texture)
    probes.push(probe)
    glass.envMap = probe.texture
    glass.envMapIntensity = 3.4
    glass.needsUpdate = true
  }
  const roadGlass = scene.getObjectByName('Roadside hardware / mirror')?.material
  if (roadGlass) {
    capture.position.set(-13.23, 2.83, 10.07)
    capture.update(renderer, scene)
    const probe = generator.fromCubemap(localRT.texture)
    probes.push(probe)
    roadGlass.envMap = probe.texture
    roadGlass.envMapIntensity = 1.18
    roadGlass.needsUpdate = true
  }
  localRT.dispose()
  proxyFloor.geometry.dispose()
  proxyFloor.material.dispose()
  scene.remove(proxyFloor)
  for (const obj of omit) obj.visible = true
  scene.background = null
  generator.dispose()
  renderer.autoClear = false
  return { skyRT, env, probes }
}

export async function makeWorld(renderer, stage = async () => {}) {
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0x748dab, 0.0056)
  const camera = new T.PerspectiveCamera(49, innerWidth / innerHeight, 0.047, 245)
  camera.position.set(3, 1.72, 23)
  camera.rotation.set(0.073, 0.109, 0, 'YXZ')
  const distance = buildDistance()
  await stage('Building the rain-soaked street', 0.29)
  const planar = makeMirror(),
    ctx = { reflection: planar.reflection }
  const ground = buildGround(scene, ctx)
  const town = buildTown(scene)
  await stage('Lighting the shop and street', 0.53)
  const store = buildStore(scene, ctx)
  const props = buildProps(scene, ctx)
  const lighting = illuminate(scene, props, ground)
  const omit = []
  scene.traverse((obj) => {
    if (obj.userData.noMirror) omit.push(obj)
  })
  await stage('Capturing reflections', 0.78)
  const probes = captureSurroundings(renderer, distance, scene, omit)
  const fx = lens(renderer)
  const gl = renderer.getContext()
  const counts = (format) => gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) || []
  const colorSamples = counts(gl.RGBA16F)
  const depthSamples = counts(gl.DEPTH_COMPONENT24)
  const supported = [4, 2].filter((n) => colorSamples.includes(n) && depthSamples.includes(n))
  const colliders = [...store.colliders, ...props.colliders, ...(town?.colliders || [])]
  function resize(w, h, scale = 1, samples = 4, mirrorScale = 0.66) {
    const a = Math.max(1, Math.floor(w * scale)),
      b = Math.max(1, Math.floor(h * scale))
    renderer.setSize(a, b, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    fx.resize(a, b, supported.find((n) => n <= samples) ?? 0)
    planar.resize(Math.max(160, Math.round(a * mirrorScale)), Math.max(140, Math.round(b * mirrorScale)))
  }
  let frame = 0,
    stepCursor = 0
  function footfall(x, z, t) {
    const steps = ground.material.uniforms.steps.value
    steps[stepCursor].set(x, z, t)
    stepCursor = (stepCursor + 1) % steps.length
  }
  function draw(rt, source) {
    renderer.setRenderTarget(rt)
    renderer.clear()
    distance.render(renderer, source)
    renderer.clearDepth()
    renderer.render(scene, source)
  }
  function render(t, dt) {
    renderer.info.reset()
    distance.clock.value = t
    ground.material.uniforms.seconds.value = t
    store.update(camera.position, dt)
    props.update?.(t, dt)
    const inside = camera.position.z < -0.3 && Math.abs(camera.position.x) < 9.98
    if (!inside || frame % 3 === 0) {
      planar.aim(camera)
      for (const obj of omit) obj.visible = false
      draw(planar.rt, planar.mirror)
      for (const obj of omit) obj.visible = true
    }
    draw(fx.hdr, camera)
    fx.develop(t, dt, camera)
    frame++
  }
  return {
    renderer,
    camera,
    scene,
    distance,
    planar,
    fx,
    probes,
    colliders,
    store,
    props,
    lighting,
    render,
    resize,
    footfall,
  }
}
