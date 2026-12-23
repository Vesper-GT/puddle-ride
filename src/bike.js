// The Poppy Special. Local forward +X, steering at the front axle, crank angle clockwise from +X.
(() => {
 'use strict';
 window.makeBike = function makeBike(){
 const T=THREE,{PI,cos,sin,hypot,sqrt,atan2}=Math,tau=2*PI;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0);
 const group=(parent,name,x=0,y=0,z=0)=>{
   const g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g
 };
 const root=group(null,'Poppy Special'),top=group(root,'Fork and handlebars',.535),rear=group(root,'Rear wheel',-.535,.327),front=group(top,'Front wheel',0,.327),
   crank=group(root,'Chainset',-.025,.329),cog=group(root,'Freewheel',-.535,.327),bell=group(top,'Twinkle bell',-.055,1.091,.137);
 const red=0xed3029,scarlet=0xff4935,ruby=0xa91918,cream=0xfff3cb,chalk=0xffffed,mint=0x3ac6b5,lagoon=0x117879,
   silver=0xd3dce6,chrome=0xafbbc7,steel=0x60738a,dark=0x323241,jet=0x282737,gold=0xffb733,amber=0xe88020,
   leather=0xb0592b,stitch=0xffdb90,coffee=0x652e23,wood=0xdd8533,honey=0xfaaf46;
 const mats=[
   new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.05}), // candy enamel
   new T.MeshStandardMaterial({vertexColors:true,roughness:.70}),
   new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.29}),
   new T.MeshStandardMaterial({vertexColors:true,roughness:.22,emissive:0xffdb73,emissiveIntensity:.43})
 ];
 const tiles=new Map(), palette=new Map(),mat4=new T.Matrix4(),normM=new T.Matrix3(),vec=V();
 // Retain indexed surfaces and smooth normals. One draw per material finish and rigid transform.
 let part=root;
 function shape(geo,k,xyz=[0,0,0],finish=0,rot=null,scale=[1,1,1]){
   if(!tiles.has(part))tiles.set(part,new Map());
   let pool=tiles.get(part);
   if(!pool.has(finish))pool.set(finish,{p:[],c:[],n:[],i:[]});
   const {p,c,n,i}=pool.get(finish),base=p.length/3;
   const q=rot instanceof T.Quaternion?rot:rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):new T.Quaternion();
   mat4.compose(V(...xyz),q,V(...scale));normM.getNormalMatrix(mat4);
   let attr=geo.attributes;if(!attr.normal)geo.computeVertexNormals();
   if(!palette.has(k))palette.set(k,new T.Color(k));
   const {r,g,b}=palette.get(k);
   for(let j=0;j<attr.position.count;j++){
     vec.fromBufferAttribute(attr.position,j).applyMatrix4(mat4);p.push(vec.x,vec.y,vec.z);
     vec.fromBufferAttribute(attr.normal,j).applyNormalMatrix(normM);n.push(vec.x,vec.y,vec.z);
     c.push(r,g,b);
   }
   if(geo.index)for(let j of geo.index.array)i.push(base+j);
   else for(let j=0;j<attr.position.count;j++)i.push(base+j);
 }
 const small=new T.SphereGeometry(1,10,7),smooth=new T.SphereGeometry(1,22,15);
 const ball=(k,pos,x,y=x,z=x,f=0,rot=null)=>shape(Math.max(x,y,z)>.024?smooth:small,k,pos,f,rot,[x,y,z]);
 const blockGeo=new T.BoxGeometry(1,1,1);
 const box=(k,pos,dims,f=0,rot=null)=>shape(blockGeo,k,pos,f,rot,dims);
 function rod(k,a,b,r,f=0,R=r,count=12){
   const p=V(...a),v=V(...b).sub(p),length=v.length(),center=p.addScaledVector(v,.5).toArray();
   shape(new T.CylinderGeometry(R,r,length,count),k,center,f,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 const tube=(k,points,r,f=0,steps=16,sides=8,closed=false)=>shape(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a)),closed),steps,r,sides,closed),k,undefined,f);
 const tor=(k,p,r,t,f=0,axis='z',steps=46,sides=8)=>shape(new T.TorusGeometry(r,t,sides,steps),k,p,f,axis==='x'?[0,PI/2,0]:axis==='y'?[PI/2,0,0]:null);
 const disk=(k,x,y,z,r,d,f=2,n=22)=>rod(k,[x,y,z-d/2],[x,y,z+d/2],r,f,r,n);
 const stem=(k,x,y,z,r,d,f=2,R=r)=>rod(k,[x,y-d/2,z],[x,y+d/2,z],r,f,R,24);
 // Slice one continuous surface at paint boundaries so the curved tubes share normals.
 function paintedTube(points,r,n,bands){
   const path=new T.CatmullRomCurve3(points.map(a=>V(...a)));
   const steps=bands[bands.length-1][0],g=new T.TubeGeometry(path,steps,r,n);
   let start=0;
   for(const [end,k,f=0] of bands){
     const strip=new T.BufferGeometry(),a=start*(n+1),b=(end+1)*(n+1);
     for(const key of ['position','normal'])strip.setAttribute(key,new T.BufferAttribute(g.attributes[key].array.subarray(a*3,b*3),3));
     strip.setIndex(new T.BufferAttribute(g.index.array.slice(start*n*6,end*n*6).map(i=>i-a),1));
     shape(strip,k,undefined,f);start=end
   }
 }
 function panel(k,x1,x2,y1,y2,z,d,f=1,r=.009){
   // Quarter-round corners and a bevel catch warm light on the painted edges.
   const path=new T.Shape();
   path.moveTo(x1+r,y1);path.lineTo(x2-r,y1);path.quadraticCurveTo(x2,y1,x2,y1+r);
   path.lineTo(x2,y2-r);path.quadraticCurveTo(x2,y2,x2-r,y2);
   path.lineTo(x1+r,y2);path.quadraticCurveTo(x1,y2,x1,y2-r);
   path.lineTo(x1,y1+r);path.quadraticCurveTo(x1,y1,x1+r,y1);
   shape(new T.ExtrudeGeometry(path,{depth:d-.005,bevelThickness:.0025,bevelSize:.0025,bevelSegments:2,curveSegments:2}),k,[0,0,z-(d-.005)/2],f)
 }
 const point=(angle,r,z=0)=>[cos(angle)*r,sin(angle)*r,z];
 const pi2=PI/2;
 function whitewall(z){
   // Broad rubber stripe follows the tyre profile rather than a flat disc.
   const path=Array.from({length:10},(_,i)=>{
     const t=1.24+i*.117;return new T.Vector2(.2845+.043*cos(t),.043*sin(t))
   });
   shape(new T.LatheGeometry(path,80),cream,[0,0,0],1,[z*pi2,0,0]);
 }
 function wheel(){
   tor(jet,[0,0,0],.2845,.0425,1,'z',80,24);
   tor(steel,[0,0,0],.247,.012,2,'z',72);
   for(let s of [-1,1]){
     whitewall(s);
     tor(0x443e49,[0,0,s*.027],.316,.0015,1,'z',80,6);
     tor(cream,[0,0,s*.031],.255,.00265,1,'z',80,6);
     tor(silver,[0,0,s*.021],.248,.0055,2,'z',80,8);
     tor(mint,[0,0,s*.015],.239,.0047,0,'z',80,6);
     tor(chrome,[0,0,s*.006],.235,.0028,2,'z',80,6);
     for(let j=0;j<42;j++){
       let a=tau*j/42;
       rod(0x383344,point(a,.3266,.005*s),point(a+.03,.3208,.0215*s),.00115,1,.00105,5)
     }
     disk(silver,0,0,s*.032,.034,.01);
     disk(red,0,0,s*.039,.027,.006);
     disk(gold,0,0,s*.045,.018,.009);
     for(let j=0;j<9;j++){
       let a=(j+(s<0?.5:0))*tau/9,b=a+(s<0?-.77:.77);
       rod(chrome,point(b,.029,s*.032),point(a,.239,s*.005),.00255,2,.00195,6);
       rod(silver,point(a,.215,s*.005),point(a,.238,s*.005),.0031,2,.0034,6)
     }
   }
   disk(chrome,0,0,0,.024,.075);
   const a=.19;
   rod(steel,point(a,.234),point(a,.204),.0045,1);
   rod(amber,point(a,.209),point(a,.2),.0053);
   for(let t of [0,PI]){
    const v=t+tau/9;
    ball(amber,point(v,.183),.016,.041,.009,0,[0,0,v]);
    for(let s of [-1,1])ball(gold,point(v,.183,.0055*s),.013,.036,.005,0,[0,0,v])
   }
 }
 // Curved mudguards are shells with a rolled lip and painted centerline.
 function fender(x,start,end){
   const q=(a,r,z=0)=>[x+cos(a)*r,.327+sin(a)*r,z];
   const across=(k,lo,hi,dr,n,flip=false)=>{
     let positions=[],idx=[];
     for(let i=0;i<=46;i++){
       let a=start+(end-start)*i/46;
       for(let j=0;j<=n;j++){
         let z=lo+(hi-lo)*j/n;
         positions.push(...q(a,.350+dr-.011*(z/.054)**2,z));
         if(j&&i){
           let t=(i-1)*(n+1)+j-1;
           if(flip)idx.push(t,t+1,t+n+1,t+n+1,t+1,t+n+2);
           else idx.push(t,t+n+1,t+1,t+n+1,t+n+2,t+1)
         }
       }
     }
     const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(idx);shape(geo,k)
   };
   across(cream,-.054,.054,0,10);
   across(0xdeaf78,-.054,.054,-.002,10,true);
   across(red,-.013,.013,.0009,4);
   for(let s of [-1,1]){
     let p=Array.from({length:16},(_,i)=>q(start+(end-start)*i/15,.338,s*.053));
     tube(gold,p,.0037,2,44,6)
   }
   for(let a of [start,end])tube(cream,[-.053,-.027,0,.027,.053].map(z=>q(a,.349-.011*(z/.054)**2,z)),.0045,0,10)
 }
 part=rear;wheel();
 part=root;fender(-.535,.36,3.25);
 part=top;fender(0,.66,3.20);
 // Twin stays, dropouts and the two arched top tubes of a low step-through frame.
 part=root;
 for(let s of [-1,1]){
   let a=[-.535,.327,.060*s];
   tube(ruby,[a,[-.44,.326,.063*s],[-.24,.331,.061*s],[-.126,.329,.038*s],[-.025,.329,.036*s]],.017,0,19);
   tube(red,[a,[-.448,.418,.066*s],[-.282,.613,.061*s],[-.158,.658,.015*s]],.0145,0,20);
   rod(chrome,a,[-.845,.454,.056*s],.005,2);
   disk(ruby,-.535,.327,.062*s,.036,.017);
   disk(silver,-.535,.327,.075*s,.019,.017,2,6);
   disk(steel,-.535,.327,.084*s,.009,.002,2,12)
 }
 // Seat mast, chrome adjuster and an enamel step-through frame.
 rod(red,[-.021,.326,0],[-.168,.683,0],.033,0,.027,18);
 rod(chrome,[-.16,.654,0],[-.194,.743,0],.021,2,.021,18);
 rod(gold,[-.16,.666,0],[-.168,.683,0],.031,2,.031,18);
 rod(cream,[-.131,.598,0],[-.144,.629,0],.0304,0,.0297,18);
 rod(mint,[-.127,.588,0],[-.131,.598,0],.0308);
 paintedTube([[-.044,.352,0],[.074,.387,0],[.165,.517,0],[.238,.617,0],[.353,.712,0],[.448,.754,0],[.535,.763,0]],
   .038,18,[[12,red],[13,gold,2],[14,red],[16,mint],[30,cream],[31,gold,2],[60,red]]);
 tube(scarlet,[[-.13,.575,0],[.025,.556,0],[.123,.588,0],[.243,.718,0],[.384,.831,0],[.535,.86,0]],.021,0,29,14);
 stem(red,.535,.802,0,.042,.153,0,.0395);
 stem(gold,.535,.742,0,.044,.012);stem(cream,.535,.86,0,.043,.014,0);
 stem(mint,.535,.87,0,.043,.008,0);stem(silver,.535,.887,0,.044,.02);
 disk(ruby,-.025,.329,0,.053,.14,0);
 for(let s of [-1,1])disk(silver,-.025,.329,.073*s,.037,.018);
 // Front assembly steers as a rigid group. Grips run in Z with their centers exactly over the hand targets.
 part=top;
 for(let s of [-1,1]){
   const axle=[0,.327,.061*s];
   paintedTube([axle,[-.018,.426,.069*s],[-.014,.597,.069*s],[-.011,.666,.066*s],[0,.697,.039*s],[0,.708,0]],
      .0195,14,[[9,cream],[10,gold,2],[39,red]]);
   disk(ruby,0,.327,.06*s,.032,.022,0);
   disk(chrome,0,.327,.077*s,.019,.016,2,6);
   disk(gold,0,.327,.087*s,.011,.007,2);
   rod(chrome,[0,.327,.06*s],[-.329,.405,.054*s],.005,2);
 }
 stem(red,0,.711,0,.035,.05,0,.037);
 stem(chrome,0,.928,0,.021,.083);
 stem(gold,0,.925,0,.023,.011);
 ball(silver,[0,.972,0],.034,.03,.044,2);
 for(let s of [-1,1]){
   tube(chrome,[[0,.971,0],[-.017,.985,.075*s],[-.061,1.065,.121*s],[-.11,1.083,.177*s],[-.11,1.083,.309*s]],.0146,2,24,10);
   disk(steel,-.11,1.083,.173*s,.0185,.044);
   disk(leather,-.11,1.083,.245*s,.0228,.131,1);
   for(let i=0;i<6;i++)tor(0x8c421d,[-.11,1.083,(.198+i*.018)*s],.0226,.00125,1,'z',16,5);
   for(let z of [.181,.308])disk(gold,-.11,1.083,z*s,.0245,.008);
   disk(coffee,-.11,1.083,.315*s,.021,.008,0);
   disk(mint,-.11,1.083,.321*s,.015,.005,0);
   disk(cream,-.11,1.083,.324*s,.008,.003,0);
   tube(steel,[[-.103,1.062,.168*s],[-.067,1.049,.18*s],[-.077,1.021,.245*s],[-.088,1.019,.276*s]],.005,2,12,6);
   ball(chrome,[-.088,1.019,.276*s],.008,.008,.008,2)
 }
 tube(dark,[[-.082,1.058,.158],[.028,1.022,.155],[.066,.956,.125],[.015,.851,.081],[.049,.749,.039],[.02,.705,.018]],.0053,1,33,6);
 tube(dark,[[-.083,1.059,-.16],[.037,1.035,-.126],[.065,.986,-.083],[-.059,.895,-.058],[-.146,.767,-.02]],.004,1,27,6);
 disk(gold,-.074,1.075,.145,.019,.015);
 // Vintage lamp, brass housing and warm glass.
 rod(steel,[0,.702,0],[.093,.777,0],.012,2);
 ball(ruby,[.106,.784,0],.054,.053,.053);
 rod(chrome,[.102,.784,0],[.139,.784,0],.056,2,.059,32);
 tor(gold,[.14,.784,0],.053,.008,2,'x');
 ball(chalk,[.143,.784,0],.018,.048,.048,3);
 tor(cream,[.157,.784,0],.031,.0024,3,'x');
 for(let s of [-1,1])disk(gold,.104,.784,.055*s,.007,.008);
 part=bell;
 stem(steel,0,.009,0,.008,.026);
 stem(cream,0,.018,0,.031,.006);
 stem(amber,0,.023,0,.036,.006);
 ball(gold,[0,.026,0],.035,.03,.035,2);
 stem(chrome,0,.056,0,.008,.007);
 rod(steel,[0,.009,0],[-.037,.038,.003],.004,2);ball(coffee,[-.039,.04,.003],.0087);
 // Hand-stitched sprung saddle with two leather panels and rolled piping.
 part=root;
 for(let s of [-1,1]){
   rod(steel,[-.186,.708,0],[-.29,.708,.068*s],.006,2);
   rod(steel,[-.199,.714,.007*s],[-.097,.759,.027*s],.005,2);
   const coils=Array.from({length:37},(_,i)=>[-.277+.014*cos(tau*i/12),.707+.044*i/36,.069*s+.014*sin(tau*i/12)]);
   tube(chrome,coils,.0043,2,54,5)
 }
 const rim=[[-.345,.764,-.026],[-.33,.762,-.083],[-.291,.758,-.115],[-.219,.758,-.11],[-.13,.763,-.047],[-.058,.767,-.036],[-.044,.768,0]];
 const perimeter=rim.concat(rim.slice(0,-1).reverse().map(([x,y,z])=>[x,y,-z]));
 let border=new T.CatmullRomCurve3(perimeter.map(p=>V(...p)),true);
 const sample=(t,scale=1,dy=0)=>{const p=border.getPoint((t+1)%1);return [-.203+(p.x+.203)*scale,.768+(p.y-.768)*scale+dy,p.z*scale]};
 function cushion(k,rows){
   let pts=[],tri=[];
   rows.forEach(([r,y],j)=>{
     for(let i=0;i<48;i++){
       pts.push(...sample(i/48,r,y));
       if(!j)continue;
       let l=(j-1)*48+i,m=(j-1)*48+(i+1)%48;
       tri.push(l,l+48,m,l+48,m+48,m)
     }
   });
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(tri);
   shape(geo,k,[0,0,0],1)
 }
 cushion(coffee,[[0,-.019],[.8,-.019],[.96,-.014],[1,0]]);
 cushion(leather,[[1,0],[.986,.015],[.934,.022],[.75,.026],[.4,.028],[0,.029]]);
 tube(stitch,perimeter,.0033,1,56,6,true);
 for(let i=0;i<45;i++)rod(cream,sample(i/45,.886,.024),sample((i+.55)/45,.886,.024),.00124,1,.00124,4);
 // Carrier and small honey-coloured wooden passenger box. Inside floor at .756.
 for(let s of [-1,1]){
   rod(chrome,[-.54,.326,.059*s],[-.75,.721,.101*s],.009,2);
   rod(cream,[-.535,.333,.059*s],[-.514,.722,.092*s],.009,0);
   tube(chrome,[[-.844,.727,.104*s],[-.38,.727,.104*s],[-.287,.694,.074*s],[-.157,.657,.009*s]],.011,2,16);
   rod(gold,[-.838,.727,.132*s],[-.46,.727,.132*s],.01,2)
 }
 box(0xa36029,[-.6515,.744,0],[.417,.024,.337],1);
 for(let i=0;i<7;i++)box(i%2?honey:0xe99b4c,[-.646,.755,(i-3)*.046],[.388,.002,.045],1);
 for(let s of [-1,1]){
   for(let j=0;j<3;j++){
     let y=.763+j*.051;
     panel([wood,0xf3a243,honey][j],-.853,-.45,y,y+.040,.167*s,.017,1,.004);
     for(let q=0;q<3;q++){
       const x=-.817+q*.12+.02*sin(1+q*5+j*3);
       rod(j===1?0xffbc52:0xd98635,[x,y+.013+.004*q,.176*s],[x+.055,y+.014+.003*q,.176*s],.0013,1,.0006,4)
     }
     for(let x of [-.849,-.454])box(j===1?honey:wood,[x,y+.02,0],[.018,.041,.325],1)
   }
   for(let x of [-.836,-.468]){
     panel(0xc6712c,x-.014,x+.014,.748,.91,.169*s,.021,1,.006);
     for(let y of [.782,.833,.886])disk(gold,x,y,.181*s,.005,.005,2,10)
   }
   panel(stitch,-.857,-.446,.9035,.914,.166*s,.027,1,.005);
   box(stitch,[s>0?-.457:-.846,.909,0],[.027,.016,.308],1);
   // Little enamel waterside tea-duck badge.
   disk(0xad682b,-.655,.833,.177*s,.064,.005,1,32);
   disk(cream,-.655,.833,.181*s,.059,.006,1,32);
   disk(mint,-.655,.833,.185*s,.049,.004,0,32);
   const duck=(k,x,y,w,h,d)=>ball(k,[x,y,(.188+d)*s],w,h,.0023,1);
   duck(cream,-.659,.824,.031,.017,0);
   duck(cream,-.645,.843,.0165,.016,.0003);
   duck(gold,-.627,.84,.008,.005,.001);
   duck(lagoon,-.641,.846,.0028,.0028,.002);
   duck(honey,-.663,.825,.014,.008,.003);
   for(let j=0;j<2;j++)rod(chalk,[-.677+j*.009,.806-j*.006,.190*s],[-.636-j*.009,.806-j*.006,.190*s],.0015,1,.0015,5)
 }
 tor(gold,[-.869,.823,0],.032,.005,2,'x',24);
 ball(red,[-.868,.823,0],.013,.032,.032,0);
 ball(scarlet,[-.878,.823,0],.006,.023,.023,0);
 // Work out the exact chain pitch for a closed chain with 74 links and 32:16 teeth.
 const teeth=32,count=74,L=hypot(.51,.002),angle=atan2(.002,.51);
 let pitch=.0204,A,B,theta,straight,total;
 for(let i=0;i<12;i++){
   A=teeth*pitch/tau;B=A/2;
   theta=Math.acos((B-A)/L);straight=sqrt(L*L-(A-B)**2);
   total=2*(straight+theta*A+(PI-theta)*B);
   pitch*=total/(count*pitch)
 }
 function sprocket(r,n,z){
   disk(steel,0,0,z,.014+r*.17,.014,2);
   tor(steel,[0,0,z],r-.006,.0071,2,'z',n*2,6);
   tor(gold,[0,0,z+.005],r-.01,.003,2,'z',n*2,6);
   for(let j=0;j<n;j++){
     let a=j*tau/n;
     box(chrome,point(a,r-.0003,z),[.011,.008,.008],2,[0,0,a])
   }
   for(let j=0;j<5;j++){
     let a=j*tau/5;
     rod(silver,point(a,.012,z),point(a,r-.006,z),.009,2,.006,8);
     disk(gold,cos(a)*(r-.016),sin(a)*(r-.016),z+.006,.005,.006,2,6)
   }
 }
 part=crank;sprocket(A,32,.091);
 part=cog;sprocket(B,16,.091);
 disk(gold,0,0,.101,.022,.007);
 disk(silver,0,0,.11,.013,.015,2,6);
 part=crank;
 const pedals=[];
 for(let s of [-1,1]){
   const a=[0,0,.119*s],b=[.137*s,0,.119*s];
   rod(silver,a,b,.015,2,.011);disk(silver,0,0,.119*s,.024,.021);
   disk(gold,0,0,.131*s,.014,.006);disk(steel,0,0,.136*s,.008,.005,2,6);
   disk(chrome,.137*s,0,.151*s,.011,.071);
   let pedal=group(crank,'Flat platform',.137*s,0,.166*s);pedals.push(pedal);
   part=pedal;
   panel(coffee,-.054,.054,-.025,-.003,0,.08,1,.009);
   panel(amber,-.042,.042,-.022,-.008,s*.041,.008,0,.005);
   for(let j=-2;j<3;j++)disk(cream,j*.015,-.015,s*.045,.0026,.002,0,8);
   part=crank;
 }
 // Every chain roller follows the two tangent spans and their contact arcs.
 const linkHolder=group(root,'Roller links'),pinHolder=group(root,'Chain pins');
 part=linkHolder;
 box(dark,[0,0,0],[pitch,.011,.015],2);
 part=pinHolder;
 disk(0x434758,0,0,0,.00645,.017,2,8);disk(gold,0,0,.009,.0033,.00225,2,8);
 function assemble(g,attributes,m,instanced){
   const meshGeo=new T.BufferGeometry();
   const {p,c,n,i}=attributes;
   meshGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   meshGeo.setAttribute('color',new T.Float32BufferAttribute(c,3));
   meshGeo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
   meshGeo.setIndex(i);
   const obj=instanced?new T.InstancedMesh(meshGeo,m,count):new T.Mesh(meshGeo,m);
   if(instanced){
     obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
   }
   obj.name=g.name;obj.castShadow=obj.receiveShadow=true;g.add(obj)
 }
 for(let [g,batches] of tiles)for(let [f,attributes] of batches)assemble(g,attributes,mats[f],g===pinHolder||g===linkHolder);
 for(let o of rear.children)front.add(o.clone());
 tiles.clear();palette.clear();
 const links=linkHolder.children[0],pins=pinHolder.children[0];
 const mtx=new T.Matrix4(),p=V(),q=V();
 const ca=cos(angle),sa=sin(angle);
 function linkPos(d,out){
   let x,y;
   if(d<straight){
    x=B*cos(theta)+d*sin(theta);y=B*sin(theta)-d*cos(theta)
   }else if((d-=straight)<A*theta*2){
    let a=theta-d/A;x=L+A*cos(a);y=A*sin(a)
   }else if((d-=A*theta*2)<straight){
    x=L+A*cos(theta)-d*sin(theta);y=-A*sin(theta)-d*cos(theta)
   }else{
    let a=-theta-(d-straight)/B;x=B*cos(a);y=B*sin(a)
   }
   out.set(-.535+x*ca-y*sa,.327+x*sa+y*ca,.091)
 }
 function update({distance=0,phase=0,steer=0,time=0,ring=0}={}){
   front.rotation.z=rear.rotation.z=-distance/.327;top.rotation.y=steer;
   crank.rotation.z=-phase;cog.rotation.z=-phase*2;
   for(let obj of pedals)obj.rotation.z=phase;
   bell.rotation.z=.23*ring*sin(time*54);bell.rotation.x=.14*ring*cos(time*46);
   let start=((A*phase)%pitch+pitch)%pitch;
   for(let j=0;j<count;j++){
    linkPos(start+pitch*j,p);linkPos((start+pitch*(j+1))%total,q);
    mtx.makeTranslation(p.x,p.y,p.z);pins.setMatrixAt(j,mtx);
    mtx.makeRotationZ(atan2(q.y-p.y,q.x-p.x));mtx.setPosition((p.x+q.x)*.5,(p.y+q.y)*.5,.091);links.setMatrixAt(j,mtx)
   }
   links.instanceMatrix.needsUpdate=pins.instanceMatrix.needsUpdate=true
 }
 update();return {root,update}
 };
})();
