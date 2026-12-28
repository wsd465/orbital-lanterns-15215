function make(){
 let s=initial('lesson');
 function move(k){
  let dx=(k==='right')-(k==='left'),dy=(k==='down')-(k==='up');
  if(dx||dy)s.heading=Math.atan2(dy,dx);
  s.x=Math.min(960,Math.max(100,s.x+4*dx));s.y=Math.min(336,Math.max(50,s.y+4*dy))
 }
 function shoot(){
  if(s.cool){s.note='炮口冷却中';return}
  const dx=s.aim[0]-s.x,dy=s.aim[1]-s.y,n=Math.hypot(dx,dy);
  if(!n)return;
  s.cool=20;s.shots++;s.beam=10;
  let first=1100,hit=null;
  for(const t of s.targets){
   if(!t.hp||t.z!==s.z||t.kind!==(s.route||'core'))continue;
   const u=t.x-s.x,v=t.y-s.y,d=(u*dx+v*dy)/n,side=(u*dy-v*dx)/n;
   if(d<=0||d>1100||Math.abs(side)>26)continue;
   const enter=Math.max(0,d-Math.sqrt(26*26-side*side));
   if(enter<first){first=enter;hit=t}
  }
  s.last=[s.x+dx/n*first,s.y+dy/n*first];
  if(!hit){s.note='未命中本层目标';return}
  hit.hp=0;s.score+=10;
  if(!s.targets.some(t=>t.hp&&t.kind===hit.kind)){
   if(hit.kind==='core')s.note='金标清除，按 1 或 2 锁定支路';
   else{
    s.phase='won';s.reason=s.route==='high'?'上层奖励 80':'下层奖励 30';s.score+=s.route==='high'?80:30
   }
  }else s.note='已拦截最近目标'
 }
 function send(k){
  if(['lesson','ranked','retry'].includes(k)){s=initial(k==='retry'?s.mode:k);return}
  if(k==='pause'){if(s.phase==='paused')s.phase='play';else if(s.phase==='play')s.phase='paused';return}
  if(s.phase!=='play')return;
  if(k==='low'||k==='high'){
   if(s.targets.some(t=>t.hp&&t.kind==='core'))s.note='须先拦截两只金标';
   else if(s.route)s.note='只能领取一条支路的奖励';
   else{s.route=k;s.note=k==='low'?'击中下层蓝标即可返航':'靠近中央平台，按 E 升空后击落两只紫标'}
  }else if(k==='dock'){
   if(Math.hypot(s.x-500,s.y-194)>62)s.note='请移到中央圆台';
   else if(s.route!=='high')s.note='上层支路尚未锁定';
   else{s.z=1-s.z;s.note=s.z?'升空完成，瞄准紫标':'已降落'}
  }else if(k.aim||k==='fire'){if(k.aim)s.aim=k.aim;shoot()}
  else move(k)
 }
 function tick(keys,aim){
  if(s.phase!=='play')return;
  s.frame++;if(s.cool)s.cool--;if(s.beam)s.beam--;
  for(const k of keys)move(k);if(aim)s.aim=aim;
  s.targets.forEach((t,i)=>{t.y=[194,194,304,97,106][i]+Math.sin(s.frame/32+i*.2)*13});
  if(s.frame>=(s.route==='high'?1300:1800)){s.phase='lost';s.reason='航道关闭'}
 }
 return {view:()=>structuredClone(s),send,tick}
}
