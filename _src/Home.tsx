import {lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode} from 'react'
import {ArrowDown,ArrowRight,ArrowUp,ArrowUpRight,FileText,Menu,Search,X} from 'lucide-react'
import {ClickSpark,GlassSurface} from './ReactBits'
import {Globe} from './Globe'
import {DentonMap, Cover} from './Prints'
import {studies} from './studies'
import projects from '../_data/projects.json'
import {rate} from './data'

const profile = "https://github.com/JeremiahSturdivant"
export const repo = profile+"/jeremiahsturdivant.github.io"
const links = [['top','Home'],['writing','Papers'],['lab','Data Lab'],['about','About']]
const Explorer = lazy(()=>import('./Figures'))
type Entry = {
  title:string, url:string, date:string, summary:string, kind:string, topic:string,
  origin:string, interactive:boolean, pdf:string, text:string, project?:string
}
const formats = ['All','Paper','Essay','Note','Interactive']
const origins = ['All','Coursework','Independent']
const tags = (item:Entry) => [
  item.kind, item.origin, item.interactive && item.kind!=='Interactive' && 'Interactive', item.topic
].filter(Boolean)
function Classification({item}:{item:Entry}){
  return <small className="classification">{tags(item).map((part,i)=><span key={i}>{part}</span>)}</small>
}
let pending:Promise<Entry[]> | undefined
function useCatalog() {
  const [list,setList]=useState<Entry[]>()
  const [error,setError]=useState(false)
  const [cycle,setCycle]=useState(0)
  useEffect(()=>{
    let active=true
    pending??=fetch('/catalog.json').then(r=>{
      if(!r.ok) throw Error('catalog')
      return r.json() as Promise<Entry[]>
    }).then(entries=>entries.filter(item=>item.title && /^\/(?!\/)/.test(item.url))
      .sort((a,b)=>(b.date||'').localeCompare(a.date||'')))
    pending.then(l=>{if(active)setList(l)}).catch(()=>{pending=undefined;if(active)setError(true)})
    return ()=>{active=false}
  },[cycle])
  const status=error?<p>Couldn’t load the catalog. <button className="link" onClick={()=>{setError(false);setCycle(c=>c+1)}}>Try again</button></p>:!list?<p>Loading papers and projects…</p>:null
  return {list,status}
}
const date=(s:string)=>s?new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''
function matches(item:Entry,q:string){
  const text=[item.title,item.summary,...tags(item),item.pdf?'PDF':'',item.text].join(' ').toLowerCase()
  // Match short terms at word boundaries so “AI” doesn’t pick up “claims” or “raises”.
  return q.toLowerCase().trim().split(/\s+/).every(term=>
    term.length===2 ? text.split(/[^\p{L}\p{N}]+/u).some(word=>word.startsWith(term)) : text.includes(term))
}

export function Modal({children,close,label,style}:{children:ReactNode,close:()=>void,label:string,style:string}) {
  const ref=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const d=ref.current!
    d.showModal()
    d.querySelector<HTMLElement>('input')?.focus()
    const original=document.documentElement.style.overflow
    document.documentElement.style.overflow='hidden'
    return ()=>{d.close();document.documentElement.style.overflow=original}
  },[])
  return <dialog aria-label={label} ref={ref} className={style} onClick={e=>{if(e.target===ref.current)close()}}
    onCancel={e=>{e.preventDefault();close()}}>{children}</dialog>
}
function Finder({close}:{close:()=>void}) {
  const {list,status}=useCatalog()
  const [q,setQ]=useState('')
  const found=list?.filter(item=>matches(item,q))
  return <Modal label="Search papers and projects" close={close} style="finder">
    <div><div className="searchBar"><Search/><input aria-label="Search papers and projects" placeholder="Search papers and projects" type="search" value={q}
      onChange={e=>setQ(e.target.value)} onKeyDown={e=>{
      if(e.key==='Escape'){e.preventDefault();close();return}
      if(e.key==='Enter'&&found?.length)location.assign(found[0].url)
      if(e.key==='ArrowDown'){e.preventDefault();document.querySelector<HTMLElement>('.results a')?.focus()}}}/>
      <button className="circle" aria-label="Close search" onClick={close}><X/></button></div>
    <div className="results" aria-live="polite" onKeyDown={e=>{
      if(!(e.target instanceof HTMLAnchorElement))return
      if(e.key==='ArrowDown'){e.preventDefault();(e.target.nextElementSibling as HTMLElement)?.focus()}
      if(e.key==='ArrowUp'){e.preventDefault();((e.target.previousElementSibling||document.querySelector('.searchBar input')) as HTMLElement)?.focus()}
    }}>{status}
      {found?.length===0?<p>No matches. Try a title or topic.</p>:found?.map(item=><a key={item.url} href={item.url}>
        <span>{item.title}<Classification item={item}/></span><ArrowUpRight/>
      </a>)}
    </div></div>
  </Modal>
}

