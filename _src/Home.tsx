import {lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode} from 'react'
import {ArrowDown,ArrowRight,ArrowUp,ArrowUpRight,ChartNoAxesCombined,FileText,Menu,Moon,Search,Sun,X} from 'lucide-react'
import {Globe} from './Globe'
import {Tide, Field, Cover, TexasMark} from './Prints'
import {studies} from './studies'

export const repo = "https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io"
const links = [['top','Home'],['writing','Papers'],['lab','Data Lab'],['about','About']]
const Explorer = lazy(()=>import('./Figures'))
type Entry = {
  title:string, url:string, date:string, summary:string, kind:string, topic:string,
  origin:string, interactive:boolean, pdf:string, text:string
}
const formats = ['All','Paper','Essay','Note','Interactive']
const origins = ['All','Coursework','Independent']
const tags = (item:Entry) => [
  item.kind, item.origin, item.interactive && item.kind!=='Interactive' && 'Interactive', item.topic
].filter(Boolean).join(' · ')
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
  const status=error?<p>Couldn’t load the papers. <button className="link" onClick={()=>{setError(false);setCycle(c=>c+1)}}>Try again</button></p>:!list?<p>Loading papers…</p>:null
  return {list,status}
}
const date=(s:string)=>s?new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''
const matches=(item:Entry,q:string)=>q.toLowerCase().trim().split(/\s+/).every(term=>
  [item.title,item.summary,tags(item),item.pdf?'PDF':'',item.text].join(' ').toLowerCase().includes(term))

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
  return <Modal label="Search papers and notes" close={close} style="finder">
    <div><div className="searchBar"><Search/><input aria-label="Search papers and notes" placeholder="Search papers and notes" type="search" value={q}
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
        <span><small>{tags(item)}</small>{item.title}</span><ArrowUpRight/>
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

function ThemeSwitch() {
  const [theme,setTheme]=useState<string>()
  useEffect(()=>{
    const read=()=>setTheme(document.documentElement.dataset.theme)
    read()
    window.addEventListener('themechange',read)
    return ()=>removeEventListener('themechange',read)
  },[])
  return <div className="themes" role="group" aria-label="Appearance">
    {(['light','dark'] as const).map(mode=>
      <button key={mode} type="button" aria-label={mode==='dark'?'Dark mode':'Light mode'}
        aria-pressed={theme===undefined?undefined:theme===mode}
        title={mode==='dark'?'Dark mode':'Light mode'}
        onClick={()=>window.dispatchEvent(new CustomEvent('settheme',{detail:mode}))}>
        {mode==='light'?<Sun/>:<Moon/>}
      </button>)}
  </div>
}

