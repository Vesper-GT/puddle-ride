// "Tangerine Bay" — an original little 6/8 tune and a handful of mechanical toys.
// All sounds are generated here. The movie and the live ride share this score.
(() => {
  'use strict';
  const TAU = 2 * Math.PI, {sin, cos, exp, pow} = Math;
  const limit = x => Math.max(0, Math.min(1, x));
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const eighth = .25, bar = 6 * eighth;
  const SR = 32000;
  function random(seed) {
    return () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 2147483648) - 1;
  }

  // Each row holds root, alternate bass, three plucked voices, a pickup and
  // optional second-beat harmony. The melody is written in local eighths.
  const chords = [
    [41,48,57,60,65,43], [40,45,55,60,64,37],
    [38,45,53,60,65,47], [36,43,55,58,64,45],
    [34,41,53,58,62,44], [33,40,53,60,65,42],
    [43,36,58,62,65,40,55,58,64], [41,48,57,60,65,37],
    [38,45,53,60,65,47], [33,40,55,60,64,45],
    [34,41,53,57,62,42], [43,36,58,62,65,40,55,58,64],
    [41,48,57,60,65,40], [38,45,54,60,62,42],
    [43,36,58,62,65,40,55,58,64], [41,48,57,62,65,36,57,60,65]
  ];
  const tune = [
    [[0,72,1.5],[2,69,.82],[3,72,1.25],[4.5,74,.45],[5,77,.8]],
    [[0,76,1.75],[2,72,.85],[3,69,1.6]],
    [[0,69,1.3],[1.5,72,.52],[2,74,.75],[3,77,1.28],[4.5,76,.45],[5,74,.79]],
    [[0,72,2.65],[4,67,.84],[5,69,.84]],
    [[0,70,1.35],[1.5,69,.44],[2,70,.81],[3,74,1.65],[5,77,.86]],
    [[0,79,.79],[1,77,.82],[2,76,.8],[3,72,1.7]],
    [[0,70,1.53],[2,74,.84],[3,72,.88],[4,70,.8],[5,67,.88]],
    [[0,69,2.48],[3,65,1.51]],
    [[0,74,2.29],[2.5,76,.45],[3,77,1.45],[4.5,81,1.31]],
    [[0,79,1.8],[2,76,.79],[3,72,1.71]],
    [[0,70,1.3],[1.5,72,.49],[2,74,.83],[3,77,1.56],[5,74,.89]],
    [[0,67,1.5],[2,69,.8],[3,70,1.6],[5,67,.69]],
    [[0,72,1.5],[2,69,.78],[3,72,1.24],[4.5,74,.43],[5,77,.81]],
    [[0,78,1.73],[2,74,.81],[3,69,1.59],[5,66,.71]],
    [[0,67,.8],[1,70,.8],[2,74,.83],[3,76,1.46],[4.5,74,.46],[5,72,.9]],
    [[0,77,3.34]]
  ];

  // Render short, reusable acoustic models. A note only needs one source node.
  function render(c, seconds, body) {
    const b = c.createBuffer(1, Math.ceil(seconds*SR), SR);
    const a = b.getChannelData(0), end = a.length - 1;
    for (let i=0; i<=end; i++) a[i] = body(i/SR,i) * Math.min(1, (end-i)/128);
    return b;
  }
  function pluck(c, root, modes, decay, click, duration, seed) {
    const f = hz(root), rand = random(seed);
    let last = 0;
    const oscillators = modes.map(([multiple,gain,damp]) => [
      TAU*f*multiple, gain, damp/decay, rand()*.35
    ]);
    return render(c,duration,t => {
      const n = rand(), toneTime = t+.00032*(1-exp(-85*t));
      let v = click * (n-last*.68)*exp(-t*198);
      last = n;
      for (let j=0; j<oscillators.length; j++) {
        const o = oscillators[j];
        v += sin(o[0]*toneTime+o[3])*o[1]*exp(-t*o[2]);
      }
      return v * Math.min(1,t*800);
    });
  }
  function windPipe(c, note, length) {
    // Sine-rich wooden whistle. The breath and vibrato settle in after the attack.
    const rand=random(note*323+7), f=hz(note);
    let p=0, breath=0;
    return render(c,length+.115,t=>{
      breath += (rand()-breath)*.33;
      const onset=1-exp(-t*82), tail=exp(-Math.max(0,t-length)*40);
      const vib=sin(TAU*t*5.7+.4)*limit((t-.045)*4);
      p+=TAU*f*(1-.026*exp(-t*81)+.0039*vib+.001*breath)/SR;
      const h=sin(p)+(.108+.11*exp(-t*16))*sin(2*p+.23)+.048*sin(3*p+.5);
      const air=breath*(.026+.14*exp(-t*34));
      return onset*tail*(h+air)*(.94+.04*vib+.075*exp(-t*12));
    });
  }
  function reedPad(c) {
    const freq=TAU*hz(60);
    return render(c,1.42,t=>{
      const v=t*freq+.015*sin(29*t);
      const swell=limit(t/.21)*(.82+.08*cos(9*t))*(1-limit((t-.91)/.47));
      return swell*(sin(v)+.29*sin(v*2)+.14*sin(v*3)+.35*sin(v*1.008)+.2*sin(v*.994))*.64;
    });
  }
  function bell(c) {
    const rand=random(1723);
    const modes=[
      [968,.382,2.9],[973,.236,3.9],[1962,.255,4.3],[1956,.186,5.1],
      [3063,.095,5.7],[3807,.106,8.9],[5185,.066,16],[6783,.036,25]
    ];
    return render(c,1.95,t=>{
      let v=0;
      for(let i=0;i<2;i++){
        const d=t-i*.201;
        if(d<0)continue;
        const strength=i?.87:1;
        let ring=0;
        for(const [freq,gain,decay] of modes) {
          ring+=sin(TAU*freq*d*(1+i*.0011))*gain*exp(-decay*d);
        }
        v+=strength*(Math.min(d*1400,1)*ring+rand()*.18*exp(-d*475)+.13*exp(-d*120)*sin(TAU*560*d));
      }
      return v;
    });
  }
  function duck(c) {
    // A short pulse train through two moving formants imitates a tiny reed.
    const rand=random(8175);
    let p=0,r1=0,r2=0,s1=0,s2=0;
    return render(c,.543,t=>{
      const answer=t>.278,d=answer?t-.278:t;
      const k=d/(answer?.211:.159);
      if(k>=1){s1=s2=r1=r2=p=0; return 0}
      const l=sin(k*Math.PI);
      const f=(answer?342:422)+135*sin(4.55*k-.12)+26*cos(k*8);
      p+=f/SR;
      const voice=2*(p-Math.floor(p)) -1+rand()*.066;
      const osc=sin(TAU*p)*.21;
      const r=voice+1.942*cos(TAU*(1030-214*k)/SR)*r1-.946*r2;
      r2=r1;r1=r;
      const s=voice+1.893*cos(TAU*(1720+250*l-470*k)/SR)*s1-.9*s2;
      s2=s1;s1=s;
      return (answer?.87:1)*limit(k*13)*Math.min(1,3*l)*Math.tanh(osc+.026*r+.046*s);
    });
  }
  function chuckle(c) {
    // Absolute onset, vowel length, peak pitch, landing pitch and emphasis.
    const ha=[[0,.206,214,151,.90],[.24,.219,246,165,1],[.49,.40,220,115,.93]];
    const rand=random(98291);
    // Three parallel vocal tract resonances. A short unvoiced /h/ and the
    // glottal pulses share the same filters as the mouth opens and closes.
    function formant(width){
      const r=exp(-Math.PI*width/SR);
      let y1=0,y2=0,x1=0,x2=0;
      return (x,f)=>{
        const y=(1-r)*(x-x2)+2*r*cos(TAU*f/SR)*y1-r*r*y2;
        y2=y1;y1=y;x2=x1;x1=x;
        return y;
      };
    }
    const throat=formant(147),mouth=formant(186),edge=formant(315);
    let phase=0,jitter=0,shimmer=0,prev=0;
    return render(c,.93,t=>{
      const i=t<.24?0:t<.49?1:2;
      const [start,length,peak,end,weight]=ha[i],d=t-start,k=d/length;
      const rise=limit((d-.023)/.044),fall=limit((1-k)*2.45);
      const open=Math.sqrt(rise*fall),breath=limit(d*67)*(1-limit((k-.81)*3.6));
      const speed=peak-(peak-end)*limit(k)**1.6-55*exp(-d*41)+5*sin(55*t);
      const before=Math.floor(phase);
      phase+=speed*(1+jitter)/SR;
      if(Math.floor(phase)!==before){jitter=.018*rand();shimmer=.085*rand()}
      const p=phase%1;
      // A slowly opening glottis, a fast closure, and a slight alternate-
      // cycle rasp at the end of the long last syllable.
      const pulse=p<.418?.4*sin(Math.PI*p/.418):p<.61?-.871*sin(Math.PI*(p-.418)/.384):0;
      const rasp=(.05+(i===2?.19*k:0))*(before%2?1:-1);
      const air=rand()*breath*(.086+.38*exp(-((d-.029)**2)/.0007)+.12*(1-fall));
      const x=pulse*rise*fall*(1+shimmer+rasp)+air;
      const y=throat(x,492+259*open-38*k)+.77*mouth(x,1005+190*open+32*i)
        +.37*edge(x,2245+169*open)+.16*x;
      prev+=.49*(y-prev);
      return weight*Math.tanh(2.75*prev);
    });
  }
  function fx(c,what) {
    const rand=random(17);
    let noise=0,phase=0;
    if(what==='jump')return render(c,.55,t=>{
      let v=limit(t/.44);phase+=TAU*(290+478*v*v+185*sin(v*4))/SR;
      noise+=(rand()-noise)*.14;
      return (.72*sin(phase)+.15*sin(2*phase)+noise*.64)*sin(v*Math.PI)**.7;
    });
    if(what==='drum')return render(c,.3,t=>
      sin(TAU*(65*t+.86*(1-exp(-112*t))))*exp(-19*t)*limit(t*330));
    if(what==='brush')return render(c,.18,t=>{
      const a=rand(); noise+=.41*(a-noise);return (a-noise)*exp(-34*t)*limit(t*94);
    });
    if(what==='rim')return render(c,.144,t=>{
      noise+=.35*(rand()-noise);
      return (noise*1.3 + .45*sin(1780*t)+.25*sin(3341*t))*exp(-44*t)*limit(t*1200);
    });
    return render(c,.18,t=>{
      const k=(t*28)%1;noise+=.29*(rand()-noise);
      return (noise+sin(4310*t)*.31)*exp(-9*k-15*t)*limit(t*600);
    });
  }

  // Two seamless-tapered runs of wind and spinning spokes.
  function road(c,type) {
    const rand=random(type?9117:3334);
    let low=0,high=0,slow=0;
    return render(c,4,t=>{
      const n=rand();
      low+=(n-low)*.105; high+=(n-high)*.49; slow+=(low-slow)*.017;
      const edge=limit(Math.min(t,4-t)*20);
      if(!type) return (low-slow)*(.58-.17*cos(3.14*t)+.24*sin(6.28*t))*edge;
      const k=(t*23)%1;
      return edge*(high-low)*(.73*exp(-18*k)+.044+.09*exp(-19*((t*46)%1)))*(.84+.16*sin(t*13));
    });
  }
  function room(c) {
    const rate=c.sampleRate,ir=c.createBuffer(2,Math.floor(rate*.82),rate);
    for(let k=0;k<2;k++){
      const rand=random(2934+k*117);
      const a=ir.getChannelData(k);
      let q=0;
      for(let i=0;i<a.length;i++){
        const t=i/rate;
        q+=(rand()-q)*.45;
        a[i]=q*Math.min(1,Math.max(0,t-.009)*110)*exp(-7.8*t)*.056*Math.sqrt(SR/rate);
      }
      for(let [t,v] of [[.027,.34],[.042,-.21],[.074,.12],[.11,-.12]])a[Math.floor((t+k*.008)*rate)]+=v;
    }
    return ir;
  }

  const percussion=['drum','brush','rim','tick'];
  function makeBank(c){
    const b=new Map();
    b.set('bass',pluck(c,41,[[1,.85,1],[2,.48,1.48],[3.01,.22,2],[5.06,.121,3.1],[8.2,.1,4.4]],.177,.086,.9,8));
    b.set('pluck',pluck(c,60,[[1,.76,1],[.997,.19,1.18],[2.004,.236,1.55],[3.02,.131,2.2],[4.1,.094,3.2],[5,.082,4]],.118,.14,.7,43));
    b.set('wood',pluck(c,72,[[1,.81,1],[3.988,.264,3.41],[9.412,.098,4.17],[2,.13,1.64]],.19,.042,1.05,25));
    b.set('chime',pluck(c,81,[[1,.73,1],[1.008,.129,1.2],[2.732,.19,2.4],[5.416,.053,4.6]],.344,.035,1.58,45));
    b.set('pad',reedPad(c));
    for(const type of percussion)b.set(type,fx(c,type));
    b.set('bell',bell(c));b.set('jump',fx(c,'jump'));b.set('quack',duck(c));b.set('laugh',chuckle(c));
    return b;
  }
  class Band {
    constructor(c, muted=false){
      this.c=c; this.bank=makeBank(c);
      const out=this.out=c.createGain();
      out.gain.value=muted?0:.9;
      out.connect(c.destination);
      const sum=c.createGain(), wet=c.createGain(), verb=c.createConvolver();
      sum.connect(out);verb.normalize=false;verb.buffer=room(c);
      wet.gain.value=.235;sum.connect(verb).connect(wet).connect(out);
      this.pan=[-.54,-.29,-.12,.02,.18,.32,.51].map(p=>{
        const b=c.createStereoPanner();b.pan.value=p;b.connect(sum);return b;
      });
      this.road=[0,1].map(k=>{
        const s=c.createBufferSource(),g=c.createGain();s.loop=true;s.buffer=road(c,k);
        g.gain.value=0;s.connect(g).connect(out);
        return [s,g];
      });
    }
    begin(t){
      this.start=t; this.next=0;
      for(const [s] of this.road)s.start(t);
      this.breeze(t,.56);
    }
    breeze(t,v){
      for(let k=0;k<2;k++){
        const [s,g]=this.road[k];
        const vol=k?.047*v:.018+.043*v;
        const r=k?.34+1.31*v:.74+.39*v;
        g.gain.setTargetAtTime(vol,t,.123);s.playbackRate.setTargetAtTime(r,t,.152);
      }
    }
    voice(k,t,level,side=3,pitch=1){
      const c=this.c,s=c.createBufferSource(),v=c.createGain();
      v.gain.value=level;s.buffer=this.bank.get(k);s.playbackRate.value=pitch;
      s.connect(v).connect(this.pan[side]);s.start(t);
    }
    cue(t,kind){
      if(kind==='bell')this.voice('bell',t,.33,4);
      if(kind==='quack')this.voice('quack',t,.203,1);
      if(kind==='jump')this.voice('jump',t,.168,3);
      if(kind==='laugh')this.voice('laugh',t,.247,3);
    }
    measure(i){
      const m=i%16,t=this.start+i*bar, variation=Math.floor(i/16)%3;
      const [root,alt,a,b,d,up,e,f,h]=chords[m];
      const at=n=>t+n*eighth;
      const bass=(n,k,v)=>this.voice('bass',at(k),v,3,hz(n)/hz(41));
      const chime=(n,k,v,s=6)=>this.voice('chime',at(k),v,s,hz(n)/hz(81));
      const wood=(n,k,v,s=2)=>this.voice('wood',at(k),v,s,hz(n)/hz(72));
      const strum=(k,triad,v)=>triad.forEach((n,j)=>this.voice('pluck',at(k)+.009*j,v*(1-.104*j),1,hz(n)/hz(60)));
      const rest=m===7||m===15;
      const lift=m>7&&m<15;
      const quiet=variation===1 && m<4;
      bass(root,0,.294);if(!rest)bass(alt,3,.215);
      if(m%2===1 && !rest)bass(up,5,.112);
      if(!rest){
        strum(1,[a,b,d],.083);
        if(e)strum(3,[e,f,h],.068);
        strum(4,[e||a,f||b,h||d],.078);
      } else strum(.022,[a,b,d],.112);
      if((lift||variation===2) && m!==14){
        [a,b,d].forEach((n,j)=>this.voice('pad',t,.031,j===0?0:6,hz(n)/hz(60)));
      }
      for(const [k,n,l] of tune[m]){
        const strong=k===0||k===3;
        if(!quiet){
          const id='pipe'+n+'_'+l;
          if(!this.bank.has(id))this.bank.set(id,windPipe(this.c,n,l*eighth));
          this.voice(id,at(k),(.134+(strong?.016:0))*(n>=77?.86:1),4);
        }
        if(strong||variation||m===0)wood(quiet?n:n-12,k,quiet?.23:strong?.162:.071);
        if((strong&&m%4===0)||(m===15&&k===0))chime(n+12,k,.062);
      }
      if(m%4===1 || m===7 || m===10){
        wood(d+12,4.5,.083,5);wood(b+12,5,.101,5);chime(a+12,5.5,.055);
      }
      if(m===15){
        chime(69,.2,.063,0);chime(72,.74,.066,2);chime(77,1.32,.078,5);
        chime(84,1.79,.058);wood(65,.07,.19,3);
      }
      if(quiet)return;
      this.voice('drum',t,.121);
      if(!rest){
        this.voice('brush',at(2),.059,6);
        this.voice('rim',at(3),.093,1,.97);
        this.voice('brush',at(5),.067,5,.88);
        if(m%4===2)this.voice('tick',at(5),.066,6);
        if(lift){
          this.voice('brush',at(1),.042,0,1.12);
          this.voice('brush',at(4),.033,0,1.13);
          this.voice('rim',at(3.5),.038,0,1.22);
        }
      }
    }
    plan(until){
      const now=this.c.currentTime;
      // Never dump a backlog of notes after the browser slept in the background.
      if(this.start+this.next*bar<now-.05)this.next=Math.ceil((now-this.start)/bar);
      while(this.start+this.next*bar<until)this.measure(this.next++);
    }
  }
  let live, muted=false, lastRoad=-1, speed=.56;
  const last={bell:-1,quack:-1,jump:-1,laugh:-1};
  function cue(kind){
    if(!live||muted)return;
    const t=live.c.currentTime;
    if(t-last[kind]<(kind==='laugh'?.8:kind==='quack'?.21:.136))return;
    live.cue(t+.008,kind);last[kind]=t;
  }
  window.RideAudio={
    unlock(){
      try{
        if(!live){
          const AC=window.AudioContext||window.webkitAudioContext;
          if(!AC)return;
          const c=new AC({latencyHint:'interactive'});
          live=new Band(c,muted);
          live.begin(c.currentTime+.034);live.plan(c.currentTime+.32);
          setInterval(()=>{if(live.c.state==='running')live.plan(live.c.currentTime+.34)},120);
        }
        if(live.c.state==='suspended')live.c.resume().catch(()=>{});
      }catch(err){console.warn('Audio unavailable',err)}
    },
    mute(s){
      muted=!!s;
      if(live)live.out.gain.setTargetAtTime(muted?0:.9,live.c.currentTime,.022);
    },
    update(speed01,time){
      if(!live||live.c.currentTime-lastRoad<.083)return;
      const v=limit(Number(speed01)||0);
      if(Math.abs(v-speed)>.006||live.c.currentTime-lastRoad>.5){
        lastRoad=live.c.currentTime;speed=v;live.breeze(lastRoad,v);
      }
    },
    bell(){cue('bell')},quack(){cue('quack')},jump(){cue('jump')},laugh(){cue('laugh')},
    async offline(duration,cues=[]){
      const d=Math.max(.1,Number(duration)||24),c=new OfflineAudioContext(2,Math.round(48000*d),48000);
      const stage=new Band(c); stage.begin(.02);
      stage.out.gain.setValueAtTime(.9,Math.max(.02,d-.84));
      stage.out.gain.linearRampToValueAtTime(0,d-.01);
      const span=typeof c.suspend==='function'?4.5:d;
      function plan(from,to){
        stage.plan(to);
        for(const event of cues)if(event.t>=from&&event.t<to)stage.cue(event.t,event.kind);
        for(let t=from;t<to;t+=.25)stage.breeze(t,.52+.15*sin(.82*t)+.083*sin(t*2.14));
      }
      plan(0,Math.min(d,span));
      let gate=d>span+.04?c.suspend(span-.035):null;
      const result=c.startRendering();
      for(let from=span;gate;from+=span){
        await gate;const to=Math.min(d,from+span);
        plan(from,to);
        gate=to<d-.04?c.suspend(to-.035):null;
        await c.resume();
      }
      return result;
    }
  };
})();
