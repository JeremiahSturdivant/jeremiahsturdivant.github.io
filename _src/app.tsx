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
  // The originals may still be folded away when a reader goes straight to print.
  const originals=Array.from(document.querySelectorAll<HTMLImageElement>('.submission .visual img'))
  function loadOriginals(){
    for(const image of originals)image.loading='eager'
  }
  addEventListener('beforeprint',loadOriginals)
  const printButton=byId('print') as HTMLButtonElement
  printButton.onclick=async()=>{
    printButton.disabled=true
    try{
      loadOriginals()
      await Promise.allSettled(originals.map(image=>image.decode()))
      print()
    }finally{
      printButton.disabled=false
    }
  }
  byId('copy').onclick=async()=>{
    const ref=byId('reference'),status=byId('copy-status')
    try{await navigator.clipboard.writeText(ref.textContent||'');status.textContent='Copied'}
    catch{window.getSelection()?.selectAllChildren(ref);status.textContent='Select Copy to finish.'}
  }
  const paper=document.querySelector<HTMLElement>('.submission')
  if(paper?.querySelector('p[data-example]')){
    import('./Passages').then(({enhancePaper})=>enhancePaper(paper,loadOriginals))
      .catch(()=>{ /* The complete submission is readable without the charts. */ })
  }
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
