import {useId,useState,type ReactNode} from 'react'
import {flushSync} from 'react-dom'
import {createRoot} from 'react-dom/client'
import {ChevronDown} from 'lucide-react'
import {csvParse,extent,line,max,min,range,scaleLinear} from 'd3'
import {rate,regions,surgery,years} from './data'
import texasCSV from '../assets/data/texas-indicators.csv'

const records=csvParse(texasCSV,row=>({series:row.series,year:+row.year,value:+row.value}))
const first=years[0],last=years[years.length-1]
const whole=new Intl.NumberFormat('en-US').format
const percent=(value:number)=>value.toFixed(1)+'%'
const signed=(value:number)=>(value>0?'+':'')+value

function Select({name,options,value,select}:{
  name:string,options:string[],value:string,select:(value:string)=>void
}){
  return <label className="chart-select">
    <span>{name.endsWith('year')?'Year':'Measure'}</span>
    <select aria-label={name} value={value} onChange={e=>select(e.target.value)}>
      {options.map(item=><option key={item}>{item}</option>)}
    </select>
    <ChevronDown size={15} aria-hidden="true"/>
  </label>
}

function Note({title,detail,control,children}:{
  title:string,detail:string,control?:ReactNode,children:ReactNode
}){
  const id=useId()
  return <aside className="chart-body" aria-labelledby={id}>
    <div className="chart-heading">
      <div><h3 id={id}>{title}</h3><span>{detail}</span></div>
      {control}
    </div>
    {children}
  </aside>
}

// Each indicator has its own units. An absent observation must break the line.
function metric(series:string,decimals=0,label=series){
  const rows=records.filter(row=>row.series===series)
  const values=years.map(year=>series==='Child poverty'?rate('Texas',year):rows.find(row=>row.year===year)?.value)
  const format=(n:number)=>series==='Median income'?'$'+whole(n):n.toFixed(decimals)+'%'
  return {label,values,format}
}
const panels={
  'texas-overview':{
    title:'Poverty and income',
    metrics:[metric('Child poverty',1),metric('Extreme child poverty'),metric('Median income')]
  },
  'texas-assistance':{
    title:'Public assistance',
    metrics:[metric('Children receiving TANF',2),metric('Children in families receiving public assistance')]
  },
  'texas-food':{
    title:'Food insecurity and SNAP',
    metrics:[metric('Food insecurity (all ages)',1),metric('Children receiving SNAP',1)]
  },
  'texas-housing':{
    title:'High housing costs',
    metrics:[metric('High housing costs (all children)',0,'All children'),metric('High housing costs (low-income households)',0,'Children in low-income households')]
  }
}

function SmallTrend({values,index}:{values:(number|undefined)[],index:number}){
  const [lo,hi]=extent(values.filter(v=>v!==undefined))
  const x=scaleLinear([0,years.length-1],[5,87])
  const y=scaleLinear([lo!,hi!],[29,5])
  const draw=line<number|undefined>().defined(v=>v!=null).x((_,i)=>x(i)).y(v=>y(v!))
  return <svg className="mini-trend" viewBox="0 0 92 34" aria-hidden="true">
    <path d={draw(values)!} fill="none" stroke="currentColor" strokeWidth="2"/>
    {values.map((v,i)=>v==null?null:
      <circle key={i} cx={x(i)} cy={y(v)} r={i===index?4:2.3} fill={i===index?'var(--accent)':'currentColor'}/>)}
  </svg>
}

function Indicators({panel}:{panel:typeof panels[keyof typeof panels]}){
  const [year,choose]=useState(last)
  const index=years.indexOf(year)
  const available=years.filter((y,i)=>y!==first && panel.metrics.some(m=>m.values[i]!=null))
  return <Note title={panel.title} detail="Texas · Compared with 2018"
    control={<Select name="Comparison year" options={available.map(String)} value={String(year)} select={s=>choose(+s)}/>}>
    <div className="indicators" aria-live="polite" aria-atomic="true">
      {panel.metrics.map(({label,values,format})=>{
        const value=values[index]
        return <div key={label} className="indicator">
          <div>{label}<small>{format(values[0]!)} in {first}</small></div>
          <SmallTrend values={values} index={index}/>
          <strong><span className="sr-only">{year} </span>{value==null?'No data':format(value)}</strong>
        </div>
      })}
    </div>
  </Note>
}

type Row={label:string,value:number,display:string}
function Bars({rows,domain,wide=false}:{rows:Row[],domain?:[number,number],wide?:boolean}){
  const scale=scaleLinear(domain??[Math.min(0,min(rows,r=>r.value)!),max(rows,r=>r.value)!],[0,100])
  const zero=scale(0)
  return <div className={'passage-bars'+(wide?' named-bars':'')} aria-live="polite" aria-atomic="true">
    {rows.map(({label,value,display})=><div key={label} className="passage-bar" data-state={label==='Texas'}>
      <span>{label}</span>
      <span className="track" aria-hidden="true">
        <i data-negative={value<0} style={{left:Math.min(zero,scale(value))+'%',width:Math.abs(scale(value)-zero)+'%'}}/>
        {zero>0&&<span className="baseline" style={{left:zero+'%'}}/>}
      </span>
      <b>{display}</b>
    </div>)}
  </div>
}

