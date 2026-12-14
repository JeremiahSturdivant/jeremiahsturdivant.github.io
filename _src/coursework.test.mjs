import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'

// Checked against the selected DOCX and Pages documents, their embedded PNGs in
// reading order, and the credited rows exported from the source workbooks.
// These digests let a design change be tested without distributing the uploads.
const originals = [
  {
    slug: 'child-poverty-across-five-texas-counties',
    text: '4b7b56c67980131ff5c8b283da99f4330968861a3ddaa1cb039322b85c045bf0',
    images: '6388fc4cf1fad0df60cea2994cae0253b93beaff94ce3669906fea1f093d1711',
    csv: '0cc3ba28ee95fec7c746e28a671856c7b946d1d1813dc24f982870fa3b686fbb'
  },
  {
    slug: 'the-future-of-plastic-surgery',
    text: 'ba3520f79f5c2f6eb968b545919ac58fb2a5f4dc3158d1ae239ca79b066fe4b1',
    images: '9da055e2fbc98d36a58914c678f9622035995929153f147e73f486c99009f969',
    csv: 'c94b8258f842becad251d0422448d0821cea826cecf7ca53f96e15eafd7402e7'
  }
]
const digest = data => createHash('sha256').update(data).digest('hex')
const textDigest = text => digest(text.normalize('NFC').replace(/\s+/g,''))
const site = '_site'
const catalog = JSON.parse(readFileSync(site+'/catalog.json','utf8'))

for(const source of originals){
  const path = '/writing/'+source.slug+'/'
  const entry = catalog.find(item=>item.url===path)
  test(source.slug+' is listed once, with paired downloads',()=>{
    assert.equal(entry.kind,'Paper')
    assert.equal(entry.origin,'Coursework')
    assert.equal(entry.interactive,true)
    assert.ok(entry.pdf)
    assert.equal(catalog.filter(item=>item.pdf===entry.pdf).length,1)
    const html=readFileSync(site+path+'index.html','utf8')
    assert.ok(html.includes('href="'+entry.pdf+'" download'))
    const csv=html.match(/href="(\/assets\/data\/[^"]+\.csv)" download/)[1]
    assert.equal(digest(readFileSync(site+csv,'utf8').replaceAll('\r\n','\n')),source.csv)
  })

  test(source.slug+' preserves the submitted text and original images',()=>{
    const html=readFileSync(site+path+'index.html','utf8')
    // Match only the three source regions, excluding site navigation and tools.
    const title=html.match(/<h1>(.*?)<\/h1>/s)[1]
    const credits=html.match(/<div class="credits">(.*?)<\/div>/s)[1]
    const body=html.match(/<div class="prose submission">(.*)<\/div>\s*<a class="back inline"/s)[1]
    const text=(title+credits+body).replace(/<[^>]*>/g,'').replaceAll('&amp;','&')
    assert.equal(textDigest(text),source.text)
    const images=[...body.matchAll(/<img src="(\/assets\/originals\/[^"]+)"/g)]
    assert.equal(digest(Buffer.concat(images.map(([,url])=>readFileSync(site+url)))),source.images)
  })

  test(source.slug+' preserves the submitted PDF text',t=>{
    const pdf=site+entry.pdf
    assert.equal(readFileSync(pdf).subarray(0,5).toString(),'%PDF-')
    const result=spawnSync('pdftotext',['-raw',pdf,'-'],{encoding:'utf8'})
    if(result.error?.code==='ENOENT')return t.skip('Install Poppler for PDF text comparison')
    assert.equal(result.status,0,result.stderr)
    assert.equal(textDigest(result.stdout),source.text)
  })
}
