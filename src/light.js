import * as T from 'three'
import { coefficients } from './irradiance.js'
import { unpack } from './distance.js'

const probeGLSL = `
uniform highp sampler3D shR,shG,shB;
uniform float probeGain;
float irradianceBand(vec4 t,vec3 n){
  float l=t.x*(255./112.);
  vec3 ratio=(t.yzw*255.-128.)/63.;
  return l*l*max(.14,1.+dot(ratio,n));
}
vec3 indirectLight(vec3 p,vec3 n){
  vec3 tc=(p+vec3(19.,.01,11.5)+.26*n)/vec3(38.,6.5,33.);
  vec3 amount=vec3(irradianceBand(texture(shR,tc),n),irradianceBand(texture(shG,tc),n),irradianceBand(texture(shB,tc),n));
  return amount*probeGain;
}
float probeWeight(vec3 p){
  vec3 a=smoothstep(vec3(16.6,5.,14.),vec3(18.9,6.35,16.48),abs(p-vec3(0.,0.,5.)));
  return 1.-max(a.x,max(a.y,a.z));
}
`
function textures() {
  const data = unpack(coefficients)
  const uniforms = { probeGain: { value: 0.85 } }
  for (let c = 0; c < 3; c++) {
    const length = 76 * 13 * 66 * 4
    const tex = new T.Data3DTexture(data.subarray(c * length, (c + 1) * length), 76, 13, 66)
    tex.minFilter = tex.magFilter = T.LinearFilter
    tex.format = T.RGBAFormat
    tex.needsUpdate = true
    uniforms[['shR', 'shG', 'shB'][c]] = { value: tex }
  }
  return uniforms
}
export function illuminate(scene, props, ground) {
  const uniforms = textures()
  const seen = new Set()
  const diffuse = `
    #include <lights_fragment_maps>
    vec3 GIpos=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
    vec3 GIn=inverseTransformDirection(geometryNormal,viewMatrix);
    float GIw=probeWeight(GIpos);
    vec3 bounced=indirectLight(GIpos,GIn);
    irradiance+=PI*bounced*GIw;
    iblIrradiance*=1.-.88*GIw;
    radiance*=mix(.96,.41,smoothstep(.15,1.25,-GIpos.z)*(1.-smoothstep(9.75,10.,abs(GIpos.x))));
  `
  scene.traverse((o) => {
    const m = o.material
    if (!m?.isMeshStandardMaterial || seen.has(m) || o.userData.town) return
    seen.add(m)
    const before = m.onBeforeCompile
    m.userData.bounceScale = 0.24
    const key = m.customProgramCacheKey()
    m.onBeforeCompile = function (shader, r) {
      before.call(m, shader, r)
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader =
        probeGLSL + shader.fragmentShader.replace('#include <lights_fragment_maps>', diffuse)
    }
    m.customProgramCacheKey = () => key + '-sh4-baked'
  })
  const m = ground.material
  Object.assign(m.uniforms, uniforms)
  m.fragmentShader =
    probeGLSL +
    m.fragmentShader.replace(
      '*bounce(p)*',
      '*(bounce(p)*.87+indirectLight(vWorld,vec3(0.,1.,0.))*probeWeight(vWorld)*.43)*'
    )
  const place = (x, y, z, color, flux, radius) => {
    const lamp = new T.PointLight(color, flux, radius, 2)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  const moon = new T.DirectionalLight(0xabc7ff, 0.28)
  moon.position.set(22, 27, 19)
  scene.add(moon)
  for (const lamp of props.lights) {
    if (lamp.type === 'street') place(lamp.x, lamp.y, lamp.z, lamp.color, lamp.intensity * 1.53, lamp.distance)
  }
  for (const x of [-6.9, 0, 6.9]) place(x, 2.87, 1.14, 0xffeedc, 1.68, 5.1)
  return uniforms
}
