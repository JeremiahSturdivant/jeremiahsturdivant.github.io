import {Download} from 'lucide-react'
import {studies} from './studies'
import {Annual, Texas} from './Texas'
import {Surgery} from './Surgery'
import {years} from './data'

export default function Explorer({figure,lab=false}:{figure:string,lab?:boolean}){
  const study=studies.find(item=>item.figure===figure)
  if(!study){
    const year=years.find(y=>figure==='texas-'+y)
    return year?<Annual year={year}/>:null
  }
  return <>
    {study.figure==='texas-trends'?<Texas lab={lab}/>:<Surgery lab={lab}/>}
    {lab&&<div className="data-credit">
      <span>{study.credit}</span>
      <a className="link" href={study.data} download><Download/>Download CSV</a>
    </div>}
  </>
}
