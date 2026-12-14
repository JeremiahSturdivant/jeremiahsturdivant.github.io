import {useEffect, useRef, useState} from 'react'
import {ArrowUpRight, LocateFixed, MoveHorizontal, Pause, Play} from 'lucide-react'
import {studies} from './studies'
import type {createGlobe} from './earth'

type World = ReturnType<typeof createGlobe>

// An engraved scale stays still while the globe rotates inside it.
function Scale(){
  return <svg className="scale" viewBox="-300 -300 600 600" aria-hidden="true">
    <g fill="none" stroke="currentColor">
      <circle r="276" opacity=".35" strokeWidth=".65"/>
      <circle r="258" opacity=".46" strokeWidth=".55"/>
      {Array.from({length:120},(_,i)=><path key={i} transform={'rotate('+i*3+')'} d={'M0 -276v'+(i%10?i%5?4:8:14)}
        opacity={i%10?'.58':'1'} strokeWidth={i%10?'.7':'1.2'}/>)}
    </g>
    {[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+')'} fill="currentColor" d="M0-287l3 11-3 11-3-11z"/>)}
  </svg>
}

export function Globe({covered}:{covered:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null)
  const marker=useRef<HTMLDivElement>(null)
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
    const fail=()=>{
      controller.abort()
      scene.current=undefined
      setReady(false)
    }
    el.addEventListener('webglcontextlost',fail,{signal})

    async function mount() {
      // Check the actual canvas before downloading the 3D engine. The last
      // frame needs to survive repaints when animation is paused.
      const context=el.getContext('webgl2',{
        alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'
      })
      if(!context)return
      const images=['/assets/night-lights.jpg','/assets/terrain.webp'].map(src=>{
        const image=new Image()
        image.src=src
        return image
      })
      const [{createGlobe}]=await Promise.all([import('./earth'),...images.map(i=>i.decode())])
      if(signal.aborted)return
      scene.current=createGlobe(el,context,marker.current!,images,signal)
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
  function reset(){
    setPlaying(false)
    scene.current?.reset()
  }
  return <div className="world" data-enter-media="">
    <div className="planet">
      <Scale/>
      <div className={'sphere'+(ready?' live':'')}>
        {!ready&&<img src="/assets/earth-dark.webp" width="1042" height="1042" alt="North America at night with Denton, Texas marked on the globe." fetchPriority="high"/>}
        <canvas ref={canvas} aria-hidden="true"/>
      </div>
      {ready&&<button className="spin" aria-label="Rotate globe" aria-description="Drag or use the arrow keys to turn the globe. Activate to turn 45 degrees. Home returns to Denton."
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
          if(e.key==='Home'){e.preventDefault();reset();return}
          const keys:Record<string,[number,number]>={ArrowRight:[12,0],ArrowLeft:[-12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}
          if(Object.hasOwn(keys,e.key)){e.preventDefault();turn(...keys[e.key])}
        }}/>}
      <div className="campus" ref={marker}>
        <div className="projection" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <path d="M19 62H23L39.872 42.666" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke"/>
          </svg>
          <i/>
        </div>
        <a href={studies[0].path+'#texas-trends'} className="glass secondary"
          aria-label="Denton, TX. Read the county comparison in my paper" title="Read the county comparison">
          Denton, TX <ArrowUpRight/>
        </a>
      </div>
    </div>
    {ready&&<div className="earth-tools">
      <span><MoveHorizontal/> Drag to rotate</span>
      <button aria-label="Find Denton on globe" title="Find Denton" onClick={reset}><LocateFixed/></button>
      <button aria-label={playing?'Pause globe':'Animate globe'} title={playing?'Pause globe':'Animate globe'} onClick={()=>setPlaying(!playing)}>
        {playing?<Pause/>:<Play/>}
      </button>
    </div>}
  </div>
}
