'use strict';
(()=>{
function surf(g){
 const m=new TH.ShaderMaterial({
  uniforms:{tick:{value:0},road:{value:0}},
  vertexShader:`varying vec3 wp;
   void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`
  uniform float tick,road;
  varying vec3 wp;
  float h(vec2 p){
   p=fract(p*vec2(124.23,442.31));p+=dot(p,p+34.56);return fract(p.x*p.y);
  }
  float noise(vec2 p){
   vec2 st=floor(p),q=fract(p);q=q*q*(3.-2.*q);
   return mix(mix(h(st),h(st+vec2(1,0)),q.x),mix(h(st+vec2(0,1)),h(st+vec2(1)),q.x),q.y);
  }
  void main(){
   float d=length(wp-cameraPosition);
   vec2 p=wp.xz+vec2(road,0.);
   float a=noise(p*.42+vec2(.31*tick,.12*tick));
   float b=noise(p*vec2(1.3,3.2)+vec2(.21*tick,-.49*tick)+a);
   float c=noise(p*vec2(2.4,7.)+vec2(-tick*.51,.44*tick)+b*.55);
   vec3 sea=mix(vec3(.018,.657,.694),vec3(.007,.303,.665),smoothstep(7.,31.,-wp.z+a*4.));
   float foam=smoothstep(.53,.57,a*.21+b*.37+c*.42);
   sea+=vec3(.094,.14,.125)*foam*(.58+.38*a);
   float glint=smoothstep(.766,.79,b*.48+c*.52);
   sea=mix(sea,vec3(1.,1.,.94),glint*.96);
   float reef=length((vec2(mod(p.x+50.,120.)-60.,wp.z+16.))*vec2(.835,1.));
   sea=mix(sea,vec3(.78,.97,.96),1.-smoothstep(3.75,4.04,reef+b*.37-.12*sin(tick*1.3)));
   sea=mix(sea,vec3(.68,.913,.955),smoothstep(13.,68.,d)*.98);
   gl_FragColor=vec4(sea,1.);
   #include <colorspace_fragment>
  }`
 });
 const o=put(g,new TH.PlaneGeometry(322,157),m,0,-.95,-81.5);o.rotation.x=-PI/2;o.castShadow=false;
 return (t,d)=>{m.uniforms.tick.value=t;m.uniforms.road.value=d}
}
function shadowTexture(){
 let cn=document.createElement('canvas');cn.width=cn.height=128;
 let c=cn.getContext('2d'),r=c.createRadialGradient(64,64,0,64,64,64);
 for(let [s,n] of [[0,1],[.19,.86],[.47,.5],[.74,.16],[1,0]])r.addColorStop(s,'rgba(255,255,255,'+n+')');
 c.fillStyle=r;c.fillRect(0,0,128,128);return new TH.CanvasTexture(cn)
}
function roadTexture(){
 let cn=document.createElement('canvas');cn.width=1536;cn.height=768;
 let c=cn.getContext('2d'),rng=seed(61);
 c.fillStyle='#efbb93';c.fillRect(0,0,1536,768);
 for(let i=0;i<42000;i++){
  let x=rng()*1536,y=rng()*768;c.fillStyle=rng()>.55?'#fffde930':'#9f5f3720';c.fillRect(x,y,.6+2*rng(),.7+1.8*rng())
 }
 for(let i of [0,512,1024]){
  c.fillStyle='#873f1e22';c.fillRect(i,0,2,768);
  c.fillStyle='#fff9e225';c.fillRect(i+2,0,2,768)
 }
 for(let s of [-1,1]){
  c.save();c.translate(0,384);c.scale(1,s);
  c.fillStyle='#ffe6b5';c.fillRect(0,326,1536,58);
  c.fillStyle='#fffbee';c.fillRect(0,308,1536,10);
  c.fillStyle='#b1643b66';c.fillRect(0,324,1536,2);
  c.fillStyle='#fff5d8';for(let j=0;j<6;j++)c.fillRect(j*256,284,54,5);
  c.restore()
 }
 const tex=new TH.CanvasTexture(cn);tex.colorSpace=TH.SRGBColorSpace;tex.wrapS=TH.RepeatWrapping;tex.repeat.x=13;tex.anisotropy=8;return tex
}
function quay(parent){
 let g=group(parent);
 const boxGeo=new TH.BoxGeometry(),box=(m,x,y,z,w,h,d)=>put(g,boxGeo,m,x,y,z,[w,h,d]);
 box(0xcc9676,0,-.663,0,120,1.298,6.55);
 box(0x96c75b,0,-.055,-2.767,120,.179,.956);
 box(0x92bf57,0,-.08,23.3,120,.228,39.5);
 box(0xf2daba,0,-.092,2.955,120,.24,1.28);
 box(0xe9ca92,0,-.025,5.9,120,.126,1.85);
 let pavement=put(g,new TH.PlaneGeometry(120,4.62),surface(0xffffff,.91,0,{map:roadTexture()}));
 pavement.rotation.x=-PI/2;pavement.castShadow=false;
 for(let i=0;i<80;i++){
  let x=i*1.5-59.25;
  for(let s of [-1,1])box(i%4?0xfff4d2:0xf5e0b5,x,.002,s*2.315,1.493,.101,.156);
  box(0xfff2d0,x,.008,-3.133,1.491,.171,.312);
  box(i%3===0?0xffe1bf:0xffeac8,x,.018,2.99,1.485,.045,1.17)
 }
 for(let j=0;j<40;j++){
  let x=j*3-60;
  box(0xe9f6ea,x,.334,-3,.136,.603,.136);
  box(0x5b9c9e,x,.115,-3,.154,.14,.154);
  box(0x3193a4,x,.584,-3,.146,.053,.146);
  box(0xffffff,x,.657,-3,.169,.072,.169);
  box(0xffb750,x,.684,-3,.099,.038,.101);
  for(let k of [.245,.516]){
   const pts=[[x,k,-3],[x+1.5,k-.083,-3],[x+3,k,-3]];tube(g,k>.4?0xfffbe4:0xf5ecda,pts,k>.4?.025:.018,10,5)
  }
 }
 bake(g)
}
function effects(g){
 let notes=[];
 for(let i=0;i<6;i++){
  const c=document.createElement('canvas');c.width=c.height=128;
  const a=c.getContext('2d');a.lineCap='round';a.lineJoin='round';
  a.beginPath();if(i%2){
   a.moveTo(21,33);a.bezierCurveTo(26,10,48,11,64,31);
   a.bezierCurveTo(80,11,111,12,110,41);a.quadraticCurveTo(110,65,64,103);a.quadraticCurveTo(10,60,21,33)
  }else{
   a.ellipse(44,93,22,16,-.43,0,tau);a.moveTo(60,91);a.lineTo(60,16);a.quadraticCurveTo(107,26,95,59);a.quadraticCurveTo(84,43,67,44);a.lineTo(66,90)
  }
  a.closePath();a.strokeStyle='white';a.lineWidth=16;a.stroke();a.fillStyle=a.strokeStyle=i%2?'#ff4353':'#027d91';a.lineWidth=5;a.stroke();a.fill();
  const o=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));
  o.material.map.colorSpace=TH.SRGBColorSpace;g.add(o);notes.push(o)
 }
 return ({since})=>notes.forEach((o,j)=>{
  const duck=j>=3,u=(since-(duck?.425:0)-(j%3)*.142)/.819;
  o.visible=u>0&&u<1;if(!o.visible)return;
  o.position.set((duck?-.78:.64)+(duck?-.21:.053)*u+.091*sin(u*6+j), (duck?1.32:1.19)+.69*u,.23+.06*cos(j+u*6.1)+(duck?0:.19*u));
  o.scale.setScalar((.157+.022*(j%3))*pow(sin(PI*u),.56));o.material.rotation=.23*sin(u*6+j);
  o.material.opacity=1-ease(.76,1,u)
 })
}
window.createWorld=canvas=>{
 const scene=new TH.Scene(),renderer=new TH.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=TH.PCFSoftShadowMap;
 const camera=new TH.PerspectiveCamera(34,1,.045,180);
 scene.background=new TH.Color(0xccf4ff);scene.fog=new TH.FogExp2(0xd0f4fc,.024);
 let sun=new TH.DirectionalLight(0xfff1dc,2.38);sun.position.set(4,7.7,3.77);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:1,far:23});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.0047;sun.shadow.bias=-.000095;
 const rim=new TH.DirectionalLight(0xfff3df,1.03);rim.position.set(-3,3,-4);
 let hem=new TH.HemisphereLight(0xfffcf5,0xffe2d3,1.66);
 scene.add(hem,sun,sun.target,rim);
 const clouds=makeHorizon(),water=surf(scene),stores=makeVillage(),tile=group(scene);
 scene.add(clouds.root);tile.add(stores.root,makePlants());quay(tile);
 const repeat=[tile.clone(),tile,tile.clone()];scene.add(repeat[0],repeat[2]);
 let ride=group(scene),rig=group(ride),bike=makeBike(),frog=makeRider(),duck=makeDuck();
 rig.add(bike.root,frog.root,duck.root);
 let notes=effects(rig);
 let shade=shadowTexture();
 function blob(x,y,z,w,d,o){
  let m=new TH.MeshBasicMaterial({map:shade,color:0x64341e,depthWrite:false,transparent:true,opacity:o});
  let q=put(ride,new TH.PlaneGeometry(w,d),m,x,y,z);q.rotation.x=-PI/2;q.castShadow=false;return q
 }
 const small=[-1,1].map(s=>blob(s*.535,.003,0,.61,.195,.72)),big=blob(0,.0015,0,2.43,1.05,.31);
 function render(state,view){
  const {time:t,distance:d,jump,lane,turn,phase,speed01,steer,lift,pitch}=state;
  const position=d-120*floor((d+60)/120);
  for(let i=0;i<3;i++){
   const obj=repeat[i];obj.position.x=120*(i-1)-position;
   stores.update(t,obj.children[0])
  }
  clouds.update(t,d);water(t,d);
  rig.position.y=lift;
  rig.rotation.set(turn*.085+.012*sin(phase),0,pitch,'ZXY');
  ride.position.z=lane;ride.rotation.y=state.yaw;
  frog.update(state);duck.update(state);bike.update(state);notes(state);
  for(let s of small)s.material.opacity=.74*(1-ease(0,.31,jump));
  big.material.opacity=.32-.138*jump;big.scale.set(1+jump*.24,1+jump*.28,1);
  const {angle,r,y,target,x,fov=34,roll=0}=view;
  const aspect=camera.aspect;
  const widen=max(1,.832/aspect);
  camera.fov=2*Math.atan(Math.tan(fov*PI/360)*widen)*180/PI;camera.updateProjectionMatrix();
  const follow=lane*.83;
  const nearRail=ease(2.4,3.2,-follow-sin(angle)*r);
  camera.position.set(x+cos(angle)*r,max(y,nearRail*1.04)+lift*.58,follow+sin(angle)*r);
  camera.lookAt(x,target+lift*.58,follow);camera.rotateZ(roll);
  renderer.render(scene,camera)
 }
 function resize(w,h,scale){camera.aspect=w/h;renderer.setPixelRatio(scale);renderer.setSize(w,h,false)}
 return {render,resize,scene,renderer,camera}
}
})();
