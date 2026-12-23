// Wildflowers, evergreen clumps and divided palm fronds. Each side is batched
// separately in short runs so the camera can cull the opposite verge.
(()=>{
'use strict';
const T=THREE,{PI,sin,cos,floor,max,min}=Math,TAU=2*PI,Y=.04;
window.makePlants=()=>{
 const root=new T.Group();
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 let seed=41933;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const rnd=(a,b)=>a+(b-a)*random(),pick=a=>a[floor(random()*a.length)];
 const colors=new Map();
 function panel(){
  const p=[],rgb=[];
  function face(col,a,b,c,d){
   if(!colors.has(col))colors.set(col,new T.Color(col));
   const k=colors.get(col);
   function v(q){
    p.push(q[0],q[1],q[2]);
    let l=q[3]??1;
    rgb.push(k.r*l,k.g*l,k.b*l)
   }
   v(a);v(b);v(c);if(d){v(a);v(c);v(d)}
  }
  function oval(col,x,y,z,rx,ry,rz,n=8,spire=false){
   let rings=spire?[[-1,0,.47],[-.78,.74,.65],[-.38,1,.8],[.32,.83,.93],[.67,.54,1.11],[1,0,1.2]]:
                  [[-1,0,.45],[-.62,.79,.6],[.02,1,.83],[.67,.807,1.08],[1,0,1.16]];
   let prev;
   for(let [h,r,t] of rings){
    let row=[];
    for(let j=0;j<n;j++){
     let a=TAU*j/n+h*.198,s=r*rnd(.946,1.059);
     row.push([x+rx*s*sin(a),y+ry*(h+r*rnd(-.078,.078)),z+rz*s*cos(a),t])
    }
    if(prev)for(let j=0;j<n;j++){
     let k=(j+1)%n;
     if(!r)face(col,prev[j],prev[k],row[j]);
     else if(h===rings[1][0])face(col,prev[j],row[k],row[j]);
     else face(col,prev[j],prev[k],row[k],row[j])
    }
    prev=row
   }
  }
  function bough(col,joints,n=7){
   let prev;
   for(let [x,y,z,r,lum=1] of joints){
    let row=[];
    for(let j=0;j<n;j++)row.push([x+sin(j*TAU/n)*r,y,z+cos(j*TAU/n)*r,lum]);
    if(prev)for(let j=0;j<n;j++){
     let k=(j+1)%n;
     face(col,prev[j],prev[k],row[k],row[j])
    }
    prev=row
   }
  }
  function finish(name){
   if(!p.length)return;
   const geo=new T.BufferGeometry();
   // Keep the tips of the longest leaves inside the verge on tight bends.
   for(let i=0;i<p.length;i+=3){
    p[i]=min(59.999,max(-59.999,p[i]));
    if(p[i+2]<0)p[i+2]=max(-2.98,min(-2.41,p[i+2]));
    else p[i+2]=max(3.7,p[i+2])
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();geo.computeBoundingSphere();
   let mesh=new T.Mesh(geo,mat);
   mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  }
  return {face,oval,bough,finish}
 }
 const bladePalette=[0x86c633,0xafd639,0x7db946,0x57b44c,0x4ba45a,0x98cc3f];
 // Each grass blade bends outward, lightening towards the tip.
 function sprig(o,x,z,h,n){
  for(let j=0;j<n;j++){
   let a=TAU*j/n+rnd(-.24,.24),s=sin(a),c=cos(a),t=h*rnd(.57,1.18),w=t*rnd(.084,.176),d=t*rnd(.25,.83);
   let depth=z<0?.527:1,X=x+s*t*.29,Z=z+c*t*.24*depth;
   let k=pick(bladePalette);
   let P=[X-w*c,Y-.007,Z+w*s,.54],Q=[X+w*c,Y-.007,Z-w*s,.54];
   let A=[X+s*d*.311-w*c*.683,Y+t*.71,Z+c*d*.311*depth+w*s*.683,.98];
   let B=[X+s*d*.311+w*c*.683,Y+t*.71,Z+c*d*.311*depth-w*s*.683,.98];
   o.face(k,P,Q,B,A);o.face(k,A,B,[X+s*d,Y+t,Z+c*d*depth,1.43])
  }
 }
 // Tilt each flower towards the sky and vary its heading. The two rings on
 // each petal give the daisies a white curled edge and the poppies a dark cup.
 function bloom(o,x,y,z,r,view,poppy=false){
  const a=rnd(-.72,.72),tilt=rnd(.12,.79),s=sin(a),c=cos(a),u=sin(tilt),v=cos(tilt);
  const phi=rnd(0,PI),n=poppy?5:8;
  function q(t,length,side,depth,l=1){
   let X=r*(length*cos(t)-side*sin(t)),Y=r*(length*sin(t)+side*cos(t)),Z=depth*r;
   return [x+c*X+s*(Z*v-Y*u),y+Y*v+Z*u,z+view*(c*(Z*v-Y*u)-s*X),l]
  }
  let petals=poppy?pick([0xff4b31,0xff7154,0xff3d4a,0xf75f54]):0xfffcdf;
  for(let i=0;i<n;i++){
   let t=phi+i*TAU/n,k=rnd(.935,1.095),w=poppy?.466:.243,h=poppy?.42:.16;
   let P=q(t,.1,-.085,0,.47),Q=q(t,.1,.085,0,.47);
   let U=q(t,.674,-w,h*.39),V=q(t,.674,w,h*.39);
   o.face(petals,P,U,V,Q);
   o.face(petals,U,q(t,k,-w*.54,h,1.25),q(t,k,w*.54,h,1.25),V)
  }
  const center=poppy?0x762d31:0xffb119;
  for(let i=0;i<8;i++)o.face(center,q(0,0,0,.308,1.49),q(i*TAU/8,.354,0,.115),q((i+1)*TAU/8,.354,0,.115))
 }
 function flower(o,x,z,h,r,view,poppy){
  let d=h*rnd(-.365,.365),kx=x+d*.31;
  let col=pick([0x62a636,0x4a9434,0x439644]),w=r*.101;
  let p=[x-w,Y,z,.55],q=[x+w,Y,z,.55],a=[kx-w,Y+h*.58,z],b=[kx+w,Y+h*.58,z];
  o.face(col,p,q,b,a);o.face(col,a,b,[x+d+w,Y+h,z],[x+d-w,Y+h,z]);
  for(let k of [-1,1]){
   let t=Y+h*(k>0?.43:.258),s=k*rnd(.20,.40)*h;
   let u=[kx,t,z,.66],v=[kx+s*.54,t+h*.193,z+.043],f=[kx+s,t+h*.29,z+.025,1.13];
   o.face(col,u,v,f,[kx+s*.592,t+h*.082,z-.043])
  }
  bloom(o,x+d,Y+h,z,r,view,poppy)
 }
 function drift(o,x,z,size,count,view){
  const r=rnd(.51,.92),h=rnd(.33,.619)*size;
  const mixed=random()<.36,mostlyRed=random()<.288;
  for(let j=0;j<count;j++){
   let u=rnd(-1,1);
   let poppy=mixed?random()<.5:mostlyRed;
   let scale=size*rnd(.65,1.11);
   flower(o,x+u*r,z+rnd(-.179,.179),h*rnd(.67,1.29)*(1-.27*u*u),scale*(poppy?.096:.104),view,poppy)
  }
  for(let j=0;j<count*1.29;j++){
   let u=rnd(-1,1);
   sprig(o,x+r*1.26*u,z+rnd(-.166,.17),rnd(.112,.331)*size*(1-.29*u*u),5)
  }
 }
 const pineGreen=[0x498646,0x429153,0x66a346,0x77af3d,0x3a9b58,0x65aa4c],bark=0xaa6642;
 function pine(o,x,z,h){
  let lean=rnd(-.14,.14)*h,u=x+lean;
  const j=[[x,0,z,.318,.58],[x,.54,z,.197,.82],[x+lean*.35,.315*h,z,.168],[u,.52*h,z,.151]];
  o.bough(bark,[...j,[u-.21,.77*h,z,.096],[u,.91*h,z,.041]],9);
  for(let i=0;i<6;i++){
   let a=i*TAU/6+.1,y=h*rnd(.639,.811),dx=h*.307*cos(a),dz=.571*sin(a);
   let r=h*rnd(.173,.208);
   o.bough(0x94563b,[j[3],[u+dx*.768,y-.332,z+dz*.764,.08,.85],[u+dx,y+.145,z+dz,.04,.42]],6);
   o.oval(pick(pineGreen),u+dx,y+.24,z+dz,r,r*.496,r*.453,9)
  }
  o.oval(0x67a845,u-.07,h*.867,z,.307*h,.838,.858,11);
  o.oval(0x87bb4e,u+.38,h*.949,z-.05,.188*h,.536,.722,9)
 }
 function cypress(o,x,z,h){
  o.bough(0x9e5d3b,[[x,0,z,.17,.59],[x,.82,z,.126],[x,.383*h,z,.101]],7);
  o.oval(pick([0x378555,0x449251,0x4f9841]),x,h*.566,z,h*.126,h*.473,min(.798,h*.124),9,true)
 }
 function palm(o,x,z,h){
  let k=rnd(-.226,.229),u=x+k*h,stem=[];
  for(let i=0;i<15;i++){
   let s=i/14,X=x+(u-x)*sin(s*PI*.56),w=.232-.109*s;
   stem.push([X,h*s,z,w,.687+s*.36],[X,h*s+.06,z,w+.046,.869+s*.28]);
  }
  o.bough(0xb87841,stem,9);
  u=stem[stem.length-1][0];
  for(let i=0;i<17;i++){
   let a=i*2.4,s=sin(a),c=cos(a),t=i/17,l=h*rnd(.37,.465)*(1-t*.417);
   let col=pick([0x4fb252,0x3d9847,0x8cc32b,0x5caf44,0x3ba15c]);
   let dh=.964*t+.286,fall=.946-.249*t;
   const q=(r,w,j,b=1)=>[u+l*(s*r+c*w),h+l*(dh*r+.91*r*(1-r)-fall*r*r-j),z+.446*l*(c*r-s*w),b];
   for(let j=0;j<10;j++){
    let r=j/10,v=(j+1)/10,w=(.064+.109*sin(PI*r))*(1-r*r*r);
    for(let side of [-1,1]){
     const m=q(r,0,0,.837),n=q(v,0,0,1.036);
     let p=q(r+w*.471,side*w,.085,1.141),b=q(v+w*.331,side*w*.96,.088,1.239);
     if(j<9)o.face(col,m,p,b,n);
     else o.face(col,m,p,n)
    }
   }
  }
  for(let j=0;j<4;j++)o.oval(0x99602e,u+sin(j*1.57)*.205,h-.137,z+.196*cos(j*1.57),.138,.21,.164,6)
 }
 function shrub(o,x,z,size){
  for(let j=0;j<5;j++){
   let t=(j-2)*.5,u=x+t*size,v=z+rnd(-.143,.154);
   let h=size*rnd(.36,.615)*(1-.3*t*t),r=size*rnd(.421,.543);
   o.oval(pick([0x60ad37,0x84c244,0x4ea85e,0x88c031,0x6ab647]),u,h*.754,v,r,h,r*.867,7);
   if(j%2)for(let k=0;k<4;k++){
    let a=rnd(-.823,.72);
    bloom(o,u+a*r,h*1.12+rnd(0,.195),v-.78*r*cos(a),rnd(.068,.108),-1,true)
   }
  }
 }
 const trunks=[
  [-56,pine,5.91],[-53.57,cypress,3.44],[-46.24,cypress,4.07],[-37.21,palm,5.54],
  [-35.97,cypress,3.16],[-21.34,pine,5.24],[-18.23,pine,6.78],[-16.03,cypress,5.05],
  [-12.43,palm,5.67],[-3.97,cypress,3.084],[4.622,cypress,3.421],[12.67,pine,6.22],
  [16.22,pine,5.33],[21.416,palm,5.37],[24.669,cypress,4.28],
  [45.143,cypress,4.95],[46.681,palm,5.86],[51.227,pine,5.24],[54.467,pine,6.05],[57.146,cypress,4.224]
 ];
 for(let k=-60;k<60;k+=24){
  let land=panel(),sea=panel();
  for(let [x,style,h] of trunks){
   if(x<k||x>=k+24)continue;
   style(land,x,5.943,h);
   shrub(land,x,5.191,rnd(.647,.964))
  }
  for(let x=k+1.5;x<k+23;x+=rnd(3.231,5.763)){
   if(![-49,-42,-32,-25,-6,2,8,35].some(t=>Math.abs(x-t)<2.13))shrub(land,x,5.112,rnd(.55,1.137));
   drift(land,x+.592,4.15,rnd(.68,1.03),5,-1)
  }
  for(let x=k+.519;x<k+23.784;x+=rnd(.211,.734)){
   sprig(land,x,rnd(3.941,4.885),rnd(.13,.39),6);
   if(random()<.58)sprig(sea,x,rnd(-2.802,-2.551),rnd(.097,.223),5)
  }
  for(let x=k+rnd(.76,1.827);x<k+23.22;x+=rnd(2.184,4.016)){
   let size=random()<.259?rnd(1.124,1.382):rnd(.68,1.034);
   drift(sea,x,-2.671,size,floor(rnd(4,9)),1)
  }
  sea.finish('Poppies & daisies');land.finish('Jardin du midi')
 }
 return root
};
})();
