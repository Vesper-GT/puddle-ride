'use strict';
(()=>{
const $=id=>document.getElementById(id),canvas=$('ride');
const alert=$('message'),audio=RideAudio;
let timeout;
function tell(txt,wait=1480){clearTimeout(timeout);alert.textContent=txt;alert.classList.add('show');if(wait)timeout=setTimeout(()=>alert.classList.remove('show'),wait)}
try{R.world=createWorld(canvas)}catch(e){tell('无法启动 3D 画面，请用支持 WebGL 的浏览器打开',0);throw e}
const game=R.game={
 t:0,d:0,v:3.51,lane:0,vz:0,paused:false,muted:true,locked:true,ring:-12,hop:-12,cam:0,
 camera:{...R.cameras[0]},want:{...R.cameras[0]},keys:new Set(),look:.66,roll:0
};
let held=false,drag=null,moved=false,pinching=0,points=new Map();
function resize(){R.world.resize(innerWidth,innerHeight,min(devicePixelRatio,2,Math.sqrt(2580000/(innerWidth*innerHeight))))}
resize();addEventListener('resize',resize);
const setDown=(id,on)=>$(id).classList.toggle('down',on);
function sound(enabled){
 game.muted=!enabled;game.locked=false;
 audio.mute(game.muted||game.paused);if(enabled)audio.unlock();
 $('sound').setAttribute('aria-pressed',String(enabled));
 $('sound').setAttribute('aria-label',enabled?'关闭声音':'开启声音');
 $('voice').setAttribute('d',enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'m17 10 4 4m0-4-4 4')
}
function pause(){
 game.paused=!game.paused;
 audio.mute(game.paused||game.muted);
 if(!game.paused&&!game.muted)audio.unlock();
 $('pause').setAttribute('aria-label',game.paused?'继续骑行':'暂停');
 $('stop').setAttribute('d',game.paused?'M8 5l10 7-10 7z':'M8 6v12M16 6v12');
 if(game.paused)tell('已暂停 · 可以拖动镜头拍照',1700);else alert.classList.remove('show')
}
function ride(){if(game.paused)pause();if(game.locked)sound(true)}
function bell(){
 ride();
 if(game.t-game.ring<.37)return;
 game.ring=game.t;audio.bell();setDown('bell',true);setTimeout(()=>setDown('bell',false),166)
}
function hop(){ride();if(game.t-game.hop<.74)return;game.hop=game.t;audio.jump()}
function camera(k){
 game.cam=k??(game.cam+1)%5;const target={...R.cameras[game.cam]};
 target.angle+=tau*Math.round((game.camera.angle-target.angle)/tau);
 game.want=target;$('angleName').textContent=['海岸跟拍','迎面骑来','并排兜风','后座视角','奶蛙特写'][game.cam]
}
function manual(){$('angleName').textContent='自由视角'}
function save(){
 R.world.render(R.state,R.current);
 canvas.toBlob(blob=>{
  if(!blob){tell('照片生成失败');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='奶蛙兜风记-'+Math.round(game.d)+'米.png';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000);tell('咔嚓！已生成照片')
 })
}
function clean(){
 document.body.classList.toggle('hide');
 if(!document.body.classList.contains('hide'))tell('已显示操作按钮',760)
}
for(let [id,fn] of Object.entries({angle:()=>camera(),bell,jump:hop,pause,sound:()=>sound(game.muted),save})){
 $(id).onclick=e=>{e.currentTarget.blur();fn()}
}
const boost=$('boost');
boost.onpointerdown=e=>{boost.setPointerCapture(e.pointerId);held=true;ride()};
boost.onlostpointercapture=()=>held=false;
boost.onpointerup=boost.onpointercancel=()=>held=false;
const keys=game.keys;
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return;
 let fn={KeyP:pause,Space:bell,KeyJ:hop,KeyH:clean,KeyC:()=>camera(),KeyM:()=>sound(game.muted),
  Escape:()=>document.body.classList.remove('hide')}[e.code];
 if(fn){e.preventDefault();if(!e.repeat)fn();return}
 if(/^Digit[1-5]$/.test(e.code))camera(+e.code.at(-1)-1);
 if(/^(Key[WASD]|Arrow\w+|Shift\w+)$/.test(e.code)){
  e.preventDefault();if(!e.repeat)ride();keys.add(e.code)
 }
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();held=false;points.clear();drag=null});
document.addEventListener('visibilitychange',()=>audio.mute(document.hidden||game.paused||game.muted));
const span=()=>{let [a,b]=[...points.values()];return hypot(a.x-b.x,a.y-b.y)};
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
 drag={x:e.clientX,y:e.clientY,a:game.want.angle,h:game.want.y};moved=false;
 if(points.size>1){pinching=span();moved=true}
};
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId)||!drag)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(points.size>1){
  let next=span();if(next>2&&pinching>2)game.want.fov=bound(game.want.fov*pinching/next,19,54);
  pinching=next;manual();return
 }
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(abs(dx)+abs(dy)>4)moved=true;
 if(!moved)return;
 game.want.angle=drag.a-dx*5/min(innerWidth,1030);
 game.want.y=bound(drag.h+dy*5/innerHeight,.61,5.81);manual()
};
canvas.onpointercancel=canvas.onpointerup=e=>{
 points.delete(e.pointerId);drag=null;
 if(!moved&&e.type==='pointerup'&&e.pointerType==="touch"&&document.body.classList.contains("hide"))clean();
};
canvas.ondblclick=clean;
canvas.addEventListener('wheel',e=>{e.preventDefault();game.want.fov=bound(game.want.fov*exp(.00076*e.deltaY),19,54);manual()},{passive:false});
const key=(...arr)=>arr.some(x=>keys.has(x));
function advance(dt){
 const s=game,prev=s.t;s.t+=dt;
 const boost=held||key('KeyW','ArrowUp','ShiftLeft','ShiftRight'),brake=key('KeyS','ArrowDown');
 setDown('boost',boost);
 const turn=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'));
 let before=s.v;s.v=mix(s.v,brake?.42:boost?6.87:3.51,1-exp(-dt*(brake?4.8:2.2)));
 s.d+=dt*.5*(before+s.v);
 s.vz=mix(s.vz,(turn*.974-.103*s.lane)*min(1,s.v*.45),1-exp(-dt*4.86));
 s.lane=bound(s.lane+s.vz*dt,-1.186,1.186);
 if(abs(s.lane)>=1.185)s.vz*=exp(-15*dt);
 s.roll=mix(s.roll,turn*.85,1-exp(-dt*4.2));
 if(prev-s.ring<.45&&s.t-s.ring>=.45)audio.quack();
 if(prev-s.ring<.88&&s.t-s.ring>=.88)audio.laugh();
 audio.update(s.v/7,s.t)
}
function draw(dt){
 let s=game;
 if(!s.paused)advance(dt);
 s.camera=R.mixView(s.camera,s.want,1-exp(-dt*(drag?19:7.36)));
 const t=s.t,p=s.t-s.ring;
 let eye=sin(s.camera.angle),beat=sin(t*1.321+1)*.5+.5;
 let look=bound(eye*1.36,-1,1)*(.075+.708*max(1-ease(1.1,2.29,t),ease(.44,.97,beat),ease(.02,.46,p)*(1-ease(1.76,2.32,p))));
 if(!s.paused)s.look=mix(s.look,look,1-exp(-dt*6));
 let view={...s.camera};view.y+=.017*sin(1.67*t);view.roll+=.006*sin(1.23*t);
 const drift=.126*sin(s.d*.51);
 let state=R.motion(t,25.86+s.d,s.v,s.lane+drift,-Math.atan(s.vz/s.v+.064*cos(s.d*.51)),-s.roll+.06*sin(.51*s.d),s.look,p,t-s.hop);
 R.world.render(state,view);R.state=state;R.current=view;
 $('speed').textContent=Math.round(s.v*3.6);$('meters').textContent=s.d<1000?floor(s.d)+' m':(s.d/1000).toFixed(2)+' km'
}
let last=0;
function frame(now){
 if(R.director)return;
 let dt=min((now-last)/1000,.068);last=now;
 draw(dt);requestAnimationFrame(frame)
}
draw(0);requestAnimationFrame(frame)
})();
