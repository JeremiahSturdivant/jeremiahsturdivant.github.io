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
      float sun = max(0., dot(n, normalize(vec3(.55, .84, -.14))));
      float facing = .5 + dot(n.xy, vec2(.245, .42));
      float light = .14 + .79 * facing + .75 * pow(sun, 3.);
      vec3 sea = vec3(.012,.034,.056) + vec3(.038,.104,.137)*light;
      vec3 dry = vec3(.055,.098,.114) + vec3(.092,.127,.125)*light;
      dry += vec3(.25,.22,.175)*height*light;
      vec3 c = mix(sea,dry,land);
      // Low, raking light picks out coastlines and topographic relief.
      float relief = texture2D(terrain, atlas+vec2(.00072, .0011)).r-height;
      c += (vec3(.22,.24,.21)*relief + .027*land)*light;
      c += vec3(.34,.47,.51)*clouds*(.07+.28*light+.63*pow(sun,4.));
      c *= .54 + .54 * facing;
      // Retain dim towns in the mipmaps while the largest cities have a
      // much broader pool of light. Blue in the source is ocean, not light.
      vec3 night = texture2D(lights,atlas,-.6).rgb;
      float city = max(0., night.r - night.b * .62 - .012);
      float bloom = max(0., texture2D(lights,atlas,2.).r - .047);
      c += (vec3(1.,.65,.26)*pow(city,.68)*1.63 + vec3(1.,.83,.54)*city*city
        + vec3(.68,.38,.12)*bloom*1.8) * smoothstep(.035,.36,z) * (1. - .48*clouds);

      // Fine graticule engraved into the inside of the glass.
      vec2 grid = atlas * vec2(24.,12.);
      vec2 cell = abs(fract(grid+.5)-.5) / max(fwidth(grid),vec2(.00001));
      float net = 1. - smoothstep(0.,.88,min(cell.x,cell.y));
      c += vec3(.14,.23,.22)*net*.39*smoothstep(.06,.56,z);
      // Fresnel reflection of the sky, with a very thin warm terminator.
      c += vec3(.055,.212,.295) * pow(rim,2.3) * (.15 + 1.45*facing);
      c += vec3(.46,.72,.76) * pow(rim,8.) * (.19 + .72*facing);
      c += vec3(.25,.31,.31) * pow(sun,6.);
      c += vec3(.87,.62,.32) * pow(sun,14.) * pow(rim,1.75);
      c += vec3(.94,.96,.91) * pow(rim,21.) * (.2 + .85*facing);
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
    leader.setAttribute('d','M19 62H23L'+x+' '+y)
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
