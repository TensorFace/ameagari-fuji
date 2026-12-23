import * as T from 'three'
import {
  cladding,
  creviceShadow,
  fascia,
  floorPrint,
  glassWeathering,
  lightbox,
  pavers,
  rubberMat,
} from './store-art.js'

const white = new T.Color(0xffffff)
const cache = new Map()
function pigment(value) {
  if (value && value.isColor) return value
  if (!cache.has(value)) cache.set(value, new T.Color(value))
  return cache.get(value)
}

export function storeMaterials(art, colliders) {
  function standard(roughness, metalness, bounce = 0, settings = {}) {
    const m = new T.MeshStandardMaterial({ roughness, metalness, vertexColors: true, ...settings })
    if (bounce > 0) {
      m.envMapIntensity = 0.45
      m.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n' +
            'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0,0.951,0.863) * ' +
            (bounce * (m.userData.bounceScale ?? 1)).toFixed(3) +
            ';'
        )
      }
      m.customProgramCacheKey = () => 'aoba-indirect-' + bounce + '-' + (m.userData.bounceScale ?? 1)
    }
    return m
  }
  function luminous(map = null, gain = 1) {
    return new T.MeshBasicMaterial({ vertexColors: true, map, color: white.clone().multiplyScalar(gain) })
  }
  const glass = standard(0.071, 0.32, 0, {
    color: 0x829fac,
    transparent: true,
    opacity: 0.108,
    envMapIntensity: 1.55,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
  })
  const residue = glassWeathering()
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.storeResidue = { value: residue }
    const environment = T.ShaderChunk.envmap_physical_pars_fragment.replace(
      'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
      `
      vec3 eye = cameraPosition - inverseTransformDirection(normalize(vViewPosition), viewMatrix) * length(vViewPosition);
      vec3 box = reflectVec.z > 0.0 ? vec3(18., 10., 10.8) : vec3(9.85, 3.12, 8.9);
      vec3 edge = vec3(sign(reflectVec.x) * box.x, reflectVec.y > 0. ? box.y : .15, sign(reflectVec.z) * box.z);
      vec3 travel = (edge - eye) / (reflectVec + vec3(.000001));
      float ray = max(.01, min(min(travel.x, travel.y), travel.z));
      vec3 lookup = normalize(eye + reflectVec * ray - vec3(0., 1.55, .20));
      vec4 envMapColor = textureCubeUV(envMap, envMapRotation * lookup, roughness);
    `
    )
    shader.fragmentShader =
      'uniform sampler2D storeResidue;\n' +
      shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>', environment).replace(
        '#include <opaque_fragment>',
        `
        vec3 paneP = cameraPosition - inverseTransformDirection(normalize(vViewPosition), viewMatrix) * length(vViewPosition);
        float smudge = texture2D(storeResidue, vec2(paneP.x * .568, (paneP.y - .32) * .352)).r;
        float fresnelPane = pow(1.0 - abs(dot(normalize(vViewPosition),normal)), 3.0);
        diffuseColor.a += .35 * fresnelPane + smudge * .28;
        outgoingLight += vec3(.032,.051,.068) * (1.0 + 1.5*fresnelPane) + .069 * smudge;
        #include <opaque_fragment>
      `
      )
  }
  glass.customProgramCacheKey = () => 'aoba-glazing'
  const chilled = standard(0.087, 0.34, 0, {
    color: 0x88a7b6,
    transparent: true,
    opacity: 0.142,
    side: T.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    envMapIntensity: 1.35,
  })
  chilled.onBeforeCompile = (shader) => {
    shader.uniforms.coldResidue = { value: residue }
    shader.vertexShader =
      'varying vec2 vCabinet;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvCabinet = uv;')
    shader.fragmentShader =
      'varying vec2 vCabinet;\nuniform sampler2D coldResidue;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 towardPane = -inverseTransformDirection(normalize(vViewPosition), viewMatrix);
        vec3 point = cameraPosition + towardPane * length(vViewPosition);
        vec3 paneNormal = inverseTransformDirection(normal, viewMatrix);
        vec3 ray = reflect(towardPane, paneNormal);
        vec2 rim = min(vCabinet, 1.0-vCabinet);
        float edge = 1. - smoothstep(.001,.053,min(rim.x,rim.y*1.6));
        float streak = texture2D(coldResidue, vec2(point.x*1.14,point.y*.552)).r;
        float grazing = pow(1.-abs(dot(towardPane,paneNormal)),2.6);
        vec3 detail = vec3(.086,.156,.218) * (1.+.3*grazing);
        if (point.z < -8.7) {
          vec2 lamps = point.xz + ray.xz * ((3.05-point.y) / max(.001,ray.y));
          vec2 d = abs(mod(lamps + vec2(.736,1.38), vec2(1.472,1.44)) - vec2(.736,.72));
          float pass = smoothstep(.17,.40,ray.y) * (1.-smoothstep(7.1,8.6,lamps.y+9.));
          float strip = exp(-105.*d.y*d.y)*(1.-smoothstep(.55,.70,d.x));
          float glint = pass * (strip*1.30 + .27*exp(-12.*d.y*d.y));
          float lightLine = vCabinet.x + .12*(vCabinet.y-.5) + .21*towardPane.x;
          float sheen = .35*exp(-76.*pow(abs(lightLine-.26),2.)) + .078*exp(-60.*pow(abs(lightLine-.48),2.));
          detail += vec3(.85,.946,1.)*(glint + sheen + edge*.47 + streak*.28);
          diffuseColor.a += .095*edge + .16*streak + .10*sheen;
        }
        diffuseColor.a += .20*grazing;
        outgoingLight = outgoingLight*.47 + detail;
        #include <opaque_fragment>
      `
      )
  }
  chilled.customProgramCacheKey = () => 'aoba-chillers'
  const floor = standard(0.36, 0.033, 0.52, { map: floorPrint(colliders) })
  const addBounce = floor.onBeforeCompile
  floor.onBeforeCompile = function (shader, renderer) {
    addBounce.call(floor, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 incident = -inverseTransformDirection(normalize(vViewPosition), viewMatrix);
      vec3 tileP = cameraPosition + incident * length(vViewPosition);
      vec3 ray = reflect(incident, vec3(0.,1.,0.));
      vec2 lamps = tileP.xz + ray.xz * (2.905 / max(.015, ray.y));
      vec2 delta = abs(mod(lamps + vec2(.736, .66 + .72), vec2(1.472,1.44)) - vec2(.736,.72));
      float available = (1. - smoothstep(9.26,9.76,abs(lamps.x))) * (1. - smoothstep(4.47,4.91,abs(lamps.y+5.)));
      vec2 aisle = mix(tileP.xz, lamps, .48);
      float obstruct = 1. - smoothstep(.31,.65,abs(mod(aisle.x + 2.53,2.53) - 1.265));
      available *= 1. - .9 * obstruct * (1. - smoothstep(2.10,2.68,abs(aisle.y + 5.22)));
      float rake = .13 + .32 * (1. - ray.y);
      float strip = exp(-delta.y * delta.y / (rake*rake)) * (1. - .71*smoothstep(.41,.76,delta.x));
      float tileEdge = min(abs(fract(tileP.x * 2. + .5)-.5),abs(fract(tileP.z * 2. + .5)-.5));
      outgoingLight += vec3(1.,.976,.934) * available * strip * (.086 + .185 * (1. - ray.y)) * smoothstep(.002,.029,tileEdge);
      #include <opaque_fragment>
    `
    )
  }
  floor.customProgramCacheKey = () => 'aoba-floor-' + (floor.userData.bounceScale ?? 1)
  const film = luminous(art.map)
  film.transparent = true
  film.opacity = 0.71
  film.depthWrite = false
  return {
    skin: standard(0.58, 0.13, 0, { map: cladding() }),
    paving: standard(0.66, 0.018, 0.125, { map: pavers() }),
    pavement: standard(0.82, 0.015, 0.085),
    mat: standard(0.91, 0.018, 0.115, { map: rubberMat() }),
    floor,
    contact: new T.MeshBasicMaterial({
      map: creviceShadow(),
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    }),
    metal: standard(0.37, 0.6, 0.055),
    painted: standard(0.61, 0.08, 0.13),
    trim: standard(0.35, 0.51, 0.235),
    counter: standard(0.49, 0.08, 0.51),
    ceiling: standard(0.73, 0.03, 0.74),
    inside: standard(0.64, 0.035, 0.64),
    shelf: standard(0.53, 0.17, 0.52),
    package: standard(0.42, 0.045, 0.77, { map: art.map }),
    display: standard(0.42, 0.045, 0.98, { map: art.map }),
    label: standard(0.47, 0.037, 0.66, { map: art.details.map }),
    food: standard(0.32, 0.061, 0.71, { map: art.fresh.map }),
    poster: standard(0.53, 0.012, 0.4, { map: art.map, side: T.DoubleSide }),
    screen: luminous(art.map, 1.55),
    glow: luminous(),
    fascia: luminous(fascia(5.16, 0.94), 2.21),
    panel: luminous(lightbox(), 3.02),
    chilled,
    glass,
    film,
  }
}

