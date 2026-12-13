import {useId,useState} from 'react'
import {curveBasis,line,range} from 'd3'

// Small axonometric mark for the city entrance, drawn block by block.
export function CityIcon(){
  const units=[16,29,15,23,46,32,11,22,13]
  return <svg className="city-icon" viewBox="0 0 92 80" aria-hidden="true">
    <path d="M2 56L46 34L90 56L46 78Z" stroke="#65eade" fill="#0a1523"/>
    {units.map((h,i)=>{
      const row=Math.floor(i/3),col=i%3
      const color=[0,1,3,5,6].includes(i)?'#65eade':'#ff79a5'
      return <g key={i} transform={'translate('+(46+(col-row)*14)+' '+(42+(row+col)*7)+')'} stroke={color} strokeWidth=".85">
        <path d={'M-5 0V-'+h+'l5 -2.5 5 2.5V0l-5 2.5Z'} fill="#0a1020"/>
        <path d={'M-5 -'+h+'l5 -2.5 5 2.5 -5 2.5Z'} fill={color}/>
        <path d={'M0 2.5v-'+h+'l5 -2.5v'+h+'Z'} fill={color} opacity=".4"/>
        {range(3,h-1,3.5).map(y=><path key={y} d={'M-4 -'+y+'l3 1.5m2 0 3 -1.5'}/>)}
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
        fill={'AAABBAABABABBAAABABAABBBB'[i]==='A'?'var(--aqua)':'var(--pink)'}/>)}</g>:
    chart?<g>{range(15).map(i=><path key={i} d={'M-4 '+(85-i*4)+' Q50 '+(14+i*6)+',79 50 T153 '+(10+i*5)}
      fill="none" stroke={i>6?'var(--aqua)':'var(--pink)'} strokeWidth="1.6"/>)}</g>:
    <g>{range(21).map(i=><ellipse key={i} cx="72" cy="48" rx={n%20+23} ry={34+i*.68} fill="none" stroke={i>11?'var(--pink)':'var(--aqua)'}
      transform={'rotate('+(n+i*6)+' 72 48)'} strokeWidth="1.05"/>)}</g>}
  </svg>
}
// A moveable ridgeline plot, drawn with cubic B-splines.
export function SunsetPrint(){
  const [x,move]=useState(275)
  const id=useId()
  return <svg className="print" viewBox="0 0 500 340" aria-hidden="true" onPointerMove={e=>{
    const r=e.currentTarget.getBoundingClientRect()
    move(90+320*(e.clientX-r.left)/r.width)
  }} onPointerLeave={()=>move(275)}>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ffcd8e"/><stop offset="1" stopColor="#ff428d"/></linearGradient></defs>
    <circle cx="267" cy="152" r="131" fill={'url(#'+id+')'}/>
    {range(34).map(i=>{
      const d=pathLine(range(102).map(t=>{
        const a=t*5-x+Math.cos(i/7)*60
        const h=Math.exp(-.000068*a*a)
        return 172+i*4.6 - h*(56+28*Math.sin(t*.29+i*.27)+12*Math.cos(t*.45-i*.21))*Math.sin(Math.PI*(i+5)/40)
      }))
      return <path key={i} d={d+' L505 352H0Z'} fill="var(--bg)" stroke={i<12?'#ff86b1':'#65dece'} strokeWidth="1.1"/>
    })}
  </svg>
}