// A reflection moves across the glass without translating the controls.
function reflect(e:PointerEvent<HTMLElement>){
  if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const pane=e.currentTarget
  const bounds=pane.getBoundingClientRect()
  pane.style.setProperty('--reflection', (e.clientX-bounds.left)+'px '+(e.clientY-bounds.top)+'px')
}

export function Header({reader=false,onCover}:{reader?:boolean,onCover?:(covered:boolean)=>void}){
  const [focus,setFocus]=useState(reader?'writing':'top')
  const [pinned,setPinned]=useState(reader)
  const [menu,setMenu]=useState(false)
  const [shortcut,setShortcut]=useState('Ctrl K')
  useEffect(()=>{
    if(/Mac|iPhone|iPad/.test(navigator.platform))setShortcut('⌘ K')
  },[])
  const [search,setSearch]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>onCover?.(menu||search),[onCover,menu,search])
  useEffect(()=>{
    if(!menu)return
    document.querySelector<HTMLElement>('#navigation a')?.focus({preventScroll:true})
    const compact=matchMedia('(max-width: 720px)')
    const resize=()=>{if(!compact.matches)setMenu(false)}
    compact.addEventListener('change',resize)
    return ()=>compact.removeEventListener('change',resize)
  },[menu])
  function open(){setMenu(false);setSearch(true)}
  useEffect(()=>{
    const scroll=()=>{
      setPinned(reader||scrollY>14)
      if(reader)return
      let next='top'
      for(const [id] of links){
        if((document.getElementById(id)?.getBoundingClientRect().top??Infinity)<=innerHeight*.35)next=id
      }
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)next='about'
      setFocus(next)
    }
    const key=(e:KeyboardEvent)=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault()
        open()
      }
      if(e.key==='Escape'&&toggle.current?.getAttribute('aria-expanded')==='true'){
        setMenu(false)
        toggle.current.focus()
      }
    }
    scroll()
    addEventListener('scroll',scroll,{passive:true})
    addEventListener('keydown',key)
    return ()=>{removeEventListener('keydown',key);removeEventListener('scroll',scroll)}
  },[reader])
  return <>
    <ClickSpark/>
    <header className={'nav '+(pinned||menu?'solid':'')}>
      <a className="skip" href={reader?'#top':'#writing'}>Skip to content</a>
      <nav aria-label="Main" className="wrap mast" onBlur={e=>{
        if(menu&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setMenu(false)
      }}>
        <a href="/#top" onClick={()=>setMenu(false)} className="signature" aria-label="Jeremiah Sturdivant home"><span aria-hidden="true" className="monogram"/></a>
        <GlassSurface id="navigation" onPointerMove={reflect} className={menu?'glass opened':'glass'}>{links.map(([id,name])=>
          <a href={'/#'+id} key={id} aria-current={id===focus?'location':undefined} onClick={()=>setMenu(false)}>{name}</a>)}</GlassSurface>
        <div className="actions"><button id="find" className="glass" onPointerMove={reflect} title="Search papers and projects (Ctrl/⌘ K)" aria-keyshortcuts="Meta+k Control+k" aria-label="Search papers and projects" aria-haspopup="dialog" onClick={open}><Search size={18}/><span>Search</span><kbd aria-hidden="true" data-shortcut={shortcut}/></button>
          <button className="burger" ref={toggle} aria-label={menu?'Close menu':'Open menu'} aria-controls="navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
        </div>
      </nav>
    </header>
    {menu&&<button aria-label="Dismiss menu" className="dismiss" tabIndex={-1} onClick={()=>setMenu(false)}/>}
    {search&&<Finder close={()=>setSearch(false)}/>}
  </>
}

