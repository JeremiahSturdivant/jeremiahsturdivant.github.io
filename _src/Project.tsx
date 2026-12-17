import {ArrowLeft,ArrowRight,BookOpen,ExternalLink,Maximize,Minimize} from 'lucide-react'
import type projects from '../_data/projects.json'

// This page is rendered at build time. Each app owns its navigation, styles
// and keyboard shortcuts. The portfolio only controls the surrounding frame.
export function Project({project,css,script}:{
  project:typeof projects[number], css:string, script:string
}){
  const {title,slug,subtitle,src,summary,why}=project
  return <html lang="en" data-theme="dark">
    <head>
      <meta charSet="utf-8"/>
      <meta name="viewport" content="width=device-width,initial-scale=1"/>
      <meta name="color-scheme" content="dark"/>
      <meta name="theme-color" content="#0b0a0d"/>
      <title>{title+' · Data Lab · Jeremiah Sturdivant'}</title>
      <meta name="description" content={summary}/>
      <link rel="canonical" href={'https://jeremiahsturdivant.github.io/interactive/'+slug+'/'}/>
      <link rel="icon" href="/mark.svg"/>
      <link rel="stylesheet" href={css}/>
      <script type="module" src={script}/>
    </head>
    <body className="viewer introducing">
      <header className="viewer-bar">
        <a href="/#lab" className="return-lab" aria-label="Back to Data Lab">
          <span className="monogram" aria-hidden="true"/><ArrowLeft/><span>Data Lab</span>
        </a>
        <div className="viewer-name"><h1 tabIndex={-1}>{title}</h1><span>{subtitle}</span></div>
        <nav className="viewer-actions" aria-label="Project views" hidden>
          <button type="button" id="read-why" className="glass secondary" aria-label="Why I built this" title="Why I built this" aria-controls="project-intro">
            <BookOpen/><span>Why I built this</span>
          </button>
          <button type="button" id="expand" className="glass secondary" aria-label="Full screen" title="Full screen">
            <Maximize/><Minimize/><span>Full screen</span>
          </button>
          <a id="standalone" href={src} target="_blank" rel="noopener noreferrer" className="glass secondary"
            aria-label="Open in new tab" title="Open in new tab">
            <span>Open in new tab</span><ExternalLink/>
          </a>
        </nav>
      </header>
      <main className="project-main">
        <section id="project-intro" className="wrap" aria-labelledby="why-heading">
          <div className="project-story">
            <h2 id="why-heading" tabIndex={-1}>Why I built this</h2>
            {why.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
            <button type="button" id="launch" className="btn glass primary" aria-controls="project-app" hidden>
              Open {title}<ArrowRight/>
            </button>
            {slug==='civiclens' ? <noscript>
              <div>To run CivicLens, enable JavaScript in your browser and reload this page.</div>
              <a className="link" href="/#lab"><ArrowLeft/>Back to Data Lab</a>
            </noscript> : <noscript>
              This project needs JavaScript to run. <a className="link" href={src}>Open {title}<ExternalLink/></a>
            </noscript>}
          </div>
          <div className="project-print" aria-hidden="true">
            <div className={'project-cover '+slug}>
              <img src={'/assets/projects/'+slug+'.webp'} width="480" height="336" alt=""/>
            </div>
          </div>
        </section>
        <div className="viewer-stage" id="project-app" hidden>
          <template>
            <iframe src={src} title={title+' — '+subtitle} allowFullScreen referrerPolicy="no-referrer"/>
          </template>
        </div>
      </main>
    </body>
  </html>
}
