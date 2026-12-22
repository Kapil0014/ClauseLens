// Lexical retrieval with a learned pairwise relevance score.
function words(t){
 const stop=new Set('a an i is it how to do for the are you my at of from can when if what will in be there has long with and this on which by where who does your me we many much'.split(' '))
 return [...new Set(t.toLowerCase().match(/[\p{L}\d]+/gu)?.filter(w=>!stop.has(w)).map(w=>w.length>4?w.replace(/s$/,''):w)||[])]
}
function grams(w){return new Set([...w].slice(2).map((_,i)=>w.slice(i,i+3)))}
function sim(a,b){
 if(a===b)return 1
 const x=grams(a),y=grams(b)
 return 2*[...x].filter(v=>y.has(v)).length/(x.size+y.size||1)
}
function features(query,doc){
 const q=words(query),d=words(doc),title=doc.includes('|')?words(doc.split('|')[0]):[]
 const n=q.length||1,common=q.filter(t=>d.includes(t)).length
 return [common/n,common/Math.sqrt(n*(d.length||1)),q.filter(t=>title.includes(t)).length/n,
 q.reduce((s,t)=>s+Math.max(0,...d.map(w=>sim(t,w))),0)/n,Math.min(common,3)/3]
}
function retrieve(question,docs,model){
 const hits=docs.map((text,i)=>{
  const f=features(question,text),z=f.reduce((s,v,k)=>s+v*model.w[k],model.b)
  return {id:i+1,text,score:1/(1+Math.exp(-z)),coverage:f[0]}
 }).sort((a,b)=>b.score-a.score)
 const top=hits[0],accepted=!!top&&top.score>=model.cutoff&&top.coverage>=.5
 return {source:accepted?top.id:0,answer:accepted?top.text:'Insufficient evidence. Try a more specific question.',hits:hits.slice(0,3)}
}
function chunks(text){
 const lines=text.split(/\n+/).map(s=>s.trim()).filter(Boolean)
 return lines.flatMap(line=>{
  const out=[]
  for(let i=0;i<line.length;i+=620)out.push(line.slice(i,i+700))
  return out
 }).slice(0,250)
}
if(typeof module!=='undefined')module.exports={features,retrieve,chunks}
