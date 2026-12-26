import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {renderToStaticMarkup} from 'react-dom/server'
import {transformSync} from 'esbuild'

// Inspect what Jekyll serves, before JavaScript runs or WebGL is available.
const page = url => readFileSync('_site'+url+(url.endsWith('/')?'index.html':''),'utf8')
const home = page('/')
const catalog = JSON.parse(page('/catalog.json'))
const papers = catalog.filter(entry=>entry.url.startsWith('/writing/'))
const projects = catalog.filter(entry=>entry.project)

// Early Node 22 releases cannot import TypeScript directly.
const source = readFileSync(new URL('./catalog.ts',import.meta.url),'utf8')
const {code} = transformSync(source,{loader:'ts',format:'esm'})
const {matches} = await import('data:text/javascript,'+encodeURIComponent(code))

test('catalog search preserves punctuation in initials and percentages',()=>{
  const texas = papers.find(item=>item.url.includes('child-poverty'))
  const surgery = papers.find(item=>item.url.includes('plastic-surgery'))
  assert.ok(matches(texas,'Annie E. Casey'))
  assert.ok(matches(texas,'9%'))
  assert.ok(matches(surgery,'9%'))
  assert.ok(!matches(surgery,'Annie E. Casey'))
})

test('Texas paper references are searchable by their displayed URLs',()=>{
  const texas = papers.find(item=>item.url.includes('child-poverty'))
  const links = [...page(texas.url).matchAll(/>(https:[^<]+&amp;[^<]+)<\/a>/g)]
  assert.ok(links.length>0)
  for(const [,label] of links){
    const url = label.replaceAll('&amp;','&')
    assert.ok(matches(texas,url),url)
  }
})

test('two-character searches start at a word or number and keep literal punctuation',()=>{
  assert.ok(matches({title:'Aims'},'AI'))
  assert.ok(!matches({title:'Claims and raises'},'AI'))
  assert.ok(!matches({title:'A machine.'},'E.'))
  assert.ok(matches({title:'Change (9%)'},'9%'))
  for(const title of ['9','19%','0.9%']) assert.ok(!matches({title},'9%'),title)
})

test('percentage searches match whole values in prose and table cells',()=>{
  const texas = papers.find(item=>item.url.includes('child-poverty'))
  const surgery = papers.find(item=>item.url.includes('plastic-surgery'))
  assert.ok(matches(surgery,'22%'))
  for(const term of ['22%','66%','9.2%','202018.8%']) assert.ok(!matches(texas,term),term)
  for(const term of ['0.22%','0.66%','19.2%','18.8%','19.5%','Texas 7.6%']){
    assert.ok(matches(texas,term),term)
  }
})

test('punctuation after a percentage still requires the whole value',()=>{
  const texas = papers.find(item=>item.url.includes('child-poverty'))
  const surgery = papers.find(item=>item.url.includes('plastic-surgery'))
  for(const [item,full,part] of [
    [texas,'13.9%.','3.9%.'], [texas,'16.4%,','4%,'], [surgery,'22%,','2%,'],
    [{title:'Change (1,200%).'},'1,200%).','200%).']
  ]){
    assert.ok(matches(item,full),full)
    assert.ok(!matches(item,part),part+' in '+full)
  }
  assert.ok(!matches({title:'22%.'},'22%,'))
})

test('percentage terms retain decimal points and thousands separators',()=>{
  for(const [value,part] of [['.22%','22%'],['22.22%','.22%'],['1,200%','200%'],['11,200%','1,200%']]){
    const item={title:'Change ('+value+')'}
    assert.ok(matches(item,value),value)
    assert.ok(!matches(item,part),part+' in '+value)
  }
})

