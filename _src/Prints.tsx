import {useId,useState} from 'react'
import {curveBasis,line,range} from 'd3'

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

// Axonometric miniature of the 25 voters in Election City.
export function CityIcon(){
  const units=[12,21,26,14,9,18,30,48,28,12,22,40,66,37,19,14,24,39,24,17,10,16,23,12,8]
  return <svg className="city-icon" viewBox="0 0 150 112" aria-hidden="true">
    <defs>
      <linearGradient id="facade" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#599cff"/><stop offset="1" stopColor="#1751c3"/>
      </linearGradient>
      <linearGradient id="tower" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#b3ebff"/><stop offset="1" stopColor="#5e9afc"/>
      </linearGradient>
    </defs>
    <path d="M4 72L75 37L146 72V77L75 112L4 77Z" fill="#5995ee"/>
    <path d="M4 72L75 37L146 72L75 107Z" fill="#ddecff" stroke="white"/>
    {units.map((h,i)=>{
      const row=Math.floor(i/5),col=i%5
      return <g key={i} transform={`translate(${75+(col-row)*14} ${44+(row+col)*7})`}>
        <path d={`M-11 0V-${h}l11 -5.5 11 5.5V0l-11 5.5Z`} fill={i%3?'url(#facade)':'url(#tower)'}/>
        <path d={`M-11 -${h}l11 -5.5 11 5.5 -11 5.5Z`} fill="#effcff" stroke="#94c2ff" strokeWidth=".5"/>
        <path d={`M0 5.5v-${h}l11 -5.5v${h}Z`} fill="#0032a0" opacity=".46"/>
        {range(3,h-1,4).map(y=><path key={y} d={`M-9 -${y}l7 3.5m4 0 7 -3.5`} stroke="#f0ffff" strokeWidth="1.4" opacity=".74"/>)}
      </g>
    })}
  </svg>
}
const pathLine=line<number>().x((_,i)=>i*5).y(y=>y).curve(curveBasis)
export function Cover({path}:{path:string}){
  const map=path.includes('district-lines'),chart=path.includes('benefits-backlog')
  const n=Array.from(path).reduce((a,c)=>a+c.charCodeAt(0),0)
  return <svg className="cover" viewBox="0 0 144 96" aria-hidden="true">
    {map?<g transform="translate(72 10) scale(1 .58) rotate(45) translate(0 -2)">{range(25).map(i=>
      <rect key={i} x={i%5*19} y={Math.floor(i/5)*19} width="16" height="16" rx="2"
        fill={'AAABBAABABABBAAABABAABBBB'[i]==='A'?'var(--accent)':'var(--muted)'}/>)}</g>:
    chart?<g>{range(15).map(i=><path key={i} d={'M-4 '+(85-i*4)+' Q50 '+(14+i*6)+',79 50 T153 '+(10+i*5)}
      fill="none" stroke={i>6?'var(--accent)':'var(--muted)'} strokeWidth="1.6"/>)}</g>:
    <g>{range(21).map(i=><ellipse key={i} cx="72" cy="48" rx={n%20+23} ry={34+i*.68} fill="none" stroke={i>11?'var(--muted)':'var(--accent)'}
      transform={'rotate('+(n+i*6)+' 72 48)'} strokeWidth="1.05"/>)}</g>}
  </svg>
}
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
