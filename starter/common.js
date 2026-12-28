const $=id=>document.getElementById(id),test=location.search.includes('test'),game=make(),pending=[],held=new Set(),log=[];
let clock=0,ready=false,paint,context,muted=true,aim=null,dirty=true;
const play=(k)=>{
 const before=game.view();game.send(k);dirty=true;
 if(!muted&&context&&before.phase!=='paused'){
  const o=context.createOscillator(),g=context.createGain(),t=context.currentTime;
  o.type='triangle';o.frequency.value=k==='fire'?160:game.view().phase==='won'?810:435;
  g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g).connect(context.destination);o.start();o.stop(t+.14)
 }
};
function action(k){
 if(['ranked','lesson','retry','pause','work','next'].includes(k)){held.clear();pending.length=0;if(k!=='pause')aim=null}
 pending.push(k)
}
function key(e){
 const k=options.keys[e.code];if(!k)return;e.preventDefault();
 if(e.type==='keyup'){held.delete(k);return}
 if(e.repeat)return;
 if(options.continuous&&['left','right','up','down'].includes(k))held.add(k);else action(k)
}
function click(e){
 const k=e.target.closest('button')?.dataset.k;if(k)action(k);
 if(e.target.id==='audio'){context??=new AudioContext();context.resume();muted=!muted;e.target.textContent=muted?'声效 关':'声效 开'}
}
function blur(){if(!test&&game.view().phase==='play')action('pause')}
function unbind(){
 for(const n of ['keydown','keyup'])document.removeEventListener(n,key,true);
 document.removeEventListener('click',click);window.removeEventListener('blur',blur);held.clear()
}
function bind(){
 unbind();for(const n of ['keydown','keyup'])document.addEventListener(n,key,true);
 document.addEventListener('click',click);window.addEventListener('blur',blur)
}
function show(){
 const s=game.view(),state=describe(s);$('strip').textContent=state[0];$('feedback').textContent=state[1];$('meter').textContent=state[2];
 const msg=s.phase==='paused'?'已暂停　P 继续':s.phase==='lost'?'未完成　/　'+s.reason+'　·　重试':s.phase==='won'?'挑战完成　/　'+s.reason+'　·　'+s.score+' 分':s.phase==='title'?options.title:'';
 $('banner').hidden=!msg;$('banner').textContent=msg;
 for(const b of document.querySelectorAll('[data-k]')){
  const k=b.dataset.k;b.classList.toggle('active',k===s.mode||k===s.actor||k===s.route);
  if(k==='pause')b.textContent=s.phase==='paused'?'继续 P':'暂停 P';
  if(k==='next')b.disabled=!(s.phase==='won'&&s.stage<2&&s.mode==='ranked');
  if(k.startsWith('train'))b.disabled=Number(k.at(-1))>=s.cleared
 }
 dirty=false;
}
function frame(dt){
 if(!test){
  clock+=Math.min(.12,dt);
  while(clock>=1/60){
   clock-=1/60;
   const k=pending.shift();
   if(k)play(k);
   game.tick([...held],aim);
   if(k||held.size)log.push([game.view().frame,k||'',[...held]]);
   if(game.view().frame%6===0||game.view().phase!=='play')dirty=true;
  }
 }
 if(dirty)show();
 paint(game.view());ready=true;
}
function install(draw){
 paint=draw;bind();
 window.arcade={view:game.view,ready:()=>ready,log:()=>log.slice(),version:options.version};
 if(test)Object.assign(arcade,{do(k){
  if(typeof k==='object'&&k.wait!==undefined){for(let j=0;j<k.wait;j++)game.tick(k.keys||[],null)}
  else play(k);
  show();return game.view()
 }});
}
function pointer(canvas,project){
 const get=e=>{const b=canvas.getBoundingClientRect();return project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)};
 canvas.onpointermove=e=>{aim=get(e)};
 canvas.onpointerdown=e=>{const pos=get(e);if(pos)action({aim:pos})};
}

