'use strict';
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 fs.mkdirSync('output/playwright',{recursive:true});
 let b=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 try{
  let p=await b.newPage({viewport:{width:1440,height:810},offline:true,acceptDownloads:true});
  let errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
  p.on('console',e=>{if(e.type()==='error'){console.error(e.text());errors.push(e.text())}});
  await p.goto(pathToFileURL(path.resolve('奶蛙兜风记.html')).href);
  let snap=async name=>p.screenshot({path:'output/playwright/'+name+'.jpg',quality:94});
  await p.waitForFunction(()=>!!window.R?.state,null,{timeout:5000});await snap('play');
  await p.click('#bell');await p.waitForFunction(()=>R.state.wow>.64);await snap('haha');
  await p.keyboard.down('w');await p.waitForFunction(()=>R.game.v>5.8);await p.keyboard.up('w');
  await p.keyboard.press('j');await p.waitForFunction(()=>R.state.jump>.6);
  await p.keyboard.down('a');await p.waitForFunction(()=>R.game.lane<-.2);await p.keyboard.up('a');
  await p.keyboard.press('p');let d=await p.evaluate(()=>R.game.d);
  await p.click('#angle');await p.waitForFunction(()=>R.game.camera.angle<.15);
  assert.equal(d,await p.evaluate(()=>R.game.d));
  const capture=p.waitForEvent('download');await p.click('#save');let pic=await capture;
  assert(!await pic.failure());console.log(pic.suggestedFilename());
  await p.keyboard.press('1');await p.keyboard.press('p');
  await p.mouse.move(710,426);await p.mouse.down();await p.mouse.move(460,450,{steps:8});await p.mouse.up();await p.mouse.wheel(0,80);
  await p.waitForFunction(()=>R.game.want.angle>1.9&&R.game.want.fov>34);
  await p.keyboard.press('h');await p.waitForSelector('.hide',{state:'attached'});await p.keyboard.press('Escape');
  await p.click('#sound');assert(await p.evaluate(()=>R.game.muted));
  for(let [width,height,name] of [[390,844,'phone'],[800,375,'landscape'],[360,740,'slim']]){
   await p.setViewportSize({width,height});await p.reload();await p.waitForFunction(()=>R.state?.time>.36);await snap(name);
   assert(await p.evaluate(()=>[...document.querySelectorAll('button')].every(b=>{let r=b.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})))
  }
  console.log(await p.evaluate(()=>R.world.renderer.info.render));assert.deepEqual(errors,[]);console.log('Controls, capture, mobile layouts and offline WebGL passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