// Keep the actual name in the document. Upper and lower case in the menu
// face have different cutouts, so each line has its own hand-set pattern.
function Nameplate(){
  return <h1 aria-label="Jeremiah Sturdivant">
    {['Jeremiah','Sturdivant'].map((word,row)=>
      <span key={word} className="name-line" aria-hidden="true">
        {[...word].map((char,i)=><span key={i}>{char}</span>)}
        {row===0?' ':null}
      </span>)}
  </h1>
}

function Hero({covered}:{covered:boolean}){
  return <section className="hero" id="top">
    <div className="wrap">
      <div className="vista">
        <div className="intro">
          <Nameplate/>
          <p className="hero__lead">I study political science at the <strong>University of North Texas</strong>. These are my papers and the data behind them.</p>
          <div className="routes">
            <a className="btn glass primary" onPointerMove={reflect} href="#writing">Browse papers <ArrowDown/></a>
            <a className="btn glass secondary" onPointerMove={reflect} href="#lab">Open Data Lab <ArrowUpRight/></a>
          </div>
        </div>
        <Globe covered={covered}/>
      </div>
      <div className="featured">
        <span>Selected work</span>
        {studies.map((study,i)=>
          <a key={study.path} href={study.path}><i aria-hidden="true">{String(i+1).padStart(2,'0')}</i><span>{study.paper}</span><ArrowUpRight/></a>)}
      </div>
    </div>
  </section>
}

function Filters({label,options,value,onChange}:{
  label:string,options:string[],value:string,onChange:(value:string)=>void
}){
  return <div className="filter-line">
    <span>{label}</span>
    <div className="seg glass" onPointerMove={reflect} role="group" aria-label={'Filter by '+label.toLowerCase()}>
      {options.map(option=><button key={option} aria-pressed={value===option} onClick={()=>onChange(option)}>{option}</button>)}
    </div>
  </div>
}
function EntryAction({item}:{item:Entry}){
  if(item.project) return 'Open project'
  if(item.url===item.pdf) return <><FileText size={18}/>Open PDF</>
  if(item.date) return <time dateTime={item.date}>{date(item.date)}</time>
  return 'Read paper'
}
function ProjectCover({slug}:{slug:string}){
  return <span className={'cover project-cover '+slug}>
    <img src={'/assets/projects/'+slug+'.webp'} loading="lazy" width="480" height="336" alt=""/>
  </span>
}

