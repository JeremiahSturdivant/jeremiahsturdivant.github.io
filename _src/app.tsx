import {createRoot,hydrateRoot} from 'react-dom/client'
import {Home,Header} from './Home'
const byId=(id:string)=>document.getElementById(id)!
if(byId('root')){
  hydrateRoot(byId('root'),<Home/>)
} else if(byId('head')){
  hydrateRoot(byId('head'),<Header reader/>)
}
if(byId('cite')){
  const progress=document.querySelector<HTMLElement>('.progress')!
  function read(){
    const range=document.documentElement.scrollHeight-innerHeight
    progress.style.transform='scaleX('+(range>0?Math.min(1,Math.max(0,scrollY/range)):0)+')'
  }
  addEventListener('scroll',read,{passive:true})
  read()
  const box=document.querySelector<HTMLElement>('.citation')!
  const cite=byId('cite')
  cite.setAttribute('aria-expanded','false')
  cite.onclick=()=>{
    box.hidden=!box.hidden
    cite.setAttribute('aria-expanded',String(!box.hidden))
  }
  byId('print').onclick=()=>print()
  byId('copy').onclick=async()=>{
    const ref=byId('reference'),status=byId('copy-status')
    try{await navigator.clipboard.writeText(ref.textContent||'');status.textContent='Copied'}
    catch{window.getSelection()?.selectAllChildren(ref);status.textContent='Select Copy to finish.'}
  }
  import('./Models').then(({TableChart,Districts,Backlog})=>{
    document.querySelectorAll<HTMLElement>('.prose [data-figure]').forEach(container=>{
      if(container.dataset.figure==='districts')createRoot(container).render(<><Districts/><a className="link toCity" href="/#city">Explore Election City in 3D ↗</a></>)
      if(container.dataset.figure==='backlog')createRoot(container).render(<Backlog/>)
    })
    document.querySelectorAll<HTMLTableElement>('.prose table.chart').forEach(table=>{
      const [columns,...rows]=Array.from(table.rows,row=>Array.from(row.cells,c=>c.textContent?.trim()||''))
      if(!columns?.length || !rows.length)return
      const host=document.createElement('div')
      table.replaceWith(host)
      createRoot(host).render(<TableChart columns={columns} rows={rows}/>)
    })
  })
}
