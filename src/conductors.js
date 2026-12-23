import * as T from 'three'

// A cylindrical cable projects to less than one pixel at long range.
// Keep its 3D centreline, and integrate its projected width across the pixel.
export function wireBatch(scene) {
  const positions = [],
    axes = [],
    sides = [],
    indices = []
  function span(knots, radius, count) {
    const curve = new T.CatmullRomCurve3(
      knots.map((p) => new T.Vector3(...p)),
      false,
      'centripetal'
    )
    const p = new T.Vector3(),
      dir = new T.Vector3()
    let index = positions.length / 3
    for (let j = 0; j <= count; j++, index += 2) {
      curve.getPoint(j / count, p)
      curve.getTangent(j / count, dir)
      positions.push(p.x, p.y, p.z, p.x, p.y, p.z)
      axes.push(dir.x, dir.y, dir.z, dir.x, dir.y, dir.z)
      sides.push(-radius, radius)
      if (j) indices.push(index - 2, index - 1, index, index - 1, index + 1, index)
    }
  }
  function finish() {
    const lines = new T.BufferGeometry()
    lines.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    lines.setAttribute('axis', new T.Float32BufferAttribute(axes, 3))
    lines.setAttribute('edge', new T.Float32BufferAttribute(sides, 1))
    lines.setIndex(indices)
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: { metresPerPixel: { value: 0.001 } },
      vertexShader: `
        uniform float metresPerPixel;
        attribute vec3 axis;
        attribute float edge;
        varying vec3 vLine;
        void main(){
          vec3 pos=(modelViewMatrix*vec4(position,1.)).xyz;
          vec3 slope=mat3(modelViewMatrix)*axis;
          vec2 d=slope.xy*(-pos.z)+pos.xy*slope.z;
          vec2 n=vec2(-d.y,d.x)*inversesqrt(max(1.e-10,dot(d,d)));
          float width=abs(edge);
          float pixel=metresPerPixel*max(.05,-pos.z);
          float offset=(width+pixel*.92)*sign(edge);
          pos.xy+=offset*n;
          gl_Position=projectionMatrix*vec4(pos,1.);
          vLine=vec3(offset,width,length(pos));
        }`,
      fragmentShader: `
        varying vec3 vLine;
        void main(){
          float delta=max(.00001,length(vec2(dFdx(vLine.x),dFdy(vLine.x))));
          float r=vLine.y/delta;
          float s=abs(vLine.x)/delta;
          float coverage=clamp(.5+r-s,0.,min(1.,2.*r));
          float fog=1.-exp(-.00003136*vLine.z*vLine.z);
          vec3 c=mix(vec3(.0056,.0063,.0108),vec3(.163,.245,.37),fog);
          gl_FragColor=vec4(c,coverage);
        }`,
    })
    const mesh = new T.Mesh(lines, material),
      viewport = new T.Vector4()
    mesh.name = 'Service drops and distribution lines'
    mesh.onBeforeRender = (renderer, scene, camera) => {
      renderer.getCurrentViewport(viewport)
      material.uniforms.metresPerPixel.value = 2 / (viewport.w * Math.abs(camera.projectionMatrix.elements[5]))
    }
    scene.add(mesh)
  }
  return { span, finish }
}
