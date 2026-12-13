import {renderToString} from 'react-dom/server'
import {Home,Header,Footer} from './Home'
// Serve readable HTML to crawlers and readers even before React hydrates.
export const markup = renderToString(<Home/>)
export const header = renderToString(<Header reader/>)
export const footer = renderToString(<Footer/>)
