function make(){
 let s=initial('lesson');
 function send(k){
  if(['ranked','lesson','work'].includes(k))s=initial(k);
  else if(k==='scout'||k==='medic')s.actor=k;
  else s.note='输入已接收 · '+(typeof k==='string'?k:'瞄准');
 }
 function tick(keys){if(s.x!==undefined)s.x=Math.max(40,Math.min(1000,s.x+3*(Number(keys.includes('right'))-Number(keys.includes('left')))))}
 return {view:()=>structuredClone(s),send,tick}
}
