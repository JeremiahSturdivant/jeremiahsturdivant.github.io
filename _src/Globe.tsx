import {useEffect, useRef, useState} from 'react'
import {MoveHorizontal, Pause, Play} from 'lucide-react'
import type {createGlobe} from './earth'

type World = ReturnType<typeof createGlobe>

function Orbits(){
  // The same orbital details frame the WebGL scene and its static fallback.
  return <svg className="orbits" viewBox="-300 -300 600 600" aria-hidden="true">
    <defs>
      <radialGradient id="satellite" cx=".33" cy=".24" r=".75">
        <stop stopColor="white"/><stop offset=".23" stopColor="#86caff"/>
        <stop offset=".76" stopColor="#2064f2"/><stop offset="1" stopColor="#1148cf"/>
      </radialGradient>
    </defs>
    <g fill="none" stroke="currentColor">
      <ellipse rx="295" ry="118" transform="rotate(-29)"/>
      <ellipse rx="272" ry="155" transform="rotate(27)" strokeOpacity=".63"/>
      <circle r="242" strokeDasharray="1 7" strokeWidth="1.6"/>
    </g>
    {[[295,118,-29,196,6],[295,118,-29,14,8],[272,155,27,174,3.5],[272,155,27,-19,4],[242,242,0,-61,4],[242,242,0,135,5]].map(([rx,ry,angle,t,r],i)=>
      <g key={i} transform={`rotate(${angle}) translate(${rx*Math.cos(t*Math.PI/180)} ${ry*Math.sin(t*Math.PI/180)})`}>
        <circle r={r*2.7} fill="currentColor" opacity=".18"/>
        <circle r={r} fill="url(#satellite)" stroke="white" strokeWidth=".8"/>
      </g>)}
  </svg>
}

export function Globe({covered}:{covered:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null)
  const scene=useRef<World>(undefined)
  const drag=useRef<{id:number,x:number,y:number}|null>(null)
  const [ready,setReady]=useState(false)
  const [playing,setPlaying]=useState(false)
  const moved=useRef(false)
  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const controller=new AbortController()
    const {signal}=controller
    const change=()=>setPlaying(!motion.matches)
    change()
    motion.addEventListener('change',change,{signal})
    const el=canvas.current!
    const fail=()=>{controller.abort();scene.current=undefined;setReady(false)}
    el.addEventListener('webglcontextlost',fail,{signal})

    async function mount() {
      // Check the actual canvas before downloading the 3D engine. The last
      // frame needs to survive repaints when animation is paused.
      const context=el.getContext('webgl2',{
        alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'
      })
      if(!context)return
      const map=new Image()
      map.src='/assets/land.png'
      const [{createGlobe}]=await Promise.all([import('./earth'),map.decode()])
      if(signal.aborted)return
      scene.current=createGlobe(el,context,map,signal)
      setReady(true)
    }
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting || signal.aborted)return
      observer.disconnect()
      mount().catch(fail)
    })
    observer.observe(el)
    return ()=>{observer.disconnect();controller.abort();scene.current=undefined}
  },[])
  useEffect(()=>scene.current?.play(playing&&!covered),[playing,covered,ready])
  function turn(x:number,y:number) {
    setPlaying(false)
    scene.current?.move(x,y)
  }
  return <div className="world" data-enter-media="">
    <div className="planet">
      <Orbits/>
      <div className={'sphere'+(ready?' live':'')}>
        <canvas ref={canvas} aria-hidden="true"/>
      </div>
      {ready&&<button className="spin" aria-label="Rotate globe" aria-description="Drag or use the arrow keys to turn the globe. Activate to turn 45 degrees."
        onClick={e=>{if(e.detail===0||!moved.current)turn(45,0)}}
        onPointerDown={e=>{
          if(e.button!==0||drag.current)return
          moved.current=false
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current={id:e.pointerId,x:e.clientX,y:e.clientY}
        }}
        onLostPointerCapture={()=>drag.current=null}
        onPointerMove={e=>{
          const d=drag.current
          if(!d || d.id!==e.pointerId)return
          if(!moved.current&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return
          moved.current=true
          const scale=150/e.currentTarget.clientWidth
          turn((e.clientX-d.x)*scale,(e.clientY-d.y)*scale)
          d.x=e.clientX;d.y=e.clientY
        }}
        onKeyDown={e=>{
          const keys:Record<string,[number,number]>={ArrowRight:[12,0],ArrowLeft:[-12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}
          if(Object.hasOwn(keys,e.key)){e.preventDefault();turn(...keys[e.key])}
        }}/>}
    </div>
    {ready&&<div className="earth-tools">
      <span><MoveHorizontal/> Drag to rotate</span>
      <button aria-label={playing?'Pause globe':'Animate globe'} title={playing?'Pause globe':'Animate globe'} onClick={()=>setPlaying(!playing)}>
        {playing?<Pause/>:<Play/>}
      </button>
    </div>}
  </div>
}
