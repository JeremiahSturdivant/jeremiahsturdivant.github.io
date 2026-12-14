import {useState} from 'react'
import {max,min,scaleLinear} from 'd3'
import {Frame,Choice} from './FigureFrame'
import {ages,procedures,surgery} from './data'

const count=new Intl.NumberFormat('en-US').format
const delta=(n:number)=>(n>0?'+':'')+n+'%'
const ageLabel=(s:string)=>s.replace('-','–')

export function Surgery({lab}:{lab:boolean}){
  const [view,setView]=useState('By age')
  const [measure,setMeasure]=useState('Counts')
  const [age,setAge]=useState('All ages')
  const [procedure,setProcedure]=useState('All procedures')
  const byAge=view==='By age', changes=measure==='% change'
  const rows=byAge
    ? surgery.filter(d=>d.procedure===procedure && d.age!=='All ages')
    : procedures.slice(1).map(p=>surgery.find(d=>d.age===age && d.procedure===p)!)
  const smallest=changes?Math.min(0,min(rows,d=>d.change)!):0
  const largest=changes?Math.max(0,max(rows,d=>d.change)!):max(rows,d=>Math.max(d.before,d.after))!
  const scale=scaleLinear([smallest,largest],[0,100])
  return <Frame name="Cosmetic surgery procedures" lab={lab}
    controls={<Choice label="Compare" options={['By age','By procedure']} value={view} select={setView}/>}>
    <div className="surgery-options">
      <label className="slice">
        {byAge?'Procedure':'Age group'}
        <select value={byAge?procedure:age}
          onChange={e=>(byAge?setProcedure:setAge)(e.target.value)}>
          {(byAge?procedures:ages).map(name=>
            <option key={name} value={name}>{byAge?name:ageLabel(name)}</option>)}
        </select>
      </label>
      <Choice label="Measure" options={['Counts','% change']} value={measure} select={setMeasure}/>
    </div>
    {changes?<div className="units">Reported change in procedures from 2024 to 2025</div>:
      <div className="key"><span>2024</span><span>2025</span>Estimated procedures</div>}
    <div className={'surgery-list'+(byAge?'':' by-procedure')} aria-live="polite" aria-atomic="true">
      {rows.map(row=>{
        const label=byAge?ageLabel(row.age):row.procedure
        const before=scale(row.before), after=scale(row.after)
        return <div key={label} className="surgery-row">
          <span className="row-label">{label}</span>
          {changes?<div className="series">
            <span className="track" aria-hidden="true">
              <i style={{left:Math.min(scale(0),scale(row.change))+'%',width:Math.abs(scale(row.change)-scale(0))+'%'}}
                data-negative={row.change<0}/>
              <span className="baseline" style={{left:scale(0)+'%'}}/>
            </span>
            <b>{delta(row.change)}</b>
          </div>:<>
            <div className="series before">
              <span className="track" aria-hidden="true"><i style={{width:before+'%'}}/></span>
              <span><span className="sr-only">2024 </span>{count(row.before)}</span>
            </div>
            <div className="series">
              <span className="track" aria-hidden="true"><i style={{width:after+'%'}}/></span>
              <b><span className="sr-only">2025 </span>{count(row.after)}</b>
            </div>
          </>}
        </div>
      })}
    </div>
  </Frame>
}
