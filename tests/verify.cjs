const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),dest=process.env.PROOF_DIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'arc-')),base='http://127.0.0.1:8080/';
const srv=cp.spawn('python',['-m','http.server','8080','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const save=(n,x)=>fs.writeFileSync(path.join(dest,n+'.json'),JSON.stringify(x,null,2));
(async()=>{let b;try{
 b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding']});
 console.log(process.platform,require('os').release(),'Node',process.version,'Playwright',require('playwright/package.json').version,'Chrome',b.version(),cp.execFileSync('python',['-V'],{encoding:'utf8'}).trim());
 const p=await b.newPage({viewport:{width:1280,height:760},deviceScaleFactor:1}),errors=[];
 p.setDefaultTimeout(12000);
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.url())});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():(errors.push(r.request().url()),r.abort()));
 await p.exposeFunction('snap',async n=>{await p.locator('#scene').screenshot({path:path.join(dest,n+'.png')})});
 await p.goto(base+'tests/');
 for(const [name,target,bad] of [['reference','reference',false],['negative','reference',true],['starter','starter',false]]){
  const result=await p.evaluate(([t,v,shots])=>run(t,v,shots),[target,bad,name==='reference']);
  save(name,result);
  const fails=result.checks.filter(x=>!x.ok);console.log(name,result.checks.length,'checks | failed',fails.length,'| first',result.first||'none');
  if(name==='reference'){
   if(fails.length)console.log(fails.map(c=>[c.id,c.actual]));
   assert.equal(fails.length,0);save('snapshots',result.record);
  }else if(bad){assert.equal(fails.length,1);assert.equal(result.first,'R2.near.score')}
  else assert(fails.length>=4);
 }
 const shot=n=>p.screenshot({path:path.join(dest,n+'.png')});
 await p.goto(base+'starter/');await p.waitForFunction(()=>window.arcade?.ready());await shot('starter');
 await p.goto(base+'reference/');await p.waitForFunction(()=>window.arcade?.ready());
 console.log(await p.evaluate(()=>arcade.version));
 await p.click('#audio');await p.click('[data-k="ranked"]');await p.waitForFunction(()=>arcade.view().mode==='ranked');
 await p.keyboard.press('p');await p.waitForFunction(()=>arcade.view().phase==='paused');const held=await p.evaluate(()=>arcade.view());await p.waitForTimeout(180);
 assert.deepEqual(held,await p.evaluate(()=>arcade.view()));await p.keyboard.press('p');await p.waitForFunction(()=>arcade.view().phase==='play');
 if(await p.evaluate(()=>!!window.inspect3D)){
  const tr=await p.evaluate(()=>inspect3D());assert(tr.programs>0&&tr.webgl.startsWith('WebGL 2'));save('transforms',tr);console.log('Three.js r'+tr.revision,'WebGL 2 | shaders OK')
 }
await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>arcade.view().x>260);await p.keyboard.up('ArrowRight');await p.locator('canvas').click({position:{x:728,y:186}});await p.waitForFunction(()=>arcade.view().shots===1);
 for(const [width,height] of [[1280,720],[1366,768]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(180);
  assert(await p.evaluate(()=>document.getElementById('help').getBoundingClientRect().bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth));
  await shot('window-'+width)
 }
 await p.goto(base+'tests/');await p.check('#bad');await p.click('#go');await p.waitForFunction(()=>!document.getElementById('export').disabled);
 const dl=p.waitForEvent('download');await p.click('#export');assert.equal(JSON.parse(fs.readFileSync(await (await dl).path())).first,'R2.near.score');
 assert.deepEqual(errors,[]);console.log('Live inputs, pause, two viewports, JSON export | outside requests 0 | errors 0 | PASS')
}finally{if(b)await b.close();srv.kill()}})().catch(e=>{console.error(e);process.exitCode=1})
