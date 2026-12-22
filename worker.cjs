const fs=require('fs'),{features,retrieve,chunks}=require('./dist/engine')
const data=JSON.parse(fs.readFileSync(0,'utf8'))
if(data.pairs)console.log(JSON.stringify(data.pairs.map(([q,d])=>features(q,d))))
else {
 const model=require('./dist/model.json')
 console.log(JSON.stringify(retrieve(data.question,chunks(data.text),model)))
}
