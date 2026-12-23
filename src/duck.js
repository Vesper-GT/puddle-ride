'use strict';
(()=>{
// Piko, a tiny sailor. Everything is constructed in bicycle space.
window.makeDuck=function(){
 const root=group(),body=group(root,-.709,.914,0),head=group(body,-.013,.208,0);
 const yellow=surface(0xffca29,.65,0,{emissive:0x301100}),
 chick=surface(0xffd332,.65,0,{emissive:0x301100}),
 feather=surface(0xffe564,.66,0,{emissive:0x301100}),
 cream=0xfff9eb,navy=0x153668,blue=0x086ed2, coral=0xf46c20,
 highlight=new TH.MeshBasicMaterial({color:0xfffffa}),gloss=surface(0x271624,.23);
 egg(body,yellow,.011,0,0,.139,.153,.124);
 egg(body,0xffed99,.088,.003,0,.074,.12,.098);
 egg(body,feather,-.108,.002,0,.074,.044,.047).rotation.z=-.51;
 const wings=[];
 for(let s of [-1,1]){
   const w=group(body,.037,.059,s*.087);
   egg(w,yellow,-.039,-.014,.022*s,.092,.043,.031).rotation.z=.24;
   for(let j=0;j<3;j++)egg(w,feather,-.058-j*.015,-.037+j*.017,.038*s,.043,.017,.014).rotation.z=.36-j*.12;
   bake(w);wings.push([w,s])
 }
 // A silk collar with a folded point and flying tails.
 egg(body,blue,.001,.097,0,.125,.037,.13);
 tor(body,navy,0,.09,0,.116,.013,'y');
 tor(body,0x40aaff,0,.116,0,.116,.009,'y');
 egg(body,blue,.111,.069,.012,.04,.05,.061).rotation.z=.51;
 egg(body,0x379cfa,-.122,.094,.018,.038,.035,.038);
 const tails=[-1,1].map(s=>{
   let t=group(body,-.128,.097,s*.022);
   egg(t,blue,-.063,0,0,.09,.015,.03);
   egg(t,0x5bb7ff,-.088,.007,0,.006,.009,.029);
   bake(t);return t
 });
 // Round cheeks taper gently into the forehead.
 const skull=detail.clone(),pos=skull.attributes.position;
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),puff=exp(-(((y+.38)/.35)**2));
   pos.setXYZ(i,pos.getX(i)*(1+.027*puff)+.029*puff,y,pos.getZ(i)*(1+.058*puff));
 }
 skull.computeVertexNormals();
 put(head,skull,chick,0,0,0,[.141,.136,.145]);
 const eyes=[];
 for(let s of [-1,1]){
   const e=group(head,.109,.009,s*.093);
   e.rotation.y=-s*.7;
   egg(e,gloss,0,0,0,.01,.0215,.0165);
   egg(e,highlight,.008,.008,.003,.0058);
   egg(e,highlight,.009,-.006,-.004,.0028);
   bake(e);eyes.push(e);
   const pink=egg(head,0xff8843,.081,-.028,s*.124,.005,.012,.023);
   pink.rotation.order='YXZ';pink.rotation.y=-s*1.055;pink.rotation.z=-.07;
 }
 const bill=group(head,.123,-.031,0),chin=group(bill);
 egg(bill,0xf8821b,.032,.006,0,.058,.021,.062);
 egg(bill,0xff9517,.047,.002,0,.048,.013,.064);
 egg(bill,0xa33722,.04,-.008,0,.048,.007,.058);
 for(let s of [-1,1])egg(bill,0xda511b,.038,.026,s*.017,.006,.002,.003);
 egg(chin,coral,.036,-.015,0,.051,.013,.058);
 egg(chin,0x86211d,.041,-.01,0,.044,.009,.053);
 egg(chin,0xff7771,.06,-.004,0,.022,.006,.028);
 bake(chin);bake(bill);
 // Angled sailor's cap with a gold anchor pin.
 const hat=group(head,-.044,.112,-.012);
 hat.rotation.set(-.17,.08,.32);
 bar(hat,navy,[0,-.02,0],[0,.009,0],.088,.091,40);
 tor(hat,0x1484ed,0,.002,0,.09,.004,'y');
 egg(hat,cream,0,.028,0,.106,.043,.103);
 tor(hat,cream,0,.012,0,.097,.006,'y');
 egg(hat,blue,0,.075,0,.024,.018,.024);
 const pin=group(hat,.074,.015,.068);pin.rotation.y=-.74;
 egg(pin,navy,0,0,0,.009,.024,.024);
 tor(pin,0xffc14d,.01,.01,0,.005,.0022,'x',16);
 tube(pin,0xffc14d,[[.01,.006,0],[.01,0,0],[.01,-.012,0]],.0023,4);
 tube(pin,0xffc14d,[[.01,-.004,-.013],[.01,-.012,0],[.01,-.004,.013]],.0023,9);
 bake(pin);bake(hat);bake(head);bake(body);
 let update=({time:t=0,phase:p=0,ring=0,jump=0,speed01:s=.5,quack:q=0,look=0}={})=>{
   const answer=q*(.56+.44*cos(26*t)),flap=.72*jump+.61*q+.29*ring;
   body.position.y=.914+.006*sin(p*2+.4)+.007*sin(t*3.23)+.044*jump+.014*answer;
   body.rotation.z=-.054+.043*sin(p*2+.15)+.042*ring+.114*jump;
   body.rotation.x=.032*cos(3*t);
   head.rotation.order='YXZ';
   head.rotation.y=min(-.22,-.88-.36*sin(t*1.59+.18)-.30*look-.38*ring-.58*q);
   head.rotation.z=.026+.062*sin(3.95*t)+.091*ring+.14*answer+.036*cos(p*2);
   head.rotation.x=.097*cos(t*2.16)+.075*ring;
   chin.rotation.z=-.044-.52*answer-.18*jump;
   const blink=1-.92*exp(-((((t+.72)%3.77-1.14)/.079)**2));
   for(let e of eyes)e.scale.y=blink;
   for(let [w,sign] of wings){
    w.rotation.y=sign*(.089+flap*(.91+.32*sin(t*28))+.02*sin(8*t));
    w.rotation.z=-.05-.09*sin(4*t)-flap*(.97+.38*sin(t*28));
   }
   tails.forEach((g,i)=>{g.rotation.y=(i?1:-1)*.38;g.rotation.z=.109-.14*s+.12*sin(p*2+t*6+i)-.18*jump});
 };
 update();return {root,update}
}
})();
