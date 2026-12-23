import * as T from 'three'
import { unzlibSync } from 'fflate'
import { terrain } from './elevation.js'
import { cloudData, glowData } from './sky-data.js'

export function unpack(s) {
  const binary = atob(s),
    bytes = new Uint8Array(binary.length)
  for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i)
  return unzlibSync(bytes)
}
function texture(data, w, h, format = T.RGBAFormat) {
  const tex = new T.DataTexture(data, w, h, format)
  tex.wrapS = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.needsUpdate = true
  return tex
}
function terrainSurface() {
  const { width: w, height: h, spacing } = terrain
  const n = w * h,
    compressed = unpack(terrain.base64),
    dem = new Uint16Array(n)
  for (let i = 0; i < n; i++) {
    const west = i % w ? dem[i - 1] : 0,
      south = i < w ? 0 : dem[i - w],
      sw = i % w && i >= w ? dem[i - w - 1] : 0
    dem[i] = west + south - sw + compressed[i] + 256 * compressed[i + n]
  }
  const packed = new Uint8Array(n * 4)
  const u8 = (v) => Math.min(255, Math.max(0, v))
  for (let y = 16; y < h - 16; y++) {
    let roof = 0
    for (let x = w - 17; x >= 16; x--) {
      const i = y * w + x,
        q = dem[i],
        a = i * 4
      const dx = (dem[i - 1] - dem[i + 1]) * 0.5,
        dz = (dem[i - w] - dem[i + w]) * 0.5
      const small = (dem[i + 3] + dem[i - 3] + dem[i - 3 * w] + dem[i + 3 * w] - 4 * q) * 0.25
      const broad = (dem[i + 15] + dem[i - 15] + dem[i - 15 * w] + dem[i + 15 * w] - 4 * q) * 0.25
      packed[a] = u8(128 + dx * 3.5)
      packed[a + 1] = u8(128 + dz * 3.5)
      packed[a + 2] = u8(128 + small * 4.5 + broad * 0.58)
      roof = Math.max(q, roof - spacing * 0.37)
      packed[a + 3] = u8(255 - (roof - q) * 3)
    }
  }
  const surface = texture(packed, w, h)
  surface.wrapS = T.ClampToEdgeWrapping
  const stride = 6,
    cols = Math.floor((w - 34) / stride),
    rows = Math.floor((h - 34) / stride)
  const geometry = new T.PlaneGeometry(1, 1, cols, rows)
  const { position, uv } = geometry.attributes
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      const px = 17 + x * stride,
        pz = 17 + y * stride,
        i = (cols + 1) * y + x
      const elevation = dem[pz * w + px] * 0.25
      const distanceToEdge = Math.min(px, w - px, pz, h - pz)
      const edge = Math.max(0, 1 - distanceToEdge / 160)
      position.setXYZ(i, (px - 1116) * spacing, elevation - 1300 * edge * edge, (pz - 361) * spacing)
      uv.setXY(i, (px + 0.5) / w, (pz + 0.5) / h)
    }
  return { surface, geometry }
}

