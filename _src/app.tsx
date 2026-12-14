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
  new ResizeObserver(read).observe(document.querySelector('article')!)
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
  const figures=document.querySelectorAll<HTMLElement>('.prose .visual[data-figure]')
  if(figures.length)import('./Figures').then(({default:Explorer})=>{
    figures.forEach(container=>{
      // Retain the submitted image for print, the original toggle and offline fallback.
      const host=document.createElement('div')
      host.className='companion'
      container.prepend(host)
      createRoot(host).render(<Explorer figure={container.dataset.figure!}/>)
    })
  })
  if(document.querySelector('table.chart'))import('./Models').then(({TableChart})=>{
    document.querySelectorAll<HTMLTableElement>('.prose table.chart').forEach(table=>{
      const [columns,...rows]=Array.from(table.rows,row=>Array.from(row.cells,c=>c.textContent?.trim()||''))
      if(!columns?.length || !rows.length)return
      const host=document.createElement('div')
      table.replaceWith(host)
      createRoot(host).render(<TableChart columns={columns} rows={rows}/>)
    })
  })
}
