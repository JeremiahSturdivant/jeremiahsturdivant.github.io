import {useId,useState} from 'react'
import {area,line,scaleLinear} from 'd3'
import {Choice,Frame} from './FigureFrame'
import {counties,rate,rates,regions,years} from './data'
import texas from './texas.json'

const percent=(value:number)=>value.toFixed(1)+'%'
const difference=(value:number)=>(value>0?'+':'')+value.toFixed(1)
const start=years[0],end=years[years.length-1]
const x=scaleLinear([start,end],[0,500]).clamp(true)
const y=scaleLinear([0,25],[200,0])
type Point = {year:number,rate:number}
const trace=line<Point>().x(d=>x(d.year)).y(d=>y(d.rate))
const shade=area<Point>().x(d=>x(d.year)).y1(d=>y(d.rate)).y0(200)

function Trend({county,year,chooseYear}:{county:string,year:number,chooseYear:(value:number)=>void}){
  const id=useId()
  const points=rates.get(county)!
  function inspect(clientX:number,plot:HTMLElement){
    const bounds=plot.getBoundingClientRect()
    chooseYear(Math.round(x.invert(500*(clientX-bounds.left)/bounds.width)))
  }
  return <div className="trend">
    <div className="trend-legend">
      <span>{county} County</span><span>Texas</span>
    </div>
    <div className="trend-lines" aria-hidden="true"
      onPointerMove={e=>{if(e.pointerType!=='touch')inspect(e.clientX,e.currentTarget)}}
      onClick={e=>inspect(e.clientX,e.currentTarget)}>
      {y.ticks(5).map(tick=><span key={tick} style={{top:y(tick)/2+'%'}}>{tick}%</span>)}
      <svg viewBox="0 0 500 200" preserveAspectRatio="none">
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--blue)" stopOpacity=".24"/>
          <stop offset="1" stopColor="var(--blue)" stopOpacity=".01"/>
        </linearGradient></defs>
        <path key={'a'+county} fill={'url(#'+id+')'} d={shade(points)!}/>
        <path d={trace(rates.get('Texas')!)!} stroke="var(--body)" strokeDasharray="6 5" strokeWidth="2"/>
        <path className="draw" key={county} pathLength="1" d={trace(points)!} stroke="var(--accent)" strokeWidth="3"/>
        <line x1={x(year)} x2={x(year)} y1="0" y2="200" stroke="var(--accent)" opacity=".5"/>
      </svg>
      {['Texas',county].map(region=>rates.get(region)!.map(d=>
        <i key={region+d.year} className={region==='Texas'?'state-dot':''} data-active={year===d.year}
          style={{left:x(d.year)/5+'%',top:y(d.rate)/2+'%'}}/>))}
    </div>
  </div>
}

function CountyMap({county,choose,year}:{county:string,choose:(value:string)=>void,year:number}){
  const id=useId()
  const [cx,cy]=texas.counties.find(c=>c.name===county)!.center
  // The list alongside the map gives each small county a full keyboard and touch target.
  return <svg className="county-map" viewBox="0 0 334 332" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".65" y2="1">
        <stop stopColor="var(--blue)" stopOpacity=".07"/>
        <stop offset="1" stopColor="var(--blue)" stopOpacity=".26"/>
      </linearGradient>
    </defs>
    <path d={texas.outline} fill={'url(#'+id+')'} stroke="var(--accent)" strokeOpacity=".54" strokeWidth="1.3"/>
    <path d={texas.borders} fill="none" stroke="var(--accent)" opacity=".3" strokeWidth=".66"/>
    <path d="M225 118 Q198 161 121 217 M282 204 L296 232" fill="none" stroke="var(--muted)" strokeDasharray="3 4"/>
    {texas.counties.map(c=><path key={c.name} className="county-shape" d={c.path}
      fill={c.name===county?'var(--alt)':'var(--accent)'} stroke="var(--panel)" strokeWidth="1"
      onClick={()=>choose(c.name)}><title>{c.name} County</title></path>)}
    <g className="pin" style={{transform:'translate('+cx+'px,'+cy+'px)'}}>
      <circle r="16" fill="var(--alt)" opacity=".13"/>
      <circle r="10" stroke="var(--alt)" fill="none" strokeWidth="1.4"/>
      <circle r="3" fill="var(--panel)" stroke="var(--alt)" strokeWidth="2"/>
    </g>
    {/* Enlarge the same projected paths around Dallas–Fort Worth for direct selection. */}
    {texas.counties.map(c=>{
      const harris=c.name==='Harris'
      const [x,y]=harris?[296,252]:[(c.center[0]-222)*4.4+6,(c.center[1]-88)*4.4+219]
      return <g key={c.name} className="detail-county" onClick={()=>choose(c.name)}
        data-selected={county===c.name} textAnchor="middle">
        {harris?<rect x="262" y="231" width="68" height="51" rx="10"/>:
          <path d={c.path} transform="translate(6 219) scale(4.4) translate(-222 -88)" vectorEffect="non-scaling-stroke"/>}
        <text x={x} y={y-3}>{c.name}</text>
        <text x={x} y={y+12}>{percent(rate(c.name,year))}</text>
      </g>
    })}
  </svg>
}