export function Header({reader=false,onCover}:{reader?:boolean,onCover?:(covered:boolean)=>void}){
  const [focus,setFocus]=useState(reader?'writing':'top')
  const [pinned,setPinned]=useState(reader)
  const [menu,setMenu]=useState(false)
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
    <header className={'nav '+(pinned||menu?'solid':'')}>
      <div className="wrap mast glass" onPointerMove={reflect} onBlur={e=>{
        if(menu&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setMenu(false)
      }}>
        <a className="skip" href={reader?'#top':'#writing'}>Skip to content</a>
        <a href="/#top" onClick={()=>setMenu(false)} className="signature" aria-label="Jeremiah Sturdivant home"><span aria-hidden="true" className="monogram"/></a>
        <nav id="navigation" aria-label="Main" className={menu?'opened':''}>{links.map(([id,name])=>
          <a href={'/#'+id} key={id} aria-current={id===focus?'location':undefined} onClick={()=>setMenu(false)}>{name}</a>)}</nav>
        <div className="actions"><button id="find" title="Search papers (Ctrl/⌘ K)" aria-keyshortcuts="Meta+k Control+k" aria-label="Search papers" aria-haspopup="dialog" onClick={open}><Search size={20}/></button>
          <ThemeSwitch/>
          <button className="burger" ref={toggle} aria-label={menu?'Close menu':'Open menu'} aria-controls="navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
        </div>
      </div>
    </header>
    {menu&&<button aria-label="Dismiss menu" className="dismiss" tabIndex={-1} onClick={()=>setMenu(false)}/>}
    {search&&<Finder close={()=>setSearch(false)}/>}
  </>
}

function Hero({covered}:{covered:boolean}){
  useEffect(()=>{
    let cancelled=false
    let end:(()=>void)|undefined
    // Start the entrance after hydration. Let the CSS safety timeout reveal
    // the headline even if the optional motion module fails to load.
    import('/assets/motion/motion.js').catch(()=>document.documentElement.classList.add('m-enter-done'))
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      import('/assets/moments/counter-rolls/moment.js').then(({default:run})=>{
        if(cancelled)return
        const action=run(document.querySelector('[data-moment]')!,{duration:1100},{
          reduced:()=>false,
          once:(node:Element,show:()=>void)=>{
            const io=new IntersectionObserver(([e])=>{
              if(!e.isIntersecting)return
              io.disconnect()
              show()
              // Retire the temporary odometer strips once they stop moving.
              const count=node.querySelector('[data-count]')!
              Promise.allSettled(count.getAnimations({subtree:true}).map(a=>a.finished)).then(()=>{
                if(cancelled)return
                count.textContent=count.getAttribute('aria-label')
                count.classList.remove('mo-cr')
              })
            })
            io.observe(node)
            return {destroy:()=>io.disconnect()}
          }
        })
        end=action.destroy
      }).catch(()=>{ /* The static figure remains readable. */ })
    }
    return ()=>{cancelled=true;end?.()}
  },[])
  return <section className="hero" id="top" data-enter="">
    <Tide/>
    <div className="wrap">
      <div className="vista">
        <div className="intro">
          <div className="kicker">Political Science</div>
          <h1 data-enter-whole="">Jeremiah <span>Sturdivant</span></h1>
          <p className="hero__lead">I’m a student at the <strong>University of North Texas</strong> writing about democracy, public policy, and artificial intelligence.</p>
          <div className="routes">
            <a className="btn primary" href="#writing">Browse papers <ArrowDown/></a>
            <a className="btn glass" onPointerMove={reflect} href="#lab"><ChartNoAxesCombined/>Data Lab</a>
          </div>
        </div>
        <Globe covered={covered}/>
      </div>
      <a className="feature glass card" onPointerMove={reflect} href={studies[0].path+'#'+studies[0].figure}>
        <TexasMark/>
        <span className="feature-title"><small>Featured interactive</small><b>Child poverty in Texas</b></span>
        <span className="hook" data-moment="counter-rolls">How did child poverty change across <span data-count="">5</span> counties?</span>
        <span className="launch">Explore data<ArrowUpRight/></span>
      </a>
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
        <h2>Papers &amp; notes</h2>
        <div className="filters">
          <Filters label="Format" options={kinds} value={format} onChange={setFormat}/>
          <Filters label="Origin" options={origins} value={origin} onChange={setOrigin}/>
        </div>
      </div>
      <div aria-live="polite" className="shelf">
        {status}
        <noscript>
          <a className="link" href={studies[0].path}>Child Poverty Across Five Texas Counties</a><br/>
          <a className="link" href={studies[1].path}>The Future of Plastic Surgery</a>
        </noscript>
        {visible?.map(item=><a key={item.url} className="paper" href={item.url}>
          <Cover path={item.url}/>
          <span className="summary">
            <small>{tags(item)}</small>
            <b>{item.title}</b>
            {item.summary&&<span>{item.summary}</span>}
          </span>
          <span className="date">{item.url===item.pdf?<><FileText size={18}/>Open PDF</>:item.date?<time dateTime={item.date}>{date(item.date)}</time>:'Read paper'}</span>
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
      <p>Compare child poverty rates across five Texas counties or follow changes in cosmetic surgery by age group.</p>
      <noscript>
        {studies.map(item=><div key={item.figure}><a className="link" href={item.data} download>{item.title} (CSV)</a></div>)}
      </noscript>
      <div role="group" aria-label="Select a study" className="chooser">{studies.map((item,i)=>
        <button key={item.figure} aria-pressed={i===index} onClick={()=>setIndex(i)}>
          <span>{item.title}</span><ArrowRight/></button>)}</div>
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
export function Footer(){
  return <footer className="wrap"><span>© 2026 Jeremiah Sturdivant</span><a href={repo}>GitHub<ArrowUpRight/></a><a href="#top">Back to top<ArrowUp/></a></footer>
}
export function Home(){
  const [covered,setCovered]=useState(false)
  const [awake,wake]=useState(false)
  useEffect(()=>{wake(true)},[])
  return <>
    <Header onCover={setCovered}/>
    <main><Hero covered={covered}/><Papers/><Lab/>
      <section id="about" className="section"><div className="wrap about-grid">
        <div><h2>About me</h2>
          <p>I study political science at the University of North Texas. I’m interested in who gets represented when voters elect a council and who gets heard when a public agency makes a mistake.</p>
          <p>My coursework here looks at child poverty in Texas and the changing age distribution of cosmetic surgery procedures.</p>
          <a className="btn primary" href="#writing">Browse papers<ArrowUp/></a>
        </div>
        <div className="field">{awake&&<Field/>}</div></div>
      </section>
    </main>
    <Footer/>
  </>
}