test('static homepage navigation does not announce Home for every section',()=>{
  const nav = home.match(/<nav aria-label="Main"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
  assert.ok(nav)
  for(const id of ['top','writing','lab','about']) assert.ok(nav.includes('href="/#'+id+'"'))
  assert.doesNotMatch(nav,/aria-current=/)
  for(const {url} of papers) assert.match(page(url),/<a href="\/#writing" aria-current="location"/)
})

test('every screen starts in dark mode without reading a saved theme',()=>{
  const paths=[...papers,...projects].map(item=>item.url)
  for(const url of ['/','/write.html',...paths]){
    const html = page(url)
    assert.match(html,/<html\b[^>]*\bdata-theme="dark"/,url)
    assert.match(html,/<meta name="color-scheme" content="dark"/,url)
    assert.doesNotMatch(html,/portfolio-theme|earth-light\.webp|prefers-color-scheme:\s*light/i,url)
  }
})

test('printing the homepage or publishing instructions hides navigation and search overlays',()=>{
  // Home mounts the header and its overlays as siblings. The publishing page
  // puts them in the same header container as the paper readers.
  assert.ok(home.includes('<style media="print">.nav,.finder,.dismiss,.click-spark{display:none!important}</style>'))
  const publish = page('/write.html')
  assert.match(publish,/<div id="head">[\s\S]*?id="find"[\s\S]*?<main id="top"/)
  assert.ok(publish.includes('<style media="print">#head{display:none}</style>'))
})

test('the narrow no-script Data Lab keeps its CSV links and copy off the red backdrop',()=>{
  const style = home.match(/<noscript><style>([\s\S]*?)<\/style><\/noscript>/)?.[1]
  assert.match(style,/@media\s*\(max-width:\s*960px\)\s*\{\s*#lab::?before\s*\{\s*display:\s*none/)
  const lab = home.split('<section id="lab"')[1].split('</section>')[0]
  const downloads = lab.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1]
  for(const name of ['texas-child-poverty','cosmetic-surgery']){
    assert.ok(downloads?.includes('href="/assets/data/'+name+'.csv" download'),name)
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

test('each project presents the original introduction before its launch control and inert embed',()=>{
  // Include punctuation, spacing and the approved final paragraph in CivicLens.
  const originals={
    'live-globe':'acf36350b0ada083a61c82314a8afa737cdf87a1f65d1020a2dfda67d33bc388',
    civiclens:'af417dd4f8ccdaed0271cee81ab024245da672a5ab7fd3834ad86545fccfaf5f'
  }
  for(const [slug,digest] of Object.entries(originals)){
    const viewer=page('/interactive/'+slug+'/')
    const intro=viewer.match(/<section id="project-intro"[^>]*>([\s\S]*?)<button type="button" id="launch"/)?.[1]
    assert.ok(intro,slug)
    assert.match(intro,/<h2[^>]*>Why I built this<\/h2>/)
    const paragraphs=Array.from(intro.matchAll(/<p>(.*?)<\/p>/g),m=>m[1])
    assert.equal(createHash('sha256').update(paragraphs.join('\n')).digest('hex'),digest,slug)
    assert.match(viewer,/<\/section>\s*<div[^>]*id="project-app"[^>]*hidden[^>]*>\s*<template>\s*<iframe /)
    assert.match(viewer,/id="read-why"[^>]*aria-controls="project-intro"/)
  }
})

test('the CivicLens introduction offers a way back instead of a script-only launch',()=>{
  const intro=page('/interactive/civiclens/').match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1]
  assert.ok(intro)
  assert.match(intro,/enable JavaScript.*reload/i)
  assert.match(intro,/href="\/#lab"/)
  assert.doesNotMatch(intro,/href="\/apps\/civiclens\//)
})

test('standalone CivicLens replaces the loading screen with instructions and a return link without JavaScript',()=>{
  const [head,body]=page('/apps/civiclens/').split('<body>')
  assert.match(head,/<noscript>\s*<style>[^<]*#root\s*\{\s*display:\s*none/)
  const fallback=body.match(/<noscript>([\s\S]*?)<\/noscript>\s*<div id="root">/)?.[1]
  assert.ok(fallback)
  assert.match(fallback,/enable JavaScript.*reload/i)
  assert.match(fallback,/href="\/interactive\/civiclens\/"/)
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

test('the printed Data Lab has light panels and retains chart marks without page backgrounds',()=>{
  const css = page(home.match(/<link rel="stylesheet" href="([^"]+)"/)[1])
  const print = css.match(/@media print\s*\{(?:[^{}]|\{[^{}]*\})*\}/g)?.join('\n') ?? ''
  assert.match(print,/\.glass,\s*\.btn\.primary\s*\{[^}]*background:\s*var\(--print-paper\)\s*!important[^}]*color:\s*var\(--print-type\)/)
  assert.match(print,/#lab\s*\{[^}]*background:\s*var\(--print-paper\)/)
  assert.match(print,/\.lab-grid \.explorer\s*\{[^}]*background:\s*var\(--print-paper\)/)
  assert.match(print,/\.lab-figure \.plot\s*\{[^}]*print-color-adjust:\s*exact/)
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
