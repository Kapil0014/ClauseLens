const {retrieve,chunks}=require('./dist/engine'),fs=require('fs'),assert=require('node:assert')
const model=require('./dist/model.json'),docs=chunks(fs.readFileSync('policies.txt','utf8'))
let correct=0,rejected=0,top3=0
const details=require('./eval.json').map(([q,target])=>{
 const {source,hits}=retrieve(q,docs,model)
 if(target){correct+=+(source===target);top3+=+hits.some(h=>h.id===target)}
 else rejected+=+(source===0)
 return {q,target,source}
})
console.log({correct,rejected,top3},details.filter(r=>r.target!==r.source))
assert(correct>=12&&rejected>=4)
assert.equal(retrieve('',docs,model).source,0)
fs.writeFileSync('dist/report.json',JSON.stringify({correct,rejected,top3,details}))
