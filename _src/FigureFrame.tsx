import {useState, type ReactNode} from 'react'
import {ChartNoAxesCombined, Image as ImageIcon} from 'lucide-react'

export function Choice({label,options,value,select}:{
  label:string, options:string[], value:string, select:(option:string)=>void
}){
  return <div className="choice" role="group" aria-label={label}>
    {options.map(option=><button type="button" aria-pressed={option===value}
      key={option} onClick={()=>select(option)}>{option}</button>)}
  </div>
}

export function Frame({name,lab,controls,children}:{
  name:string, lab?:boolean, controls:ReactNode, children:ReactNode
}){
  const [original,setOriginal]=useState(false)
  return <div className="explorer" role="group" aria-label={name} data-view={original?'original':'interactive'}>
    <div className="presentation">
      {!original && controls}
      {!lab && <button className="switch-figure" type="button" onClick={()=>setOriginal(!original)}>
        {original?<><ChartNoAxesCombined/>Interactive figure</>:<><ImageIcon/>Original figure</>}
      </button>}
    </div>
    <div className="plot" hidden={original}>{children}</div>
  </div>
}
