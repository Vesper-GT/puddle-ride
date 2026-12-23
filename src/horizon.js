// Painted aerial perspective is baked into the vertices. The horizon stays
// legible through the haze even when the foreground uses exponential fog.
(()=>{
'use strict';
const T=THREE,{PI,sin,cos,pow,max,min,floor}=Math,tau=2*PI;
const c=x=>new T.Color(x),mix=(a,b,t)=>a.clone().lerp(b,max(0,min(1,t)));
window.makeHorizon=()=>{
 const root=new T.Group();
 const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false});
 let seed=4791;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rnd=(a,b)=>a+(b-a)*r();
 const sky=new T.SphereGeometry(152,40,58);
 const skyColors=[],vert=sky.attributes.position;
 const horizon=c(0xd9f6fa),mid=c(0x76dcff),azure=c(0x42b6f6),deep=c(0x2693ec);
 for(let i=0;i<vert.count;i++){
  let y=vert.getY(i)/152;
  let color=y<.105?mix(horizon,mid,(y+.008)/.113):y<.275?mix(mid,azure,(y-.105)/.17):mix(azure,deep,(y-.275)*1.36);
  skyColors.push(color.r,color.g,color.b)
 }
 sky.setAttribute('color',new T.Float32BufferAttribute(skyColors,3));
 const skyMat=paint.clone();skyMat.side=T.BackSide;skyMat.depthWrite=false;
 const dome=new T.Mesh(sky,skyMat);dome.renderOrder=-10;dome.name='Azur';root.add(dome);
 // Shared indexed grid builder for all painted surfaces.
 function batch(){
  let p=[],color=[],nd=[];
  function vertex(x,y,z,col){p.push(x,y,z);color.push(col.r,col.g,col.b);return p.length/3-1}
  function grid(n,m,fn){
   let k=p.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    fn(i/n,j/m,i,j);
    if(i<n&&j<m)nd.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
    k++
   }
  }
  function finish(name){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(nd);g.computeBoundingSphere();
   let mesh=new T.Mesh(g,paint);mesh.name=name;root.add(mesh);return mesh
  }
  return {vertex,grid,finish}
 }
 function ridges(far,inland){
  const b=batch();
  let base=inland?(far?0xb0dfdb:0x98d590):(far?0xc2e4ef:0xa3d8e6);
  let top=inland?(far?0x7cc0c2:0x64b893):(far?0xa1ccdf:0x75b5ca);
  let hi=inland?(far?0xb3dbc9:0xb4da7d):(far?0xbae3e7:0x9fdbda);
  const shape=inland?(far?[[-77,24,8],[-52,26,15],[-19,27,13],[11,21,15],[41,23,12],[74,26,14]]:
                          [[-73,20,7],[-46,21,8],[-23,18,10],[3,19,8.3],[23,17,9],[47,19,9],[72,22,9.5]]):
                      far?[[-79,15,3.52],[-51,23,6],[-24,12,2.3],[14,10,2.86],[35,16,5.5],[78,18,4.12]]:
                          [[-75,11,2.6],[-36,17,3.14],[-20,8,1.6],[28,10,1.8],[51,21,4.79],[76,9,2.54]];
  for(let [X,w,h] of shape){
   const Z=(inland?(far?39:29):(far?-71:-59))+rnd(-2,2),phase=rnd(0,6),count=floor(w*2.49);
   const profile=[];
   for(let j=0;j<=count;j++){
    let u=j/count,arc=pow(max(0,sin(PI*u)),.84);
    let noise=.819+.118*sin(u*13+phase)+.064*sin(u*21+phase)+.046*sin(u*32)+rnd(-.029,.029);
    profile.push([arc,noise*h*arc,rnd(-.43,.43)])
   }
   b.grid(count,3,(u,t,i,j)=>{
    let [a,rise,off]=profile[i],x=X+(u-.5)*2*w;
    let z=Z+(inland?1:-1)*((t-1)*a*(inland?1.74:3.1)+off*.4);
    let h0=inland?-.38:-.953;
    let y=h0+(j===0?-.86:rise*(j-1)*.5);
    let lum=.211+.174*sin(u*18+phase)+.172*cos(u*10+phase)+.118*off;
    let col=mix(c(base),mix(c(top),c(hi),lum),t*t);
    if(inland)col=mix(col,horizon,(Math.abs(x)-23)*.014);
    b.vertex(x+(1-t)*.648*sin(phase+u*12),y,z,col)
   })
  }
  return b.finish(inland?'Arrière-pays':'Îlots')
 }
 const farSea=ridges(true,false),sea=ridges(false,false),farLand=ridges(true,true),land=ridges(false,true);
 const clouds=[];
 const honey=c(0xfff9df),white=c(0xfffffc),shade=c(0xb1d8f3),shade2=c(0xe0effb);
 // Multiple flattened lobes per cumulus, warm on the sunlit side.
 for(let k=0;k<4;k++){
  const b=batch();
  for(let i=0;i<6;i++){
   let a=(i+k*6+.518+rnd(-.225,.225))*tau/24;
   let d=rnd(81,100),h=d*([.129,.267,.472,.088,.367,.171][i]+rnd(-.021,.04));
   let size=rnd(2.79,5.336),X=sin(a)*d,Z=-cos(a)*d;
   function puff(dx,dy,dz,rx,ry,rz,high){
    b.grid(10,6,(u,v)=>{
     let angle=tau*u,lat=(v-.5)*PI;
     let sx=cos(angle)*cos(lat),sy=sin(lat),sz=sin(angle)*cos(lat);
     let x=X+size*(cos(a)*dx+sx*rx+sin(a)*dz),y=h+size*(dy+sy*ry),z=Z+size*(sin(a)*dx+sz*rz-cos(a)*dz);
     let ns=.78*sy+.347*sx+.203*sz+.38*dy;
     let col=ns<-.289?mix(shade,shade2,(ns+.873)/.584):ns<.392?mix(shade2,white,(ns+.289)/.681):mix(white,honey,(ns-.392)*.772);
     b.vertex(x,y,z,mix(col,white,high?.154:.022))
    })
   }
   puff(0,-.197,0,2.53,.297,1.02,false);
   let j=rnd(-.58,.58);
   let cap=1+.23*cos((k*6+i)*2);
   puff(j,.511*cap,.196,1.01,1.032*cap,.97,true);
   for(let m of [-1,1]){
    puff(j+m*.963,.204,rnd(-.422,.036),.873,.678+j*m*.319,.789,true);
    puff(j*.37+m*1.746,-.013,-.096,.74,.43,.669,false);
    if(r()<.7)puff(m*2.823,-.253,.095,.558,.104,.335,false)
   }
   puff(j-.341,.047,-.689,.728,.52,.673,false)
  }
  clouds.push(b.finish('Cumulus'))
 }
 // A stitched twelve-gore envelope with brass burner, cable stays and basket.
 const aerostat=batch(),haze=c(0xb2def6);
 const envelope=[[0,.345],[.25,.455],[.49,.61],[.54,.655],[.77,.799],[1.55,1.39],[1.87,1.556],
  [1.992,1.608],[2.246,1.716],[2.66,1.784],[3.017,1.744],[3.45,1.573],[3.811,1.278],
  [4.111,.874],[4.241,.498],[4.323,.268],[4.34,0]];
 const stripes=[0xff7354,0xfff5c9,0xffb52c,0xfff8d8];
 for(let k=0;k<12;k++){
  aerostat.grid(6,envelope.length-1,(u,v,i,j)=>{
   const [y,w]=envelope[j],a=tau*(k+u)/12,radius=w*(1+.056*sin(u*PI));
   let t=y<.51?0xd84a26:y<.76?0xffdf90:(y>4.235?0xe85731:stripes[k%4]);
   if(y>.54&&y<1.55)t=0x389ab7;
   let col=c(t).multiplyScalar(.668+.347*v+.26*sin(a+.69)+.082*sin(PI*u));
   aerostat.vertex(radius*sin(a),y,radius*cos(a),mix(col,haze,.157))
  })
 }
 const basket=[[ -1.143,.226,0x482f2a],[-1.11,.271,0x8a4931],[-.839,.317,0xec9754],
  [-.798,.343,0xf9c479],[-.716,.329,0x78311b],[-.709,0,0x4a2938]];
 aerostat.grid(9,basket.length-1,(u,v,i,j)=>{
  const [y,r,t]=basket[j];
  aerostat.vertex(r*sin(u*tau),y,r*cos(u*tau),mix(c(t).multiplyScalar(.881+.247*sin(u*tau)),haze,.162))
 });
 for(let a=0;a<tau;a+=PI/2){
  aerostat.grid(4,1,(u,v)=>{
   let r=.263+v*.087;
   aerostat.vertex(r*sin(a)+.027*sin(u*tau),-.8+v*.85,r*cos(a)+.027*cos(u*tau),c(0x665057))
  })
 }
 const balloon=aerostat.finish('Montgolfière');
 // Bending tapered wings. Positions are updated without allocating new geometry.
 const birds=batch(),wings=[];
 for(let i=0;i<6;i++){
  let x=(i%3-1)*1.866,y=sin(i*2.438)*.672,z=i<3?0:1.853;
  if(i>=3){x+=12.53;y+=2.39}
  for(let side of [-1,1]){
   birds.grid(5,2,(u,v,j)=>{
    let id=birds.vertex(x,y,z,mix(c(0x5e8292),c(0xfffcec),v>.45&&j<5?1:.342));
    wings.push([id,i,x,y,z,u,v,side])
   })
  }
 }
 const gulls=birds.finish('Mouettes');
 gulls.frustumCulled=false;
 const pos=gulls.geometry.attributes.position;
 pos.setUsage(T.DynamicDrawUsage);
 function update(time=0,distance=0){
  const t=time;
  dome.position.y=1.52;
  farSea.position.x=-8*sin(distance*.012);
  sea.position.x=-11*sin(distance*.015);
  farLand.position.x=-14*sin(distance*.026);
  land.position.x=-18*sin(distance*.034);
  for(let i=0;i<clouds.length;i++)clouds[i].rotation.y=t*(i%2?.0028:.0042)+.046*sin(distance*.016);
  balloon.position.set(-10-3.39*sin(t*.117)-3.59*sin(distance*.026),6.758+.57*sin(t*.443),-41+.927*sin(t*.153));
  balloon.rotation.y=t*.086;balloon.rotation.z=.043*sin(t*.568);
  gulls.position.set(11*sin(t*.213+.191)-10.43,5.061+.923*sin(t*.764),-28.481+6.319*cos(t*.285));
  gulls.rotation.y=-.147+.463*cos(t*.523);
  for(let [id,i,x,y,z,u,v,side] of wings){
   let phase=t*4.57+i*27.13,q=sin(phase)*(.5+.351*sin(t*.9+i));
   let dy=.182*sin(u*PI)+q*u*.397+.044*u-.032*side*u*sin(phase);
   let thickness=.107*(1-u*u)+.01;
   pos.setXYZ(id,x+side*u*(.531-.141*q*q),y+dy+v*thickness,z+u*.18+sin(PI*v)*.19)
  }
  pos.needsUpdate=true
 }
 update();
 return {root,update}
};
})();
