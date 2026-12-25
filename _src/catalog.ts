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
    if(/^[\d.,]+%/.test(term)){
      // Start at the whole value and keep any punctuation copied after the %.
      for(const value of text.matchAll(/(?:\b\d+(?:,\d{3})*(?:\.\d+)?|\.\d+)%/g)){
        if(text.startsWith(term,value.index))return true
      }
      return false
    }
    if(term.length!==2 || !/^[\p{L}\p{N}]/u.test(term))return text.includes(term)
    // Check word starts so “AI” skips “claims” and “E.” keeps its period.
    for(const word of text.matchAll(/[\p{L}\p{N}]+(?:\.\d+)?/gu)){
      if(text.startsWith(term,word.index))return true
    }
    return false
  })
}