function Papers(){
  const {list,status}=useCatalog()
  const [format,setFormat]=useState('All')
  const [origin,setOrigin]=useState('All')
  // The live feed can add many rows above a bookmarked section. Resolve the
  // first deep link again after the rows, typefaces and figures settle.
  useEffect(()=>{
    if(!list)return
    const hash=location.hash
    let cancelled=false
    const stop=()=>{cancelled=true}
    window.addEventListener('wheel',stop,{once:true})
    window.addEventListener('touchstart',stop,{once:true})
    Promise.allSettled([document.fonts.ready,import('./Figures')]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!cancelled && hash===location.hash && ['#lab','#about','#writing'].includes(hash)){
        document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'})
      }
      document.documentElement.classList.add('ready')
    })))
    return ()=>{stop();window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop)}
  },[list])
  const kinds=[...new Set([...formats,...(list??[]).map(i=>i.kind).filter(Boolean)])]
  const visible=list?.filter(i=>
    (format==='All'||i.kind===format||(format==='Interactive'&&i.interactive)) &&
    (origin==='All'||i.origin===origin))
  return <section id="writing" className="section">
    <div className="wrap">
      <div className="heading">
        <h2>Papers &amp; projects</h2>
        <div className="filters">
          <Filters label="Format" options={kinds} value={format} onChange={setFormat}/>
          <Filters label="Origin" options={origins} value={origin} onChange={setOrigin}/>
        </div>
      </div>
      <div aria-live="polite" className="shelf">
        {status}
        <noscript>
          {studies.map(study=><div key={study.path}><a className="link" href={study.path}>{study.paper}</a></div>)}
          {projects.map(project=><div key={project.slug}><a className="link" href={'/interactive/'+project.slug+'/'}>{project.title}</a></div>)}
        </noscript>
        {visible?.map(item=><a key={item.url} className="paper" href={item.url}>
          {item.project?<ProjectCover slug={item.project}/>:<Cover path={item.url}/>}
          <span className="summary">
            <b>{item.title}</b>
            <Classification item={item}/>
            {item.summary&&<span>{item.summary}</span>}
          </span>
          <span className="date"><EntryAction item={item}/></span>
          <span className="circle"><ArrowUpRight/></span>
        </a>)}
        {visible?.length===0&&<p>Nothing here for now</p>}
      </div>
    </div>
  </section>
}
function Lab(){
  const [index,setIndex]=useState(0)
  const [surgeryView,setSurgeryView]=useState('By age')
  const [active,activate]=useState(false)
  useEffect(()=>activate(true),[])
  const study=studies[index]
  const target=study.figure==='surgery-ages' && surgeryView==='By procedure'?'surgery-procedures':study.figure
  return <section id="lab" className="section"><div className="wrap lab-grid">
    <div><h2>Data Lab</h2>
      <div className="lab-projects">
        <h3>Independent projects</h3>
        {projects.map(project=><a key={project.slug} href={'/interactive/'+project.slug+'/'}>
          <ProjectCover slug={project.slug}/>
          <span><b>{project.title}</b><small>{project.subtitle}</small></span>
          <ArrowUpRight aria-hidden="true"/>
        </a>)}
      </div>
      <h3>From my papers</h3>
      <noscript>
        {studies.map(item=><div key={item.figure}><a className="link" href={item.data} download>{item.title} (CSV)</a></div>)}
      </noscript>
      <div role="group" aria-label="Select a study" className="chooser">{studies.map((item,i)=>
        <button key={item.figure} aria-pressed={i===index} onClick={()=>setIndex(i)}>
          <span>{item.title}</span><ArrowRight/></button>)}</div>
      <p>{index===0?`In 2022, ${rate('Denton',2022).toFixed(1)}% of children in Denton County lived below the poverty line. How did that compare with the statewide rate?`:'Which age groups saw the biggest changes in cosmetic surgery from 2024 to 2025? You can also look up a single procedure.'}</p>
      <div className="under">
        <a className="link" href={study.path+'#'+target}>View figure in paper<ArrowUpRight/></a>
      </div>
    </div>
    <div className="lab-figure">
      {active&&<Suspense fallback={<p>Loading figure…</p>}>
        <Explorer study={study} surgeryView={surgeryView} setSurgeryView={setSurgeryView}/>
      </Suspense>}
    </div>
  </div></section>
}
export function Footer({children}:{children?:ReactNode}){
  return <footer id={children?'about':undefined} className={children?'section closing':undefined}>
    <div className="wrap">
      {children}
      <div className="colophon">
        <span>© 2026 Jeremiah Sturdivant</span>
        <span className="credit">Earth textures by <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a></span>
        <a href={repo}>Site source<ArrowUpRight/></a><a href="#top">Back to top<ArrowUp/></a>
      </div>
    </div>
  </footer>
}
export function Home(){
  const [covered,setCovered]=useState(false)
  return <>
    <Header onCover={setCovered}/>
    <main><Hero covered={covered}/><Papers/><Lab/></main>
    <Footer>
      <div className="about-grid">
        <div><h2>About me</h2>
          <h3 className="questions">When a city elects a council, who gets represented? When a public agency makes a mistake, <strong>who gets heard?</strong></h3>
          <p>I’m interested in how people challenge decisions that affect them, especially when a public agency uses artificial intelligence.</p>
          <a className="btn glass secondary" onPointerMove={reflect} href={profile}>Find me on GitHub <ArrowUpRight/></a>
        </div>
        <DentonMap/>
      </div>
    </Footer>
  </>
}