const noiseGLSL = `
uniform sampler2D randoms;
float noise(vec2 p){
  vec2 b=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return textureLod(randoms,(b+f+.5)/512.,0.).r;
}
float fBm(vec2 p){
  mat2 m=mat2(1.73,1.23,-1.23,1.73);
  float n=.52*noise(p); p=m*p+45.;
  n+=.25*noise(p); p=m*p+13.;
  n+=.13*noise(p); p=m*p+98.;
  n+=.067*noise(p); p=m*p+12.;
  n+=.033*noise(p);
  return n;
}
`
const skyGLSL = `
uniform sampler2D clouds;
uniform sampler2D dusk;
uniform float elapsed;
varying vec3 vDirection;
void main(){
  vec3 d=normalize(vDirection);
  float h=clamp(d.y,0.,1.);
  float u=atan(d.x,-d.z)*.159154943+.0071*sin(elapsed*.0052);
  float v=1.-asin(h)*.636619772;
  vec3 dr=textureLod(dusk,vec2(.542+u,v*.987),.5).rgb;
  vec3 glow=exp2(dr*9.10714-3.);
  vec2 c=textureLod(clouds,vec2(.465+u,v),.22).rg;
  float lum=exp2(c.r*9.10714-3.);
  float ratio=(c.g*255.-28.)*.06666667;
  float sunset=exp(-3.4*h);
  float warm=pow(max(0.,dot(normalize(d.xz+vec2(.0001)),vec2(.661,-.75))),3.);
  float lower=1.-smoothstep(.10,.33,h);
  float twilight=1.-smoothstep(.08,.58,h);
  float rose=exp(-pow(abs(h-.203)*7.8,2.));
  vec3 ink=mix(vec3(.019,.066,.148),vec3(.057,.086,.179),twilight);
  vec3 sky=glow*ink;
  sky+=vec3(.34,.102,.039)*rose*(.54+.88*warm);
  sky+=vec3(.91,.24,.042)*lower*(.32+.92*warm);
  sky+=vec3(.085,.024,.011)*exp(-abs(h-.242)*16.);
  sky+=glow*vec3(.24,.154,.090)*exp(-h*8.);
  float key=textureLod(clouds,vec2(.465+u,v),6.).r*9.10714-3.;
  float detail=log2(lum)-key;
  float cloud=smoothstep(-1.32+sunset*.8,.14+sunset*.45,ratio);
  vec3 face=vec3(.033,.052,.104)*lum+vec3(.037,.022,.016)*twilight;
  float glowArc=(.13+.7*warm+.16*twilight)*(.18+twilight);
  face+=vec3(.85,.245,.084)*glowArc*(max(0.,lum-.98)+.28*max(.0,detail));
  float scatter=max(.0,detail*.55+.20);
  vec3 reflected=mix(vec3(.056,.082,.146),vec3(.42,.192,.105),mix(twilight,.65,warm));
  face=mix(face,reflected*lum*(.38+scatter),.29);
  sky=mix(sky,face,cloud*.91);
  sky+=vec3(.25,.115,.012)*lower*warm;
  sky*=1.-.37*smoothstep(.38,.74,h);
  sky=mix(sky,vec3(.035,.043,.062),smoothstep(-.03,.17,-d.y));
  gl_FragColor=vec4(sky,1.);
}`
const slopeGLSL =
  `
uniform sampler2D relief;
uniform float elapsed;
varying vec2 vUv;
varying vec3 mountain;
varying vec3 ray;
` +
  noiseGLSL +
  `
void main(){
  vec4 surf=texture2D(relief,vUv);
  vec2 slope=(surf.rg*255.-128.)/109.;
  float fold=2.*surf.b-1.;
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  float h=mountain.y;
  float v=normalize(ray).y;
  vec2 p=mountain.xz;
  float grain=fBm(p*.041);
  float mass=fBm(p*.0031);
  vec2 radial=vec2(atan(p.x,p.y)*150.,length(p)*.0095);
  float channel=fBm(radial+mass*2.);
  float streak=mix(channel,grain,.38)-.48;
  float snowCover=(h-2790.)/1290.+fold*.84+(n.y-.83)*1.8+streak*1.22+(mass-.5)*.6;
  float ice=smoothstep(-.08,.39,snowCover);
  float slopeLight=clamp(dot(n,normalize(vec3(1.,.11,.085)))*1.68+.07,0.,1.);
  float sun=smoothstep(2390.,3650.,h+180.*mass)*surf.a*(.14+.86*slopeLight);
  float skyView=.78+.22*n.y-.17*max(fold,0.);
  vec3 basalt=mix(vec3(.005,.015,.048),vec3(.025,.03,.051),grain)+.012*mass;
  vec3 ambient=mix(basalt,vec3(.118,.194,.346),ice)*skyView;
  vec3 alpenglow=mix(vec3(.387,.091,.041),vec3(1.57,.469,.215),ice)*sun;
  vec3 color=(ambient+alpenglow)*(.73+.50*grain+.15*streak);
  float aerial=clamp(.13+.72*pow(1.-smoothstep(940.,3300.,h),1.48),0.,1.);
  vec3 air=mix(vec3(.033,.072,.145),vec3(.132,.118,.173),smoothstep(.03,.33,v)*(.42+slope.x));
  color=mix(color,air,aerial);
  vec2 veil=vec2(ray.x*.00087+.54*sin(elapsed*.019),(v-.136)*105.);
  float mist=fBm(veil+mass*.36);
  float band=exp(-pow(abs(v-.155+.012*sin(veil.x*1.29))*22.,2.));
  color=mix(color,vec3(.159,.163,.245),smoothstep(.31,.79,mist)*band*.54);
  float wisp=fBm(vec2(veil.x*1.71,veil.y*.533)+40.);
  float drifting=smoothstep(.525,.79,wisp+mist*.101)*smoothstep(.10,.16,v)*(1.-smoothstep(.176,.218,v));
  color=mix(color,vec3(.225,.164,.192),drifting*.45);
  gl_FragColor=vec4(color,1.);
}`