function CountyComparison(){
  const [year,choose]=useState(last)
  const [gaps,toggle]=useState(false)
  const rows=regions.map(label=>{
    const value=rate(label,year)-(gaps?rate('Texas',year):0)
    return {label,value,display:gaps?signed(+value.toFixed(1))+' pp':percent(value)}
  }).sort((a,b)=>b.value-a.value)
  return <Note title="Child poverty by county" detail={gaps?'Gap in percentage points':'Children ages 0 to 17'}
    control={<Select name="County comparison year" options={years.map(String)} value={String(year)} select={s=>choose(+s)}/>}>
    <Bars rows={rows} domain={gaps?[-15,6]:[0,25]}/>
    <button className="gap-toggle" type="button" aria-pressed={gaps} onClick={()=>toggle(!gaps)}>
      <span aria-hidden="true"/>Gap vs. Texas
    </button>
  </Note>
}

const groups=records.filter(d=>['Black or African American','Hispanic or Latino','Non-Hispanic White'].includes(d.series))
function GroupComparison(){
  const [selected,select]=useState(groups[0])
  return <Note title="Child poverty in Texas" detail="2022 · By race and ethnicity">
    <div className="group-comparison">
      <svg className="percentage-chart" viewBox="0 0 100 100" aria-hidden="true">
        {range(100).map(i=><circle key={i} cx={5+(i%10)*10} cy={5+Math.floor(i/10)*10} r="3.9"
          fill={i<selected.value?'var(--accent)':'var(--groove)'}/>)}
      </svg>
      <div role="group" aria-label="Highlight a group">
        {groups.map(row=><button key={row.series} type="button" aria-pressed={row===selected} onClick={()=>select(row)}>
          <span>{row.series}</span><b>{row.value}%</b>
        </button>)}
      </div>
    </div>
  </Note>
}

function Procedures({byAge}:{byAge:boolean}){
  const [measure,setMeasure]=useState('Change')
  const items=byAge?surgery.filter(d=>d.procedure==='All procedures'&&d.age!=='All ages'):
    surgery.filter(d=>d.age==='All ages'&&d.procedure!=='All procedures').reverse()
  const rows=items.map(d=>{
    const label=byAge?d.age.replace('-','–'):d.procedure
    const value=measure==='Change'?d.change:measure==='2024'?d.before:d.after
    return {label,value,display:measure==='Change'?signed(value)+'%':whole(value)}
  })
  return <Note title={byAge?'Procedures by age':'Grafting and body lifts'}
      detail={measure==='Change'?'Reported change, 2024–25':'Estimated procedures in '+measure}
    control={<Select name="Surgery measure" options={['Change','2024','2025']} value={measure} select={setMeasure}/>}>
    <Bars rows={rows} wide={!byAge}/>
  </Note>
}

const examples:Record<string,()=>ReactNode>={
  ...Object.fromEntries(Object.entries(panels).map(([id,panel])=>[id,()=><Indicators panel={panel}/>])),
  'texas-trends':()=> <CountyComparison/>,
  'texas-ethnicity':()=> <GroupComparison/>,
  'surgery-ages':()=> <Procedures byAge/>,
  'surgery-procedures':()=> <Procedures byAge={false}/>
}

// Only enhance marked passages. The submitted text, caption order and image
// nodes stay intact, including for print and when JavaScript is unavailable.
export function enhancePaper(paper:HTMLElement){
  function mountCharts(){
    for(const paragraph of paper.querySelectorAll<HTMLElement>('p[data-example]')){
      const example=examples[paragraph.id]
      if(!example)continue
      const chart=document.createElement('div')
      chart.className='reading-chart'
      paragraph.after(chart)
      createRoot(chart).render(example())
    }
  }
  // A link near the end of a paper needs the charts' final height before scrolling.
  if(location.hash)flushSync(mountCharts)
  else mountCharts()

  if(!paper.querySelector('.reading-chart'))return
  const figures=Array.from(paper.querySelectorAll<HTMLElement>('figure[id]')).filter(f=>f.querySelector('.visual'))
  if(!figures.length)return
  const button=document.createElement('button')
  button.type='button'
  button.className='original-toggle'
  button.setAttribute('aria-controls',figures.map(f=>f.id).join(' '))
  const label=figures.length===1?'original figure':'original figures 1–'+figures.length
  function show(open:boolean){
    button.setAttribute('aria-expanded',String(open))
    button.textContent=(open?'Hide ':'Show ')+label
    for(const figure of figures)figure.classList.toggle('folded',!open)
  }
  figures[0].before(button)
  button.onclick=()=>show(button.getAttribute('aria-expanded')!=='true')
  show(false)

  // Resolve both the new paragraph links and links to the submitted figures.
  function followLink(){
    const target=document.getElementById(location.hash.slice(1))
    if(!target||!paper.contains(target))return
    if(figures.includes(target))show(true)
    requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant'}))
  }
  window.addEventListener('hashchange',followLink)
  document.fonts.ready.then(followLink)
}
