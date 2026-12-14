import {Download} from 'lucide-react'
import type {studies} from './studies'
import {Texas} from './Texas'
import {Surgery} from './Surgery'

export default function Explorer({study,surgeryView,setSurgeryView}:{
  study:typeof studies[number], surgeryView:string, setSurgeryView:(view:string)=>void
}){
  return <>
    {study.figure==='texas-trends'?<Texas/>:<Surgery view={surgeryView} setView={setSurgeryView}/>}
    <div className="data-credit">
      <span>{study.credit}</span>
      <a className="link" href={study.data} download><Download/>Download CSV</a>
    </div>
  </>
}