// Coordinates stay in metres, with local +Z as the display face of each shelving unit.
export class StoreFrame {
  constructor(streams = new Map(), x = 0, y = 0, z = 0, angle = 0) {
    this.streams = streams
    this.x = x
    this.y = y
    this.z = z
    this.angle = angle
    this.c = Math.cos(angle)
    this.s = Math.sin(angle)
  }
  point(x, y, z) {
    return [this.x + this.c * x + this.s * z, this.y + y, this.z + this.c * z - this.s * x]
  }
  at(x, y, z, angle = 0) {
    return new StoreFrame(this.streams, ...this.point(x, y, z), this.angle + angle)
  }
  face(mat, points, color = 0xffffff, uv = [0, 0, 1, 1], strength = 1, upper = 1) {
    let group = this.streams.get(mat)
    if (!group) {
      group = { p: [], n: [], u: [], c: [], i: [] }
      this.streams.set(mat, group)
    }
    const [a, b, c] = points,
      first = group.p.length / 3
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2]
    const vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2]
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx
    const norm = 1 / Math.max(1e-10, Math.sqrt(nx * nx + ny * ny + nz * nz))
    const normalX = (this.c * nx + this.s * nz) * norm
    const normalY = ny * norm
    const normalZ = (this.c * nz - this.s * nx) * norm
    const ink = pigment(color)
    for (let i = 0; i < points.length; ++i) {
      const [x, y, z] = points[i],
        l = strength * (i > 1 ? upper : 1)
      group.p.push(this.x + this.c * x + this.s * z, this.y + y, this.z + this.c * z - this.s * x)
      group.n.push(normalX, normalY, normalZ)
      group.u.push(uv[i === 1 || i === 2 ? 2 : 0], uv[i > 1 ? 3 : 1])
      group.c.push(ink.r * l, ink.g * l, ink.b * l)
    }
    group.i.push(first, first + 1, first + 2)
    if (points.length === 4) group.i.push(first, first + 2, first + 3)
  }
  plane(mat, x, y, z, w, h, color, uv, strength, tilt = 0, upper = 1) {
    const a = w * 0.5,
      b = h * 0.5 * Math.cos(tilt),
      d = h * 0.5 * Math.sin(tilt)
    const pts = [
      [x - a, y - b, z + d],
      [x + a, y - b, z + d],
      [x + a, y + b, z - d],
      [x - a, y + b, z - d],
    ]
    this.face(mat, pts, color, uv, strength, upper)
    if (mat === 'film') this.face(mat, [pts[1], pts[0], pts[3], pts[2]], color, uv, strength, upper)
  }
  top(mat, x, y, z, w, d, color, uv, strength) {
    const a = w * 0.5,
      b = d * 0.5
    this.face(
      mat,
      [
        [x - a, y, z + b],
        [x + a, y, z + b],
        [x + a, y, z - b],
        [x - a, y, z - b],
      ],
      color,
      uv,
      strength
    )
  }
  box(mat, x, y, z, w, h, d, color = 0xffffff, strength = 1, shade = true) {
    const l = x - w * 0.5,
      r = x + w * 0.5,
      b = y - h * 0.5,
      t = y + h * 0.5
    const f = z + d * 0.5,
      a = z - d * 0.5
    const side = shade ? 0.855 : 1,
      base = shade ? 0.61 : 1
    this.face(
      mat,
      [
        [l, b, f],
        [r, b, f],
        [r, t, f],
        [l, t, f],
      ],
      color,
      undefined,
      strength
    )
    this.face(
      mat,
      [
        [r, b, a],
        [l, b, a],
        [l, t, a],
        [r, t, a],
      ],
      color,
      undefined,
      strength * side
    )
    this.face(
      mat,
      [
        [r, b, f],
        [r, b, a],
        [r, t, a],
        [r, t, f],
      ],
      color,
      undefined,
      strength * side
    )
    this.face(
      mat,
      [
        [l, b, a],
        [l, b, f],
        [l, t, f],
        [l, t, a],
      ],
      color,
      undefined,
      strength * side
    )
    this.face(
      mat,
      [
        [l, t, f],
        [r, t, f],
        [r, t, a],
        [l, t, a],
      ],
      color,
      undefined,
      strength * (shade ? 1.1 : 1)
    )
    this.face(
      mat,
      [
        [l, b, a],
        [r, b, a],
        [r, b, f],
        [l, b, f],
      ],
      color,
      undefined,
      strength * base
    )
  }
  cylinder(mat, x, y, z, radius, height, color, strength = 1, sides = 12, axis = 'y', radiusTop = radius) {
    const point = (theta, j) => {
      const r = j ? radiusTop : radius,
        s = r * Math.sin(theta),
        c = r * Math.cos(theta),
        v = (j - 0.5) * height
      if (axis === 'z') return [x + s, y - c, z + v]
      if (axis === 'x') return [x + v, y - s, z + c]
      return [x + s, y + v, z + c]
    }
    const cap = [x, y, z],
      base = [x, y, z],
      along = axis === 'x' ? 0 : axis === 'y' ? 1 : 2
    cap[along] += height * 0.5
    base[along] -= height * 0.5
    for (let i = 0; i < sides; ++i) {
      const t0 = (i / sides) * Math.PI * 2,
        t1 = ((i + 1) / sides) * Math.PI * 2
      const a = point(t0, 0),
        b = point(t1, 0),
        c = point(t1, 1),
        d = point(t0, 1)
      this.face(mat, [a, b, c, d], color, undefined, strength)
      this.face(mat, [cap, d, c], color, undefined, strength * 1.05)
      if (axis !== 'y') this.face(mat, [base, b, a], color, undefined, strength * 0.75)
    }
  }
  commit(target, materials) {
    let count = 0
    for (const [name, data] of this.streams) {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
      geometry.setAttribute('normal', new T.Float32BufferAttribute(data.n, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(data.c, 3))
      geometry.setAttribute('uv', new T.Float32BufferAttribute(data.u, 2))
      geometry.setIndex(data.i)
      geometry.computeBoundingSphere()
      const mesh = new T.Mesh(geometry, materials[name])
      mesh.name = 'AOBA / ' + name
      mesh.castShadow = ['painted', 'skin', 'pavement', 'metal'].includes(name)
      mesh.receiveShadow = mesh.material.isMeshStandardMaterial && !mesh.material.transparent
      if (name === 'chilled') mesh.renderOrder = 1
      if (name === 'glass') mesh.renderOrder = 2
      if (name === 'film') mesh.renderOrder = 3
      target.add(mesh)
      count += data.i.length / 3
    }
    this.streams.clear()
    return count
  }
}
