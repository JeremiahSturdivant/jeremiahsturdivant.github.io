import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {renderToStaticMarkup} from 'react-dom/server'

// Inspect what Jekyll serves, before JavaScript runs or WebGL is available.
const page = url => readFileSync('_site'+url+(url.endsWith('/')?'index.html':''),'utf8')
const home = page('/')
const catalog = JSON.parse(page('/catalog.json'))
const papers = catalog.filter(entry=>entry.url.startsWith('/writing/'))

test('every screen starts in dark mode without reading a saved theme',()=>{
  for(const url of ['/','/write.html',...papers.map(paper=>paper.url)]){
    const html = page(url)
    assert.match(html,/<html\b[^>]*\bdata-theme="dark"/,url)
    assert.match(html,/<meta name="color-scheme" content="dark"/,url)
    assert.doesNotMatch(html,/portfolio-theme|earth-light\.webp|prefers-color-scheme:\s*light/i,url)
  }
})

test('the selected paper links match the titles in the published catalog',()=>{
  const selected = home.match(/<div class="featured">([\s\S]*?)<\/div>/)?.[1]
  assert.ok(selected,'Missing selected work')
  const links = [...selected.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)]
  assert.ok(links.length>=2)
  const seen = new Set()
  for(const [,url,content] of links){
    const paper = papers.find(entry=>entry.url===url)
    assert.ok(paper,'Missing catalog entry for '+url)
    assert.ok(!seen.has(url),'Duplicate link to '+url)
    seen.add(url)
    const title = content.match(/<span>(.*?)<\/span>/)?.[1]
    assert.equal(title,renderToStaticMarkup(paper.title),url)
  }
})

test('the still globe links directly to the original county comparison',()=>{
  assert.match(home,/<img\b[^>]*src="\/assets\/earth-dark\.webp"/)
  assert.ok(readFileSync('_site/assets/earth-dark.webp').length)
  const link = home.match(/<a href="(\/writing\/[^"]+)#([^"]+)"[^>]*aria-label="Denton, TX/)
  assert.ok(link,'Missing Denton link')
  const [,url,paragraph] = link
  assert.equal(paragraph,'texas-trends')
  assert.ok(page(url).includes('<p id="'+paragraph+'" data-example>'))
})
