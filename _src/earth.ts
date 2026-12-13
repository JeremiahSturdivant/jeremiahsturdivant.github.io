import {geoDistance, geoInterpolate, range} from 'd3'
import * as THREE from 'three'

type Location = [number, number]
const rad = Math.PI / 180
const span = 2.86
function position([lon, lat]: Location) {
  return new THREE.Vector3().setFromSphericalCoords(1, (90 - lat) * rad, lon * rad)
}

// Orient the Natural Earth mask with Greenwich on the sphere's positive Z axis.
// Draw the graticule and evenly spaced, anti-aliased dots in geographic space.
// The glass lighting stays in view space while the geography turns beneath it.
const world = {
  vertexShader: `
    varying vec2 atlas;
    varying vec3 face;
    void main() {
      atlas = uv + vec2(.25, 0.);
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    uniform sampler2D land;
    uniform float night;
    varying vec2 atlas;
    varying vec3 face;
    float light(vec3 n, vec3 direction, float power) {
      return pow(max(0.,dot(n,normalize(direction))), power);
    }
    float band(float x, float peak, float width) {
      float d = (x-peak)/width;
      return exp(-d*d);
    }
    void main() {
      vec3 n = normalize(face);
      float z = max(n.z,0.);
      float side = .5 + dot(n.xy,vec2(.32,-.38));
      float coast = texture2D(land,atlas).r;
      vec2 grid = atlas*vec2(24.,12.);
      vec2 cell = abs(fract(grid+.5)-.5) / max(fwidth(grid),vec2(.00001));
      float net = 1.-smoothstep(.08,1.05,min(cell.x,cell.y));

      // A hexagonal grid with shorter rows near the poles.
      float row = floor(atlas.y*186.);
      float cols = max(1.,floor(322.*sin(3.14159*(row+.5)/186.)+.5));
      vec2 pixel = vec2(atlas.x*cols+mod(row,2.)*.5, atlas.y*186.);
      vec2 center = floor(pixel)+.5;
      vec2 sampleAt = vec2((center.x-mod(row,2.)*.5)/cols,center.y/186.);
      float dry = texture2D(land,sampleAt,-2.).r;
      float d = length((fract(pixel)-.5)*vec2(1.,.865));
      float aa = min(.23, .45 * fwidth(d));
      float dotMask = (1.-smoothstep(.308-aa,.308+aa,d))*smoothstep(.16,.78,dry);
      float detail = smoothstep(.13,.5,z);
      dotMask = mix(.3*coast,dotMask,detail);

      // Transmitted blue light, a cool shadow and a bright lower caustic.
      vec3 ice = mix(vec3(.99,1.,1.),vec3(.46,.70,1.),side);
      vec3 deep = mix(vec3(.09,.28,.53),vec3(.009,.04,.135),side);
      vec3 sea = mix(ice,deep,night);
      sea += vec3(.07,.11,.15)*light(n,vec3(-.4,.45,.73),5.);
      sea -= vec3(.13,.1,.045)*band(z,.42,.27)*(.25+.75*side)*(1.-.78*night);
      sea += vec3(.05,.19,.21)*light(n,vec3(.23,-.86,.56),14.);
      sea += mix(vec3(.32,.27,.15),vec3(.05,.13,.23),night)*band(z,.31,.16)*(1.-n.y)*.52;
      sea = mix(sea,mix(vec3(.24,.48,.93),vec3(.17,.45,.82),night),coast*.23);
      sea = mix(sea,mix(vec3(.21,.45,.88),vec3(.44,.78,1.),night),net*(.23-.07*night));
      vec3 pigment = mix(vec3(.035,.23,.64),vec3(.18,.56,.99),.5+.5*n.y);
      pigment = mix(pigment,mix(vec3(.16,.5,.99),vec3(.75,.98,1.),.5+.5*n.y),night);
      vec3 c = mix(sea,pigment,dotMask*.98);

      // Fresnel edge, a narrow blue bevel and broad softbox reflections.
      float top = .5+dot(n.xy,vec2(-.24,.42));
      c = mix(c,vec3(.08,.36,.95),(.51+.22*night)*band(z,.18,.10));
      c += vec3(.7,.85,1.)*(.44+.36*top)*band(z,.11,.06);
      c += vec3(.77,.92,1.)*.65*band(z,.255,.024)*pow(top,3.);
      c += vec3(.63,.78,1.)*.62*band(z,.34,.055)*pow(1.-top,4.);
      c += vec3(.78,.9,1.)*light(n,vec3(-.49,.65,.55),22.)*.24;
      c += vec3(.8,.92,1.)*light(n,vec3(-.54,.68,.47),85.)*.38;
      c += vec3(.9,.98,1.)*light(n,vec3(.65,-.68,.35),48.)*.74;
      c += vec3(.3,.59,1.)*pow(1.-z,9.)*.7;
      gl_FragColor = vec4(c,1.);
    }`
}

