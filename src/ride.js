'use strict';
(()=>{
 const chime=[1.48,8.12,20.12],hops=[5.33,16.88];
 const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
 const ha=(t,a,b,c)=>pulse(t,a,b,b+.02,c);
 const events=chime.flatMap(t=>[{t,kind:'bell'},{t:t+.45,kind:'quack'},{t:t+.88,kind:'laugh'}]).concat(hops.map(t=>({t,kind:'jump'}))).sort((a,b)=>a.t-b.t);
 function motion(time,distance,speed,lane,yaw,turn,look,since,air){
  const phase=distance/.654,u=bound(air/.607),jump=4*u*(1-u),laugh=since-.88;
  const pitch=jump*(.162-.315*u);
  return {time,distance,phase,lane,yaw,turn,look,jump,pitch,lift:.449*jump,since,
   speed01:speed/6.99,steer:.079*turn+.019*sin(phase)+.008*sin(time*2.2),
   ring:pulse(since,-.01,.035,.32,.67),
   wow:pulse(laugh,-.116,.07,.626,.906),
   ha:ha(laugh,-.026,.075,.206)+ha(laugh,.22,.31,.459)+ha(laugh,.476,.59,.89),
   quack:pulse(since,.41,.49,.86,1.03)
  }
 }
 // Relative camera azimuth measured from the front axle, in radians.
 const view=(angle,r,y,target=1.06,x=.035,fov=34,roll=0)=>({angle,r,y,target,x,fov,roll});
 const cameras=[view(1.069,4.51,1.47,1.052,.071),view(.106,4.65,1.21,1.052,0),
  view(1.566,4.43,1.11,1.052,.049),view(2.277,3.93,1.66,1.03,-.119,39),view(.373,2.44,1.812,1.64,.025,31)];
 function mixView(a,b,t){
  let q={};for(let k of Object.keys(a))q[k]=mix(a[k],b[k],t);return q
 }
 function cinema(t){
  const shot=(a,b,start,stop)=>mixView(a,b,bound((t-start)/(stop-start)));
  if(t<3.85)return shot(view(1.105,4.71,1.327,1.058,.074),view(.498,4.16,1.651,1.076,.018,36),0,3.85);
  if(t<5.18)return shot(view(1.826,1.967,.44,.49,-.299,32),view(1.207,1.925,.37,.426,.196,31),3.85,5.18);
  if(t<7.22)return shot(view(1.425,5.1,.739,1.14,.167),view(2.374,4.3,1.928,1.019,-.06,36),5.18,7.22);
  if(t<9.06)return shot(view(2.67,2.44,1.62,1.078,-.36,29),view(1.882,2.053,1.363,1.084,-.52,29),7.22,9.06);
  if(t<11.32)return shot(view(.257,2.37,1.91,1.646,.044,32),view(-.311,2.67,1.459,1.638,.05,32),9.06,11.32);
  if(t<15.33)return shot(view(-.439,4.86,1.06,1.055,.053,34),view(-1.783,4.42,1.704,1.04,.09,37),11.32,15.33);
  if(t<18.19)return shot(view(2.776,5.21,2.052,1.066,.021,37,-.035),view(1.624,5.05,.612,1.176,.064,36,.015),15.33,18.19);
  if(t<20.002)return shot(view(1.378,4.859,.985,1.06,.09,33),view(.316,4.49,1.345,1.017,.065,36),18.19,20.002);
  if(t<22.36)return shot(view(.227,3.039,2.127,1.43,.007,32),view(.756,3.192,1.758,1.425,.024,32),20.002,22.36);
  return shot(view(.918,4.449,1.454,1.033,.12,35),view(1.16,5.39,1.697,1.075,.16,35),22.36,24)
 }
 function movie(t){
  const last=(arr)=>t-(arr.filter(k=>k<=t).at(-1)??-12),since=last(chime);
  const angle=cinema(t);
  const d=24.95+3.895*t-.875*sin(t*.802)-.43*sin(2.19*t);
  const speed=3.895-.702*cos(t*.802)-.9417*cos(2.19*t);
  const lane=.34*sin(1.15*t),yaw=-.391*cos(1.15*t)/speed,turn=.419*sin(1.15*t);
  const look=.82*pulse(t,-.68,.52,2.73,3.53)-.73*pulse(t,11.14,12.86,14.47,15.48)+.61*pulse(t,20.44,21.42,23.79,24.5);
  const m=motion(t,d,speed,lane,yaw,turn,look,since,last(hops));
  R.world.render(m,angle);return m
 }
 Object.assign(R,{view,cameras,mixView,movie,events,motion});
})();