export function Texas({lab}:{lab:boolean}){
  const yearId=useId()
  const [view,setView]=useState(lab?'Map':'Trend')
  const [county,setCounty]=useState('Tarrant')
  const [year,setYear]=useState(end)
  const state=rate('Texas',year)
  const current=rate(county,year)
  const gap=current-state
  return <Frame name="Texas child poverty" lab={lab}
    controls={<Choice label="Texas view" options={['Trend','Map']} value={view} select={setView}/>}>
    <div className="readings" role="status" aria-atomic="true">
      <span>{county} County<b>{percent(current)}</b></span>
      <span>Texas<b>{percent(state)}</b></span>
      <span>Gap in {year}<b>{difference(gap)} <abbr title="percentage points">pp</abbr></b></span>
    </div>
    <div className={'texas-data '+(view==='Map'?'map-view':'line-view')}>
      {view==='Map'?<CountyMap county={county} choose={setCounty} year={year}/>:<Trend county={county} year={year} chooseYear={setYear}/>}
      <div className="county-choice" role="group" aria-label="Select a county">
        {counties.map(name=><button key={name} aria-pressed={name===county} onClick={()=>setCounty(name)}>
          {name}<span>{percent(rate(name,year))}</span>
        </button>)}
      </div>
      <div className="year-control">
        <label htmlFor={yearId}>Year</label>
        <input type="range" id={yearId} min={start} max={end} step="1" value={year}
          onChange={e=>setYear(e.target.valueAsNumber)}
          style={{backgroundSize:x(year)/5+'% 4px,100% 4px'}}/>
        <div role="group" aria-label="Choose year">
          {years.map(value=><button key={value} onClick={()=>setYear(value)} aria-pressed={year===value}>{value}</button>)}
        </div>
      </div>
    </div>
  </Frame>
}

const rateScale=scaleLinear([0,25],[0,100])
const gapScale=scaleLinear([-15,15],[0,100])

export function Annual({year}:{year:number}){
  const [view,setView]=useState('Rates')
  const gaps=view==='Gap vs. Texas'
  const baseline=rate('Texas',year)
  const scale=gaps?gapScale:rateScale
  return <Frame name={'Child poverty in '+year}
    controls={<Choice label={'Comparison for '+year} options={['Rates','Gap vs. Texas']} value={view} select={setView}/>}>
    <div className="annual" aria-live="polite">
      {gaps&&<span className="units">Percentage points above (+) or below (−) the statewide rate</span>}
      {regions.map(region=>{
        const value=rate(region,year)-(gaps?baseline:0)
        const zero=scale(0)
        return <div key={region} className="annual-row" data-state={region==='Texas'}>
          <span>{region}</span>
          <span className="track" aria-hidden="true">
            <i style={{left:Math.min(zero,scale(value))+'%',width:Math.abs(scale(value)-zero)+'%'}}
              data-negative={value<0}/>
            <span className="baseline" style={{left:scale(gaps?0:baseline)+'%'}}/>
          </span>
          <b>{gaps?difference(value)+' pp':percent(value)}</b>
        </div>
      })}
    </div>
  </Frame>
}
