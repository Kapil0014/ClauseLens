const $=id=>document.getElementById(id),src=$('source'),q=$('query')
let version=0
function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
async function start(){
 const [model,sample,report]=await Promise.all([fetch('model.json').then(r=>r.json()),fetch('policies.txt').then(r=>r.text()),fetch('report.json').then(r=>r.json())])
 let local=false
 try{local=(await (await fetch('/openapi.json')).json()).info.title==='ClauseLens'}catch{}
 if(local){
  $('options').hidden=false;$('file').accept+=',.pdf';$('upload').textContent='Open TXT / MD / PDF'
  $('privacy').textContent='PDF files and summary requests go to your API. Text search runs in this browser. Limit 250 passages.'
 }
 function refresh(){
  version++;$('total').textContent=chunks(src.value).length+' passages'
  $('hits').replaceChildren();$('answer').textContent='Ask a question to find evidence.';$('generated').textContent='';$('warning').textContent=''
 }
 async function ask(){
  refresh()
  if(!src.value.trim()||!q.value.trim())return
  const id=version,start=performance.now(),r=retrieve(q.value,chunks(src.value),model)
  const box=$('answer');box.replaceChildren()
  add(box,'small',(r.source?'EXTRACT · PASSAGE '+r.source:'NO MATCH')+'  /  '+(performance.now()-start).toFixed(1)+' ms')
  add(box,'span',r.answer)
  for(const h of r.hits){
   const row=add($('hits'),'div','')
   add(row,'small','Passage '+h.id+' · '+h.score.toFixed(3)+'  ')
   add(row,'span',h.text.slice(0,135)+(h.text.length>135?'…':''))
  }
  if(local&&r.source&&$('llm').checked){
   $('generated').textContent='Checking local model…'
   try{
    const data=await (await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:src.value,question:q.value,generate:true})})).json()
    if(id!==version)return
    $('generated').textContent=data.generated?'Model draft · '+data.generated.summary+'  |  Quote · '+data.generated.quote:'No verified quote returned. Showing original text.'
   }catch{if(id===version)$('generated').textContent='Local API unavailable.'}
  }
 }
 src.oninput=q.oninput=refresh
 $('llm').onchange=ask
 $('upload').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  try{
   if(f.size>4000000)throw Error()
   let text=/\.pdf$/i.test(f.name)?(await (await fetch('/pdf',{method:'POST',body:f})).json()).text:await f.text()
   if(!text)throw Error()
   src.value=text.slice(0,80000);q.value='';refresh();q.focus()
  }catch{$('warning').textContent='Use a readable supported file under 4 MB. PDFs require the local API and at most 50 pages.'}
 }
 function restore(question){src.value=sample;q.value=question;ask()}
 $('reset').onclick=()=>restore('How long do I have to report damaged items?')
 document.querySelector('form').onsubmit=e=>{e.preventDefault();ask()}
 document.querySelectorAll('#examples button').forEach((b,i)=>b.onclick=()=>{q.value=['When will my refund arrive?','What is the standard shipping fee?','Are pets allowed?'][i];ask()})
 $('benchmark').textContent='Sample evaluation · '+report.correct+'/20 correct sources · '+report.rejected+'/8 unsupported questions rejected'
 for(const item of report.details){
  const row=add($('cases'),'div','');if(item.source!==item.target)row.className='fail'
  add(row,'button',item.q).onclick=()=>{restore(item.q);$('answer').scrollIntoView({block:'center'})}
  add(row,'span','  Expected '+item.target+' · Returned '+item.source)
 }
 $('reset').click()
}
start().catch(()=>{$('warning').textContent='Serve this project over HTTP to load model files.'})
