import * as THREE from 'three'

const radians = Math.PI / 180
const home = {longitude:82, tilt:27}
const denton = new THREE.Vector3().setFromSphericalCoords(1, (90 - 33.21)*radians, -97.15*radians)

// The source textures are equirectangular. SphereGeometry puts its seam at
// negative X, so move the texture's prime meridian to positive Z.
const surface = {
  vertexShader: `
    varying vec2 atlas;
    varying vec3 face;
    void main() {
      atlas = uv + vec2(.25, 0.);
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    uniform sampler2D lights;
    uniform sampler2D terrain;
    varying vec2 atlas;
    varying vec3 face;
    void main() {
      vec3 n = normalize(face);
      float z = clamp(n.z, 0., 1.);
      vec3 rock = texture2D(terrain, atlas).rgb;
      float land = smoothstep(.23, .8, rock.g);
      float clouds = smoothstep(.03, .9, rock.b);
      float height = rock.r;
      float rim = 1. - z;
      float sun = max(0.,dot(n,normalize(vec3(.38,.78,.32))));
      float relief = texture2D(terrain,atlas+vec2(.00072,.0011)).r-height;

      // Screen-printed land and oceans under a polished clear shell.
      // A world-space raster follows the continents through a rotation.
      vec2 grid = atlas * vec2(24.,12.);
      vec2 coord = grid * 6.;
      float dotSize = length(fract(coord)-.5);
      float aa = clamp(length(fwidth(coord))*.38,.02,.35);
      float screen = 1.-smoothstep(.245-aa,.245+aa,dotSize);
      float light = .5+.54*sun+.23*n.y;
      vec3 sea = vec3(.027,.021,.036) + vec3(.052,.046,.056)*sun;
      vec3 dry = vec3(.84,.016,.056)*light;
      dry += vec3(.32,.12,.11)*height+vec3(.49,.22,.24)*relief;
      dry *= 1.-.32*screen;
      vec3 c = mix(sea,dry,land);
      c += vec3(.56,.37,.38)*clouds*(.1+.22*sun+.45*pow(sun,5.));

      // City lights use both fine texture and a lower-resolution bloom.
      vec3 night = texture2D(lights,atlas,-.6).rgb;
      float city = max(0., night.r-night.b*.62-.012);
      float bloom = max(0.,texture2D(lights,atlas,2.).r-.047);
      c += (vec3(1.,.86,.79)*pow(city,.75)*1.86 + vec3(1.,.33,.29)*bloom*1.3)
        *smoothstep(.035,.36,z)*(1.-.48*clouds);

      vec2 cell = abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.00001));
      float net = 1.-smoothstep(0.,.96,min(cell.x,cell.y));
      c += vec3(.48,.35,.34)*net*.53*smoothstep(.06,.56,z);

      // The red edge reflected from the cover and a narrow studio light.
      float glint = max(0.,dot(n,normalize(vec3(-.38,.77,.5))));
      float edge = .5+.5*dot(n.xy,vec2(-.67,.74));
      c += vec3(.68,.027,.052)*pow(rim,1.65)*(.45+1.65*edge);
      c += vec3(.66,.54,.54)*pow(rim,6.)*(.15+1.2*edge);
      c += vec3(.38,.36,.38)*pow(glint,12.);
      c += vec3(.72,.68,.66)*pow(glint,55.)*smoothstep(.29,.48,rim);
      c += vec3(1.,.97,.9)*pow(rim,18.)*(.52+.85*edge);
      gl_FragColor = vec4(c,1.);
    }`
}

export function createGlobe(
  canvas:HTMLCanvasElement, context:WebGL2RenderingContext, marker:HTMLElement,
  images:HTMLImageElement[], signal:AbortSignal
) {
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  let failed=false
  renderer.debug.onShaderError=()=>{failed=true}
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z = 5
  const [lights,terrain] = images.map(image=>{
    const texture=new THREE.Texture(image)
    texture.wrapS=THREE.RepeatWrapping
    texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4)
    texture.needsUpdate=true
    return texture
  })
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1,192,128),
    new THREE.ShaderMaterial({...surface,uniforms:{lights:{value:lights},terrain:{value:terrain}}}))
  scene.add(globe)

  const pin = new THREE.Vector3()
  const leader=marker.querySelector('path')!
  const initial=leader.getAttribute('d')!
  let frame=0, last=0, time=0, visible=true, playing=false
  let {longitude,tilt}=home
  let size=0
  function render(now:number,force=false) {
    frame=0
    if(!visible || document.hidden || signal.aborted)return
    if(playing) {
      frame=requestAnimationFrame(render)
      if(!force && now-last<32)return
      time+=Math.min(64,now-last)/1000
    }
    last=now
    if(size && canvas.width!==size)renderer.setSize(size,size,false)
    // A short arc keeps the campus in view until the reader takes control.
    globe.rotation.set(tilt*radians,(longitude+Math.sin(time*.19)*5)*radians,-.12,'ZXY')
    renderer.render(scene,camera)
    // This is an orthographic view with half-width 1. The overlay uses
    // the very same rotation and disappears on the far side of the globe.
    pin.copy(denton).applyQuaternion(globe.quaternion)
    const x=(50+50*pin.x).toFixed(3)
    const y=(50-50*pin.y).toFixed(3)
    marker.style.setProperty('--x',x+'%')
    marker.style.setProperty('--y',y+'%')
    leader.setAttribute('d','M17 59H24L'+x+' '+y)
    marker.hidden=pin.z<.08
  }
  function request(){
    if(!frame && visible && !signal.aborted)frame=requestAnimationFrame(render)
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
  signal.addEventListener('abort',()=>{
    sizeObserver.disconnect()
    visibility.disconnect()
    cancelAnimationFrame(frame)
    marker.hidden=false
    marker.style.removeProperty('--x')
    marker.style.removeProperty('--y')
    leader.setAttribute('d',initial)
    globe.geometry.dispose()
    globe.material.dispose()
    lights.dispose()
    terrain.dispose()
    renderer.dispose()
  },{once:true})
  resize()
  if(failed)throw Error('Unsupported globe shader')
  return {
    move(dx:number,dy:number) {
      longitude=(longitude+dx)%360
      tilt=THREE.MathUtils.clamp(tilt+dy,-80,80)
      request()
    },
    reset(){
      longitude=home.longitude
      tilt=home.tilt
      time=0
      request()
    },
    play(on:boolean){playing=on;request()}
  }
}