export function buildDistance() {
  const scene = new T.Scene()
  const clock = { value: 0 }
  let seed = 4173
  const noise = texture(
    Uint8Array.from({ length: 512 * 512 }, () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 24),
    512,
    512,
    T.RedFormat
  )
  noise.wrapT = T.RepeatWrapping
  const sky = new T.Mesh(
    new T.SphereGeometry(29000, 40, 18),
    new T.ShaderMaterial({
      uniforms: {
        elapsed: clock,
        clouds: { value: texture(unpack(cloudData), 4096, 1024, T.RGFormat) },
        dusk: { value: texture(unpack(glowData), 1024, 256) },
      },
      vertexShader: `varying vec3 vDirection;
    void main(){vDirection=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
      fragmentShader: skyGLSL,
      side: T.BackSide,
      depthWrite: false,
    })
  )
  sky.name = 'Afterglow • radiance dome'
  sky.renderOrder = 6
  sky.frustumCulled = false
  scene.add(sky)
  const { surface, geometry } = terrainSurface()
  const fuji = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: { elapsed: clock, relief: { value: surface }, randoms: { value: noise } },
      vertexShader: `varying vec2 vUv;varying vec3 mountain;varying vec3 ray;
    void main(){
      vUv=uv; mountain=position; vec4 wp=modelMatrix*vec4(position,1.); ray=wp.xyz-cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
      fragmentShader: slopeGLSL,
      side: T.DoubleSide,
    })
  )
  fuji.name = '富士山 • DEM10B'
  fuji.scale.set(1.28, 1.39, 0.25)
  fuji.position.set(-630, -1190, -10800)
  scene.add(fuji)
  for (let j = 0; j < 3; j++) {
    const strip = new T.PlaneGeometry(1, 1, 3072, 1)
    const points = strip.attributes.position
    const r = 3900 - j * 1150
    for (let i = 0; i <= 3072; i++) {
      const a = Math.PI * (i / 1536 - 1)
      let f = 0.084 + 0.046 * Math.sin(3 * a + j * 4.1) + 0.026 * Math.sin(7 * a + j * 39.2)
      for (let t = 0; t < 7; t++)
        f += 0.018 * Math.sin((19 * 2 ** t + 1) * a + j * 23 + 42 * t) * Math.pow(0.66, t)
      f *= (1.18 - j * 0.19) * (0.83 - 0.3 * Math.cos(a))
      points.setXYZ(i, r * Math.sin(a), r * f, -r * Math.cos(a))
      points.setXYZ(i + 3073, r * Math.sin(a), -r * 0.2, -r * Math.cos(a))
    }
    const ridge = new T.Mesh(
      strip,
      new T.ShaderMaterial({
        uniforms: { randoms: { value: noise }, band: { value: j } },
        vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
        fragmentShader:
          noiseGLSL +
          `varying vec3 v; uniform float band;
      void main(){float m=fBm(v.xy*.006+v.z*.003);vec3 c=mix(vec3(.146,.147,.237),vec3(.028,.046,.09),.42*band);
      c+=(.27-m)*.062+vec3(.06,.024,.022)*max(0.,normalize(v).x);
      gl_FragColor=vec4(c,1.);}`,
        side: T.DoubleSide,
      })
    )
    scene.add(ridge)
  }
  const camera = new T.PerspectiveCamera()
  function render(renderer, source) {
    camera.position.copy(source.position)
    camera.quaternion.copy(source.quaternion)
    camera.aspect = source.aspect
    camera.fov = source.fov
    camera.near = 10
    camera.far = 34000
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  return { scene, render, fuji, clock }
}
