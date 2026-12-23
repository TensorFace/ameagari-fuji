import * as T from 'three'
import { makeAggregate, makeGroundMask, makeGravel } from './groundTextures.js'

export function groundMaterial(reflection) {
  const material = new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog]),
    fog: true,
    side: T.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float surface;
      uniform mat4 mirrorMatrix;
      varying vec4 vMirror;
      varying vec3 vWorld;
      varying float vSurface;
      #include <fog_pars_vertex>
      void main(){
        vec4 world = modelMatrix * vec4(position,1.);
        vWorld = world.xyz;
        vMirror = mirrorMatrix*world;
        vSurface = surface;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: groundFragment,
  })
  Object.assign(material.uniforms, {
    mirrorMap: reflection.map,
    mirrorSize: reflection.size,
    mirrorMatrix: reflection.matrix,
    aggregateMap: { value: makeAggregate() },
    gravelMap: { value: makeGravel() },
    wearMap: { value: makeGroundMask() },
    seconds: { value: 0 },
    steps: { value: Array.from({ length: 3 }, () => new T.Vector3(0, 0, -10)) },
  })
  return material
}

const groundFragment = /* glsl */ `
  uniform sampler2D mirrorMap;
  uniform vec2 mirrorSize;
  uniform sampler2D aggregateMap;
  uniform sampler2D gravelMap;
  uniform sampler2D wearMap;
  uniform float seconds;
  uniform vec3 steps[3];
  varying vec4 vMirror;
  varying vec3 vWorld;
  varying float vSurface;
  #include <fog_pars_fragment>

  float square(float a) {return a*a;}
  vec2 disturbance(vec2 p,float dist,float puddle) {
    if(puddle<.018 || dist>26.)return vec2(0.);
    vec2 ripple = textureLod(aggregateMap,p*.36+vec2(.054,-.016)*seconds,2.35).ba-.5;
    vec2 normal = ripple*(.082+.038*sin(dot(p,vec2(.73,.29))+seconds*.78));
    if(dist<4.5) {
      for(int i=0;i<3;i++){
        float age=seconds-steps[i].z;
        if(age<0. || age>1.14)continue;
        vec2 offset=p-steps[i].xy;
        float radius=length(offset);
        float wave=radius-.084-age*.68;
        float crest=exp(-square(8.*wave))*sin(wave*69.-age*5.9);
        float fade=smoothstep(0.,.035,age)*(1.-smoothstep(.13,1.14,age));
        normal+=offset/max(.086,radius)*(crest*fade*3.);
      }
    }
    return normal*puddle*(1.-smoothstep(12.,26.,dist));
  }
  float distBox(vec2 p, vec2 h) {
    vec2 d=abs(p)-h;
    return length(max(vec2(0.),d))+min(max(d.x,d.y),0.);
  }
  float band(float d, float halfSize, float aa) {
    return 1.-smoothstep(halfSize-aa,halfSize+aa,abs(d));
  }
  float vehicleAO(vec2 p,vec2 halfSize,vec2 wheels) {
    float body = smoothstep(-.34,.57,distBox(p,halfSize));
    float contact = smoothstep(.01,.24,distBox(abs(p)-wheels, vec2(.082,.085)));
    return (.18+.82*body)*(.12+.88*contact);
  }
  float wash(vec2 p, float radius){
    return 1./(1.+dot(p,p)/(radius*radius));
  }
  float frontage(vec2 p) {
    float sides = distBox(vec2(abs(p.x)-16.8,p.y+.74),vec2(.082,13.));
    float back = distBox(vec2(p.x,p.y+13.7),vec2(16.7,.082));
    float across = 99.;
    if(abs(p.x)<26.08) {
      float wide = mod(p.x-2.1+5.2,10.4)-5.2;
      float narrow = mod(p.x+4.1+5.2,10.4)-5.2;
      across = min(distBox(vec2(wide,p.y-25.66),vec2(2.9,.082)),
                   distBox(vec2(narrow,p.y-25.66),vec2(.91,.082)));
    }
    return min(min(sides,back),across);
  }
  float headlight(vec2 p, float separation) {
    p.x = abs(p.x)-separation;
    float cone = exp(-square(p.x/(.19+max(p.y,0.)*.417)));
    return smoothstep(-.22,.67,p.y)*cone/(1.+square(p.y*.225));
  }
  // Diffuse irradiance from the glazed shop, the sky and local practicals.
  vec3 bounce(vec2 p) {
    float dx = max(abs(p.x)-8.42,0.);
    float dz = max(0.,p.y-.8);
    float shop = smoothstep(-.55,1.1,p.y)/(1.+square(dx*.37)+square(dz*.307));
    float overhead = pow(.5+.5*cos((p.x+.42)*3.87),2.)*.34+.72;
    vec3 e = vec3(.264,.341,.496);
    e += shop*vec3(.95,1.21,1.50);
    e += shop*shop*overhead*vec3(1.57,1.33,1.16);
    e += wash(p-vec2(-8.,1.22),1.56)*vec3(.69,.97,1.37);
    e += wash(p-vec2(11.6,8.8),3.2)*vec3(.12,.21,.295);
    e += wash(p-vec2(-14.,15.2),4.55)*vec3(.568,.312,.146);
    e += wash(p-vec2(17.,15.2),4.72)*vec3(.51,.343,.194);
    e += headlight(p-vec2(-7.5,6.11),.54)*vec3(5.76,4.635,3.21);
    e += headlight(vec2(p.x-7.5,2.31-p.y),.62)*vec3(1.976,2.427,3.24);
    e += wash(vec2(abs(p.x-7.5)-.62,p.y-6.83),.872)*vec3(2.84,.044,.014);
    e += wash(vec2(abs(p.x+7.5)-.58,p.y-2.70),.72)*vec3(.573,.01,.004);
    return e;
  }
  // A finite-width GGX lobe resolves sub-pixel light sources in the wet film.
  float lightRibbon(vec3 source, vec3 V, vec3 N, float alpha, float facing) {
    vec3 delta = source-vWorld;
    float d2 = max(.0001,dot(delta,delta));
    vec3 L = delta*inversesqrt(d2);
    float gate = facing==0.?1.:smoothstep(.023,.55,-L.z*facing);
    vec3 H = normalize(L+V);
    float nl = max(.002,L.y), nv = max(.002,V.y);
    float nh = max(.004,dot(N,H));
    float vh = max(.004,dot(V,H));
    float a2 = alpha*alpha;
    float f = .037+.963*pow(max(.0,1.-vh),5.);
    float d = .31830989*a2/square(1.+(a2-1.)*nh*nh);
    float g = .5/(nl*mix(nv,1.,alpha)+nv*mix(nl,1.,alpha));
    return gate*nl*f*d*g/(d2+2.06);
  }
  vec3 specularLamps(vec3 V, vec2 slope, float wet, float puddle, float fleck) {
    float a = mix(.32,.163,wet)-.022*puddle;
    vec3 N = normalize(vec3(slope.x*a*.83,1.,slope.y*a*.83));
    float z = vWorld.z;
    vec3 c=vec3(0.);
    if(z>6.08 && cameraPosition.z>6.08) {
      float left = lightRibbon(vec3(-8.031,.657,6.145),V,N,a,1.)
                 + lightRibbon(vec3(-6.969,.657,6.145),V,N,a,1.);
      float right = lightRibbon(vec3(6.88,.816,6.804),V,N,a*1.11,1.)
                  + lightRibbon(vec3(8.12,.816,6.804),V,N,a*1.11,1.);
      c += left*vec3(6.9,5.70,3.92)+right*vec3(5.36,.032,.014);
    }
    if(z<2.72 && cameraPosition.z<3.1) {
      float small = lightRibbon(vec3(-8.07,.785,2.64),V,N,a,-1.)
                  + lightRibbon(vec3(-6.93,.785,2.64),V,N,a,-1.);
      float coupe = lightRibbon(vec3(6.88,.65,2.28),V,N,a,-1.)
                  + lightRibbon(vec3(8.12,.65,2.28),V,N,a,-1.);
      c += small*vec3(2.31,.022,.008) + coupe*vec3(3.65,4.23,5.46);
    }
    c += lightRibbon(vec3(-14.,7.6,15.2),V,N,a,0.)*vec3(149.,81.,42.);
    c += lightRibbon(vec3(17.,7.6,15.2),V,N,a,0.)*vec3(158.,113.,73.);
    return c*(.21+.71*wet-.20*puddle)*max(.04,1.+fleck*(1.88-puddle));
  }
  vec3 mirrored(vec2 slope, float roughness, float cosine) {
    // Directional filtering keeps grazing streaks elongated across the ground.
    float r2 = roughness*roughness;
    vec2 uv = vMirror.xy/max(.001,vMirror.w);
    float valid = smoothstep(-.061,-.002,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    uv += slope * (.00159 + .099*r2) * vec2(.32,1.);
    float footprint = max(1.,(.00075+r2*.026)*mirrorSize.y);
    float level = clamp(log2(footprint),0.,7.);
    float lengthUV = (.00143 + .129*r2)*(1.05-.62*cosine);
    vec2 stepUV = vec2(.0,lengthUV);
    vec3 c = textureLod(mirrorMap,uv,level).rgb*.322;
    c += (textureLod(mirrorMap,uv-stepUV*.45,level+.24).rgb
        + textureLod(mirrorMap,uv+stepUV*.45,level+.24).rgb)*.234;
    c += (textureLod(mirrorMap,uv-stepUV,level+.69).rgb
        + textureLod(mirrorMap,uv+stepUV,level+.69).rgb)*.105;
    return mix(vec3(.072,.105,.167),c,valid);
  }

  void main(){
    vec2 p = vWorld.xz;
    float x = p.x, z = p.y;
    float aa = clamp(fwidth(z)*.53,.002,.275);
    float ax = clamp(fwidth(x)*.55,.002,.175);
    float road = 1.-step(.1,abs(vSurface-1.));
    float footway = 1.-step(.1,abs(vSurface-2.));
    float curb = 1.-step(.1,abs(vSurface-3.));
    float riser = 1.-step(.1,abs(vSurface-4.));
    float gutter = 1.-step(.1,abs(vSurface-5.));
    float stone = min(1.,curb+riser+gutter);
    float paving = min(1.,footway+stone);
    float crossing = 1.-smoothstep(1.99,2.07,abs(x+10.));
    vec4 basin = texture2D(aggregateMap,p*vec2(.0471,.0617)+vec2(.398,.672));
    vec4 weather = texture2D(aggregateMap,p*vec2(.229,.336)+vec2(.125,.89));
    vec4 aggregate = texture2D(aggregateMap,p*vec2(.838,.773)+vec2(.571,.067));
    vec4 grain = texture2D(gravelMap,p*vec2(.928,.863)+vec2(.789,.42),-.62);
    vec4 laneNoise = texture2D(aggregateMap,p*vec2(.083,.57)-vec2(.11,.839));
    vec2 marksUV = (p+vec2(20.,13.))/40.;
    vec2 scar = (.023*(weather.ba-.5)+.022*(aggregate.rg-.5)+.013*(grain.rg-.5));
    vec3 wear = textureGrad(wearMap,clamp(marksUV+scar/40.,.001,.999),dFdx(marksUV),dFdy(marksUV)).rgb;
    wear *= (1.-smoothstep(19.,19.94,abs(x)))*smoothstep(-12.93,-12.,z)*(1.-smoothstep(26.,26.96,z));
    wear.r = mix(wear.r,smoothstep(.179,.813,wear.r),1.-smoothstep(.02,.066,aa));
    float detail = .65*(aggregate.b-.5) + .82*(grain.b-.5) + .35*(weather.b-.5)
                 + .156*(weather.r-.5) + .19*(basin.g-.5);
    float fleck = .82*(weather.b-.5) + .95*(aggregate.a-.5) + 1.27*(grain.a-.5);
    float shadow = 1.-.46*smoothstep(.53,.94,wear.g);
    shadow *= vehicleAO(p-vec2(-7.5,4.40),vec2(.696,1.59),vec2(.642,1.22));
    shadow *= vehicleAO(p-vec2( 7.5,4.55),vec2(.855,2.14),vec2(.76,1.325));
    shadow *= .32+.68*smoothstep(.0,.32,distBox(p-vec2(0.,-4.38),vec2(10.6,6.03)));
    vec2 pylon = mat2(.873,-.488,.488,.873)*(p-vec2(11.6,8.8));
    shadow *= .23+.77*smoothstep(-.024,.29,distBox(pylon,vec2(.44,.417)));
    float wall = frontage(p);
    float patina = 1.-smoothstep(.03,.47,wall+.22*(weather.r-.5)+.073*(aggregate.b-.5));
    shadow *= .27+.36*smoothstep(-.044,.17,wall)+.37*smoothstep(.085,.823,wall);
    float kerbHeight = max(step(14.2,abs(x))*step(12.86,z)*step(z,14.806),step(2.05,abs(x+10.))*step(21.99,z));
    shadow *= 1.-.34*kerbHeight*(1.-smoothstep(.0,.132,abs(abs(z-18.4)-3.6)))*(1.-paving+.87*gutter);
    shadow *= 1.-.23*(1.-smoothstep(.0,.17,z-24.5))*step(24.50,z)*step(2.05,abs(x+10.));
    float sideDrain = abs(abs(x)-16.355);
    float crossDrain = min(abs(z+13.282),abs(z-25.212));
    float vertical = band(sideDrain,.145,ax)*step(-13.26,z)*step(z,12.43);
    float horizontal = band(crossDrain,.145,aa)*step(abs(x),z>0.?30.:16.5);
    float surround = max(vertical,horizontal);
    stone = max(stone,surround);
    paving = max(paving,surround);
    float stopD = distBox(vec2(abs(mod(x,3.)-1.5)-.69,z-2.85),vec2(.288,.089));
    float stops = (1.-smoothstep(.001,.155,stopD))*step(3.,abs(x))*step(abs(x),12.);
    shadow *= 1.-stops*(.53+.35*(1.-smoothstep(.0,.048,stopD)));
    float wheelTracks = 1.-smoothstep(.08,.44,abs(abs(abs(z-18.4)-1.80)-.785));
    float skid = max(wear.g,road*wheelTracks*(.18+.24*laneNoise.r));
    float crack = mix(wear.b,smoothstep(.11,.72,wear.b),.61);
    float oldPatch = step(10.42+.021*weather.g,z)*step(-1.75,x)*step(x,15.6)*step(z,12.95);
    float stripes = max(band(z+scar.y-15.218,.067,aa),band(z+scar.y-21.58,.067,aa));
    float amber = band(z+scar.y-18.4,.069,aa)*road*(1.-crossing);
    float paint = max(wear.r,max(amber,road*stripes*(1.-crossing)));
    float flakes = .34*weather.a+.31*aggregate.r+.19*weather.g+.16*grain.b;
    float scuff = smoothstep(.46,.74,weather.r*.45+basin.r*.24+aggregate.g*.31);
    paint *= .104+.896*smoothstep(.291,.421,flakes+.023*basin.r-.147*skid-.089*scuff);
    paint *= (1.-.81*crack)*(1.-.41*skid);
    vec3 pigment = mix(vec3(.69,.704,.68),vec3(.774,.304,.049),min(1.,amber*2.));
    vec3 base = mix(vec3(.081,.080,.081),vec3(.069,.067,.064),road);
    base = mix(base,vec3(.117,.113,.107),footway);
    base = mix(base,vec3(.267,.256,.232),stone);
    base *= .94+detail*1.13+.17*weather.r+.12*(basin.r-.5)-.215*oldPatch;
    base *= 1.-.58*skid;
    base = mix(base,pigment*(.816+.176*weather.r+.617*detail-.15*scuff),paint);
    base *= 1.-.806*crack;
    float slab = min(abs(mod(x+.74,.84)-.42),.42);
    float joints = band(slab,.008,ax)*stone;
    joints = mix(joints,band(mod(z+.183,.63)-.315,.009,aa),vertical);
    joints += vertical*band(sideDrain-.131,.011,ax)+horizontal*band(crossDrain-.131,.011,aa);
    joints += vertical*band(mod(z+.183,.63)-.287,.021,aa)*band(sideDrain,.078,ax);
    joints += horizontal*band(mod(x+.74,.84)-.396,.021,ax)*band(crossDrain,.078,aa);
    joints += footway*.55*band(mod(x+.33,2.52)-1.26,.007,ax);
    float curbD = abs(abs(z-18.4)-3.6);
    float channel = band(curbD-.023,.015,aa)*stone;
    float silt = (1.-smoothstep(.022,.30,curbD))*(.46+weather.g)+gutter*.24;
    silt += surround*(.39+weather.g*.39)+patina*.52;
    float sand = min(1.,.81*silt+stops*.79+max(.0,wear.g-.21)*crack+gutter*(joints*.61+wear.g*.37));
    sand *= smoothstep(.32,.78,weather.g*.41+aggregate.b*.39+grain.b*.20);
    base *= 1.-.56*min(joints+channel,1.);
    base = mix(base,vec3(.119,.092,.058),min(.63,silt*max(.05,weather.b)));
    base = mix(base,vec3(.062,.071,.039),patina*clamp(.56+weather.g-.5,.0,1.));
    base = mix(base,vec3(.28,.205,.121)*(.6+grain.a),sand*.55);
    base *= 1.-.51*riser;
    float parking = (1.-smoothstep(12.,17.,abs(x)))*(1.-smoothstep(13.,14.,z));
    float water = .461+.24*(basin.r-.5)+.52*(basin.g-.5)+.191*(weather.g-.5)+.229*(weather.r-.5)+.105*(aggregate.r-.5);
    water += .12*(laneNoise.g-.5)*road + .055*wheelTracks*road;
    water += parking*(.027-.096*(1.-smoothstep(2.02,5.42,z)));
    water += .015*road + .021*oldPatch - .19*paving - .10*paint - .077*skid;
    water += .046*exp(-square((z-16.2)*.82))*exp(-square(x*.112));
    water += .044*exp(-square((z-9.06)*.72))*exp(-square((x-1.)*.13));
    water -= .048*detail;
    water += .068*patina;
    float wet = smoothstep(.287,.546,water);
    float dist = length(cameraPosition-vWorld);
    float horizon = smoothstep(22.,54.,dist);
    float puddle = smoothstep(.552,.618,water-.038*(grain.a-.5))*(1.-horizon);
    float shore = smoothstep(.532,.572,water)*(1.-smoothstep(.578,.599,water));
    float rough = mix(.901,.573,wet);
    rough = mix(rough,.084+.078*weather.g,puddle);
    rough = min(.95,rough+.062*paint+.082*skid+.131*crack+.14*stone);
    vec2 slope = .69*(weather.rg-.5)+.49*(aggregate.rg-.5)
              + 1.12*(weather.ba-.5)+.78*(aggregate.ab-.5)+.24*(basin.rg-.5)+1.65*(grain.rg-.5);
    vec3 V = normalize(cameraPosition-vWorld);
    float nDotV = clamp(V.y,.001,1.);
    float fresnel = .042+.958*pow(1.-nDotV,4.26);
    float clearCoat = mix(.091,.621,wet)+.335*puddle;
    clearCoat *= 1.-.68*crack-.255*min(1.,skid);
    clearCoat *= 1.-.237*paint;
    clearCoat *= (1.-.83*riser)*(1.-.76*horizon);
    float spec = min(.98,fresnel*max(.0,clearCoat)*max(.08,1.+detail*(.67-.63*puddle)+fleck*(1.62-1.51*puddle)));
    vec3 diffuse = max(vec3(.0008),base)*bounce(p)*(.982-.375*wet-.09*puddle-.188*shore);
    slope+=disturbance(p,dist,puddle);
    vec3 radiance = mirrored(slope,rough,nDotV);
    vec3 col = diffuse*(1.-.71*spec)+radiance*spec;
    col += specularLamps(V,slope,wet,puddle,fleck)*(1.-.92*riser)*(1.-.71*crack);
    col *= shadow;
    gl_FragColor = vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.048,.062,.105),smoothstep(66.,159.,dist));
  }
`
