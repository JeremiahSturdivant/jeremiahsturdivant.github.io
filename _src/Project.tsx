import {ArrowLeft,ExternalLink,Maximize,Minimize} from 'lucide-react'
import type projects from '../_data/projects.json'

// This page is rendered at build time. Each app owns its navigation, styles
// and keyboard shortcuts. The portfolio only controls the surrounding frame.
export function Project({project,css,script}:{
  project:typeof projects[number], css:string, script:string
}){
  const {title,slug,subtitle,src,summary}=project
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
    <body className="viewer">
      <header className="viewer-bar">
        <a href="/#lab" className="return-lab" aria-label="Back to Data Lab">
          <span className="monogram" aria-hidden="true"/><ArrowLeft/>Data Lab
        </a>
        <div className="viewer-name"><h1>{title}</h1><span>{subtitle}</span></div>
        <div className="viewer-actions">
          <button type="button" id="expand" className="glass secondary" hidden aria-label="Full screen" title="Full screen">
            <Maximize/><Minimize/><span>Full screen</span>
          </button>
          <a id="standalone" href={src} target="_blank" rel="noopener noreferrer" className="glass secondary"
            aria-label="Open in new tab" title="Open in new tab">
            <span>Open in new tab</span><ExternalLink/>
          </a>
        </div>
      </header>
      <main className="viewer-stage">
        <noscript>This project needs JavaScript to run.</noscript>
        <iframe src={src} title={title+' — '+subtitle} allowFullScreen referrerPolicy="no-referrer"/>
      </main>
    </body>
  </html>
}
