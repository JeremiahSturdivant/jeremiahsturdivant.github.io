import * as THREE from 'three'

// World units follow the 1983 × 793 illustration. Only geometry and light
// are rendered here. The skyline remains ordinary HTML when WebGL is off.
export function lightBay(canvas:HTMLCanvasElement){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
  if(!context)throw Error('WebGL unavailable')
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true})
  const scene=new THREE.Scene()
  const camera=new THREE.OrthographicCamera(0,1983,793,0,.1,1500)
  camera.position.z=1000
  const t={value:0}
  const mouse={value:new THREE.Vector2(-300,-300)}
  const target=new THREE.Vector2(-300,-300)
  const water=new THREE.PlaneGeometry(1420,196,172,78)
  const surface=new THREE.ShaderMaterial({
    uniforms:{t,mouse},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      uniform float t;
      varying vec2 p;
      void main(){
        vec3 v=position;
        float f=1.-uv.y;
        float z=log(1.+f*5.)*152.;
        v.z=sin(v.x*.043+z*.65+t*1.3)+cos(v.x*.065-z*.29+t*.95);
        v.y+=v.z*(.2+f*.9);
        p=v.xy+vec2(1273.,98.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float t;
      uniform vec2 mouse;
      float glow(float x, float center, float width){
        float d=(x-center)/width;
        return exp(-d*d);
      }
      void main(){
        float f=clamp((193.-p.y)/193.,0.,1.);
        float z=log(1.+f*5.)*163.;
        float x=p.x;
        float w=sin(z*.88+sin(x*.048+t*.48)+t*.98)+.54*sin(x*.12-z*1.52+t*1.35)
          +.38*sin(x*.034+z*2.06+t*1.6)+.26*sin(z*3.5+t*.86+x*.23);
        float light=smoothstep(.68,1.96,w);
        float shimmer=x+17.*sin(z*.37+t*1.25)+4.*cos(z*1.3+t);
        float warm=glow(shimmer,1354.,81.+f*66.);
        float pink=glow(shimmer,1050.,36.)+glow(shimmer,1709.,43.)+glow(shimmer,1836.,19.)+glow(shimmer,863.,27.)+.45*glow(shimmer,1294.,237.);
        float teal=glow(shimmer,1576.,14.)+glow(shimmer,1793.,13.)+glow(shimmer,985.,14.)+glow(shimmer,907.,9.);
        vec3 color=vec3(1.,.7,.34)*warm+vec3(1.,.12,.24)*pink+vec3(.19,.97,.96)*teal;
        float d=length((p-mouse)*vec2(.33,1.));
        color+=.35*exp(-d*.019)*vec3(.75,.92,1.)*(.5+.5*sin(d*.42-t*3.));
        float edge=smoothstep(0.,.08,f)*(1.-smoothstep(.59,1.,f))*(1.-smoothstep(1915.-160.*f,1950.-160.*f,x));
        gl_FragColor=vec4(color,edge*(.025+light*.76));
      }`
  })
  const ocean=new THREE.Mesh(water,surface)
  ocean.position.set(1273,98,0)
  scene.add(ocean)

  let seed=175
  const rand=()=>{seed=(seed*48271)%2147483647;return seed/2147483647}
  const pos:number[]=[]
  for(let i=0;i<248;i++){
    const x=rand()*1750, y=793-rand()*(x>1110?156:360)
    pos.push(x,y,rand()*25)
  }
  // Navigation lights on selected rooflines.
  for(const [x,y] of [[1112,447],[1757,312],[1641,392],[955,486],[1480,468],[1838,352],[1575,440]]){
    pos.push(x,793-y,46)
  }
  const sky=new THREE.BufferGeometry()
  sky.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  const stars=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t,mouse},
    vertexShader:`
      uniform float t;
      uniform vec2 mouse;
      varying float a;
      varying float roof;
      void main(){
        vec3 v=position;
        roof=step(40.,v.z);
        a=.52+.47*sin(t*(.65+fract(v.x))+v.x);
        float dist=length(mouse-v.xy);
        a+=.8*exp(-dist*.009);
        if(roof==0.)v.x+=sin(t*.19+v.z)*1.75;
        gl_PointSize=roof==1.?10.:1.4+a*2.6;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,
    fragmentShader:`
      varying float a;
      varying float roof;
      void main(){
        float d=length(gl_PointCoord-.5);
        float k=pow(max(0.,1.-2.*d),2.);
        gl_FragColor=roof==1.?vec4(1.,.35,.36,k*smoothstep(.64,.94,a)):vec4(.75,.9,1.,k*a*.97);
      }`
  })
  scene.add(new THREE.Points(sky,stars))

  let frame=0,last=0,inView=true
  function resize(){
    const w=Math.min(2048,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.45)))
    renderer.setSize(w,Math.round(w*793/1983),false)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function draw(now:number){
    frame=requestAnimationFrame(draw)
    if(now-last<1000/30-1)return
    t.value+=Math.min(65,now-last)/1000
    last=now
    mouse.value.lerp(target,.12)
    renderer.render(scene,camera)
  }
  function schedule(){
    cancelAnimationFrame(frame)
    if(inView&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()})
  io.observe(canvas)
  function move(e:PointerEvent){
    const r=canvas.getBoundingClientRect()
    target.set((e.clientX-r.left)*1983/r.width,(r.bottom-e.clientY)*793/r.height)
  }
  addEventListener('pointermove',move,{passive:true})
  document.addEventListener('visibilitychange',schedule)
  schedule()
  return ()=>{
    io.disconnect();observer.disconnect()
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange',schedule)
    removeEventListener('pointermove',move)
    renderer.clear()
    sky.dispose();stars.dispose();water.dispose();surface.dispose();renderer.dispose()
  }
}
