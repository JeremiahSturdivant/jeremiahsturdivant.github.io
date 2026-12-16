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
    if(term.length!==2 || !/^[\p{L}\p{N}]/u.test(term))return text.includes(term)
    // Check word starts in the original text so “AI” skips “claims” and
    // “E.” keeps its period. Treat decimals as one number so “9%” skips “0.9%”.
    for(const word of text.matchAll(/[\p{L}\p{N}]+(?:\.\d+)?/gu)){
      if(text.startsWith(term,word.index))return true
    }
    return false
  })
}
