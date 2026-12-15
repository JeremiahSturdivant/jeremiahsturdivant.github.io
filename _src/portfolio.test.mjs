import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {renderToStaticMarkup} from 'react-dom/server'

// Inspect what Jekyll serves, before JavaScript runs or WebGL is available.
const page = url => readFileSync('_site'+url+(url.endsWith('/')?'index.html':''),'utf8')
const home = page('/')
const catalog = JSON.parse(page('/catalog.json'))
const papers = catalog.filter(entry=>entry.url.startsWith('/writing/'))
const projects = catalog.filter(entry=>entry.project)

test('every screen starts in dark mode without reading a saved theme',()=>{
  const paths=[...papers,...projects].map(item=>item.url)
  for(const url of ['/','/write.html',...paths]){
    const html = page(url)
    assert.match(html,/<html\b[^>]*\bdata-theme="dark"/,url)
    assert.match(html,/<meta name="color-scheme" content="dark"/,url)
    assert.doesNotMatch(html,/portfolio-theme|earth-light\.webp|prefers-color-scheme:\s*light/i,url)
  }
})

test('both independent projects open from Data Lab and the searchable catalog without eager embeds',()=>{
  const lab = home.split('<section id="lab"')[1].split('</section>')[0]
  assert.doesNotMatch(home,/<iframe\b|live-globe\.atlas-desk\.workers\.dev|\/apps\/civiclens\//)
  const expected = {
    'live-globe':'https://live-globe.atlas-desk.workers.dev/',
    civiclens:'/apps/civiclens/'
  }
  for(const [slug,src] of Object.entries(expected)){
    const matches=projects.filter(item=>item.project===slug)
    assert.equal(matches.length,1,slug)
    const [item]=matches
    assert.equal(item.kind,'Interactive')
    assert.equal(item.origin,'Independent')
    assert.equal(item.interactive,true)
    assert.equal(item.url,'/interactive/'+slug+'/')
    assert.ok(lab.includes('href="'+item.url+'"'))
    assert.ok(readFileSync('_site/assets/projects/'+slug+'.webp').length)
    const viewer=page(item.url)
    assert.equal(viewer.split('<iframe ').length,2)
    assert.ok(viewer.includes('<iframe src="'+src+'" title="'+item.title))
    assert.ok(viewer.includes('href="'+src+'" target="_blank"'))
    assert.match(viewer,/href="\/#lab"/)
    const script=viewer.match(/<script type="module" src="([^"]+)"/)[1]
    assert.ok(page(script).includes('requestFullscreen'))
  }
})

test('the hosted CivicLens build includes its executable engine, interface and credits',()=>{
  const root='/apps/civiclens/'
  const html=page(root)
  assert.match(html,/CivicLens/)
  assert.match(html,/id="third-party-licenses"/)
  const script=html.match(/<script[^>]*src="\.\/([^"]+\.js)"/)[1]
  const css=html.match(/<link[^>]*href="\.\/([^"]+\.css)"/)[1]
  assert.ok(page(root+css).length)
  const engine=page(root+script).match(/civiclens-[\w-]+\.wasm/)[0]
  const wasm=readFileSync('_site'+root+'assets/'+engine)
  assert.ok(WebAssembly.Module.exports(new WebAssembly.Module(wasm)).some(fn=>fn.name==='simulate'))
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
