// Original seaside miniatures. The town, the station and each boat are separate batches.
(()=>{
'use strict';
const T=THREE,{PI,sin,cos,floor,max,abs}=Math,TAU=2*PI;
const base=new Map();
function dye(c,l=1){
 if(!base.has(c))base.set(c,new T.Color(c).toArray());
 return base.get(c).map(t=>t*l)
}
const cream=0xfff6d9,light=0xfffdf0,blue=0x284661,ink=0x253646,sea=0x238e99,cyan=0x5dcfcc,red=0xee4731,
      apricot=0xe98254,melon=0xfca55d,yellow=0xffc33e,orange=0xf57627,brass=0xe7ad44,teal=0x347b79,ochre=0xcf7841,
      wood=0x9e5532,rose=0xff5e70,shade=0x663745,bronze=0x9c6849,pane=0x437789,ivory=0xffefd1;
function workbench(mat){
 const p=[],c=[],cs=new T.Vector3(),m=new T.Matrix4();
 // Nested horizontal transformations keep every assembly in a single mesh.
 function group(x,y,z,angle,k,fn){
  let save=m.clone();
  m.multiply(new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(k,k,k)).setPosition(x,y,z));
  fn();m.copy(save)
 }
 function face(color,a,b,d,e){
  const rgb=typeof color==='number'?dye(color):color;
  function v(t){
   cs.set(t[0],t[1],t[2]).applyMatrix4(m); p.push(cs.x,cs.y,cs.z);
   let s=t[3]??1;c.push(rgb[0]*s,rgb[1]*s,rgb[2]*s)
  }
  v(a);v(b);v(d);if(e){v(a);v(d);v(e)}
 }
 function box(col,x,y,z,w,h,d){
  w/=2;d/=2;
  let P=[x-w,y,z-d,.82],Q=[x+w,y,z-d,.82],R=[x+w,y,z+d,.82],S=[x-w,y,z+d,.82],
      a=[x-w,y+h,z-d],b=[x+w,y+h,z-d],f=[x+w,y+h,z+d],g=[x-w,y+h,z+d];
  face(col,Q,P,a,b);face(col,R,Q,b,f);face(col,S,R,f,g);face(col,P,S,g,a);face(col,a,g,f,b);face(col,P,Q,R,S)
 }
 // Successive elliptical rings optionally carry local tints, shear and an offset.
 function spin(x,z,n,levels,theta=0){
  let prev;
  for(let [y,r,paint,rz=r,l=1,dx=0,dz=0] of levels){
   let row=[];
   for(let j=0;j<n;j++){
    let a=j*TAU/n+theta;
    row.push([x+dx+r*sin(a),y,z+dz+rz*cos(a),l])
   }
   if(prev)for(let i=0;i<n;i++){
    let k=(i+1)%n,v=prev.row;
    if(prev.r&&r)face(paint,v[i],v[k],row[k],row[i]);
    else if(prev.r)face(paint,v[i],v[k],row[i]);
    else if(r)face(paint,v[i],row[k],row[i])
   }
   prev={row,r}
  }
 }
 function blob(col,x,y,z,rx,ry=rx,rz=rx,n=7){
  spin(x,z,n,[[y-ry,0,0,0,.64],[y-.38*ry,rx*.90,col,rz*.90,.81],[y+.35*ry,rx,col,rz,1],[y+ry,0,col,0,1.1]],.1)
 }
 function tube(col,a,b,r,n=6){
  let v=new T.Vector3(...a),w=new T.Vector3(...b),u=w.clone().sub(v).normalize();
  if(!u.lengthSq())return;
  let e=new T.Vector3(abs(u.y)>.8?1:0,abs(u.y)>.8?0:1,0).cross(u).normalize(),s=u.clone().cross(e);
  let p,q;for(let i=0;i<=n;i++){
   let k=i*TAU/n,f=e.clone().multiplyScalar(cos(k)*r).addScaledVector(s,sin(k)*r),
   left=f.clone().add(v).toArray(),right=f.add(w).toArray();
   if(i)face(col,p,left,right,q);p=left;q=right
  }
 }
 function arch(col,x,y,z,w,h,edge=0,n=12){
  let r=w/2,b=y+h-r;
  if(!edge)face(col,[x-r,y,z,.8],[x-r,b,z,.84],[x+r,b,z,.84],[x+r,y,z,.8]);
  for(let sign of [-1,1])if(edge){
   let u=x+sign*r,v=x+sign*(r-edge);
   face(col,[u,y,z],[u,b,z],[v,b,z],[v,y,z])
  }
  function q(i,l){return [x+l*cos(i*PI/n),b+l*sin(i*PI/n),z]}
  for(let j=0;j<n;j++){
   if(edge)face(col,q(j,r),q(j+1,r),q(j+1,r-edge),q(j,r-edge));
   else face(col,[x,b,z],q(j,r),q(j+1,r))
  }
 }
 function plate(col,x,y,z,w,h){
  face(col,[x-w/2,y,z,.86],[x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z,.86])
 }
 function disk(col,x,y,z,r,n=16){
  for(let i=0;i<n;i++){
   let t=i*TAU/n,s=(i+1)*TAU/n;
   face(col,[x,y,z],[x+r*cos(t),y+r*sin(t),z],[x+r*cos(s),y+r*sin(s),z])
  }
 }
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  let mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;return mesh
 }
 return {group,face,box,spin,blob,tube,arch,plate,disk,finish}
}
window.makeVillage=()=>{
 const root=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 let seed=85721;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pick=a=>a[floor(rand()*a.length)],between=(a,b)=>a+(b-a)*rand();
 function batch(name,build){
  let b=workbench(mat);build(b);let mesh=b.finish();mesh.name=name;root.add(mesh);return mesh
 }
 const tileColors=[0xca5033,0xe17c4f,0xe86239,0xf98757];
 function cottages(b){
  const {group,face,plate,box,blob,tube,arch,spin,disk}=b;
  function roof(y,w,d,h,pigment){
   let x=w/2+.25,z=d+.29,m=max(.14,x-d*.35);
   let A=[-x,y,-.29],B=[x,y,-.29],C=[x,y,z],D=[-x,y,z],U=[-m,y+h,d/2],V=[m,y+h,d/2];
   box(wood,0,y-.18,d/2,x*2,.18,z+.29);
   box(ivory,0,y-.32,d/2,w+.16,.15,d+.14);
   face(pigment,A,U,V,B);face(pigment,B,V,C);face(pigment,C,V,U,D);face(pigment,D,U,A);
   tube(apricot,U,V,.115,8);
   for(const [a,pos] of [[A,U],[B,V],[C,V],[D,U]])tube(apricot,a,pos,.085);
   let stripes=Math.ceil(x*2/.29);
   for(let j=1;j<stripes;j++){
    let l=2*j/stripes-1;
    tube(j%3===1?apricot:pick(tileColors),[x*l,y,-.29],[m*l,y+h,d/2],.028,4)
   }
   for(let j=0;j<4;j++){
    let a=(j+1)/5;
    let end=x*(1-a)+m*a;
    tube(pigment,[-end,y+a*h,-.29+a*(.29+d/2)],[end,y+a*h,-.29+a*(.29+d/2)],.028,4)
   }
   box(cream,-x*.55,y+.24,d*.61,.53,h+.54,.57);
   box(wood,-x*.55,y+h+.7,d*.61,.68,.12,.68);
   for(let k of [-1,1])box(ochre,-x*.55+.135*k,y+h+.8,d*.61,.184,.24,.2)
  }
  function flowers(x,y,z,w,thick){
   box(ochre,x,y,z,w,.218,.32);box(apricot,x,y+.159,z,w+.078,.079,.36);
   let n=thick?8:5;
   let petals=pick([[0xff8c64,rose,light],[0xf47ab1,cream,0xe63763],[yellow,0xf46929,0xfffab3]]);
   for(let i=0;i<n;i++){
    let l=x+w*((i+.5)/n-.5),h=y+.25+.13*rand();
    blob(pick([0x318667,0x72b440,0x4a9e53]),l,h,z-.061,.18,.168,.146,5);
    disk(pick(petals),l+.072*rand(),h+.09*rand(),z-.204,.095,7)
   }
  }
  function windowAt(x,y,z,color,boxType){
   box(cream,x,y-.02,z-.04,1.16,1.44,.1);
   plate(pane,x,y+.1,z-.096,.94,1.18);
   plate(blue,x,y+.88,z-.099,.94,.4);
   plate(cream,x,y+.1,z-.105,.058,1.18);plate(cream,x,y+.71,z-.106,.95,.06);
   for(let k of [-1,1]){
    let xx=x+.81*k;
    box(color,xx,y,z-.049,.42,1.38,.093);
    for(let j=0;j<5;j++)plate(dye(color,1.29),xx,y+.14+.24*j,z-.101,.32,.038)
   }
   box(ivory,x,y-.066,z-.136,1.26,.088,.28);
   if(boxType===1)flowers(x,y-.18,z-.226,1.14);
   if(boxType===2){
    box(ivory,x,y-.22,z-.33,1.94,.17,.65);
    box(teal,x,y+.56,z-.633,1.96,.06,.056);
    box(teal,x,y+.2,z-.633,1.96,.036,.039);
    for(let i=-4;i<=4;i++)box(teal,x+i*.223,y-.055,z-.633,.033,.63,.033);
    for(let k of [-1,1])box(teal,x+.946*k,y+.561,z-.32,.055,.06,.617)
   }
  }
  function canopy(x,y,z,w,d,pigment){
   const n=floor(w/.366)|1;
   for(let i=0;i<n;i++){
    let u=x-w/2+i*w/n,v=u+w/n,c=i%2===0?pigment:light;
    let y1=y-d*.414,z1=z-d,h=y1-.163;
    face(c,[u,y,z],[v,y,z],[v,y1,z1],[u,y1,z1]);
    face(c,[u,y1,z1],[v,y1,z1],[v,h,z1],[u,h,z1]);
    for(let j=0;j<6;j++){
     let q=t=>[(u+v)/2+.5*w/n*cos(t*PI/6),h-.103*sin(t*PI/6),z1];
     face(c,[(u+v)/2,h,z1],q(j),q(j+1))
    }
   }
   for(let k of [-1,1])tube(bronze,[x+(w/2-.15)*k,y-d*.8,z],[x+(w/2-.15)*k,y-d*.414,z-d],.035,5)
  }
  function loaves(x,y,z){
   for(let i=-1;i<=1;i++){
    let u=x+i*.32;
    blob(i===0?melon:0xfcac54,u,y+.13,z,.144,.138,.127,7);
    tube(cream,[u-.067,y+.229,z-.114],[u+.052,y+.223,z-.108],.019,4)
   }
  }
  function home(x,z,a,width,stories,wall,trim,shop=0){
   group(x,0,z,a,1,()=>{
    const w=width,d=4.25,h=stories===1?3.64:6.3;
    box(wall,0,-.14,d/2,w,h+.14,d);
    box(dye(wall,.76),0,-.12,d/2,w+.12,.53,d+.09);
    box(ivory,0,.39,d/2,w+.135,.078,d+.114);
    for(let s of [-1,1]){
     box(cream,(w/2-.145)*s,.44,-.014,.26,h-.57,.122);
     group(w*s/2,0,d/2,-s*PI/2,1,()=>{
      windowAt(0,.94,0,trim,0);if(stories===2)windowAt(0,3.86,0,trim,0)
     })
    }
    roof(h,w,d,1.21,pick(tileColors));
    if(stories===2){
     box(ivory,0,3.12,d/2,w+.128,.13,d+.111);
     let n=w>6.87?3:2;
     for(let i=0;i<n;i++)windowAt(((i+.5)/n-.5)*w,3.87,0,trim,(i+shop)%3||1)
    }
    const doorX=shop?w*.286:0;
    box(0xefcca0,doorX,-.055,-.24,1.86,.18,.65);
    box(ivory,doorX,.122,-.156,1.56,.13,.48);
    arch(trim,doorX,.25,-.068,1.262,2.24);
    arch(cream,doorX,.25,-.081,1.53,2.39,.14);
    arch(blue,doorX,1.132,-.099,.915,1.14);
    plate(dye(trim,.83),doorX,.422,-.086,.938,.49);
    plate(trim,doorX,1.03,-.108,.068,1.3);plate(trim,doorX,1.736,-.11,.96,.066);
    blob(brass,doorX-.448,.998,-.135,.066);
    if(shop){
     let x=-w*.135,bw=.538*w;
     box(trim,x,.418,-.083,bw+.24,2.03,.175);
     plate(blue,x,.58,-.182,bw,1.736);
     plate(pane,x,.58,-.19,bw,.83);
     let n=3;
     for(let i=0;i<=n;i++)box(cream,x+(i/n-.5)*bw,.58,-.207,.057,1.765,.066);
     box(cream,x,1.79,-.205,bw,.058,.07);
     box(wood,x,.533,-.293,bw+.276,.12,.612);
     box(wood,x,1.12,-.27,bw+.102,.082,.41);
     for(let i of [-1,1]){
       if(shop===1)loaves(x+bw*i*.225,.667,-.38);else flowers(x+bw*i*.225,.65,-.367,bw*.37);
       if(shop===1)loaves(x+bw*i*.225,1.217,-.328)
     }
     canopy(0,2.981,-.065,w-.41,1.22,shop===1?red:trim);
     // Hanging shop crest. A stylized wheat loaf for the bakery, a flower for the florist.
     group(w*.183,3.42,-.383,0,.81,()=>{
     let at=0,sy=0,lz=0;
     box(wood,at,sy+.474,.205,.063,.071,.43);
     disk(wood,at,sy,lz,.59,24);disk(cream,at,sy,lz-.013,.511,24);
     disk(shop===1?shade:trim,at,sy,lz-.039,.456,24);
     if(shop===1){
       blob(0xffb04a,at,sy,lz-.072,.355,.18,.085,12);
       for(let i=-1;i<=1;i++)tube(cream,[at-.04+i*.157,sy+.123,lz-.145],[at+.029+i*.157,sy+.02,lz-.166],.022,5)
     }else{
       for(let i=0;i<6;i++)disk(light,at+.19*sin(i*PI/3),sy+.19*cos(i*PI/3),lz-.068,.119,8);
       disk(yellow,at,sy,lz-.08,.152,10)
     }
     });
    }else{
     for(let k of [-1,1])windowAt(w*k*.277,.88,0,trim,1);
     canopy(0,2.795,0,1.958,.69,trim)
    }
    for(let k of [-1,1]){
     const px=k*(w/2-.48);
     spin(px,-.464,9,[[0,.28],[.51,.349,ochre],[.511,.385,bronze],[.632,.385,apricot]]);
     blob(0x589f44,px,.821,-.478,.447,.393,.42);
     blob(0x77bd51,px+.08*k,1.175,-.477,.347,.41,.31)
    }
   })
  }
  return {home,windowAt,roof,flowers,canopy}
 }
 batch('Les Oliviers',b=>{
  let {home}=cottages(b);
  home(-49.3,9.6,-.13,6.05,1,0xffdd96,0x248885);
  home(-42.1,10.25,.073,6.91,2,0xffe9c6,0x498ab8);
  home(-31.6,8.48,.046,6.15,2,0xfab89c,0x2c999d);
  home(-25.28,9.78,.2,5.84,1,ivory,0xdda548)
 });
 batch('Maison du Croissant',b=>{
  let {home}=cottages(b);
  home(-7.42,8.54,-.042,6.21,2,0xffd580,0x468c98,2);
  home(.202,7.658,.029,7.72,2,0xffe7c2,0x2a9699,1);
  home(8.221,8.56,.13,6.583,1,0xffb88d,0x2e929b)
 });
 batch('Belle Rive Station',b=>{
  const {group,face,plate,box,blob,tube,arch,spin,disk}=b;
  const {windowAt,roof,flowers}=cottages(b);
  group(35,0,8.55,.03,1,()=>{
   box(0xe3be8c,0,-.195,1.5,18,.36,6.15);
   for(let s of [-1,1]){
    group(s*5.48,.164,.865,0,1,()=>{
     box(0xffdb98,0,0,1.78,5.38,3.5,3.56);
     box(0xe4915d,0,0,1.78,5.494,.734,3.694);
     roof(3.631,5.486,3.621,.926,0xcd5735);
     for(let j=-1;j<=1;j++){
      let l=j*1.673;
      arch(blue,l,.681,-.074,1.174,2.147);
      arch(cream,l,.569,-.095,1.402,2.38,.123);
      plate(teal,l,.707,-.083,1.06,.878);
      plate(cream,l,.689,-.102,.073,2.03);
      plate(cream,l,2.176,-.107,1.081,.048);
      flowers(l,.442,-.26,1.182)
     }
     for(let k of [-1,1]){
      let r=k*2.318;
      spin(r,-1.56,7,[[0,.113],[.265,.106,teal],[.386,.072,teal],[2.598,.062,teal],[2.725,.106,teal],[2.942,.106,teal]]);
      tube(teal,[r,2.213,-1.56],[r-k*.632,2.843,-1.56],.042);
      tube(teal,[r,2.105,-1.56],[r,3.038,-.636],.048)
     }
     let x=2.798;
     face(0x4e9b93,[-x,3.27,0],[x,3.27,0],[x,2.89,-1.847],[-x,2.89,-1.847]);
     box(teal,0,2.757,-1.864,5.595,.16,.152);
     for(let i=-6;i<=6;i++)box(cream,i*.436,2.721,-1.935,.196,.224,.046)
    })
   }
   box(0xffce85,0,.13,2.15,5.7,5.92,4.3);
   box(cream,0,5.62,2.15,5.87,.208,4.43);roof(6.161,5.7,4.3,1.57,teal);
   for(let v of [-1,1]){
    box(ivory,2.57*v,.13,-.021,.454,5.624,.27);
    box(0xe69562,2.57*v,.13,-.112,.56,.605,.31);
    box(ivory,2.57*v,5.163,-.112,.56,.29,.31);
    arch(pane,1.79*v,.874,-.027,.704,1.829);
    arch(cream,1.79*v,.815,-.053,.892,2.041,.107);
    flowers(1.79*v,.647,-.198,.81);
    windowAt(1.634*v,3.674,0,teal,0)
   }
   arch(blue,0,.137,-.027,2.298,3.116);arch(light,0,.137,-.091,2.693,3.286,.199);
   for(let v of [-1,1]){
    plate(0x328986,.552*v,.137,-.058,1.066,1.883);
    plate(0x407185,.552*v,.74,-.07,.804,1.15);blob(brass,.18*v,1.072,-.114,.058)
   }
   plate(cream,0,1.995,-.122,2.169,.093);
   for(let x of [-.78,0,.78])tube(cream,[0,2.011,-.11],[x,3.265-.45*abs(x),-.11],.04,5);
   disk(0xbc613e,0,4.548,-.13,.999,36);disk(blue,0,4.548,-.158,.851,36);disk(light,0,4.548,-.182,.732,36);
   for(let i=0;i<12;i++)disk(teal,.605*sin(PI*i/6),4.548+.605*cos(PI*i/6),-.208,i%3?.035:.064,6);
   tube(blue,[0,4.548,-.225],[-.325,4.79,-.225],.053,6);
   tube(blue,[0,4.548,-.225],[.448,4.874,-.225],.041,6);
   disk(red,0,4.548,-.279,.086);
   for(let s of [-1,1])box(cream,s*1.034,.143,-.85,.35,.13,1.67);
   box(cream,0,.065,-1.685,2.43,.114,.29);
   // Luggage waiting at the shaded end of the platform.
   group(-6.55,.169,-.849,-.23,1,()=>{
    for(let [y,c,w,h] of [[0,0xb15535,1.19,.479],[.479,0xeaa245,.95,.405]]){
     box(c,0,y,0,w,h,.49);
     for(let k of [-1,1])box(wood,k*w*.304,y,0,.084,h+.013,.519);
     box(brass,0,y+h*.37,-.261,.129,.127,.031)
    }
    for(let s of [-1,1])box(wood,s*.154,.885,0,.051,.098,.055);
    box(wood,0,.974,0,.353,.057,.056)
   })
  })
 });
 batch('Phare du petit canard',b=>{
  const {group,face,plate,box,blob,tube,arch,spin,disk}=b;
  group(10,0,-16,-.14,1,()=>{
   const stones=[0xb2997b,0xc7aa8c,0xccab89,0xa08478,0xe5c7a5],grass=[0x50894e,0x81b647,0xa7c64f,0x558f47];
   spin(0,0,19,[[-1.65,4.54,0,3.84],[-.457,4.015,0x977b68,3.49],[-.168,3.721,0xe4b48b,3.01],[.171,3.39,0x9fc853,2.83],[.2,0,0xaccf5b]]);
   // Breakwater with small wavelets around the stones.
   for(let i=0;i<40;i++){
    let a=i*TAU/40,x=4.1*sin(a),z=3.44*cos(a),
        r=between(.386,.9),h=between(.48,1.52),w=pick(stones);
    group(x,-1.323,z,-a,1,()=>{
     spin(0,0,6,[[0,r,0,r,.65],[h*.58,r*.897,w,r*.81,.87],[h,r*.566,w,r*.554,1.11,.19],[h+.066,0,w,0,1.18]],.3)
    });
    for(let k=0;k<2;k++){
     let t=a+.061*k,d=rand()*.58;
     let u=x+(d+.545)*sin(t),v=z+(d+.545)*cos(t);
     blob(pick(stones),u,-.935,v,r*.58,.42*rand()+.119,r*.53,6)
    }
    if(i%4!==0){
     let x1=x*.774,z1=z*.769,s=between(.185,.54);
     blob(pick(grass),x1,.221,z1,s*1.45,s,s);
     if(i%3===0)blob(cream,x1,.347,z1+.18,.105)
    }
   }
   for(let i=0;i<36;i++){
    let a=TAU*i/36+.01,r=between(5.18,5.84);
    function q(t,d){return [(r+d)*sin(t),-.935,(r+d-.74)*cos(t)]}
    face(0xcffff7,q(a,0),q(a+.121,.09),q(a+.097,rand()*.256+.18),q(a+.018,.157))
   }
   spin(0,0,32,[[.15,1.635],[.441,1.592,0xdcb683],[.458,1.374,0xeeb182],[.776,1.345,blue],
      [.817,1.39,0x274560],[.931,1.39,cream],[.951,1.29,light],
      [2.678,1.17,ivory],[3.87,1.088,red],[5.084,1.002,light],[6.31,.922,red],[7.165,.862,cream],
      [7.268,1.07,cream],[7.39,1.124,red],[7.54,1.414,cream],[7.669,1.452,blue],
      [7.681,.903,blue],[7.812,.882,red],[7.853,.746,teal],[7.942,.756,blue],
      [8.81,.738,0xffda72],[8.892,.801,blue],[8.94,1.073,blue],[9.04,1.067,red],
      [9.143,.917,red],[9.334,.801,red],[9.518,.522,red],[9.63,.14,red],[9.689,0,red]]);
   for(let a of [0,PI/2,PI,PI*1.5]){
    group(0,0,0,a,1,()=>{
     if(a===0)group(0,0,0,PI,1,()=>{
      box(ivory,0,.44,-1.214,.993,1.373,.413);
      arch(blue,0,.461,-1.437,.843,1.766);
      arch(cream,0,.461,-1.454,1.019,1.881,.092);
      plate(teal,0,.562,-1.464,.695,1.103);
      disk(brass,.246,1.108,-1.49,.064,8)
     });
     for(let [y,z] of [[3.21,1.147],[4.49,1.057],[5.735,.968],[6.719,.894]]){
      disk(blue,0,y,z,.244,16);
      disk(brass,0,y,z+.019,.192,16);disk(pane,0,y,z+.031,.136,14);
      disk(cream,.04,y+.066,z+.053,.038,7)
     }
    })
   }
   for(let j=0;j<10;j++){
    let a=TAU*j/10,x=sin(a),z=cos(a);
    tube(blue,[x*.751,7.929,z*.751],[x*.751,8.85,z*.751],.04,5);
    tube(light,[x*.758,8.498,z*.758],[x*.758,8.75,z*.758],.042,4)
   }
   for(let j=0;j<20;j++){
    let a=TAU*j/20,b=a+TAU/20;
    let q=(t,h)=>[sin(t)*1.354,h,cos(t)*1.354];
    tube(blue,q(a,7.676),q(a,8.258),.032,5);
    tube(blue,q(a,8.258),q(b,8.258),.043,5);
    tube(blue,q(a,7.967),q(b,7.967),.019,4)
   }
   tube(ink,[0,9.56,0],[0,10.764,0],.041,6);blob(brass,0,10.795,0,.094);
   face(red,[0,10.631,0],[0,10.095,0],[-.618,10.208,.146],[-.618,10.603,.146]);
   face(red,[-.618,10.208,.146],[-1.404,10.411,-.044],[-.618,10.603,.146]);
   for(let i=0;i<3;i++)box(i===2?ivory:0xe8c49d,0,.201+i*.084,2.06-.3*i,1.132,.088,.335);
   // Keeper's little cottage, warm wall, sea green roof.
   group(2.32,.14,.147,PI-.45,.44,()=>{
    box(0xffcd84,0,-.075,1.685,4.3,3.289,3.37);
    let kit=cottages(b);kit.roof(3.47,4.367,3.37,1.05,teal);kit.windowAt(-.84,.93,0,0x3c9599,1);
    arch(wood,.914,.07,-.033,1.091,2.248);
    arch(cream,.914,.07,-.057,1.295,2.36,.12);
    kit.canopy(.969,2.647,-.02,1.525,.67,red)
   });
   for(let j=0;j<6;j++){
    const x=-2.62+rand()*1.049,z=rand()*1.404-.49,h=between(.488,1.869);
    spin(x,z,7,[[.1,.055],[h*.49,.051,wood]]);
    blob(pick(grass),x,h*.74,z,.269,h*.62,.289)
   }
   for(let i=0;i<25;i++){
    const t=rand()*TAU,r=between(1.863,2.68);
    let x=sin(t)*r,z=cos(t)*r;
    if(x>1.19||z>0&&abs(x)<.81)continue;
    blob(pick([yellow,red,light]),x,.422,z,.083,.09,.087,5)
   }
  })
 });
 const boats=[];
 function boat(x,z,a,sail,trim,scale){
  let o=batch('Dinghy',b=>{
   const {group,face,plate,box,blob,tube,arch,spin,disk}=b;
   // Rounded hull. Rising keel toward the bow, pinched rim at the stem.
   let rows=[
    [-.21,.49,.115,-.032,blue],[.125,.735,.023,.02,trim],[.206,.81,.077,0,cream],
    [.327,.842,.075,0,trim],[.564,.926,.125,0,ivory],[.654,.939,.107,0,cream],
    [.735,.992,.107,0,wood],[.748,0,.069,0,ochre]
   ];
   let prev;
   for(let [h,r,flare,dy,k] of rows){
    let row=[];
    for(let i=0;i<28;i++){
     let f=TAU*i/28,v=sin(f);
     row.push([2.5*v*r+dy,h+flare*v*v,.874*r*cos(f)*(1-.36*v),.85+h*.24])
    }
    if(prev)for(let i=0;i<28;i++){
     let j=(i+1)%28;
     if(r)face(k,prev[i],prev[j],row[j],row[i]);else face(k,prev[i],prev[j],row[i])
    }
    prev=row
   }
   for(let k of [-1,1]){
    for(let i=-1;i<=1;i++){
     let angle=.021+i*.261;
     group(2.258*sin(angle),.49,.833*cos(angle)*(1-.36*sin(angle))*k,k<0?0:PI,1,()=>{
      disk(brass,0,0,-.014,.104,9);disk(blue,0,0,-.029,.073,8)
     })
    }
    blob(light,-1.217,.917,k*.649,.173,.203,.155,6)
   }
   box(cream,-.714,.752,0,1.684,.429,.947);box(trim,-.714,1.159,0,1.805,.162,1.08);
   for(let k of [-1,1])for(let i of [-1,1])box(blue,-.714+i*.332,.866,k*.479,.403,.246,.036);
   tube(wood,[.28,.815,0],[.28,6.593,0],.058,7);
   tube(ivory,[.285,1.68,0],[-2.474,1.434,.276],.066,7);
   tube(ivory,[.26,1.062,0],[2.373,1.241,0],.052,6);
   tube(blue,[.28,6.402,0],[2.376,.879,0],.022,4);
   tube(blue,[.28,6.402,0],[-2.316,.867,0],.022,4);
   for(let side of [-1,1]){
    let width=side<0?2.532:1.938,lo=side<0?1.756:1.166;
    const sheet=(u,t)=>[.28+side*(.103+u*width*(1-t)),lo+(6.068-lo)*t+side*.21*u*(1-t),((side<0?.28:.022)*u+side*.447*sin(PI*u))*(1-t)];
    for(let i=0;i<6;i++)for(let j=0;j<8;j++){
     let u=i/6,v=(i+1)/6,t=j/8,h=(j+1)/8;
     let pigment=side<0?([0,4,5].includes(j)?sail:light):([1,5].includes(j)?trim:cream);
     face(pigment,sheet(u,t),sheet(v,t),sheet(v,h),j<7?sheet(u,h):undefined)
    }
   }
   face(red,[.28,6.607,0],[.28,6.155,0],[-.67,6.358,.114]);
   blob(brass,.28,6.61,0,.096)
  });
  o.position.set(x,-.941,z);o.scale.setScalar(scale);o.rotation.order='YXZ';o.rotation.y=a;
  o.userData.bob=boats.length;boats.push(o)
 }
 boat(-54,-23,.53,red,sea,.73);boat(-38,-16.5,2.965,sea,yellow,.858);
 boat(-29,-31,-.25,red,melon,1.184);boat(-12,-32,.16,yellow,red,.94);
 boat(-4.3,-19,2.982,orange,sea,.956);
 boat(25,-22,-.38,red,yellow,1.24);
 boat(33,-34.5,2.57,sea,melon,.817);
 boat(50,-16,.338,yellow,red,.657);
 function update(t,copy=root){
  for(let o of copy.children){
   const i=o.userData.bob;if(i===undefined)continue;
   o.position.y=-.942+sin(t*1.18+i*1.652)*.067;
   o.rotation.x=.083*sin(1.063*t+i);
   o.rotation.z=.034*sin(1.483*t+2.284*i)
  }
 }
 return {root,update}
};
})();
