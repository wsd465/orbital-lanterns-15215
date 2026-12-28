const el=id=>document.getElementById(id);
let last;
el('go').onclick=async()=>{
 el('go').disabled=true;el('out').textContent='读取场景…';
 try{last=await run(el('target').value,el('bad').checked);el('export').disabled=false;
 el('out').textContent='首个差异 '+(last.first||'无')+'\n'+last.checks.map(c=>(c.ok?'✓ ':'× ')+c.id+'  '+JSON.stringify(c.actual)+'  判据 '+JSON.stringify(c.expected)).join('\n')
 }catch(e){el('out').textContent=e.stack}finally{el('go').disabled=false}
};
el('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'}));a.download=last.target+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
async function run(target,bad=false,shots=false){
 if(!['starter','reference'].includes(target))throw Error('invalid scene');
 const f=el('scene'),cases=await (await fetch('cases.json')).json();
 await new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('load timeout')),20000);f.onload=()=>{clearTimeout(t);resolve()};f.src='../'+target+'/?test'});
 for(let n=0;!f.contentWindow.arcade?.ready();n++){if(n>750)throw Error('engine timeout');await new Promise(r=>setTimeout(r,20))}
 const g=f.contentWindow.arcade,checks=[],record={},str=JSON.stringify;
 let first=null,step=0;
 const mutation=cases.find(c=>c.id==='R2.near');
 if(bad)mutation.expected['score']+=1;
 for(const c of cases){
  const before=g.view();
  for(const k of c.inputs){g.do(k);step++}
  const state=g.view(),actual={},fields=[];
  for(const [path,answer] of Object.entries(c.expected)){
   const value=path.split('.').reduce((o,v)=>o?.[v],state);
   actual[path]=value??null;
   if(str(value)!==str(answer)){fields.push(path);first??=c.id+'.'+path}
  }
  const changes=Object.keys(state).filter(k=>str(before[k])!==str(state[k]));
  checks.push({...c,step,frame:state.frame,actual,ok:!fields.length,fields,changes,state});
  if(c.photo)record[c.photo]=state;
  if(c.photo&&shots){await new Promise(r=>setTimeout(r,125));await window.snap(c.photo)}
 }
 if(record['before-action']){
  const a=record['before-action'],b=record['after-action'];
  record.diff=Object.fromEntries(Object.keys(a).filter(k=>str(a[k])!==str(b[k])).map(k=>[k,[a[k],b[k]]]))
 }
 if(record.direct){
  record.initialDifferences=Object.keys(record.direct).filter(k=>str(record.direct[k])!==str(record.start[k]));
  checks.push({id:'R4.equal',expected:[],actual:record.initialDifferences,ok:!record.initialDifferences.length});
  if(record.initialDifferences.length)first??='R4.equal'
 }

 return {target,bad,version:g.version,checks,first,record};
}
