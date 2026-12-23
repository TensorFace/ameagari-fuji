import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

const vertexShader = `varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
function pass(fragment, uniforms) {
  const u = {}
  for (const [key, value] of Object.entries(uniforms)) u[key] = { value }
  const mat = new T.ShaderMaterial({
    vertexShader,
    depthTest: false,
    depthWrite: false,
    uniforms: u,
    fragmentShader: 'varying vec2 v;\n' + fragment,
  })
  const quad = new FullScreenQuad(mat)
  return {
    u,
    draw(r, t) {
      r.setRenderTarget(t)
      quad.render(r)
    },
  }
}
function target(w = 1, h = 1, settings = {}) {
  return new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, ...settings })
}
const extract = `
uniform sampler2D frame;
void main(){
  vec3 c=texture2D(frame,v).rgb;
  float lum=dot(c,vec3(.2126,.7152,.0722));
  float weight=.075+exp(-dot(v-.5,v-.5)*14.);
  gl_FragColor=vec4(log2(clamp(lum,.006,3.))*weight,weight,0.,1.);
}`
const adapt = `
uniform sampler2D histogram,previous;
uniform float dt,manualEV;
void main(){
  vec2 m=textureLod(histogram,vec2(.5),6.).rg;
  float key=exp2(m.r/max(.01,m.g));
  float aim=clamp(pow(.155/max(key,.006),.46),.43,1.48)*exp2(manualEV);
  float last=texture2D(previous,vec2(.5)).r;
  float value=(dt<0.)?aim:mix(last,aim,1.-exp(-dt*(last>aim?3.2:1.65)));
  gl_FragColor=vec4(value,key,aim,1.);
}`
const shrink = `
uniform sampler2D frame;
uniform vec2 stepSize;
uniform float bright;
void main(){
  vec2 dx=vec2(stepSize.x,0.),dy=vec2(0.,stepSize.y);
  vec3 a=texture2D(frame,v+dx+dy).rgb;
  vec3 b=texture2D(frame,v-dx-dy).rgb;
  vec3 c=texture2D(frame,v+dx-dy).rgb;
  vec3 d=texture2D(frame,v-dx+dy).rgb;
  vec3 color=(a+b+c+d)*.25;
  float k=max(color.r,max(color.g,color.b));
  color*=mix(1.,smoothstep(.38,1.85,k),bright);
  gl_FragColor=vec4(min(color,vec3(12.)),1.);
}`
const bloom = `
uniform sampler2D frame,level;
uniform float gain;
uniform vec2 stepSize;
void main(){
  vec2 a=stepSize,b=vec2(a.x,-a.y);
  vec3 c=texture2D(frame,v).rgb*4.;
  c+=(texture2D(frame,v+a).rgb+texture2D(frame,v-a).rgb);
  c+=(texture2D(frame,v+b).rgb+texture2D(frame,v-b).rgb);
  c+=(texture2D(frame,v+vec2(0.,a.y)).rgb+texture2D(frame,v-vec2(0.,a.y)).rgb)*2.;
  c+=(texture2D(frame,v+vec2(a.x,0.)).rgb+texture2D(frame,v-vec2(a.x,0.)).rgb)*2.;
  gl_FragColor=vec4(c*(gain/16.)+texture2D(level,v).rgb,1.);
}`
const occlusion = `uniform sampler2D depthMap;
uniform vec2 pixel,projection;
uniform vec2 clipRange;
float depthAt(vec2 v){
  float z=texelFetch(depthMap,clamp(ivec2(v/pixel),ivec2(0),textureSize(depthMap,0)-1),0).x;
  return (clipRange.x*clipRange.y)/max(.00001,clipRange.y+z*(clipRange.x-clipRange.y));
}
vec3 eyePoint(vec2 xy){
  xy=(floor(xy/pixel)+.5)*pixel;
  float d=depthAt(xy);
  return vec3((xy*2.-1.)*projection,-1.)*d;
}
vec3 derivative(vec2 v,vec3 p,vec2 t){
  vec3 a=eyePoint(v+t)-p, b=p-eyePoint(v-t);
  return abs(a.z)<abs(b.z)?a:b;
}
void main(){
  vec2 center=(floor(v/pixel)+.5)*pixel;
  vec3 p=eyePoint(center);
  if(-p.z>62.){
    gl_FragColor=vec4(1.,-p.z,0.,1.);return;
  }
  vec3 n=normalize(cross(derivative(center,p,vec2(pixel.x,0.)),derivative(center,p,vec2(0.,pixel.y))));
  float phi=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283185;
  vec2 spiral=vec2(cos(phi),sin(phi));
  float radius=clamp(-p.z*.041,.18,.92);
  vec2 size=radius/(-2.*p.z*projection);
  float occ=0.;
  for(int i=0;i<14;i++){
    float f=(float(i)+.8)/14.;
    vec2 uv=center+spiral*max(size*f*f,pixel*1.6);
    vec3 w=eyePoint(uv)-p;
    float d2=dot(w,w);
    float cone=max(0.,dot(n,w)*inversesqrt(.000001+d2)-.118);
    occ+=cone*max(0.,1.-d2/(radius*radius));
    spiral=mat2(-.737369,.67549,-.67549,-.737369)*spiral;
  }
  gl_FragColor=vec4(max(.28,1.-occ*.157),-p.z,0.,1.);
}
`
const finish = `
uniform sampler2D frame,halation,adapted,ao,depthMap;
uniform vec2 clipRange;
uniform vec2 pix;
uniform float aoStrength;
float contact(vec2 uv){
  float z=texture2D(depthMap,uv).r;
  float depth=clipRange.x*clipRange.y/max(.00001,clipRange.y+z*(clipRange.x-clipRange.y));
  vec2 w=pix*1.87;
  vec2 sum=vec2(.075);
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
    vec2 a=texture2D(ao,uv+w*vec2(float(i),float(j))).rg;
    float factor=1./(1.+abs(a.y-depth)*119./max(depth,1.));
    sum+=vec2(a.x,1.)*factor;
  }
  return mix(1.,sum.x/sum.y,aoStrength);
}
uniform float time,barrel,noiseAmount;
uniform bool smoothEdges;
float perceptual(vec3 rgb){
  return sqrt(max(0.,dot(rgb,vec3(.2126,.7152,.0722))));
}
vec3 antialias(vec2 uv,vec3 center) {
  vec2 d=pix*vec2(.83,.83);
  vec3 a=texture2D(frame,uv-d).rgb;
  vec3 b=texture2D(frame,uv+d*vec2(1.,-1.)).rgb;
  vec3 c=texture2D(frame,uv+d*vec2(-1.,1.)).rgb;
  vec3 e=texture2D(frame,uv+d).rgb;
  vec4 v=vec4(perceptual(a),perceptual(b),perceptual(c),perceptual(e));
  float y=perceptual(center);
  float hi=max(y,max(max(v.x,v.y),max(v.z,v.w)));
  float lo=min(y,min(min(v.x,v.y),min(v.z,v.w)));
  if(hi-lo<max(.034,.18*hi))return center;
  vec2 grad=vec2(v.y+v.w-v.x-v.z,v.z+v.w-v.x-v.y);
  vec2 along=vec2(-grad.y,grad.x)*pix/max(.0001,length(grad));
  vec3 inner=(texture2D(frame,uv+.53*along).rgb+texture2D(frame,uv-.53*along).rgb)*.5;
  vec3 outer=(texture2D(frame,uv+1.74*along).rgb+texture2D(frame,uv-1.74*along).rgb)*.5;
  float agree=1.-smoothstep(.07,.41,abs(perceptual(outer)-perceptual(inner))/(hi-lo));
  vec3 clean=mix(inner,outer,.38*agree);
  return mix(center,clean,.84*smoothstep(.19,.60,(hi-lo)/hi));
}
float grain(vec2 p){
  vec3 k=fract(p.xyx*vec3(.1031,.1079,.0923));
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}
vec3 film(vec3 c){
  c=max(c,vec3(0.));
  return clamp(c*(1.95*c+.105)/(c*(1.86*c+.71)+.215),0.,1.);
}
void main(){
  vec2 p=v-.5; float r2=dot(p,p);
  vec2 q=.5+p*(1.+barrel*(r2-.5));
  vec2 ca=p*pix*1.95*r2;
  vec3 color=texture2D(frame,q).rgb;
  color.r=texture2D(frame,q+ca).r;
  color.b=texture2D(frame,q-ca).b;
  if(smoothEdges)color=antialias(q,color);
  color*=contact(q);
  vec3 glow=texture2D(halation,q).rgb;
  float ev=texture2D(adapted,vec2(.5)).r;
  vec3 x=(color+glow*vec3(.057,.055,.064))*ev;
  x*=1.-.46*r2-.52*r2*r2;
  float y=dot(x,vec3(.2126,.7152,.0722));
  x=mix(vec3(y),x,1.007);
  x*=mix(vec3(.85,1.,1.12),vec3(1.,1.,.996),smoothstep(.015,.25,y));
  vec3 c=film(x);
  c+=vec3(.001,.0028,.0041)*(1.-smoothstep(.01,.18,y));
  c=mix(c,film(vec3(y)),.11*smoothstep(.72,3.,y));
  c=mix(12.92*c,1.055*pow(max(c,0.),vec3(.4166667))-.055,step(.0031308,c));
  vec2 g=gl_FragCoord.xy;
  float z=grain(g+time)-grain(g.yx-time*.67);
  c+=z*noiseAmount*(.6+.4*(1.-smoothstep(.14,.8,y)));
  gl_FragColor=vec4(c,1.);
}`
export function lens(renderer) {
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const hdr = target(1, 1, { depthBuffer: true, samples: 4, depthTexture: depth })
  const ao = target(),
    clipRange = new T.Vector2(0.047, 245)
  const gather = pass(occlusion, {
    depthMap: depth,
    pixel: new T.Vector2(),
    projection: new T.Vector2(),
    clipRange,
  })
  const meter = target(64, 64, { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true })
  const eye = [target(), target()]
  const analyze = pass(extract, { frame: hdr.texture })
  const exposure = pass(adapt, { histogram: meter.texture, previous: null, dt: -1, manualEV: 0 })
  const down = Array.from({ length: 5 }, () => target()),
    up = down.slice(1).map(() => target())
  const reduce = pass(shrink, { frame: null, stepSize: new T.Vector2(), bright: 1 })
  const diffuse = pass(bloom, { frame: null, level: null, stepSize: new T.Vector2(), gain: 1 })
  const output = pass(finish, {
    smoothEdges: false,
    aoStrength: 0.89,
    depthMap: depth,
    clipRange,
    ao: ao.texture,
    frame: hdr.texture,
    halation: up[0].texture,
    adapted: null,
    time: 0,
    barrel: 0.074,
    noiseAmount: 0.028,
    pix: new T.Vector2(),
  })
  let index = 0,
    init = true
  function resize(w, h, samples) {
    output.u.smoothEdges.value = samples === 0
    if (hdr.samples !== samples) {
      hdr.dispose()
      hdr.samples = samples
    }
    hdr.setSize(w, h)
    ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
    gather.u.pixel.value.set(1 / w, 1 / h)
    for (let j = 0; j < down.length; j++) {
      const m = 2 ** (j + 1),
        a = Math.max(1, Math.floor(w / m)),
        b = Math.max(1, Math.floor(h / m))
      down[j].setSize(a, b)
      up[j]?.setSize(a, b)
    }
    output.u.pix.value.set(1 / w, 1 / h)
  }
  function develop(t, dt, camera) {
    const d = Math.tan(((camera?.fov || 49) * Math.PI) / 360)
    gather.u.projection.value.set((d * hdr.width) / hdr.height, d)
    gather.draw(renderer, ao)
    analyze.draw(renderer, meter)
    exposure.u.previous.value = eye[index].texture
    exposure.u.dt.value = init ? -1 : dt
    init = false
    index = 1 - index
    exposure.draw(renderer, eye[index])
    let source = hdr
    for (let i = 0; i < down.length; i++) {
      reduce.u.frame.value = source.texture
      const radius = i === 0 ? 0.55 : 1.24
      reduce.u.stepSize.value.set(radius / source.width, radius / source.height)
      reduce.u.bright.value = i === 0 ? 1 : 0
      reduce.draw(renderer, down[i])
      source = down[i]
    }
    for (let i = up.length - 1; i >= 0; i--) {
      diffuse.u.frame.value = source.texture
      diffuse.u.level.value = down[i].texture
      diffuse.u.stepSize.value.set(1.22 / source.width, 1.22 / source.height)
      diffuse.u.gain.value = 0.83
      diffuse.draw(renderer, up[i])
      source = up[i]
    }
    output.u.adapted.value = eye[index].texture
    output.u.time.value = (Math.floor(24 * t) % 1543) * 0.916
    output.draw(renderer, null)
  }
  function readMeter() {
    const buf = new Uint16Array(4)
    renderer.readRenderTargetPixels(eye[index], 0, 0, 1, 1, buf)
    const [value, key, aim] = Array.from(buf, T.DataUtils.fromHalfFloat)
    return { value, key, aim }
  }
  return { hdr, resize, develop, readMeter, exposure, output }
}
