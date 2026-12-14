import {useId,useState} from 'react'
import {curveBasis,line,range} from 'd3'
import texas from './texas.json'
import {studies} from './studies'
import {surgery} from './data'

export function Tide(){
  return <svg className="tide" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="var(--crest)" stopOpacity=".62"/>
        <stop offset=".12" stopColor="var(--wave)" stopOpacity=".5"/>
        <stop offset=".6" stopColor="var(--crest)" stopOpacity=".28"/>
        <stop offset="1" stopColor="var(--wave)" stopOpacity=".1"/>
      </linearGradient>
      <linearGradient id="fade">
        <stop stopColor="var(--crest)" stopOpacity="0"/>
        <stop offset=".76" stopColor="var(--crest)" stopOpacity=".85"/>
        <stop offset="1" stopColor="var(--crest)" stopOpacity=".4"/>
      </linearGradient>
    </defs>
    <g fill="url(#ribbon)" stroke="var(--crest)" strokeWidth="1.5">
      <path opacity=".45" d="M-10 570 C620 1130 970 180 1450 168 V960H-10Z"/>
      <path opacity=".74" d="M-10 665 C560 1030 1170 678 1450 227 V960H-10Z"/>
      <path opacity=".82" d="M-10 785 C350 550 900 1010 1450 371 V960H-10Z"/>
    </g>
    <g fill="none" stroke="url(#fade)" strokeWidth=".8">
      {range(18).map(i=><path key={i} d={`M-10 ${615+i*16} C450 ${1100-i*27} 920 ${75+i*68} 1450 ${140+i*17}`}/>)}
    </g>
  </svg>
}

export function TexasMark(){
  const id = useId()
  return <svg viewBox="0 0 330 305" width="330" height="305" className="texas-mark" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1=".2" y1=".05" x2=".7" y2="1">
        <stop stopColor="#88cfff"/><stop offset=".56" stopColor="#357fed"/><stop offset="1" stopColor="#1342be"/>
      </linearGradient>
    </defs>
    <path fill="#194bab" d={texas.outline} transform="translate(0 8)"/>
    <path fill={'url(#'+id+')'} d={texas.outline} stroke="#e5f6ff" strokeWidth="3"/>
    <path d={texas.borders} fill="none" stroke="#f1faff" strokeOpacity=".28" strokeWidth="1.8"/>
    {texas.counties.map(county=><path key={county.name} fill="white" d={county.path}/>)}
  </svg>
}

export function Cover({path}:{path:string}){
  const n=Array.from(path).reduce((a,c)=>a+c.charCodeAt(0),0)
  const totals=surgery.filter(d=>d.age!=='All ages' && d.procedure==='All procedures')
  return <svg className="cover" viewBox="0 0 144 96" aria-hidden="true">
    {path===studies[0].path?<g transform="translate(27 7) scale(.27)"><TexasMark/></g>:
    path===studies[1].path?<g>{totals.map((d,i)=>
      <g key={d.age} transform={'translate('+(18+i*19)+' 79)'}>
        <rect x="0" y={-d.before/6200} width="7" height={d.before/6200} rx="2" fill="var(--muted)" opacity=".42"/>
        <rect x="8" y={-d.after/6200} width="7" height={d.after/6200} rx="2" fill="var(--accent)"/>
      </g>)}</g>:
    <g>{range(21).map(i=><ellipse key={i} cx="72" cy="48" rx={n%20+23} ry={34+i*.68} fill="none" stroke={i>11?'var(--muted)':'var(--accent)'}
      transform={'rotate('+(n+i*6)+' 72 48)'} strokeWidth="1.05"/>)}</g>}
  </svg>
}
const pathLine=line<number>().x((_,i)=>i*5).y(y=>y).curve(curveBasis)
// A moveable ridgeline plot, drawn with cubic B-splines.
export function Field(){
  const [x,move]=useState(275)
  const id=useId()
  return <svg className="print" viewBox="0 0 500 340" aria-hidden="true" onPointerMove={e=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const r=e.currentTarget.getBoundingClientRect()
    move(90+320*(e.clientX-r.left)/r.width)
  }} onPointerLeave={()=>move(275)}>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#a9e1ff"/><stop offset="1" stopColor="#2169ed"/></linearGradient></defs>
    <circle cx="267" cy="152" r="131" fill={'url(#'+id+')'}/>
    {range(34).map(i=>{
      const d=pathLine(range(102).map(t=>{
        const a=t*5-x+Math.cos(i/7)*60
        const h=Math.exp(-.000068*a*a)
        return 172+i*4.6 - h*(56+28*Math.sin(t*.29+i*.27)+12*Math.cos(t*.45-i*.21))*Math.sin(Math.PI*(i+5)/40)
      }))
      return <path key={i} d={d+' L505 352H-5Z'} fill="var(--bg)" stroke={i<12?'var(--accent)':'#558eec'} strokeWidth="1.1"/>
    })}
  </svg>
}
