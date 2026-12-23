'use strict';
const R=window.R={},TH=THREE,Vec=TH.Vector3,tau=Math.PI*2,PI=Math.PI,{sin,cos,abs,max,min,exp,pow,sqrt,atan2,hypot,floor}=Math;
const mix=(a,b,u)=>a+(b-a)*u,bound=(t,a=0,b=1)=>min(max(t,a),b),ease=(a,b,t)=>{let u=bound((t-a)/(b-a));return u*u*(3-2*u)};
const v=(x=0,y=0,z=0)=>new Vec(x,y,z);
const seed=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const group=(g,x=0,y=0,z=0)=>{let a=new TH.Group();a.position.set(x,y,z);if(g)g.add(a);return a};
const surface=(c,r=.61,metal=0,opt={})=>new TH.MeshStandardMaterial({color:c,roughness:r,metalness:metal,...opt});
const colorCache=new Map();
function put(g,G,m,x=0,y=0,z=0,scale=null){
 if(typeof m==='number'){if(!colorCache.has(m))colorCache.set(m,surface(m));m=colorCache.get(m)}
 let o=new TH.Mesh(G,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;
 if(scale)o.scale.set(...scale);g.add(o);return o
}
const sphere=new TH.SphereGeometry(1,28,20), detail=new TH.SphereGeometry(1,64,40);
function egg(g,m,x,y,z,a,b=a,c=a,fine=false){return put(g,fine?detail:sphere,m,x,y,z,[a,b,c])}
function tube(g,m,path,r,steps=20,sides=9){
 return put(g,new TH.TubeGeometry(new TH.CatmullRomCurve3(path.map(a=>Array.isArray(a)?v(...a):a)),steps,r,sides,false),m)
}
const unitY=v(0,1,0);
function fit(o,a,b,r1,r2=1.0){
 const offset=b.clone().sub(a),len=offset.length();
 o.position.lerpVectors(a,b,.5);o.scale.set(r1,len*r2,r1);
 o.quaternion.setFromUnitVectors(unitY,offset.normalize());return o
}
function bar(g,m,a,b,r,r2=r,n=16){
 let cyl=put(g,new TH.CylinderGeometry(r2,r,1,n),m);
 return fit(cyl,v(...a),v(...b),1)
}
function tor(g,m,x,y,z,r,t,axis='z',segs=48){
 let o=put(g,new TH.TorusGeometry(r,t,10,segs),m,x,y,z);
 if(axis==='x')o.rotation.y=PI/2;
 if(axis==='y')o.rotation.x=PI/2;
 return o
}
function roundLine(g,m,a,b,r){bar(g,m,a,b,r);egg(g,m,...a,r);egg(g,m,...b,r)}
function paint(mesh,fn){
 const G=mesh.geometry=mesh.geometry.clone(),p=G.attributes.position,arr=[];
 const c=new TH.Color();
 for(let i=0;i<p.count;i++){const rgb=fn(p.getX(i),p.getY(i),p.getZ(i),c);arr.push(rgb.r,rgb.g,rgb.b)}
 G.setAttribute('color',new TH.Float32BufferAttribute(arr,3));mesh.material=mesh.material.clone();mesh.material.vertexColors=true;
 return mesh
}
// Batch static actor parts, preserving their painted colors and specular groups.
function bake(parent){
 let batches=new Map();
 parent.updateMatrixWorld(true);
 for(let child of [...parent.children]){
  if(!child.isMesh||child.userData.live||child.material.transparent||child.material.map||child.material.vertexColors)continue;
  let m=child.material,key=[m.roughness,m.metalness,m.side,m.emissive?.getHex(),m.type].join('_');
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(child)
 }
 for(let list of batches.values()){
  if(list.length<2)continue;
  let xyz=[],normals=[],colors=[],index=[],offset=0;
  for(let o of list){
   o.updateMatrix();let G=o.geometry.clone().applyMatrix4(o.matrix),p=G.attributes.position;
   let {r,g,b}=o.material.color;
   for(let j=0;j<p.count;j++)colors.push(r,g,b);
   for(let f of p.array)xyz.push(f);
   for(let f of G.attributes.normal.array)normals.push(f);
   for(let i=0;i<(G.index?G.index.count:p.count);i++)index.push(offset+(G.index?G.index.getX(i):i));
   offset+=p.count;G.dispose();parent.remove(o)
  }
  let geo=new TH.BufferGeometry();
  geo.setAttribute('position',new TH.Float32BufferAttribute(xyz,3));geo.setAttribute('normal',new TH.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new TH.Float32BufferAttribute(colors,3));geo.setIndex(index);
  let mat=list[0].material.clone();mat.color.set(0xffffff);mat.vertexColors=true;put(parent,geo,mat);
 }
}
