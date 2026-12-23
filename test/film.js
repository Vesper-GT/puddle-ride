'use strict';
// Render the scripted camera tour from the offline page at exact frame times.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const mux=require('./mux.js'), root=path.resolve(__dirname,'..');
const film=path.join(root,'奶蛙兜风记.mp4'),read=s=>Buffer.from(s,'base64');
const fps=30, duration=24, count=fps*duration, width=1920, height=1080;
(async()=>{
 fs.mkdirSync(path.join(root,'output/playwright'),{recursive:true});
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio'],headless:true});
 try{
  let p=await b.newPage({offline:true,viewport:{width,height}});
  p.on('pageerror',e=>console.error(e.stack));p.on('console',m=>console.log(m.text().slice(0,500)));
  if(!process.argv.includes('--check')){
  await p.goto(pathToFileURL(path.join(root,'奶蛙兜风记.html')).href);
  await p.evaluate(async({width,height,fps,duration,count})=>{
   R.director=true;R.world.resize(width,height,1);
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const g=canvas.getContext('2d',{alpha:false}), three=document.getElementById('ride');
   const pack=u=>new Uint8Array(u).toBase64(),keys=[],frames=[],audio=[],pings=R.events;
   let err=null,avcC='',config='',last=-1,i=0;
   let encoder=new VideoEncoder({output:(c,m)=>{
     if(c.type==='key')keys.push(frames.length);
     if(c.timestamp<=last)err=Error('unexpected video packet order');last=c.timestamp;
     let a=new Uint8Array(c.byteLength);c.copyTo(a);frames.push(pack(a));
     if(m.decoderConfig?.description)avcC=pack(m.decoderConfig.description)
   },error:e=>{err=e}});
   encoder.configure({codec:'avc1.420028',avc:{format:'avc'},width,height,framerate:fps,bitrate:13900000,hardwareAcceleration:'prefer-software',latencyMode:'quality'});
   function show(t){
    R.movie(t);g.drawImage(three,0,0)
   }
   window.batch=async n=>{
    for(let k=0;k<n;k++,i++){
     show(i/fps);
     const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1000000/fps),duration:Math.round(1000000/fps)});
     encoder.encode(frame,{keyFrame:i%(fps*2)===0});frame.close();
     if(encoder.encodeQueueSize>7)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}));
     if(err)throw err
    }
    return frames.length;
   };
   window.part=j=>frames.slice(j,j+30);
   window.finalize=async()=>{
    await encoder.flush();encoder.close();if(err)throw err;
    const buf=await RideAudio.offline(duration,pings);
    let ac=new AudioEncoder({output:(c,m)=>{
      let b=new Uint8Array(c.byteLength);c.copyTo(b);audio.push(pack(b));if(m.decoderConfig?.description)config=pack(m.decoderConfig.description)
    },error:e=>{err=e}});
    ac.configure({codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,bitrate:160000,aac:{format:'aac'}});
    for(let j=0;j<buf.length;j+=1024){
     let a=new Float32Array(2048);a.set(buf.getChannelData(0).subarray(j,j+1024));a.set(buf.getChannelData(1).subarray(j,j+1024),1024);
     const packet=new AudioData({format:'f32-planar',sampleRate:48000,numberOfChannels:2,numberOfFrames:1024,timestamp:Math.round(j*1e6/48000),data:a});
     ac.encode(packet);packet.close()
    }
    await ac.flush();ac.close();if(err)throw err;
    return {avcC,keys,config,audio,pings}
   }
  },{width,height,fps,duration,count});
  for(let j=0;j<count;j+=30){let a=await p.evaluate(()=>window.batch(30));if(j%90===0)console.log('Rendered',j+30,'encoded',a)}
  let {keys,config,avcC,audio,pings}=await p.evaluate(()=>window.finalize());
  let video=[];
  for(let j=0;j<count;j+=30)video.push(...await p.evaluate(j=>window.part(j),j));
  console.log('Encoded video and audio',video.length,audio.length,'cues',pings);
  if(!config||!avcC||video.length!==count||audio.length<duration*48000/1024-1)throw Error('incomplete encode');
  const file=mux({width,height,fps,keys,video:video.map(read),avcC:read(avcC),codec:'aac',audio:audio.map(read),rate:48000,config:read(config),channels:2});
  fs.writeFileSync(film,file);console.log('wrote',file.length);
  }
  await p.goto(pathToFileURL(film).href,{waitUntil:'domcontentloaded'});
  const verify=await p.evaluate(async duration=>{
   const v=document.querySelector('video');v.muted=true;
   await v.play();
   const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1350;let g=canvas.getContext('2d');let i=0;
   for(let t of [.2,1.19,2.49,3.02,4.22,4.93,5.63,6.71,7.39,8.72,9.29,10.4,11.96,12.84,13.68,14.92,15.72,16.82,17.21,18.91,20.59,21.54,22.44,23.79]){
    v.currentTime=t;let start=performance.now();
    while((v.seeking||v.readyState<2)&&performance.now()-start<3000)await new Promise(r=>setTimeout(r,15));
    g.drawImage(v,(i%4)*400,Math.floor(i/4)*225,400,225);i++
   }
   let start=performance.now();
   while(!v.ended&&performance.now()-start<4500)await new Promise(r=>setTimeout(r,40));
   v.style.display='none';canvas.style.cssText='position:fixed;left:0;top:0;z-index:10000';document.body.append(canvas);
   return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,end:v.ended,error:v.error?.message,audio:v.webkitAudioDecodedByteCount}
  },duration);
  await p.setViewportSize({width:1600,height:1350});await p.screenshot({path:path.join(root,'output/playwright/film.jpg'),quality:92});console.log(verify);
  if(!verify.end||verify.duration!==duration||verify.error||!verify.audio)throw Error('Playback failure')
 } finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
