'use strict';
(()=>{
// Profile rings in the sagittal plane: height, back, front and half breadth.
// The forward bulge at h=1.08 is the lip, not a separate muzzle.
const rows=[
 [0,-.19,-.135,.043],[.016,-.238,-.055,.129],[.054,-.316,.047,.225],
 [.123,-.396,.166,.307],[.215,-.436,.251,.361],[.344,-.454,.304,.4],
 [.475,-.449,.315,.407],[.609,-.433,.289,.394],[.759,-.407,.225,.352],
 [.851,-.384,.179,.31],[.935,-.352,.167,.248],[1.01,-.322,.197,.207],
 [1.078,-.294,.23,.186],[1.122,-.270,.222,.18],[1.194,-.237,.203,.175],
 [1.255,-.205,.174,.162],[1.302,-.157,.136,.129],[1.334,-.104,.086,.08],[1.347,-.046,.028,.034],[1.35,-.009,-.008,.0001]
];
function profile(y,k){
 let i=0;while(i<rows.length-2&&y>rows[i+1][0])i++;
 const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)];
 let w=c[0]-b[0],f=bound((y-b[0])/w);
 return mix(b[k],c[k],f*f*(3-2*f))+w*f*(1-f)*((1-f)*(c[k]-a[k])/(c[0]-a[0])-f*(d[k]-b[k])/(d[0]-b[0]))
}
const gold=0xffcd12,olive=0x66502d,toeMat=surface(0x77552a,.8),ink=surface(0x211511,.63),shine=new TH.MeshBasicMaterial({color:0xfffdf3});
function point(y,a,out=0){
 let rear=profile(y,1),front=profile(y,2),rz=profile(y,3);
 return v((front+rear)/2+cos(a)*((front-rear)/2+out),y,sin(a)*(rz+out))
}
function grid(g,cols,lines,mat,invert=false){
 const geo=new TH.BufferGeometry(),ix=[];
 for(let j=0;j<lines;j++)for(let k=0;k<cols;k++){
  let a=j*(cols+1)+k,b=a+cols+1;
  ix.push(...(invert?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1]))
 }
 const xyz=new TH.BufferAttribute(new Float32Array((cols+1)*(lines+1)*3),3);
 xyz.setUsage(TH.DynamicDrawUsage);geo.setAttribute('position',xyz);geo.setIndex(ix);
 const o=put(g,geo,mat);o.frustumCulled=false;
 return {geo,xyz,o,done(){xyz.needsUpdate=true;geo.computeVertexNormals()}}
}
function sculpt(g){
 const n=120,h=102,a=grid(g,n,h,surface(0xffffff,.69,0,{vertexColors:true,emissive:0x401e00,emissiveIntensity:.34}));
 const skin=new TH.Color(),low=new TH.Color(0xff9d08),high=new TH.Color(0xffdf15),colors=[];
 // The cream marking is evaluated per pixel to keep the edge clean in close-up.
 const uv=[];
 a.o.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 coat;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoat=uv;');
  shader.fragmentShader='varying vec2 coat;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float outline=length((coat-vec2(0.,.463))/vec2(1.24,.397));
   float lower=coat.y-.258-.029*coat.x*coat.x;
   float mark=(1.-smoothstep(.989,1.011,outline))*smoothstep(-.004,.004,lower);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.826,.605)*(.91+.09*coat.y),mark);
  `);
 };
 const rings=[];
 for(let i=0;i<=h;i++){
  let y=1.35*(.5-.5*cos(PI*i/h));
  const ring={y,w:ease(.62,1.06,y),points:[]};
  for(let j=0;j<=n;j++){
   const theta=(j/n-.5)*tau,r=point(y,theta);
   uv.push(theta,y);
   skin.copy(low).lerp(high,ease(.04,1.25,y)*.92+.04);
   skin.multiplyScalar(1-.086*exp(-(((y-1)**2)/.002))*max(0,cos(theta))**9);
   colors.push(skin.r,skin.g,skin.b);ring.points.push(r)
  }
  rings.push(ring)
 }
 a.geo.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));
 a.geo.setAttribute('color',new TH.Float32BufferAttribute(colors,3));
 const pt=v();
 return function pose(head,heave,lean,shiver){
  head.updateMatrix();let i=0;
  for(let {points,w,y} of rings){
   const belly=exp(-((y-.48)**2)/.056),swell=1+belly*heave;
   for(let r of points){
    pt.copy(r).applyMatrix4(head.matrix);
    a.xyz.setXYZ(i++,mix(r.x*swell+belly*heave*.15,pt.x,w),mix(y+belly*shiver,pt.y,w),mix(r.z*swell+lean*belly,pt.z,w))
   }
  }
  a.done();
  const nrm=a.geo.attributes.normal;
  for(let i=0;i<=h;i++){
   let k=i*(n+1);pt.fromBufferAttribute(nrm,k).add(v().fromBufferAttribute(nrm,k+n)).normalize();
   nrm.setXYZ(k,pt.x,pt.y,pt.z);nrm.setXYZ(k+n,pt.x,pt.y,pt.z)
  }
 }
}
// Layer the mouth on the moving surface. The lip arc widens into a laughing
// open shape with a row of tiny teeth, pink tongue and curved corner dimples.
function grin(h){
 let canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;
 let c=canvas.getContext('2d'),map=new TH.CanvasTexture(canvas);map.colorSpace=TH.SRGBColorSpace;
 let geo=new TH.PlaneGeometry(1,1,60,48),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++){
  let q=point(.927+uv.getY(i)*.292,(.5-uv.getX(i))*2.42,.0023);
  p.setXYZ(i,q.x,q.y,q.z)
 }
 geo.computeVertexNormals();
 let o=put(h,geo,surface(0xffffff,.86,0,{map,transparent:true,depthWrite:false,side:TH.DoubleSide}));
 o.castShadow=false;
 let old=-1;
 return laugh=>{
  let f=Math.round(laugh*24)/24;if(f===old)return;old=f;
  c.clearRect(0,0,768,512);c.save();c.translate(384,238-f*32);
  let w=115+f*179,bot=8+247*f,top=5-70*f;
  c.beginPath();c.moveTo(-w,-4);c.bezierCurveTo(-w*.54,top,w*.54,top,w,-4);
  c.bezierCurveTo(w*.75,bot,-w*.75,bot,-w,-4);c.closePath();c.fillStyle='#421513';c.fill();
  c.lineJoin='round';c.strokeStyle='#521f08';c.lineWidth=6+5*f;c.stroke();c.clip();
  if(f>.1){
   c.fillStyle='#260e11';c.beginPath();c.ellipse(0,bot*.18,w*.68,bot*.51,0,0,tau);c.fill();
   c.fillStyle='#ec7063';c.beginPath();c.ellipse(0,bot*.84,w*.62,bot*.26,0,0,tau);c.fill();
   if(f>.28)for(let i=-4;i<=4;i++){
    c.save();c.translate(i*w*.17,-8-.56*bot*.229*(1-.048*i*i));c.rotate(i*.087);
    c.fillStyle='#fff8e1';c.beginPath();c.roundRect(-w*.086,-60,w*.166,60+34*f,12);c.fill();c.restore()
   }
  }
  c.restore();map.needsUpdate=true
 }
}
function face(h){
 const draw=grin(h),eyes=[];
 for(let s of [-1,1]){
  const eye=group(h,.160,1.182,s*.107);eye.rotation.y=-s*.344;
  const open=group(eye);
  egg(open,surface(0x70b848,.59),0,0,0,.037,.058,.053,true);
  egg(open,surface(0x94d662,.44),.013,.003,0,.034,.052,.048);
  egg(open,surface(0x140f0a,.36),.037,.001,0,.019,.035,.032,true);
  egg(open,shine,.054,.014,.007,.0041);
  const closed=group(h);
  const arc=Array.from({length:11},(_,i)=>{let u=i/5-1;return point(1.2-.034*u*u,s*.63+u*.281,.0024)});
  const lid=tube(closed,ink,arc,.0063,24);lid.castShadow=false;
  for(let pt of [arc[0],arc.at(-1)])egg(closed,ink,pt.x,pt.y,pt.z,.0062).castShadow=false;
  bake(open);eyes.push({open,closed})
 }
 return (laugh,blink)=>{
  draw(laugh);
  for(let {open,closed} of eyes){
   open.scale.y=max(.05,1-blink);open.visible=blink<.85;closed.visible=!open.visible
  }
 }
}
// A tapered, continuous skin along an IK centre line. Sweep each section
// perpendicular to the local tangent, so the outside of a bent knee stays round.
function limb(g,arm){
 const n=36,k=30,m=grid(g,n,k,surface(0xffffff,.76,0,{vertexColors:true,side:TH.DoubleSide}));
 const cols=[],color=new TH.Color(),brown=new TH.Color(arm?olive:0x926124),yellow=new TH.Color(gold);
 for(let i=0;i<=k;i++){
  let u=i/k;color.copy(yellow).lerp(brown,ease(arm?.78:.81,arm?.976:1.08,u));
  for(let j=0;j<=n;j++)cols.push(color.r,color.g,color.b)
 }
 m.geo.setAttribute('color',new TH.Float32BufferAttribute(cols,3));
 return (a,b,c)=>{
  let path=new TH.CatmullRomCurve3([a,b,c]);
  let axis=arm?v(0,1,0):v(0,0,1),index=0;
  for(let i=0;i<=k;i++){
   const u=i/k;
   const ctr=path.getPoint(u),tangent=path.getTangent(u),b2=axis.clone().cross(tangent).normalize();
   axis=tangent.clone().cross(b2).normalize();
   let width=arm?.103-.043*u+.013*sin(PI*u):.152-.102*u+.012*sin(PI*2*u);
   width*=.01+.99*sqrt(max(0,1-pow(1-bound(u/.204),2)));
   for(let j=0;j<=n;j++){
    let alpha=tau*j/n,r=width*cos(alpha),w=width*sin(alpha);
    m.xyz.setXYZ(index++,ctr.x+axis.x*r+b2.x*w,ctr.y+axis.y*r+b2.y*w,ctr.z+axis.z*r+b2.z*w)
   }
  }
  m.done();const norm=m.geo.attributes.normal;for(let j=0;j<=k;j++){let i=j*(n+1),q=v().fromBufferAttribute(norm,i).add(v().fromBufferAttribute(norm,i+n)).normalize();norm.setXYZ(i,q.x,q.y,q.z);norm.setXYZ(i+n,q.x,q.y,q.z)}
 }
}
function joint(a,b,len,side){
 const axis=b.clone().sub(a),d=axis.length();axis.normalize();
 const bend=sqrt(max(.0008,len*len-d*d*.25));
 return a.clone().lerp(b,.5).addScaledVector(side.addScaledVector(axis,-side.dot(axis)).normalize(),bend)
}
function rig(root,s){
 const leg=limb(root,false),arm=limb(root,true),hand=group(root),foot=group(root);
 egg(hand,olive,-.014,.017,0,.077,.066,.062);
 for(let j=-1;j<=1;j++)egg(hand,olive,.038,.002,j*.034,.035,.054,.025).rotation.z=.21;
 egg(hand,olive,-.019,-.013,-s*.047,.046,.034,.032);
 egg(foot,toeMat,-.026,.063,0,.098,.068,.069);
 egg(foot,toeMat,.036,.047,0,.124,.041,.083);
 for(let i=-1;i<=1;i++)egg(foot,toeMat,.118-.012*i*i,.041,.047*i,.067,.029,.032);
 bake(hand);bake(foot);
 return (hip,shoulder,t,steer)=>{
  foot.position.set(-.025+.137*cos(t)-.018,.329-.137*sin(t)+.002,.166*s);
  foot.rotation.z=-.085*cos(t-.5)-.017;
  const ankle=v(-.027,.08,0).applyQuaternion(foot.quaternion).add(foot.position);
  const knee=joint(hip,ankle,.335,v(1,-.18,s*.69));
  leg(hip,knee,ankle);
  const palm=v(-.11,0,.245*s).applyAxisAngle(unitY,steer).add(v(.535,1.083,0));
  hand.position.copy(palm);hand.rotation.y=steer;
  const wrist=palm.clone().add(v(-.027,.025,0));
  const elbow=joint(shoulder,wrist,.358,v(-.15,-.66,s*1.65));
  elbow.z=s*max(abs(elbow.z),.434);arm(shoulder,elbow,wrist)
 }
}
window.makeRider=()=>{
 const root=group(),body=group(root),head=group(body),animate=sculpt(body),draw=face(head);
 let feet=[-1,1].map(s=>[s,rig(root,s)]);
 function update({time:t,phase:p,steer,speed01:u,ring,jump,turn,wow,look,ha=wow}){
  const grunt=ease(.53,1,u),laugh=bound(wow),gasp=(ha-.48*laugh)*1.78,sway=sin(p),rise=sin(2*p-.6);
  body.position.set(.003*rise,.771+.006*rise+.023*jump,.009*sway);
  body.rotation.set(.039*sway+.087*turn,steer*.23,-.032-.104*grunt+.014*rise+.025*gasp);
  const local=(x,y,z)=>v(x,y,z).applyQuaternion(body.quaternion).add(body.position);
  const pivot=v(-.018,.971,0);
  head.rotation.set(.044*sway-.059*look,steer-.82*look+.018*sin(t*2.26),
    -.05-.06*grunt+.034*sin(t*3.1)+.25*jump+.55*laugh+.088*gasp,'YXZ');
  head.position.copy(pivot).sub(pivot.clone().applyQuaternion(head.quaternion));
  head.position.y+=.008*sin(t*3.71)+.009*rise+.02*gasp;
  animate(head,.013*sin(t*4.2)+.056*gasp,.014*sway,.023*gasp);
  draw(.52*laugh+.48*ha,max(ease(.29,.62,laugh),pow(max(0,cos(t*1.7-3)),185)));
  for(let [s,run] of feet)run(local(-.132,.148,s*.185),local(-.166,.837,s*.276),p+(s===1?0:PI),steer)
 }
 return {root,update}
}
})();