const bead = {
  vertexShader: `
    varying vec3 face;
    void main(){
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,
  fragmentShader: `
    varying vec3 face;
    uniform float night;
    void main(){
      vec3 n = normalize(face);
      float gloss = pow(max(dot(n,normalize(vec3(-.41,.53,.71))),0.),15.);
      vec3 c = mix(vec3(.0,.16,.78),vec3(.17,.65,1.),.5+.5*n.y);
      c += pow(1.-n.z,2.)*vec3(.84,.91,1.) + gloss + vec3(.15,.36,.7)*night;
      gl_FragColor = vec4(c,1.);
    }`
}

// Illustrative connections, not measured flows.
const texas: Location = [-97.13,33.21]
const london: Location = [-.12,51.5]
const brazil: Location = [-46.63,-23.55]
const hubs: Location[] = [texas,london,brazil,[-74,40.71],[-122.4,37.78],[-99.13,19.43],
  [3.4,6.5],[139.7,35.7],[151.2,-33.9],[77.2,28.6],[36.82,-1.29],[103.82,1.35]]
const connections = [[0,1],[0,2],[3,6],[4,3],[5,2],[1,6],[4,7],[1,9],[7,11],[8,11],[9,10],[6,10],[2,10]]

export function createGlobe(
  canvas:HTMLCanvasElement, context:WebGL2RenderingContext,
  map:HTMLImageElement, signal:AbortSignal
) {
  const land = new THREE.Texture(map)
  land.wrapS = THREE.RepeatWrapping
  land.needsUpdate = true
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  // Three reports shader link errors through this hook even with a valid
  // context. Keep the poster in that case, too.
  let failed=false
  renderer.debug.onShaderError=()=>{failed=true}
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-span/2,span/2,span/2,-span/2,.1,10)
  camera.position.z = 5
  const night = {value:0}
  const globe = new THREE.Group()
  scene.add(globe)
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(1,128,96),
    new THREE.ShaderMaterial({...world,uniforms:{land:{value:land},night}})))

  const ink = new THREE.MeshBasicMaterial({transparent:true,opacity:.75})
  const white = new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9})
  const glass = new THREE.ShaderMaterial({...bead,uniforms:{night}})
  const point = new THREE.SphereGeometry(1,20,14)
  function sphere(r:number, material:THREE.Material, parent:THREE.Group) {
    const mesh = new THREE.Mesh(point,material)
    mesh.scale.setScalar(r)
    parent.add(mesh)
    return mesh
  }
  for(const place of hubs) {
    const p=position(place)
    sphere(.032,white,globe).position.copy(p)
    sphere(.022,glass,globe).position.copy(p).multiplyScalar(1.022)
  }

  const paths = connections.map(([from,to],i)=>{
    const a=hubs[from], b=hubs[to]
    const along=geoInterpolate(a,b)
    const height=.13+.075*geoDistance(a,b)
    const curve=new THREE.CatmullRomCurve3(range(49).map(j=>{
      const t=j/48
      return position(along(t)).multiplyScalar(1.014+Math.sin(Math.PI*t)*height)
    }))
    globe.add(new THREE.Mesh(new THREE.TubeGeometry(curve,64,.003,6,false),i%3===0?white:ink))
    return {curve,dot:sphere(.012,i%3===0?glass:white,globe)}
  })

  let frame=0, last=0, time=0, visible=true, playing=false
  let longitude=53, tilt=21, size=0
  function render(now:number,force=false) {
    frame=0
    if(!visible || document.hidden || signal.aborted)return
    if(playing) {
      frame=requestAnimationFrame(render)
      if (!force && now-last<32)return
      time+=Math.min(64,now-last)/1000
    }
    last=now
    // Resizing a WebGL drawing buffer clears it. Resize and draw in the
    // same paint, even if the scene is paused or the viewport is changing.
    if(size && canvas.width!==size)renderer.setSize(size,size,false)
    globe.rotation.set(tilt*rad,(longitude+Math.sin(time*.17)*6)*rad,-.18,'ZXY')
    paths.forEach(({curve,dot},i)=>curve.getPoint((.17+i*.382+time*.09)%1,dot.position))
    renderer.render(scene,camera)
  }
  function request() {
    if(!frame && visible && !signal.aborted)frame=requestAnimationFrame(render)
  }
  function theme() {
    night.value=Number(document.documentElement.dataset.theme==='dark')
    ink.color.set(night.value?'#72cdff':'#2767eb')
    request()
  }
  function resize() {
    const next=Math.min(Math.round(canvas.clientWidth*THREE.MathUtils.clamp(devicePixelRatio,1.5,2)),1440)
    if(!next || next===size)return
    size=next
    cancelAnimationFrame(frame)
    render(performance.now(),true)
  }
  const sizeObserver=new ResizeObserver(resize)
  sizeObserver.observe(canvas)
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()})
  visibility.observe(canvas)
  document.addEventListener('visibilitychange',request,{signal})
  window.addEventListener('themechange',theme,{signal})
  signal.addEventListener('abort',()=>{
    sizeObserver.disconnect()
    visibility.disconnect()
    cancelAnimationFrame(frame)
    const geometries=new Set<THREE.BufferGeometry>(), materials=new Set<THREE.Material>()
    scene.traverse(node=>{
      if(node instanceof THREE.Mesh){geometries.add(node.geometry);materials.add(node.material)}
    })
    for(const geo of geometries)geo.dispose()
    for(const mat of materials)mat.dispose()
    land.dispose()
    renderer.dispose()
  },{once:true})
  theme()
  resize()
  if(failed)throw Error('Unsupported globe shader')
  return {
    move(dx:number, dy:number) {
      longitude=(longitude+dx)%360
      tilt=THREE.MathUtils.clamp(tilt+dy,-72,72)
      request()
    },
    play(on:boolean){playing=on;request()}
  }
}
