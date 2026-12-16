export type Entry = {
  title:string, url:string, date:string, summary:string, kind:string, topic:string,
  origin:string, interactive:boolean, pdf:string, text:string, project?:string
}
export const tags = (item:Entry) => [
  item.kind, item.origin, item.interactive && item.kind!=='Interactive' && 'Interactive', item.topic
].filter(Boolean)

export function matches(item:Entry,q:string){
  const text=[item.title,item.summary,...tags(item),item.pdf?'PDF':'',item.text].join(' ').toLowerCase()
  return q.toLowerCase().trim().split(/\s+/).every(term=>{
    if(/^[\d.,]+%$/.test(term)){
      // Compare complete values so “22%” skips “0.22%” and “200%” skips “1,200%”.
      const values=text.match(/(?:\b\d+(?:,\d{3})*(?:\.\d+)?|\.\d+)%/g)
      return values?.includes(term)??false
    }
    if(term.length!==2 || !/^[\p{L}\p{N}]/u.test(term))return text.includes(term)
    // Check word starts so “AI” skips “claims” and “E.” keeps its period.
    for(const word of text.matchAll(/[\p{L}\p{N}]+(?:\.\d+)?/gu)){
      if(text.startsWith(term,word.index))return true
    }
    return false
  })
}
