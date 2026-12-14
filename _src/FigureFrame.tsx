import type {ReactNode} from 'react'

export function Choice({label,options,value,select}:{
  label:string, options:string[], value:string, select:(option:string)=>void
}){
  return <div className="choice" role="group" aria-label={label}>
    {options.map(option=><button type="button" aria-pressed={option===value}
      key={option} onClick={()=>select(option)}>{option}</button>)}
  </div>
}

export function Frame({name,controls,children}:{
  name:string, controls:ReactNode, children:ReactNode
}){
  return <div className="explorer" role="group" aria-label={name}>
    <div className="presentation">{controls}</div>
    <div className="plot">{children}</div>
  </div>
}
