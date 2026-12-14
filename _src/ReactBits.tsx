// Adapted from React Bits' GlassSurface and ClickSpark (c39f1f69222).
// Copyright 2026 David Haz. See assets/react-bits-LICENSE.txt.
import {useEffect,useId,useRef,type HTMLAttributes} from 'react'

// Only the rim bends the scene behind the links. Mid-grey is neutral in
// feDisplacementMap, so text behind the centre doesn't jump as we scroll.
function displacementMap(w:number,h:number){
  const edge=Math.min(w,h)*.065
  const radius=Math.min(36,h/2)
  const svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="red" x1="1" x2="0">
        <stop stop-color="red" stop-opacity="0"/><stop offset="1" stop-color="red"/>
      </linearGradient>
      <linearGradient id="blue" x2="0" y2="1">
        <stop stop-color="blue" stop-opacity="0"/><stop offset="1" stop-color="blue"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}"/>
    <rect width="${w}" height="${h}" rx="${radius}" fill="url(#red)"/>
    <rect width="${w}" height="${h}" rx="${radius}" fill="url(#blue)" style="mix-blend-mode:difference"/>
    <rect x="${edge}" y="${edge}" width="${w-edge*2}" height="${h-edge*2}" rx="${radius-edge}" fill="rgb(128,128,128)" style="filter:blur(3px)"/>
  </svg>`
  return 'data:image/svg+xml,'+encodeURIComponent(svg)
}

export function GlassSurface({children,...props}:HTMLAttributes<HTMLDivElement>){
  const id='glass-'+useId().replace(/\W/g,'')
  const pane=useRef<HTMLDivElement>(null)
  const image=useRef<SVGFEImageElement>(null)
  useEffect(()=>{
    // Other engines support CSS blur but don't render SVG backdrop filters.
    const el=pane.current!
    const url='url(#'+id+')'
    if(!/Chrom(e|ium)\//.test(navigator.userAgent) || !CSS.supports('backdrop-filter',url))return
    const observer=new ResizeObserver(()=>{
      const {offsetWidth:w,offsetHeight:h}=el
      if(!w||!h)return
      image.current?.setAttribute('href',displacementMap(w,h))
      el.style.setProperty('--refraction',url)
    })
    observer.observe(el)
    return ()=>observer.disconnect()
  },[id])
  return <div {...props} ref={pane}>
    <svg aria-hidden="true" width="0" height="0" style={{position:'absolute',pointerEvents:'none'}}>
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
          <feImage ref={image} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="B" scale="-65" result="r"/>
          <feColorMatrix in="r" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="B" scale="-61" result="g"/>
          <feColorMatrix in="g" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="B" scale="-57" result="b"/>
          <feColorMatrix in="b" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
          <feBlend in="red" in2="green" mode="screen" result="rg"/>
          <feBlend in="rg" in2="blue" mode="screen"/>
        </filter>
      </defs>
    </svg>
    {children}
  </div>
}

// One small canvas at the last control pressed. There is no display loop
// between clicks, and reading, selecting text and chart scrubbing stay quiet.
export function ClickSpark(){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const el=canvas.current!
    const context=el.getContext('2d')
    if(!context)return
    const ctx=context
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0
    function stop(){
      cancelAnimationFrame(frame)
      el.hidden=true
    }
    function click(e:MouseEvent){
      if(motion.matches||!e.detail||!(e.target instanceof Element)||
        !e.target.closest('#navigation a,.routes a,.earth-tools button,.seg button,.chooser button,.field button'))return
      stop()
      const start=performance.now()
      const style=getComputedStyle(el)
      const colors=['--ink','--signal'].map(key=>style.getPropertyValue(key))
      el.style.transform='translate3d('+(e.clientX-56)+'px,'+(e.clientY-56)+'px,0)'
      el.hidden=false
      function draw(now:number){
        const progress=Math.max(0,(now-start)/360)
        if(progress>=1||motion.matches){stop();return}
        const eased=progress*(2-progress)
        ctx.clearRect(0,0,224,224)
        for(let i=0;i<10;i++){
          const angle=i*Math.PI/5+.16
          const distance=23+eased*(i%2?53:82)
          const length=(i%2?22:34)*(1-eased)
          ctx.strokeStyle=colors[i%2]
          ctx.lineWidth=5*(1-progress)
          ctx.beginPath()
          ctx.moveTo(112+distance*Math.cos(angle),112+distance*Math.sin(angle))
          ctx.lineTo(112+(distance+length)*Math.cos(angle),112+(distance+length)*Math.sin(angle))
          ctx.stroke()
        }
        frame=requestAnimationFrame(draw)
      }
      frame=requestAnimationFrame(draw)
    }
    document.addEventListener('click',click)
    motion.addEventListener('change',stop)
    return ()=>{stop();document.removeEventListener('click',click);motion.removeEventListener('change',stop)}
  },[])
  return <canvas aria-hidden="true" className="click-spark" ref={canvas} width="224" height="224" hidden/>
}
