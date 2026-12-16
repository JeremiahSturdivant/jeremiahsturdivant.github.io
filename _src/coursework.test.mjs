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
    passages: {
      'texas-overview': ['extreme child poverty','median income'],
      'texas-trends': ['Harris had the highest rate','Tarrant had the largest drop','Dallas began'],
      'texas-assistance': ['receiving TANF','public assistance'],
      'texas-food': ['Food insecurity','receiving SNAP'],
      'texas-housing': ['housing cost burden','lower-income children'],
      'texas-ethnicity': ['Black or African American','Hispanic or Latino','non-Hispanic White']
    },
    text: '4b7b56c67980131ff5c8b283da99f4330968861a3ddaa1cb039322b85c045bf0',
    images: '6388fc4cf1fad0df60cea2994cae0253b93beaff94ce3669906fea1f093d1711',
    csv: '0cc3ba28ee95fec7c746e28a671856c7b946d1d1813dc24f982870fa3b686fbb'
  },
  {
    slug: 'the-future-of-plastic-surgery',
    passages: {
      'surgery-ages': ['18-25 age group','middle age groups'],
      'surgery-procedures': ['facial fat grafting up by 39%','upper body lifts by 22%','lower body lifts by 4%']
    },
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

  test(source.slug+' keeps the header and search overlay out of print',()=>{
    const html=readFileSync(site+path+'index.html','utf8')
    assert.match(html,/<div id="head">[\s\S]*?id="find"[\s\S]*?<main id="top"/)
    assert.ok(html.includes('<style media="print">#head{display:none}</style>'))
  })

  test(source.slug+' pairs charts only with the relevant passages',()=>{
    const html=readFileSync(site+path+'index.html','utf8')
    const marked=[...html.matchAll(/<p id="([^"]+)" data-example>(.*?)<\/p>/gs)]
    assert.deepEqual(marked.map(([,id])=>id),Object.keys(source.passages))
    for(const [,id,paragraph] of marked){
      for(const phrase of source.passages[id])assert.ok(paragraph.includes(phrase),id+' should follow '+phrase)
    }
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
    // Print dialogs can capture deferred images before the full PNG has arrived.
    for(const [,url] of images){
      assert.ok(body.includes('<img src="'+url+'" loading="eager" fetchpriority="low"'),url)
    }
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

test('the statewide charts use the verified series from the nine cited workbooks',()=>{
  const link='/assets/data/texas-indicators.csv'
  const html=readFileSync(site+'/writing/'+originals[0].slug+'/index.html','utf8')
  assert.ok(html.includes('href="'+link+'" download'))
  const csv=readFileSync(site+link,'utf8').replaceAll('\r\n','\n')
  assert.equal(digest(csv),'5d66a422a5a727b8861f8afdaa1d05e6dbfc555e5295c0629ba928a49c025f4b')
  const references=new Set(csv.trim().split('\n').slice(1).map(row=>row.slice(row.lastIndexOf(',')+1)))
  assert.equal(references.size,9)
  for(const url of references)assert.ok(html.includes('href="'+url.replaceAll('&','&amp;')+'"'))
})
