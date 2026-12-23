'use strict';
// Exact two-turn pedal cycle, supersampled and stroked on a transparent canvas.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),sharp=require('sharp'),assert=require('assert/strict');
(async()=>{
 const size=320,count=48,duration=2.4;
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 try{
  const p=await browser.newPage({offline:true});
  p.on('pageerror',e=>console.error(e));
  for(let f of ['vendor/three.min','src/base','src/duck','src/bike','src/frog','src/ride'])await p.addScriptTag({path:path.resolve(f+'.js')});
  await p.evaluate(({size,count,duration})=>{
   const g=new TH.Scene(),r=new TH.WebGLRenderer({alpha:true,antialias:true});
   r.setSize(size*2,size*2);
   const camera=new TH.PerspectiveCamera(31.5,1,.065,35);
   const h=new TH.HemisphereLight(0xfff9ed,0xffdcbb,1.81),sun=new TH.DirectionalLight(0xfff4e4,2.49);
   sun.position.set(3,7,4);r.shadowMap.enabled=true;r.shadowMap.type=TH.PCFSoftShadowMap;sun.castShadow=true;
   sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.0055;sun.shadow.bias=-.00017;
   Object.assign(sun.shadow.camera,{left:-2,right:2,top:2.5,bottom:-1,far:15});sun.shadow.camera.updateProjectionMatrix();
   const rim=new TH.DirectionalLight(0xffefd0,.91);rim.position.set(-4,1,-3);
   g.add(h,sun,rim);
   const objs=[makeRider(),makeBike(),makeDuck()];for(let item of objs)g.add(item.root);
   camera.position.set(1.93,1.231,3.72);camera.lookAt(-.019,1.056,0);
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
   const c=canvas.getContext('2d',{willReadFrequently:true}),cut=document.createElement('canvas');cut.width=cut.height=size;
   const ctx=cut.getContext('2d');ctx.imageSmoothingQuality=c.imageSmoothingQuality='high';
   window.bakeFrame=i=>{
    const t=i/count*duration,step=i/count*tau;
    let m=R.motion(t,.654*(2*step+.37),3.41,0,0,.16*cos(step*2),.62-.19*cos(step),t<.273?9:t-.273,9);
    for(let item of objs)item.update(m);
    r.render(g,camera);ctx.clearRect(0,0,size,size);ctx.drawImage(r.domElement,0,0,size,size);
    c.clearRect(0,0,size,size);
    c.lineCap='round';c.lineWidth=3.6;c.strokeStyle='#233e4e';
    for(let k=0;k<3;k++){
      let x=38+11*sin(step*4+1.4*k),y=139+12*k;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-21+6*k,y);c.stroke()
    }
    for(let k=0;k<14;k++)c.drawImage(cut,3.4*cos(k*tau/14),3.4*sin(k*tau/14));
    c.globalCompositeOperation='source-in';c.fillStyle='#fffdf4';c.fillRect(0,0,size,size);c.globalCompositeOperation='source-over';
    c.drawImage(cut,0,0);
    for(let k=0;k<3;k++){
      let x=38+11*sin(step*4+1.4*k),y=139+12*k;
      c.lineWidth=6.5;c.strokeStyle='#fffdf4';c.beginPath();c.moveTo(x,y);c.lineTo(x-21+6*k,y);c.stroke();
      c.strokeStyle='#15687c';c.lineWidth=3.4;c.stroke()
    }
    if(m.wow>.04)for(let k of [-1,1]){
     let x=164+67*k,y=53+8*k+6*cos(step*6+k),s=8*m.wow*(1+.35*m.ha);
     c.fillStyle='#ff6832';c.strokeStyle='#fffdf4';c.lineWidth=4;c.lineJoin='round';c.beginPath();
     for(let j=0;j<8;j++){let f=j%2?.32:1;c.lineTo(x+cos(j*PI*.25)*s*f,y+sin(j*PI*.25)*1.37*s*f)}
     c.closePath();c.stroke();c.fill()
    }
    return new Uint8Array(c.getImageData(0,0,size,size).data.buffer).toBase64()
   }
  },{size,count,duration});
  const pixels=[];for(let i=0;i<count;i++)pixels.push(Buffer.from(await p.evaluate(i=>bakeFrame(i),i),'base64'));
  const target='奶蛙骑车.gif';
  await sharp(Buffer.concat(pixels),{raw:{channels:4,width:size,height:size*count,pageHeight:size}}).gif({colours:128,dither:.42,effort:6,loop:0,delay:50}).toFile(target);
  const meta=await sharp(target,{animated:true}).metadata();
  console.log(meta.pages,'frames',meta.pageHeight,meta.hasAlpha,fs.statSync(target).size);
  assert(meta.pages===count&&meta.hasAlpha&&meta.pageHeight===size);
  fs.mkdirSync('output/playwright',{recursive:true});
  for(let k of [1,25])await sharp(target,{page:k}).flatten({background:'#388bba'}).jpeg({quality:95}).toFile('output/playwright/sticker'+k+'.jpg')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
