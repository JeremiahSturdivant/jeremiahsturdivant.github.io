import {renderToStaticMarkup,renderToString} from 'react-dom/server'
import {Home,Header,Footer} from './Home'
import {Project} from './Project'
import projects from '../_data/projects.json'
// Serve readable HTML to crawlers and readers even before React hydrates.
export const markup = renderToString(<Home/>)
export const header = renderToString(<Header reader/>)
export const footer = renderToString(<Footer/>)
export const projectPages = (css:string,script:string) => projects.map(project=>({
  slug:project.slug,
  html:'<!doctype html>\n'+renderToStaticMarkup(<Project project={project} css={css} script={script}/>)+'\n'
}))
