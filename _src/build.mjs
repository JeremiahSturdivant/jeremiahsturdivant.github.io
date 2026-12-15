import {build} from 'esbuild'
import {mkdir, writeFile, rm, readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'

const dir = 'assets/build'
const common = {bundle:true, format:'esm', jsx:'automatic', loader:{'.csv':'text'}}
await rm(dir, {recursive:true, force:true})
const result = await build({...common, entryPoints:['_src/app.tsx','_src/site.css','_src/viewer.ts'], outdir:dir,
  splitting:true, target:'es2020', legalComments:'linked', charset:'utf8', minify:true,
  entryNames:'[name]-[hash]',chunkNames:'chunk-[hash]',external:['/fonts/*','/assets/*','/mark.svg'],
  metafile:true, logLevel:'info'})
const outputs = Object.keys(result.metafile.outputs)
const css = '/' + outputs.find(o => o.endsWith('.css'))
const js = '/' + outputs.find(o => o.includes('/app-') && o.endsWith('.js'))
const viewer = '/' + outputs.find(o => o.includes('/viewer-') && o.endsWith('.js'))
const ssr = '_src/.static.mjs'
try {
  await build({...common,entryPoints:['_src/static.tsx'], outfile:ssr, platform:'node', packages:'external', external:['/assets/*']})
  const {markup,header,footer,projectPages} = await import(pathToFileURL(ssr).href)
  for (const name of ['index.html', '_layouts/paper.html', 'write.html']) {
    const content = await readFile('_src/'+name.split('/').at(-1), 'utf8')
    await writeFile(name, content.replaceAll('./site.css',css).replaceAll('./app.tsx',js)
      .replace('%%APP%%',()=>markup).replace('%%HEADER%%',()=>header).replace('%%FOOTER%%',()=>footer))
  }
  for (const {slug, html} of projectPages(css,viewer)) {
    const destination = 'interactive/' + slug
    await mkdir(destination,{recursive:true})
    await writeFile(destination+'/index.html',html)
  }
} finally { await rm(ssr,{force:true}) }
