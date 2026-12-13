import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Box,Grid2X2,LocateFixed,RotateCcw,X} from 'lucide-react'
import {scaleBand,range} from 'd3'
import {plans,electorate,tally,type Plan} from './Models'
import type {createCity} from './city'

const cells=range(5)
const scale=scaleBand<number>().domain(cells).range([0,280]).paddingInner(.09)
function Seats({counts}:{counts:Map<string,number>}){
  const n=Array.from(counts.values())
  return <svg viewBox="0 0 280 42" className="seatChart" role="img" aria-label={n.map((v,i)=>'District '+(i+1)+', '+v+' to '+(5-v)).join('. ')}>
    {cells.map(d=><g key={d} transform={'translate('+scale(d)+' 0)'}>
      <rect y="1" width={scale.bandwidth()} height="30" rx="4" fill={n[d]>=3?'var(--accent)':'var(--alt)'}/>
      <text x={scale.bandwidth()/2} y="21" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--on-accent)">{n[d]>=3?'A':'B'}</text>
      {cells.map(i=><circle key={i} cx={7+i*9.5} cy="38" r="2.5" fill={i<n[d]?'var(--accent)':'var(--alt)'}/>)}
    </g>)}
  </svg>
}
export default function Election({close}:{close:()=>void}){
  const [votes,setVotes]=useState(electorate)
  const [plan,setPlan]=useState<Plan>('Rows')
  const [hover,point]=useState<number|null>(null)
  const [map,toggle]=useState(false)
  const [fallback,setFallback]=useState(false)
  const [loaded,ready]=useState(false)
  const canvas=useRef<HTMLCanvasElement>(null)
  const city=useRef<ReturnType<typeof createCity>|null>(null)
  const change=useCallback((i:number)=>setVotes(v=>v.map((p,k)=>k===i?p==='A'?'B':'A':p)),[])
  const {counts,won}=tally(votes,plan)
  const a=votes.filter(p=>p==='A').length
  const flat=map||fallback
  useEffect(()=>{
    const surface=canvas.current!
    const context=surface.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(!context){setFallback(true);return}
    let cancelled=false
    const fail=()=>{
      if(cancelled)return
      cancelled=true
      city.current?.dispose()
      city.current=null
      point(null)
      setFallback(true)
    }
    surface.addEventListener('webglcontextlost',fail)
    import('./city').then(({createCity})=>{
      if(cancelled)return
      city.current=createCity(surface,context,change,point,matchMedia('(prefers-reduced-motion: reduce)').matches,fail)
      ready(true)
    }).catch(fail)
    return ()=>{cancelled=true;surface.removeEventListener('webglcontextlost',fail);city.current?.dispose()}
  },[change])
  useEffect(()=>{city.current?.update(votes.join(''),plans[plan])},[votes,plan,loaded,flat])
  function reset(){setVotes(electorate);setPlan('Rows');point(null);city.current?.home()}
  return <div className="e-inner">
    <div className="e-head">
      <span className="kicker">Data Lab</span>
      <button autoFocus className="circle" aria-label="Close Election City" onClick={close}><X/></button>
    </div>
    <div className="e-body">
      <div className="e-info">
        <h2>Election City</h2>
        <p>25 voters. Five districts. One seat each. Switch the map to see who wins without changing a single vote.</p>
        <div className="seg" role="group" aria-label="District map">{(Object.keys(plans) as Plan[]).map(p=>
          <button key={p} aria-pressed={p===plan} onClick={()=>setPlan(p)}>{p}</button>)}</div>
      </div>
      <div className="e-stage">
        <div className="e-toolbar">
          {!fallback&&<button onClick={()=>{toggle(!map);point(null)}}>{map?<Box/>:<Grid2X2/>}{map?'3D city':'2D grid'}</button>}
          {!flat&&<button onClick={()=>city.current?.home()}><LocateFixed/>Recenter</button>}
        </div>
        <div className="e-scene">
          <canvas ref={canvas} aria-hidden="true" style={{visibility:flat?'hidden':'visible'}}/>
          {!flat&&!loaded&&<span className="load">Building city…</span>}
          {flat&&<div className="e-flat" role="group" aria-label="Change a vote">
            {votes.map((v,i)=>{
              const district=plans[plan][i]
              return <button key={i} onClick={()=>change(i)} aria-label={v+district+', voter '+(i+1)+'. Party '+v+', district '+district+'. Switch party'}
                onFocus={()=>point(i)} onBlur={()=>point(null)} style={{background:v==='A'?'var(--accent)':'var(--alt)',
                borderRightWidth:i%5!==4&&plans[plan][i+1]!==district?7:1,
                borderBottomWidth:i<20&&plans[plan][i+5]!==district?7:1}}>{v}<sup>{district}</sup></button>
            })}
          </div>}
        </div>
        <div className="instruction">{hover!==null?'District '+plans[plan][hover]+'  ·  Voter '+(hover+1)+'  ·  Party '+votes[hover]:
          flat?(fallback?'2D view · ':'')+'Select a voter to switch parties':'Drag to rotate · Select a building to switch its vote'}</div>
      </div>
      <div className="e-result">
        <div aria-live="polite" aria-atomic="true" className="score">
          <span>Party A<b>{won} {won===1?'seat':'seats'}</b>{a*4}% of votes</span>
          <span>Party B<b>{5-won} {won===4?'seat':'seats'}</b>{100-a*4}% of votes</span>
        </div>
        <Seats counts={counts}/>
        <div className="e-links"><button onClick={reset}><RotateCcw/>Reset</button>
          <a href="/writing/district-lines/">How it works<ArrowUpRight/></a></div>
      </div>
    </div>
  </div>
}
