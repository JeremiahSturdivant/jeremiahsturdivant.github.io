import {useEffect,useId,useRef,useState} from 'react'
import {pointer,range} from 'd3'
import texas from './texas.json'
import {studies} from './studies'
import {surgery} from './data'

const totals=surgery.filter(d=>d.age!=='All ages' && d.procedure==='All procedures')

// Miniature plates for the index. Their inputs are the same ones as the Lab's.
export function Cover({path}:{path:string}){
  const id=useId()
  const n=Array.from(path).reduce((a,c)=>a+c.charCodeAt(0),0)
  return <svg className={path===studies[0].path?'cover map':'cover chart'} viewBox="0 0 180 126" aria-hidden="true">
    <defs>
      <pattern id={id} width="15" height="15" patternUnits="userSpaceOnUse">
        <path d="M15 0H0V15" stroke="var(--muted)" strokeOpacity=".25" strokeWidth=".7" fill="none"/>
      </pattern>
      <pattern id={id+'-hatch'} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <path d="M0 0V3" stroke="var(--alt)" strokeWidth="1.5"/>
      </pattern>
    </defs>
    <rect width="180" height="126" fill="var(--bg)"/>
    <rect width="180" height="126" fill={'url(#'+id+')'}/>
    {path===studies[0].path?<g transform="translate(31 7) scale(.36)">
      <g className="texas-mark" stroke="var(--accent)">
        <path fill="var(--signal-shadow)" d={texas.outline} strokeWidth="3"/>
        <path d={texas.borders} fill="none" strokeOpacity=".68" strokeWidth="1.25"/>
        {texas.counties.map(c=><path key={c.name} fill="var(--ink)" strokeWidth="2" d={c.path}/>)}
      </g>
    </g>:path===studies[1].path?<g>
      <path d="M15 105H165" stroke="var(--muted)"/>
      {totals.map((d,i)=><g key={d.age} transform={'translate('+(21+i*24)+' 105)'}>
        <rect y={-d.before/5500} width="8" height={d.before/5500} fill={'url(#'+id+'-hatch)'} stroke="var(--alt)" strokeWidth=".6"/>
        <rect x="10" y={-d.after/5500} width="8" height={d.after/5500} fill="var(--chart)"/>
      </g>)}</g>:
    <g>{range(16).map(i=><ellipse key={i} cx="90" cy="63" rx={n%20+23} ry={34+i*.68} fill="none" stroke={i>11?'var(--muted)':'var(--accent)'}
      transform={'rotate('+(n+i*6)+' 90 63)'} strokeWidth="1.05"/>)}</g>}
  </svg>
}

type Point = [number,number]
// Projected points in the Census street plate's 660 × 580 viewBox.
const campus:Point=[257,309], square:Point=[439,260]
const stops:[Point,string][]=[[campus,'UNT'],[square,'Denton Square']]

export function DentonMap(){
  const id=useId()
  const map=useRef<SVGSVGElement>(null)
  const [interactive,enable]=useState(false)
  useEffect(()=>enable(true),[])
  const [[x,y],move]=useState(campus)
  const clamp=([a,b]:Point):Point=>[Math.min(550,Math.max(110,a)),Math.min(470,Math.max(110,b))]
  const nextStop=Math.hypot(x-campus[0],y-campus[1])<95?square:campus
  return <div className="field">
    <svg ref={map} viewBox="0 0 660 580" role="img" aria-label="The University of North Texas campus lies west of Denton Square.">
      <defs>
        <g id={id+'-streets'}>
          <image href="/assets/denton.svg" width="660" height="580"/>
          {stops.map(([[a,b],name])=><g key={name} transform={'translate('+a+' '+b+')'}>
            <circle r="10" stroke="var(--accent)" strokeWidth="1.3" fill="var(--smoke)"/>
            <circle r="4.5" fill="var(--accent)"/>
            <text y="-18" textAnchor="middle" fontSize="19" fontWeight="520" fill="var(--ink)" stroke="var(--bg)" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke">{name}</text>
          </g>)}
        </g>
        <clipPath id={id+'-lens'}><circle r="109"/></clipPath>
        <linearGradient id={id+'-edge'} x1=".1" y1=".1" x2=".89" y2=".94">
          <stop stopColor="var(--ink)"/><stop offset=".38" stopColor="var(--map-rim)"/><stop offset=".65" stopColor="var(--map-shadow)"/>
          <stop offset="1" stopColor="var(--map-edge)"/>
        </linearGradient>
        <radialGradient id={id+'-glass'} cx=".38" cy=".34" r=".68">
          <stop stopColor="var(--ink)" stopOpacity=".08"/><stop offset=".65" stopColor="var(--map-rim)" stopOpacity="0"/>
          <stop offset=".89" stopColor="var(--map-glass)" stopOpacity=".1"/><stop offset="1" stopColor="var(--ink)" stopOpacity=".34"/>
        </radialGradient>
      </defs>
      <use href={'#'+id+'-streets'} opacity=".62"/>
      <g transform={'translate('+x+' '+y+')'}>
        <circle r="116" fill="var(--shade)"/>
        <circle r="109" fill="var(--map-ground)"/>
        <g clipPath={'url(#'+id+'-lens)'}>
          <use href={'#'+id+'-streets'} transform={'scale(1.66) translate('+(-x)+' '+(-y)+')'}/>
        </g>
        <circle r="109" fill={'url(#'+id+'-glass)'} stroke={'url(#'+id+'-edge)'} strokeWidth="3"/>
        <circle r="104" fill="none" stroke="var(--shine)" strokeWidth="1.5"/>
        <path d="M-96 -32 A101 101 0 0 1 -9 -101" fill="none" stroke="var(--map-glint)" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round"/>
      </g>
    </svg>
    {interactive&&<button aria-label="Magnify the Denton street map"
      aria-description="Use arrow keys to move the lens. Press Enter to switch between UNT and Denton Square."
      title="Move the lens or click to switch landmarks"
      onPointerMove={e=>{
        if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
        move(clamp(pointer(e.nativeEvent,map.current!)))
      }}
      onClick={()=>move(nextStop)}
      onKeyDown={e=>{
        const keys:Record<string,Point>={ArrowRight:[x+22,y],ArrowLeft:[x-22,y],ArrowUp:[x,y-22],ArrowDown:[x,y+22],Home:campus,End:square}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();move(clamp(keys[e.key]))}
      }}/>}
  </div>
}
