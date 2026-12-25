// 音は その場で合成。BGMは「BGM集♪」の「ゆったり」
const {random,min,max}=Math;
export class Sound{
  constructor(){this.on=true;this.music=true;this.c=null;this.kind='meadow';this.sky='day';this.bt=2;this.n=0;this.last={}}
  start(){if(this.c){if(this.c.state!=='running')this.c.resume?.();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A();this.m=c.createGain();this.m.gain.value=this.on?.85:0;const k=c.createDynamicsCompressor();k.threshold.value=-18;k.ratio.value=6;this.m.connect(k).connect(c.destination);const n=c.sampleRate*2,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const g=c.createGain();g.gain.value=.014;s.connect(f).connect(g).connect(this.m);s.start();this.bgm()}
  bgm(){if(!this.au){const a=this.au=new Audio('https://sorafjah.github.io/bgm/skate/yuttari.mp3');a.loop=true;a.volume=.22;a.preload='auto'}if(this.on&&this.music&&!document.hidden)this.au.play().catch(()=>{});else this.au.pause()}
  setOn(v){this.on=v;if(this.c){this.m.gain.setTargetAtTime(v?.85:0,this.c.currentTime,.05);this.bgm()}}
  setMusic(v){this.music=v;if(this.c)this.bgm()}
  // 同じ音が いっぺんに鳴りすぎないように
  gate(k,ms){const t=performance.now();if(!this.c||!this.on||t-(this.last[k]||0)<ms)return false;this.last[k]=t;return true}
  vol(s){if(!s||!this.cam)return 1;const d=Math.hypot(s.pos.x-this.cam.x,s.pos.y-this.cam.y,s.pos.z-this.cam.z);return min(1,max(.16,6.5/d))}
  noise(t,f,q,g,d,type='bandpass',f2){const c=this.c;if(!c||!this.on)return;const s=c.createBufferSource();s.buffer=this.nb;const F=c.createBiquadFilter();F.type=type;F.Q.value=q;const a=c.currentTime+t;F.frequency.setValueAtTime(f,a);if(f2)F.frequency.exponentialRampToValueAtTime(f2,a+d);const G=c.createGain();G.gain.setValueAtTime(0,a);G.gain.linearRampToValueAtTime(g,a+.004);G.gain.exponentialRampToValueAtTime(.0004,a+d);s.connect(F).connect(G).connect(this.m);s.start(a,random()*1.5,d+.05)}
  tone(t,f0,f1,g,d,type='sine',att=.01){const c=this.c;if(!c||!this.on)return;const o=c.createOscillator(),G=c.createGain(),a=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+d);G.gain.setValueAtTime(0,a);G.gain.linearRampToValueAtTime(g,a+att);G.gain.exponentialRampToValueAtTime(.0004,a+d);o.connect(G).connect(this.m);o.start(a);o.stop(a+d+.03)}
  // めぇ〜：のどの ふるえ＋口の形（m→e）
  baa(vo=1,k=1,s){const c=this.c;if(!c||!this.on||this.n>6||!this.gate('baa',45))return;this.n++;const a=c.currentTime,d=(.62+random()*.35)/Math.pow(vo,.35),f=235*Math.pow(vo,.85)*(1+random()*.06),v=this.vol(s)*k;
    const o=c.createOscillator(),o2=c.createOscillator();o.type='sawtooth';o2.type='square';for(const q of[o,o2]){q.frequency.setValueAtTime(f*.86,a);q.frequency.linearRampToValueAtTime(f*1.10,a+.12);q.frequency.linearRampToValueAtTime(f*1.03,a+d*.6);q.frequency.linearRampToValueAtTime(f*.80,a+d)}
    const l=c.createOscillator(),lg=c.createGain(),tg=c.createGain(),tr=c.createGain();l.type='triangle';l.frequency.value=8.2+random()*2.4;lg.gain.setValueAtTime(0,a);lg.gain.linearRampToValueAtTime(f*.055,a+.18);l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);tr.gain.value=.72;tg.gain.value=.28;l.connect(tg).connect(tr.gain);
    const mix=c.createGain(),sq=c.createGain();sq.gain.value=.25;o.connect(mix);o2.connect(sq).connect(mix);const out=c.createGain(),F=Math.pow(vo,.28);
    for(const[f0,f1,q,g]of[[300,640,5,1],[900,1750,8,.62],[2300,2650,9,.30]]){const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0*F,a);b.frequency.linearRampToValueAtTime(f1*F,a+.11);b.frequency.linearRampToValueAtTime(f1*F*.9,a+d);const w=c.createGain();w.gain.value=g;mix.connect(b).connect(w).connect(tr)}
    out.gain.setValueAtTime(0,a);out.gain.linearRampToValueAtTime(.10*v,a+.05);out.gain.linearRampToValueAtTime(.30*v,a+.14);out.gain.setValueAtTime(.28*v,a+d*.65);out.gain.exponentialRampToValueAtTime(.0005,a+d);tr.connect(out).connect(this.m);for(const q of[o,o2,l]){q.start(a);q.stop(a+d+.02)}o.onended=()=>{this.n--}}
  poff(s,k=.5){if(!this.gate('poff',38))return;const v=min(1,k+.25)*this.vol(s);this.noise(0,520,.7,.20*v,.13,'lowpass',160);this.tone(0,190+random()*50,88,.13*v,.12)}
  thud(k,s){if(!this.gate('thud',60))return;const v=this.vol(s)*k;this.tone(0,140,55,.36*v,.16);this.noise(0,300,.8,.15*v,.12,'lowpass')}
  bonk(s){if(!this.gate('bonk',90))return;const v=this.vol(s);this.tone(0,620,380,.22*v,.09,'triangle');this.tone(.01,310,200,.20*v,.14);this.noise(0,1500,2,.10*v,.04)}
  boing(vo=1,s){if(!this.gate('boing',60))return;const v=this.vol(s),f=250*Math.pow(vo,.7);this.tone(0,f,f*2,.10*v,.12);this.tone(.09,f*2,f*1.3,.06*v,.13)}
  hop(n,s){const S=[0,2,4,7,9,12,9,7],f=523*Math.pow(2,S[n%8]/12),v=this.vol(s);this.tone(0,f,f,.10*max(.5,v),.45,'sine',.005);this.tone(0,f*2,f*2,.035,.3,'sine',.005);this.tone(0,f/2*.9,f/2*1.4,.05*v,.14)}
  sneeze(vo,s){const v=this.vol(s);this.noise(0,2600,.8,.26*v,.20,'bandpass',900);this.tone(0,820*Math.sqrt(vo),330,.13*v,.15,'triangle')}
  snort(s){const v=this.vol(s);for(const t of[0,.16])this.noise(t,900,1.1,.11*v,.11,'bandpass',500)}
  yawn(vo,s){if(!this.gate('yawn',900))return;const f=300*Math.pow(vo,.6),v=this.vol(s);this.tone(.1,f*.9,f*1.4,.04*v,.5,'triangle',.2);this.tone(.58,f*1.4,f*.6,.045*v,.7,'triangle',.05)}
  munch(s){if(!this.gate('munch',70))return;const v=this.vol(s);this.noise(0,1300+random()*900,1.4,.07*v,.055);this.noise(.05,800+random()*500,1.2,.05*v,.06)}
  slip(){if(!this.gate('slip',200))return;this.tone(0,900,260,.06,.6,'sine',.04);this.noise(0,1300,1,.06,.6,'bandpass',450)}
  fall(s){if(!this.gate('fall',160))return;this.tone(0,1150,240,.07,.85,'sine',.03)}
  drop(){this.tone(0,980,420,.05,.22,'sine',.02)}
  rub(){if(!this.gate('rub',55))return;this.noise(0,1900+random()*900,1.2,.032,.10)}
  key(e){if(!this.gate('key',42))return;this.noise(0,2700+random()*900,2,e?.15:.09,.025);this.tone(0,e?210:260,140,.05,.04)}
  sent(){[523,659,784,1047].forEach((f,i)=>this.tone(i*.08,f,f,.07,.3,'triangle'))}
  buzz(){for(let i=0;i<2;i++)this.tone(i*.34,170,166,.10,.28,'square',.01)}
  whistle(){this.tone(0,1500,2300,.10,.16,'sine',.02);this.tone(.17,2300,1700,.10,.26,'sine',.02);this.noise(0,2200,6,.03,.4)}
  bark(){if(!this.gate('bark',160))return;for(const t of[0,.17]){this.tone(t,620,330,.15,.09,'sawtooth',.006);this.noise(t,1300,1,.09,.07)}}
  ui(){this.tone(0,620,880,.05,.09)}
  shutter(){this.noise(0,3200,1,.16,.035);this.noise(.07,2300,1,.13,.05)}
  update(dt){if(!this.c||!this.on)return;if((this.bt-=dt)<0){const g=this.kind==='meadow';if(this.sky==='night'){this.bt=.8+random()*1.5;for(let i=0;i<3;i++)this.tone(i*.055,4200,4150,g?.009:.003,.04)}else if(this.sky==='snow')this.bt=4;else{this.bt=(g?2.2:6)+random()*4;const f=2300+random()*1500,n=2+random()*4|0;for(let i=0;i<n;i++)this.tone(i*.13+random()*.03,f*(1+random()*.12),f*(.82+random()*.4),g?.016:.005,.10,'sine',.015)}}}
}
