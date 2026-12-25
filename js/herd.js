// 群れの頭脳と からだの物理：つられる、ぶつかる、こける、のっかる
import * as T from 'three';
import {pose0,RX,RY,LEG} from './flock.js?v=2';
import {member,PERS} from './cast.js?v=2';
const {sin,cos,PI,max,min,abs,hypot,exp,atan2,random,sqrt}=Math,V3=T.Vector3;
const clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},rr=(a,b)=>a+random()*(b-a);
const G=13;
export const LABEL={graze:'もぐもぐ',stand:'ぼーっ',stare:'じーっ',march:'どこかへ',tag:'ついていく',run:'わわわ',flee:'にげろ〜',gather:'しゅうごう！',eat:'ごはん！',sleep:'すやすや',tip:'ねたまま ごろん',loaf:'ちょこん',faint:'かたまった',flop:'おきられない',butt:'ずつき！',trip:'ずさーっ',wall:'かべに むかって あるく',forget:'なにするんだっけ',binky:'ぴょんぴょん',ride:'せなかが すき',come:'かまって',circle:'ぐるぐる',climb:'たかいところ',king:'いちばん たかい',sit:'おっさん ずわり',bleat:'めぇ〜',sneeze:'は…は…',held:'ぶらーん',count:'とびます',hang:'ひっかかった',happy:'うれしい',off:'あ',fall:'ぴゅー',type:'おしごと',mug:'すっぽり',contra:'ぎゃくへ いく',hurdle:'さくごえ',oshiri:'おしり ついせき',boke:'ぼけーっ',brave:'へいきへいき',plop:'すわりこみ',back:'うしろあるき',roll:'でんぐりがえし',dizzy:'くらくら'};
const BASE={graze:9,stand:5,march:2.2,loaf:1.6,sleep:.8,bleat:1.6,stare:1.2,binky:.35,circle:.12,forget:.7,wall:.35,trip:.35,flop:.3,sit:.45,ride:.75,climb:1,come:.8,hurdle:.6,oshiri:.3,boke:.35,plop:.3,back:.15,roll:.2,butt:.22,sneeze:.3,tip:.12,hopline:.0,faint:.0,type:0};
export class Sheep{
  constructor(h,i){this.h=h;this.id=i;this.m=member(i);this.look=this.m.L;this.name=this.m.name;this.pers=PERS[this.m.p];this.p=pose0();this.P=pose0();this.pos=new V3();this.v=new V3();this.pv=new V3();this.yaw=random()*7;this.r=.37*this.look.size*max(1,(this.look.wool==='shorn'?.8:this.look.woolS)*.98)*(.9+this.look.fat*.12);this.top=(LEG*this.look.leg+RY*1.7*this.look.woolS)*this.look.size;
    Object.assign(this,{bob:0,hdir:1,sq:0,sqv:0,jx:0,jy:0,jz:0,jvx:0,jvy:0,jvz:0,t:random()*50,gait:random()*6,gallop:0,happy:0,earV:0,splay:0,splayT:0,g:false,on:null,rider:null,st:'stand',T:rr(.5,4),s:0,dv:0,hd:this.yaw,ny:0,nyT:1,nyv:0,blink:rr(1,4),reply:0,cool:0,bumpT:0,hop:0,up:null,sup:0,tx:0,tz:0,tgt:null,k:0,held:false,last:'',spd:this.pers.speed*(this.look.size<.75?1.12:1)});this.w=this.weights();
  }
  weights(){const w={...BASE},L=this.pers.like;for(const k in L)w[k]=(w[k]||0)+L[k];return w}
  get busy(){return this.held||this.on||['faint','flop','tip','trip','count','hang','fall','held','ride','off','sneeze','mug','roll','boke','hurdle'].includes(this.st)}
  set(st,T=3,o){if(this.st==='ride'&&st!=='ride')this.dismount();this.st=st;this.T=T;this.s=0;this.k=0;this.tgt=null;if(o)Object.assign(this,o);return this}
  hx=0;hy=0;hz=0;
  dismount(){if(this.on){if(this.on.rider===this)this.on.rider=null;this.on=null}}
  emo(k,t){this.h.fx.emote(this,k,t)}
  say(k=1){this.h.snd.baa(this.m.vo,k,this)}
  jump(vy){if(this.g||this.on){this.v.y=vy;this.g=false;this.sqv+=2.2;return true}}
}
export class Herd{
  constructor(fx,snd){this.fx=fx;this.snd=snd;this.list=[];this.W=null;this.t=0;this.grid=new Map();this.hopL=null;this.food=[];this.dog=null;this.cam=new V3();this.count=null;this.rain=0;this.panic=0}
  add(n=1,drop=true,at){for(let k=0;k<n;k++){const used=new Set(this.list.map(s=>s.id));let i=0;while(used.has(i))i++;const s=new Sheep(this,i),W=this.W;let q=at?[at[0]+rr(-.6,.6),at[1]+rr(-.6,.6)]:W.spawn(this.list.length);q=W.inside(q[0],q[1],.3);const y=W.sup(q[0],q[1],9);s.pos.set(q[0],y+(drop?rr(4.5,6.5):0),q[1]);s.yaw=s.hd=drop?random()*7:rr(-.9,.9);if(drop){s.v.set(rr(-.4,.4),-1,rr(-.4,.4));s.set('fall',4);s.first=true}else{s.g=true;s.set(random()<.6?'graze':'stand',rr(1,6))}this.list.push(s)}}
  remove(n=1){for(let k=0;k<n&&this.list.length>1;k++){const s=this.list.pop();if(s.rider)s.rider.set('stand',1);s.dismount();this.fx.puff(s.pos.x,s.pos.y+.4,s.pos.z,6);for(const o of this.list)if(o.tgt===s)o.set('stand',1)}}
  near(x,z,R){return this.list.filter(s=>hypot(s.pos.x-x,s.pos.z-z)<R)}
  // ---- できごと
  scare(x,z,R=3,k=1,src){for(const s of this.near(x,z,R)){if(s===src||s.busy)continue;if(s.pers.brave){s.set('brave',rr(3,5),{tx:x,tz:z});s.emo('♪');continue}const n=s.pers.nerve*k;if(s.pers.like.faint&&random()<.75){s.set('faint',rr(2.6,5));s.emo('!');continue}if(random()<n*1.1){const a=atan2(s.pos.x-x,s.pos.z-z)+rr(-.5,.5);s.set('run',rr(.9,1.9),{hd:a});s.emo('!');if(random()<.4)s.jump(2.4)}else if(random()<.6){s.earV=1;s.ny=wrap(atan2(x-s.pos.x,z-s.pos.z)-s.yaw)}}}
  whistle(x,z){for(const s of this.list){if(s.busy&&s.st!=='ride')continue;if(s.st==='sleep'&&random()<.4)continue;if(s.st==='plop'&&random()<.75){s.emo('…');continue}if(s.pers===PERS.contra&&random()<.6){s.set('contra',rr(2,4),{hd:atan2(s.pos.x-x,s.pos.z-z)});continue}const o=random()*7,d=sqrt(random())*(.4+sqrt(this.list.length)*.22);s.wait=random()*.6;s.set('gather',rr(5,7),{tx:x+cos(o)*d,tz:z+sin(o)*d})}}
  addFood(x,z){const W=this.W,q=W.inside(x,z,.2);if(this.food.length>=6)this.food[0].left=0;const f=this.fx.food(q[0],W.sup(q[0],q[1],9),q[1]);f.left=1;this.food.push(f);let n=0;const L=[...this.list].sort((a,b)=>hypot(a.pos.x-x,a.pos.z-z)-hypot(b.pos.x-x,b.pos.z-z));for(const s of L){if(s.busy||s.st==='sleep')continue;const d=hypot(s.pos.x-x,s.pos.z-z);if(random()<(s.pers===PERS.glut?1:clamp(1.15-d*.09-n*.018,.08,1))){s.wait=d*.05+random()*.5;s.set('eat',rr(8,13),{tgt:f});n++}}}
  hopLine(s){if(this.hopL&&this.hopL.t>3)return;const a=s.yaw;this.hopL={x:s.pos.x+sin(a)*.25,z:s.pos.z+cos(a)*.25,dx:sin(a),dz:cos(a),t:11,n:0}}
  pick(s){if(s.id<0)return;const w=s.w,W=this.W;let S=0;const c=[];for(const k in w){let v=w[k];if(k===s.last&&k!=='graze')v*=.3;if(W.kind==='desk'&&k==='graze')v*=.45;if(k==='climb'&&!W.climbs.length)v=0;if(k==='type')v=W.kind==='desk'?(this.typers()<3?3.4:0):0;if(this.night&&(k==='sleep'||k==='loaf'))v*=3.2;if(k==='come'&&this.comers()>2)v=0;if(k==='hurdle'&&(this.count||this.hurdlers()>4))v=0;if(k==='hopline'||k==='faint'||k==='tag')v*=k==='tag'?.0:0;S+=v;c.push([k,v])}
    let r=random()*S,k='graze';for(const[a,v]of c){r-=v;if(r<0){k=a;break}}s.last=k;
    const A=this;switch(k){
      case'march':{const q=W.random();s.set('march',rr(6,14),{tx:q[0],tz:q[1]});break}
      case'butt':{const o=this.near(s.pos.x,s.pos.z,4.2).filter(o=>o!==s&&!o.held&&!o.on);if(!o.length)return s.set('stare',2);s.set('butt',7);s.tgt=o[random()*o.length|0];break}
      case'ride':{const o=this.near(s.pos.x,s.pos.z,3.5).filter(o=>o!==s&&!o.rider&&!o.on&&!o.busy&&o.look.size>s.look.size*.8);if(!o.length)return s.set('binky',2);s.set('ride',rr(8,16));s.tgt=o[random()*o.length|0];break}
      case'climb':{const c=W.climbs[random()*W.climbs.length|0];s.set('climb',9);s.tgt=c;break}
      case'wall':{const o=W.solids.filter(o=>o.top>.5);if(!o.length)return s.set('forget',4);const b=o[random()*o.length|0];s.set('wall',9,{tx:b.x,tz:b.z});break}
      case'come':s.set('come',rr(6,9));break;
      case'hurdle':{this.hurdle(s,0);let n=0;for(const o of this.near(s.pos.x,s.pos.z,3.5)){if(n>=3)break;if(o===s||o.busy||!['graze','stand','loaf','stare'].includes(o.st)||o.pers.follow<=0||random()>o.pers.follow*.7)continue;this.hurdle(o,++n*.8)}break}
      case'oshiri':{const o=this.near(s.pos.x,s.pos.z,5).filter(o=>o!==s&&!o.held&&!o.on&&o.st!=='oshiri');if(!o.length)return s.set('stand',2);s.set('oshiri',rr(10,18));s.tgt=o[random()*o.length|0];s.emo('♥');break}
      case'boke':s.set('boke',rr(8,16),{hd:s.yaw});break;case'plop':s.set('plop',rr(7,15));break;case'back':s.set('back',rr(3,5));break;case'roll':this.tumble(s);break;
      case'type':{const q=W.keys();s.set('type',rr(7,14),{tx:q[0],tz:q[1]});break}
      case'forget':{const a=random()*7;s.set('forget',6,{hd:a});break}
      case'circle':s.set('circle',rr(8,16),{dirn:random()<.5?-1:1});break;
      case'sleep':s.set('sleep',rr(10,24));break;case'loaf':s.set('loaf',rr(6,14));break;case'sit':s.set('sit',rr(5,9));break;
      case'tip':s.set('tip',rr(9,14));break;case'flop':s.set('flop',rr(9,15));break;case'trip':s.set('trip',1.9);s.v.x+=sin(s.yaw)*2.2;s.v.z+=cos(s.yaw)*2.2;break;
      case'binky':s.set('binky',rr(2,4));break;case'bleat':s.set('bleat',1.2);break;case'sneeze':s.set('sneeze',2.4);break;case'stare':s.set('stare',rr(3,6));break;
      case'graze':s.set('graze',rr(4,11));break;default:s.set('stand',rr(2,5))}}
  hurdle(s,wait){const J=this.W.jump;s.set('hurdle',12,{ph:0,wait,hdir:(s.pos.x-J.x)*J.dx+(s.pos.z-J.z)*J.dz<0?1:-1})}
  hurdlers(){let n=0;for(const s of this.list)if(s.st==='hurdle')n++;return n}
  tumble(s){s.set('roll',1.5,{turns:random()<.35?2:1});s.emo('!')}
  comers(){let n=0;for(const s of this.list)if(s.st==='come')n++;return n}typers(){let n=0;for(const s of this.list)if(s.st==='type')n++;return n}
  // ---- かぞえる：さくを ひとりずつ とぶ
  startCount(){const J=this.W.jump;this.count={n:0,t:1.2,J,q:[]};for(const s of this.list){s.done=false;if(s.on)s.dismount();if(!s.held)s.set('count',9999,{ph:0,wait:random()*.8})}}
  endCount(){this.count=null;for(const s of this.list)if(s.st==='count'||s.st==='hang')s.set('stand',rr(.5,3))}
  think(s,dt){
    const P=s.P,W=this.W,N=this;s.s+=dt;s.T-=dt;s.dv=0;
    Object.assign(P,{fold:0,pitch:0,roll:0,lift:0,graze:0,neckP:0,neckR:0,reach:0,stiff:0,wig:0,open:0,eye:'open',lid:0,ear:0,tongue:0,puff:0});P.look=null;s.jawOn=0;s.splayT=0;s.rate=7;s.turn=5;let face=true;
    const goto=(x,z,sp,stop=.15)=>{const dx=x-s.pos.x,dz=z-s.pos.z,d=hypot(dx,dz);if(d>stop){s.hd=atan2(dx,dz);s.dv=sp*min(1,d/.5+.25)}return d};
    const end=()=>this.pick(s);const lookAt=(x,y,z)=>{const a=wrap(atan2(x-s.pos.x,z-s.pos.z)-s.yaw);s.ny=clamp(a,-1.1,1.1);s.nyT=.4;P.neckP=clamp(-atan2(y-s.hy,hypot(x-s.pos.x,z-s.pos.z))*.8,-.75,.4);return a};
    if(s.wait>0&&['gather','eat','count','hurdle'].includes(s.st)){s.wait-=dt;P.ear=.3;return}
    switch(s.st){
      case'graze':{P.graze=1;P.pitch=.10;s.jawOn=1;if(sin(s.t*.55+s.id*2)>.72){s.dv=.22*s.spd;P.graze=.92}if(s.nyT<0){s.ny=rr(-.4,.4);s.nyT=rr(.7,2)}if(random()<dt*.10){s.hd+=rr(-1.2,1.2)}if(W.kind==='desk'&&s.s>1&&random()<dt*.25){s.emo('?');s.T=0}if(s.T<0)end();break}
      case'stand':P.neckP=-.05;s.jawOn=.7;if(s.T<0)end();break;
      case'stare':{const a=lookAt(this.cam.x,this.cam.y,this.cam.z);if(abs(a)>.9)s.hd=s.yaw+a*.6;s.jawOn=s.s%5<3?1.2:0;P.neckR=sin(s.s*.8+s.id)*.22;P.look=[0,0];if(s.T<0)end();break}
      case'march':{if((s.rc=(s.rc??.5)-dt)<0){s.rc=.6;const c=s.chain=(s.chain||[]).filter(o=>o.st==='tag'&&N.list.includes(o));if(c.length<14)for(const o of N.near(s.pos.x,s.pos.z,2.6)){if(o===s||o.busy||!['graze','stand','loaf','stare'].includes(o.st)||o.pers.follow<=0)continue;if(random()<o.pers.follow*.30){o.set('tag',rr(12,26));o.tgt=c[c.length-1]||s;c.push(o);if(random()<.25)o.emo('!')}}}const d=goto(s.tx,s.tz,1.05*s.spd);P.neckP=-.12;P.ear=.15;const b=s.pers.like.march>5;if(b)P.neckP=-.22;if(s.w.hopline>0&&s.s>1&&random()<dt*.22*(s.w.hopline/3)){N.hopLine(s)}if(d<.4||s.T<0){if(b&&s.T>0&&random()<.6){const q=W.random();s.tx=q[0];s.tz=q[1]}else{if(b&&random()<.5)s.emo('?');s.set('stand',rr(1.5,3))}}break}
      case'tag':{const o=s.tgt;if(!o||s.T<0||!N.list.includes(o)||o.held||o.on){s.set('stand',1);break}const bk=.42*o.look.size+.40*s.look.size,x=o.pos.x-sin(o.yaw)*bk,z=o.pos.z-cos(o.yaw)*bk,d=goto(x,z,min(2.6,.75+hypot(o.v.x,o.v.z)+(hypot(x-s.pos.x,z-s.pos.z)-.3)*.9),.22);if(d<.3){s.hd=o.yaw}if(o.dv<.05){s.k+=dt;if(s.k>2.2){s.emo('?');s.set('stand',rr(1,3))}}else s.k=0;P.neckP=.08;break}
      case'contra':case'run':{s.dv=(s.st==='run'?3.1:1.3)*s.spd;s.turn=9;P.ear=s.st==='run'?.5:0;P.eye=s.st==='run'?'wide':'open';P.neckP=-.15;const q=W.inside(s.pos.x+sin(s.hd)*.8,s.pos.z+cos(s.hd)*.8,.3);if(hypot(q[0]-s.pos.x-sin(s.hd)*.8,q[1]-s.pos.z-cos(s.hd)*.8)>.15&&!(s.wild))s.hd+=dt*7*(s.id&1?1:-1);if(s.T<0){s.wild=false;s.set('stand',rr(.6,2))}break}
      case'flee':{s.turn=9;const D=this.dog;if(!D){s.set('stand',1);break}const dx=s.pos.x-D.pos.x,dz=s.pos.z-D.pos.z,d=hypot(dx,dz)||.1,R=3.3;if(d>R+.8&&s.s>.5){s.set('stand',rr(.3,1.6));break}const k=clamp(1.25-d/R,0,1);let ax=dx/d*k*2.2+(s.ax||0)*.55+(s.cxn||0)*.35,az=dz/d*k*2.2+(s.az||0)*.55+(s.czn||0)*.35;const q=W.inside(s.pos.x+ax*.6,s.pos.z+az*.6,.45);ax+=(q[0]-s.pos.x-ax*.6)*5;az+=(q[1]-s.pos.z-az*.6)*5;s.hd=atan2(ax,az);s.dv=(1.1+2.9*k)*max(.75,s.spd);P.eye=d<1.4?'wide':'open';P.ear=.4;if(random()<dt*.25&&d<2)s.jump(2.6);break}
      case'gather':{const d=goto(s.tx,s.tz,2.7*(s.pers.slow?s.spd:max(.8,s.spd)),.3);s.turn=8;P.ear=.4;if(d<.7||s.T<0){s.st='gather2';s.T=rr(1.5,3.5);if(random()<.3)s.reply=rr(.1,.8)}break}
      case'gather2':lookAt(this.cam.x,this.cam.y,this.cam.z);if(s.T<0)end();break;
      case'eat':{const f=s.tgt;if(!f||f.left<=0||s.T<0){s.set('stand',rr(.6,2));if(random()<.35){s.happy=1.4;s.emo('♪')}break}const d=hypot(f.x-s.pos.x,f.z-s.pos.z);if(d>.62+s.look.size*.1){goto(f.x,f.z,2.5*(s.pers.slow?s.spd:max(.7,s.spd)),.1);s.turn=8;P.ear=.35;if(s.s>4&&s.sl<.3)s.k+=dt;if(s.k>3){if(random()<.5&&s.look.size<1.1){s.k=0;s.jump(3.4);s.v.x+=sin(s.hd)*1.5;s.v.z+=cos(s.hd)*1.5}else{s.k=0;s.T-=2}}}else{s.hd=atan2(f.x-s.pos.x,f.z-s.pos.z);P.graze=.95;P.pitch=.1;s.jawOn=1.8;f.left-=dt*.035;s.happy=max(s.happy,.1);if(random()<dt*1.4)N.snd.munch(s)}break}
      case'sleep':P.fold=1;P.neckP=.30;P.reach=-.35;P.eye=s.s>.8?'sleep':'open';P.lid=.6;P.neckR=.16*(s.id&1?1:-1);s.sleepy=1;if(random()<dt*.4)s.emo('z');if(s.s<.1&&random()<.5)N.snd.yawn(s.m.vo,s);if(s.T<0){s.set('stand',2);s.emo('?')}break;
      case'loaf':P.fold=1;s.jawOn=.8;P.lid=.25;if(s.T<0)end();break;
      case'tip':{P.eye='sleep';if(s.s<3.4){P.neckP=.25+sin(s.s*2.2)*.12*s.s*.4;P.roll=sin(s.s*2.1)*.07*s.s;if(s.s>1&&random()<dt)s.emo('z')}else{s.rate=9;P.roll=PI/2*(s.id&1?1:-1);P.stiff=.7;P.lift=-.10*s.look.woolS;if(s.k<1){s.k=1;s.sqv-=2.5;N.snd.thud(.5,s)}if(random()<dt*.5)s.emo('z')}if(s.T<0){s.jump(2.4);s.emo('!');s.set('stand',2)}break}
      case'faint':{P.eye='wide';P.stiff=1;s.rate=26;if(s.s>.38){s.rate=11;P.roll=PI/2*(s.id&1?1:-1);P.lift=-.10;if(s.k<1&&s.s>.6){s.k=1;s.sqv-=3;N.snd.thud(.7,s);N.fx.puff(s.pos.x,s.pos.y+.1,s.pos.z,4)}}if(s.T<0){s.jump(2.2);s.set('stand',2);s.emo('?')}break}
      case'flop':{s.rate=6;P.roll=PI*(s.id&1?1:-1);P.wig=s.s%3.2<2.2?1:.15;P.eye=s.s%3.2<2.2?'wide':'open';P.open=s.s%3.2<.8?.7:0;P.lift=-.02;P.neckP=-.2;if(s.k<1&&s.s>.4){s.k=1;s.emo('…');N.snd.thud(.5,s);s.say(.7)}if(s.T<0)N.help(s);break}
      case'trip':{s.rate=12;if(s.s<1.15){P.pitch=.62;s.splayT=1;P.lift=-.10;P.eye='tight';if(s.k<1){s.k=1;N.snd.slip();s.emo('!')}if(random()<dt*14)N.fx.puff(s.pos.x,s.pos.y+.08,s.pos.z,1)}else{P.eye='open';P.neckP=-.1}if(s.T<0){if(random()<.18)s.set('flop',rr(5,9));else end()}break}
      case'dizzy':P.neckR=sin(s.s*6)*.3;P.neckP=cos(s.s*6)*.15;P.eye='tight';if(s.k<1){s.k=1;s.emo('★')}if(s.T<0)end();break;
      case'wall':{const d=goto(s.tx,s.tz,.95,.05);if(s.wallT>0){s.k+=dt;P.neckP=.18;P.reach=-.3;P.eye='open';if(s.k>3.6){s.emo('?');s.hd=s.yaw+2.4;s.set('march',4);const q=W.random();s.tx=q[0];s.tz=q[1]}}if(s.T<0)end();break}
      case'forget':if(s.s<2.2){s.dv=1.25*s.spd;P.neckP=-.15}else{if(s.k<1){s.k=1;s.sqv+=1.5;s.emo('?')}P.neckR=.35*sin(s.s*1.3);if(s.nyT<0){s.ny=s.ny>0?-.8:.8;s.nyT=.9}}if(s.T<0)end();break;
      case'binky':{P.eye='happy';if(s.g){s.k-=dt;if(s.k<=0){s.k=rr(.05,.35);s.jump(rr(2.8,4.2));s.spinT=(random()<.5?-1:1)*rr(1,3.2);s.hd+=rr(-1.2,1.2);s.v.x+=sin(s.hd)*rr(.3,1.4);s.v.z+=cos(s.hd)*rr(.3,1.4);N.snd.boing(s.m.vo,s);if(s.w.hopline>4&&random()<.12)N.hopLine(s)}}if(s.T<0&&s.g)end();break}
      case'butt':{const o=s.tgt;if(!o||!N.list.includes(o)||s.T<0){s.set('stand',1);break}const dx=o.pos.x-s.pos.x,dz=o.pos.z-s.pos.z,d=hypot(dx,dz);if(s.k===0){s.hd=atan2(dx,dz);P.neckP=.4;if(d<2.3&&s.s<2){s.dv=-.9}else if(s.s>1){s.k=1;s.s=0}}else if(s.k===1){P.neckP=.55;s.hd=atan2(dx,dz);s.dv=.01;s.gait+=dt*16;P.legsX=.8;P.pitch=.12;if(random()<dt*8)N.fx.puff(s.pos.x,s.pos.y+.06,s.pos.z,1);if(s.s>.9){s.k=2;s.s=0;s.ah=atan2(dx,dz)+(random()<.45?rr(-.5,.5):0);N.snd.snort(s)}}else{s.hd=s.ah;s.turn=14;s.dv=4.6;P.neckP=.55;P.pitch=.1;if(s.s>1.05){s.set('trip',1.9)}}break}
      case'ride':{if(s.on)break;const o=s.tgt;if(!o||o.rider||o.on||o.held||s.T<2||!N.list.includes(o)){s.set('stand',1);break}const d=hypot(o.pos.x-s.pos.x,o.pos.z-s.pos.z);if(d>1.05*o.look.size+.25)goto(o.pos.x,o.pos.z,1.7);else if(s.g){s.hd=atan2(o.pos.x-s.pos.x,o.pos.z-s.pos.z);P.pitch=-.15;s.k+=dt;if(s.k>.45){s.k=0;const hy=o.top+.35,vy=sqrt(2*G*hy),tt=(vy+sqrt(max(0,vy*vy-2*G*o.top)))/G;s.jump(vy);s.v.x=(o.pos.x+o.v.x*tt-s.pos.x)/tt;s.v.z=(o.pos.z+o.v.z*tt-s.pos.z)/tt;s.leap=o;N.snd.boing(s.m.vo,s)}}break}
      case'come':{const c=W.front(this.cam),d=hypot(c[0]-s.pos.x,c[1]-s.pos.z);if(s.k<1&&d>.45&&s.s<4.5){goto(c[0]+sin(s.id)*.5,c[1]+cos(s.id)*.2,1.8,.3);if(d<.75)s.k=1}else{s.k=1;s.hd=atan2(this.cam.x-s.pos.x,this.cam.z-s.pos.z);lookAt(this.cam.x,this.cam.y,this.cam.z);P.eye=s.s%4>2.2?'happy':'open';s.happy=max(s.happy,.2);if(!s.said&&s.s>1){s.said=1;s.reply=.01}P.neckR=sin(s.s*3)*.18}if(s.T<0){s.said=0;s.emo('♥');end()}break}
      case'circle':s.dv=1.35*s.spd;s.hd=s.yaw+s.dirn*.62;s.turn=3;P.neckR=-s.dirn*.15;if(s.T<0){if(random()<.6)s.set('dizzy',2.4);else end()}break;
      case'climb':{const c=s.tgt;if(!c||s.T<0){s.set('stand',1);break}if(s.pos.y>c.top-.2+c.y0&&hypot(c.x-s.pos.x,c.z-s.pos.z)<c.r+.2){s.set('king',rr(5,11));s.emo('♪');break}const d=hypot(c.x-s.pos.x,c.z-s.pos.z);if(d>c.r+.95)goto(c.x,c.z,1.6);else if(s.g){s.hd=atan2(c.x-s.pos.x,c.z-s.pos.z);P.pitch=-.12;s.k+=dt;if(s.k>.4){s.k=-.3;const H=c.top+c.y0-s.pos.y,vy=sqrt(2*G*(H+.45)),tt=(vy+sqrt(max(0,vy*vy-2*G*H)))/G,q=random()<.8?1:.62;s.noSol=q===1?tt*.75:0;s.jump(vy*(q<1?.85:1));s.v.x=(c.x+rr(-.2,.2)-s.pos.x)/tt*q;s.v.z=(c.z+rr(-.2,.2)-s.pos.z)/tt*q;N.snd.boing(s.m.vo,s)}}break}
      case'king':P.neckP=-.25;P.ear=.2;if(s.s%6<.02)s.reply=.01;if(s.nyT<0){s.ny=rr(-.9,.9);s.nyT=rr(1,2)}if(s.T<0)end();break;
      case'sit':P.pitch=-1.12;P.lift=.10*s.look.size;P.neckP=1.02;s.splayT=0;P.sitL=1;P.lid=.35;s.jawOn=1;s.rate=5;if(s.T<0)end();break;
      case'bleat':P.neckP=-.42;P.open=s.s>.15&&s.s<.95?.75+.25*sin(s.s*38):0;P.ear=.2;if(s.k<1&&s.s>.12){s.k=1;s.say();const A=N.near(s.pos.x,s.pos.z,4.5),pr=min(.22,(s.echo?.45:1.1)/max(1,A.length));for(const o of A)if(o!==s&&!o.busy&&o.st!=='sleep'&&o.reply<=0&&N.t-(o.lastB||-99)>9&&random()<pr*(o.pers.like.bleat?2.5:1)){o.reply=rr(.5,1.9);o.echo=true}s.lastB=N.t;s.echo=false}if(s.T<0)end();break;
      case'sneeze':if(s.s<1.5){P.neckP=-.12-.38*s.s/1.5;P.eye='tight';P.puff=.5*s.s/1.5;P.open=.3*s.s;if(s.k<1){s.k=1;s.emo('…')}}else{if(s.k<2){s.k=2;P.puff=2.6;s.p.puff=2.6;N.snd.sneeze(s.m.vo,s);s.v.x-=sin(s.yaw)*2.2;s.v.z-=cos(s.yaw)*2.2;s.v.y=1.8;s.g=false;N.fx.fluff(s.hx,s.hy,s.hz,9,s.look.cW);N.scare(s.pos.x,s.pos.z,1.9,.7,s)}P.neckP=.5;P.eye=s.s<1.9?'tight':'open';P.puff=s.s<2?1.2:.2}if(s.T<0)end();break;
      case'type':{const d=hypot(s.tx-s.pos.x,s.tz-s.pos.z);if(d>.3)goto(s.tx,s.tz,1.0,.12);else{const q=W.keys();s.tx=q[0];s.tz=q[1]}P.neckP=.15;if(s.T<0){if(random()<.4){s.emo('♪')}end()}break}
      case'fall':P.wig=1;P.eye='wide';P.open=.6;P.ear=1;s.spinY=(s.spinY||rr(-3,3));s.yaw+=s.spinY*dt;s.hd=s.yaw;if(s.g){s.spinY=0;const r=random();if(r<.16)s.set('flop',rr(4,8));else if(r<.30)s.set('dizzy',1.8);else s.set('stand',rr(.4,1.8))}break;
      case'off':s.dv=1;s.hd=s.oh;P.eye='open';if(s.T<0)s.set('stand',1);break;
      case'happy':P.eye='happy';s.happy=1;P.neckP=-.15;P.neckR=sin(s.s*9)*.16;if(s.T<0)end();break;
      case'hang':P.wig=1;P.eye=s.s%2<1?'wide':'open';P.lift=-.16;s.splayT=.0;if(s.k<1){s.k=1;s.say(.8);s.emo('…')}if(s.T<0){const J=W.jump;const hk=N.count?1:s.hdir;s.v.set(J.dx*1.5*hk,2.4,J.dz*1.5*hk);s.g=false;s.noFence=.8;s.set(N.count?'count':'trip',N.count?9999:1.5,{ph:3})}break;
      case'count':{const C=N.count;if(!C){s.set('stand',1);break}const J=C.J,L=(a,b)=>[J.x+J.dx*a+J.dz*b,J.z+J.dz*a-J.dx*b];
        if(s.ph===0){const i=C.q.indexOf(s);if(i<0)C.q.push(s);const k=C.q.indexOf(s),q=W.inside(...L(-2.6-(k/3|0)*.8,(k%3)*.8-.2),.3);const d=goto(q[0],q[1],1.9*max(.8,s.spd),.25);if(d<.3){s.hd=atan2(J.dx,J.dz);s.dv=0;if(k>2&&sin(s.t+s.id)>.6)P.graze=1}}
        else if(s.ph===1){const q=L(-1.45,0),d=goto(q[0],q[1],2.6,.12);s.turn=10;if(d<.35||s.s>3){s.ph=2;s.s=0;s.oops=random()<(s.pers===PERS.clumsy?.4:s.pers===PERS.hop?0:.10)}}
        else if(s.ph===2){const q=L(3,0);s.hd=atan2(J.dx,J.dz);s.dv=3.0;s.turn=14;P.neckP=-.1;const a=(s.pos.x-J.x)*J.dx+(s.pos.z-J.z)*J.dz;if(a>-.92&&s.g&&s.k<1){s.k=1;s.jump(s.oops?3.35:4.75);s.v.x=J.dx*2.9;s.v.z=J.dz*2.9;s.noFence=s.oops?0:1.1;N.snd.hop(C.n,s);P.eye='happy'}if(a>.35||(s.s>2.6)){if(!s.done){s.done=true;C.n++;N.onCount&&N.onCount(C.n,s)}s.ph=3;s.s=0}if(!s.g)P.eye='happy'}
        else{const b=(s.id%4)*.45,q=W.inside(...(s.s<2.2?L(3.3,b+.3):L(-.3,2.5+b)),.35),d=goto(q[0],q[1],1.35,.4);if(s.s>5||(s.s>2.2&&d<.6)){s.ph=0;s.done=false}}break}
      case'hurdle':{const J=W.jump,dx=J.dx*s.hdir,dz=J.dz*s.hdir;if(s.ph===0){const q=[J.x-dx*1.45,J.z-dz*1.45],d=goto(q[0],q[1],2.2*s.spd,.12);if(d<.35){s.ph=1;s.s=0;s.k=0;s.oops=!s.pers.brave&&random()<(s.pers===PERS.clumsy?.55:.2)}else if(s.T<0)s.set('stand',1)}
        else{s.hd=atan2(dx,dz);s.dv=3.0;s.turn=14;P.neckP=-.1;const a=(s.pos.x-J.x)*dx+(s.pos.z-J.z)*dz;if(a>-.92&&s.g&&s.k<1){s.k=1;s.jump(s.oops?3.35:4.75);s.v.x=dx*2.9;s.v.z=dz*2.9;s.noFence=s.oops?0:1.1;N.snd.boing(s.m.vo,s)}if(!s.g)P.eye='happy';if(s.g&&(a>.8||s.s>2.4)){s.emo('♪');s.set('happy',1.4)}}break}
      case'oshiri':{const o=s.tgt;if(!o||s.T<0||!N.list.includes(o)||o.held||o.on){s.set('stand',1);break}const bk=.38*o.look.size*o.look.woolS+.34*s.look.size,x=o.pos.x-sin(o.yaw)*bk,z=o.pos.z-cos(o.yaw)*bk,d=goto(x,z,min(2.4,.6+hypot(o.v.x,o.v.z)+hypot(x-s.pos.x,z-s.pos.z)),.12);s.turn=8;P.neckP=.3;P.reach=.6;if(d<.35){s.hd=atan2(o.pos.x-s.pos.x,o.pos.z-s.pos.z);s.k+=dt;s.jawOn=1.4;if(s.k>1.3){s.k=0;s.emo('♥');if(!o.busy&&random()<.75){o.emo('!');const q=W.random();o.set('march',rr(4,8),{tx:q[0],tz:q[1]})}}}break}
      case'boke':P.neckP=-.18;P.neckR=.3*(s.id&1?1:-1)+sin(s.t*.5)*.08;P.tongue=1;P.lid=.3;P.look=[.1,.8];s.ny=.25*sin(s.t*.3+s.id);s.nyT=1;s.rate=3;if(s.s>4&&s.k<1){s.k=1;s.emo('…')}if(s.T<0){s.emo('?');end()}break;
      case'brave':{const D=N.dog,x=D?D.pos.x:s.tx,z=D?D.pos.z:s.tz,d=goto(x,z,1.5*s.spd,.85);s.turn=7;P.neckP=d<1.3?.3:-.1;if(d<1.3){s.hd=atan2(x-s.pos.x,z-s.pos.z);s.k-=dt;if(s.k<=0){s.k=rr(1.2,2.4);s.emo('♪');N.snd.snort(s);s.jump(2.3)}}if(s.T<0)end();break}
      case'plop':P.fold=1;P.lid=.45;s.jawOn=.6;if(s.s<.3&&s.k<1){s.k=1;s.sqv-=2;s.emo('…')}if(s.shake>0){s.shake-=dt;s.ny=sin(s.t*14)*.7;s.nyT=.3}if(s.T<0)end();break;
      case'back':s.dv=-.75;P.neckP=-.1;P.eye=s.s%2.4>1.6?'happy':'open';if(s.T<0)end();break;
      case'roll':{const D=1.15,u=min(1,s.s/D),a=u*2*PI*s.turns;if(u<1){P.pitch=a;s.p.pitch=a;P.lift=abs(sin(a))*.14;s.dv=1.5*s.turns;P.eye='tight';if(random()<dt*16)N.fx.puff(s.pos.x,s.pos.y+.08,s.pos.z,1)}else{if(s.k<1){s.k=1;s.p.pitch=0;s.sqv-=2.5;N.snd.thud(.6,s)}if(s.T<0){const r=random();if(r<.5)s.set('flop',rr(5,9));else if(r<.75)s.set('dizzy',2);else{s.set('stand',2);s.emo('?')}}}break}
      case'mug':P.fold=.6;P.pitch=-.95;P.neckP=.42;P.lid=.15;P.eye=s.s%7>4?'happy':'open';if(s.nyT<0){s.ny=rr(-.6,.6);s.nyT=rr(1,3)}if(s.T<0){s.pin=null;W.mug.who=null;s.v.set(rr(-1.6,-.6),5.2,2.4);s.g=false;s.hd=s.yaw=rr(-.6,.3);s.set('stand',1.5);s.emo('♪');N.snd.boing(s.m.vo,s)}break;
      case'held':P.wig=.55;P.pitch=-.30;P.neckP=.1;P.ear=.4;P.eye=s.s<.5?'wide':'open';break;
    }
    if(s.g&&!s.on){if(s.pers.like.plop>5&&['march','tag','gather','eat'].includes(s.st)&&s.s>1&&random()<dt*.12)s.set('plop',rr(6,11));else if(s.st==='run'&&random()<dt*.09)N.tumble(s)}
    // もちぬしを はなれた ひとこと
    if(s.reply>0&&(s.reply-=dt)<=0&&!s.busy&&!['sleep','bleat','butt','count'].includes(s.st)){s.keep=[s.st,s.T];s.set('bleat',1.15)}
    // つられる
    if(['graze','stand','loaf','stare'].includes(s.st)&&s.s>.7&&s.nb){const o=s.nb;if((o.st==='march'||o.st==='tag'||o.st==='circle')&&o.sl>.4&&o.tgt!==s){const f=s.pers.follow;if(f>0&&random()<f*dt*.55){s.set('tag',rr(7,20));s.tgt=o}else if(f<0&&random()<dt*.6){s.set('contra',rr(1.5,3),{hd:o.yaw+PI})}}
      if(o.st==='sleep'&&random()<dt*.012*(N.night?4:1))s.set('sleep',rr(8,18))}
  }
  help(s){s.emo('♪');s.v.y=3.2;s.g=false;s.happy=2;s.sqv+=2;s.set('happy',2.2);this.snd.boing(s.m.vo,s)}
  poke(s){this.snd.poff(s);s.sqv-=2.4;if(s.st==='flop')return this.help(s);if(s.st==='faint'||s.st==='tip'){s.T=0;return}if(s.st==='sleep'||s.st==='boke'){s.set('stand',2.5);s.emo('?');return}if(s.st==='plop'){s.shake=1.2;s.say(.7);return}if(s.held||s.on){s.reply=.01;s.say();return}if(s.pers.like.faint&&random()<.5){s.emo('!');s.set('faint',3);return}if(s.st==='count')return s.say();s.set('bleat',1.15);s.jump(2.1)}
  update(dt){
    this.t+=dt;const L=this.list,W=this.W;if(this.hopL&&(this.hopL.t-=dt)<0)this.hopL=null;
    // かぞえる：つぎの子を おくりだす
    const C=this.count;if(C&&(C.t-=dt)<0&&C.q.length){const s=C.q.shift();if(L.includes(s)&&s.st==='count'){s.ph=1;s.s=0;s.k=0;C.t=1.55}else C.t=.1}
    for(const s of L){s.t+=dt;if(s.nyT!==undefined)s.nyT-=dt;this.think(s,dt)}
    const n=dt>.022?2:1;for(let i=0;i<n;i++)this.phys(dt/n);
    for(const s of L)this.pose(s,dt)}
  phys(dt){const L=this.list,W=this.W,g=this.grid;g.clear();
    for(const s of L){if(s.held)continue;if(s.pin){const k=1-exp(-dt*14);s.pos.x+=(s.pin[0]-s.pos.x)*k;s.pos.y+=(s.pin[1]-s.pos.y)*k;s.pos.z+=(s.pin[2]-s.pos.z)*k;s.v.set(0,0,0);s.g=true;s.hd=s.pin[3];continue}if(s.on){const o=s.on;if(!L.includes(o)||o.held&&!o.on&&false){s.set('stand',1);continue}const lv=s.lv||1,x=o.pos.x-sin(o.yaw)*.05,z=o.pos.z-cos(o.yaw)*.05,y=o.pos.y+(o.top*(1-.32*o.p.fold)+o.sq*.3)*.97-.03;const k=1-exp(-dt*26);s.pos.x+=(x+sin(s.t*2.1)*.03*lv-s.pos.x)*k;s.pos.z+=(z-s.pos.z)*k;s.pos.y+=(y-s.pos.y)*(1-exp(-dt*34));s.v.copy(o.v);s.hd=o.yaw+(s.ry||0);s.g=true;s.T-=dt*0;if((s.T<0&&s.st==='ride')||abs(o.p.roll)>1||(o.sl>3.6&&random()<dt*1.5)){s.set('stand',1);s.g=false;s.v.set(rr(-1,1),2.6,rr(-1,1));s.noPair=.35}continue}
      const f=s.g?(s.st==='trip'||s.st==='flop'||s.st==='faint'?2.2:9):.35,ax=s.st==='butt'&&s.dv<0;const dx=sin(ax?s.hd:s.yaw)*s.dv,dz=cos(ax?s.hd:s.yaw)*s.dv,k=1-exp(-dt*f);if(s.g||s.dv>0){s.v.x+=(dx-s.v.x)*k*(s.g?1:.0);s.v.z+=(dz-s.v.z)*k*(s.g?1:.0)}
      const px=s.pos.x,pz=s.pos.z;s.v.y-=G*dt;s.pos.addScaledVector(s.v,dt);
      if(s.noFence>0)s.noFence-=dt;if(s.noPair>0)s.noPair-=dt;if(s.noSol>0)s.noSol-=dt;s.wallT=max(0,(s.wallT||0)-dt);
      // ものに あたる
      for(const o of W.solids){if(o.fence&&s.noFence>0||s.noSol>0&&!s.g&&o.top<2)continue;const top=o.top+(o.y0||0);if(s.pos.y>=top-.13||s.pos.y+s.top<(o.bot||-9))continue;const ex=s.pos.x-o.x,ez=s.pos.z-o.z,R=s.r*.92;if(abs(ex)>o.br+R||abs(ez)>o.br+R)continue;let nx,nz,pen;if(o.r){const d=hypot(ex,ez)||.01;pen=o.r+R-d;nx=ex/d;nz=ez/d}else{const c=o.c,q=o.s,lx=ex*c-ez*q,lz=ex*q+ez*c,cx=clamp(lx,-o.hw,o.hw),cz=clamp(lz,-o.hd,o.hd);let ux=lx-cx,uz=lz-cz,d=hypot(ux,uz);if(d<1e-4){const a=o.hw-abs(lx),b=o.hd-abs(lz);if(a<b){ux=Math.sign(lx)||1;uz=0;pen=a+R}else{ux=0;uz=Math.sign(lz)||1;pen=b+R}}else{pen=R-d;ux/=d;uz/=d}nx=ux*c+uz*q;nz=-ux*q+uz*c}
        if(pen>0){const vn=s.v.x*nx+s.v.z*nz;s.pos.x+=nx*pen;s.pos.z+=nz*pen;if(vn<0){s.v.x-=nx*vn*(vn<-2?1.5:1);s.v.z-=nz*vn*(vn<-2?1.5:1);s.wallT=.25;s.wn=[nx,nz];if(vn<-2&&s.bumpT<=0){s.bumpT=1;this.fx.star(s.hx,s.hy+.1,s.hz);this.snd.bonk(s);s.sqv-=2;if(!s.busy||s.st==='trip')s.set('dizzy',2)}else if(vn<-.5&&!['wall','butt','count','hurdle','roll'].includes(s.st)&&s.g){s.hd=atan2(nx+nz*(s.id&1?1.6:-1.6),nz-nx*(s.id&1?1.6:-1.6));s.yaw+=wrap(s.hd-s.yaw)*.1;if(s.st==='march'||s.st==='tag')s.T-=.4}}}}
      // 場所の はし
      if(W.kind==='desk'){const m=.42;if(s.g&&!s.wild&&s.st!=='off'){const q=W.inside(s.pos.x,s.pos.z,m);const ox=q[0]-s.pos.x,oz=q[1]-s.pos.z,od=hypot(ox,oz);if(od>.001){if(s.st==='flee'||s.st==='run'||this.list.length>90){s.v.x+=ox*dt*20;s.v.z+=oz*dt*20}else{s.pos.x+=ox*min(1,dt*6);s.pos.z+=oz*min(1,dt*6);if(!['trip','flop','faint','tip'].includes(s.st))s.hd=atan2(ox,oz)}}}}
      else{const q=W.inside(s.pos.x,s.pos.z,0),ox=q[0]-s.pos.x,oz=q[1]-s.pos.z;if(abs(ox)+abs(oz)>.001){s.pos.x+=ox*min(1,dt*8);s.pos.z+=oz*min(1,dt*8);s.hd=atan2(ox,oz)}}
      // じめん
      const h=W.sup(s.pos.x,s.pos.z,s.pos.y+.14);s.sup=h;
      if(s.pos.y<=h){const im=-s.v.y;s.pos.y=h;if(im>1.4){s.v.y=im*(s.st==='fall'?.46:.26);s.sqv-=im*1.15;s.g=s.v.y<1.1;if(s.g)s.v.y=0;if(im>2.6){this.snd.poff(s,im*.12);if(im>4)this.fx.puff(s.pos.x,h+.05,s.pos.z,3)}if(W.land)W.land(s,im)}else{s.v.y=0;if(!s.g&&W.land&&im>.6)W.land(s,im);s.g=true}
        if(W.mug&&!W.mug.who&&h>1.45&&hypot(s.pos.x-W.mug.x,s.pos.z-W.mug.z)<.55&&s.look.size<1.13&&s.look.woolS<1.3){W.mug.who=s;s.set('mug',rr(12,22));s.pin=[W.mug.x,.70,W.mug.z,rr(-.4,.4)];s.v.set(0,0,0);s.emo('♪');this.snd.poff(s,.8)}
        if(W.jump&&h>W.jump.H-.1&&W.jump.on(s.pos.x,s.pos.z)&&!['hang'].includes(s.st)&&!(s.noFence>0)){s.set('hang',2.6);s.v.set(0,0,0);s.g=true}}
      else if(s.pos.y>h+.09){if(s.g&&s.v.y<=0&&s.pos.y-h<.16&&W.kind!=='desk')s.pos.y=h;else s.g=false}
      if(s.st==='hang'){s.v.set(0,0,0);s.pos.x=lerp(s.pos.x,W.jump.x,.1);s.pos.z=lerp(s.pos.z,W.jump.z,.1)}
      if(s.pos.y<-7){const q=W.random();s.pos.set(q[0],7.5,q[1]);s.v.set(0,-1,0);s.set('fall',5);s.wild=false;if(!s.back){s.back=1}this.fellN=(this.fellN||0)+1}
      if(!s.g&&s.pos.y<-.3&&s.st!=='fall'){s.set('fall',5);this.snd.fall(s)}
      // みんなが とんだ ところで とぶ
      const H=this.hopL;if(H&&s.g&&s.dv>.4&&!s.busy){const a0=(px-H.x)*H.dx+(pz-H.z)*H.dz,a1=(s.pos.x-H.x)*H.dx+(s.pos.z-H.z)*H.dz,b=(s.pos.x-H.x)*H.dz-(s.pos.z-H.z)*H.dx;if(a0<0&&a1>=0&&abs(b)<1.6){s.jump(3.7);s.v.x=sin(s.yaw)*2;s.v.z=cos(s.yaw)*2;H.n++;H.t=max(H.t,6);this.snd.hop(H.n,s)}}
      s.nb=null;s.nd=9;s.ax=s.az=s.cxn=s.czn=0;s.nn=0;const K=((s.pos.x+64)|0)*256+((s.pos.z+64)|0);let c=g.get(K);if(!c)g.set(K,c=[]);c.push(s)}
    // おしあい へしあい
    for(const[K,A]of g)for(const D of[0,1,256,257,255]){const B=D?g.get(K+D):A;if(!B)continue;for(let i=0;i<A.length;i++)for(let j=D?0:i+1;j<B.length;j++){const a=A[i],b=B[j];if(a===b)continue;const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,dy=b.pos.y-a.pos.y,d2=hypot(dx,dz);
        if(d2<2){a.nn++;b.nn++;a.ax+=b.v.x;a.az+=b.v.z;b.ax+=a.v.x;b.az+=a.v.z;a.cxn+=dx;a.czn+=dz;b.cxn-=dx;b.czn-=dz;if(d2<a.nd){a.nd=d2;a.nb=b}if(d2<b.nd){b.nd=d2;b.nb=a}}
        const R=a.r+b.r;if(d2>R||abs(dy)>R*1.05||a.noPair>0||b.noPair>0)continue;
        const lo=dy>=0?a:b,hi=dy>=0?b:a,H=abs(dy);
        // せなかに のる
        if(hi.leap===lo&&hi.v.y<0&&H>lo.top*.55){this.mount(hi,lo,hi.T);continue}
        const d=hypot(d2,dy)||.01;if(H>lo.top*.5&&hi.v.y<.5){const pen=lo.top*.92*(1-.35*(d2/R)**2)-H;if(pen>0){const im=hi.v.y-lo.v.y;hi.pos.y+=pen*min(1,dt*22);if(im<-1.2){hi.v.y=-im*.34;lo.sqv-=min(4,-im*.7);hi.sqv-=min(3,-im*.5);this.snd.poff(lo,-im*.08)}else hi.v.y=max(hi.v.y,.0);hi.g=true;const s=(d2<.05?1:1/d2)*dt*3.2,ox=(hi===b?dx:-dx)||rr(-.1,.1),oz=(hi===b?dz:-dz)||rr(-.1,.1);hi.v.x+=ox*s;hi.v.z+=oz*s;if(hi.st==='fall'&&hi.s>.6&&hi.v.y<1)hi.set('stand',rr(.5,1.5))}continue}
        const pen=R*.94-d2;if(pen<=0)continue;const nx=d2>1e-3?dx/d2:sin(a.id),nz=d2>1e-3?dz/d2:cos(a.id),ma=a.look.size**2*(a.st==='flop'||a.st==='sleep'||a.p.fold>.5?2.5:1)*(a.st==='plop'?3:1),mb=b.look.size**2*(b.p.fold>.5?2.5:1)*(b.st==='plop'?3:1),wa=mb/(ma+mb),k=min(1,dt*11)*pen;a.pos.x-=nx*k*wa;a.pos.z-=nz*k*wa;b.pos.x+=nx*k*(1-wa);b.pos.z+=nz*k*(1-wa);
        const vr=(b.v.x-a.v.x)*nx+(b.v.z-a.v.z)*nz;if(vr<-.25){const J=-vr*(vr<-1.5?1.35:.6);a.v.x-=nx*J*wa;a.v.z-=nz*J*wa;b.v.x+=nx*J*(1-wa);b.v.z+=nz*J*(1-wa);const sq=min(.5,-vr*.09);a.jvx-=nx*sq*5;a.jvz-=nz*sq*5;b.jvx+=nx*sq*5;b.jvz+=nz*sq*5;
          if(vr<-1.35&&a.bumpT<=0&&b.bumpT<=0){a.bumpT=b.bumpT=.8;this.snd.poff(a,-vr*.12);a.sqv-=1.2;b.sqv-=1.2;this.bump(a,b,-vr)}}}}
    for(const s of L){if(s.leap&&(s.g||s.on))s.leap=null}}
  mount(s,o,T=10){s.leap=null;let r=o,n=0;while(r.rider&&n++<12)r=r.rider;if(r===s)return;if(s.st!=='ride')s.set('ride',T);s.T=max(4,T||10);s.on=r;r.rider=s;s.lv=n+1;s.ry=wrap(s.yaw-r.yaw)*.4;s.held=false;r.sqv-=2.6;s.sqv-=2;s.emo('♪');this.snd.poff(r,.7);r.emo(random()<.5?'?':'…')}
  bump(a,b,v){for(const[s,o]of[[a,b],[b,a]]){if(s.st==='butt'&&s.k===2){s.set('dizzy',2);this.snd.bonk(s);this.fx.star(s.hx,s.hy,s.hz);if(!o.busy||o.st==='flop'){o.v.x+=sin(s.yaw)*3.2;o.v.z+=cos(s.yaw)*3.2;o.v.y=2.6;o.g=false;if(o.st==='flop')this.help(o);else if(random()<.4)o.set('flop',rr(5,9));else{o.set('run',1.2,{hd:s.yaw});o.emo('!')}}return}
      if(s.st==='flop'&&v>1.8&&random()<.5)return this.help(s);if(s.st==='sleep'&&v>2){s.set('stand',2);s.emo('!')}}
    if(v>2.2){const s=random()<.5?a:b;if(!s.busy&&s.st!=='count'){if(random()<.14)s.set('trip',1.8);else if(random()<.3)s.reply=.05}}}
  pose(s,dt){const p=s.p,P=s.P,k=1-exp(-dt*s.rate);s.bumpT-=dt;
    // むき
    if(!s.held&&!(s.st==='fall')){const w=wrap(s.hd-s.yaw);const m=s.turn*dt;s.yaw+=clamp(w*min(1,dt*6),-m,m)}s.sl=hypot(s.v.x,s.v.z);
    if(s.spinT){if(!s.g){s.yaw+=s.spinT*dt*2.4;s.hd=s.yaw}else s.spinT=0}
    for(const q of['fold','roll','graze','neckP','neckR','reach','stiff','wig','lid','ear','tongue','lift'])p[q]+=(P[q]-p[q])*k;p.pitch+=((P.pitch+(s.g||s.on?0:clamp(-s.v.y*.13,-.5,.5))*(s.st==='fall'?.3:1))-p.pitch)*(1-exp(-dt*(s.rate+3)));if(P.roll===0&&abs(p.roll)<.004)p.roll=0;
    p.open+=(P.open-p.open)*(1-exp(-dt*22));p.puff+=(P.puff-p.puff)*(1-exp(-dt*9));p.eye=P.eye;s.splay+=(s.splayT-s.splay)*(1-exp(-dt*12));
    const run=clamp(s.sl/2.6,0,1);const lg=s.g&&!s.on?clamp(s.sl*1.5,0,1)*(.62+.45*run):s.on?0:.75;p.legs+=((P.legsX||lg)-p.legs)*(1-exp(-dt*12));P.legsX=0;s.gallop=run>.75?1:0;s.gait+=dt*(s.g?s.sl*(8.2-2.6*run)/s.look.size:5);
    const walk=s.g&&s.sl>.25&&!s.on&&s.st!=='trip'&&s.st!=='roll';s.bob+=((walk?abs(sin(s.gait))*.04*(1+run*.5):0)-s.bob)*(1-exp(-dt*25));if(walk)p.neckP+=sin(s.gait*2)*.012
    // くび
    if(s.nyT<0&&!['graze'].includes(s.st)){s.ny=random()<.4?0:rr(-.7,.7);s.nyT=rr(1.2,4)}if(p.fold>.5&&P.eye==='sleep')s.ny=0;p.neckY+=(s.ny*(s.sl>1.4?.3:1)-p.neckY)*(1-exp(-dt*4.5));
    p.jaw=s.jawOn?sin(s.t*7.5)*s.jawOn:p.jaw*.9;if(P.look){p.look=P.look}else p.look=[sin(s.t*.6+s.id)*.5,0];
    s.blink-=dt;p.blink=s.blink<.11?1:0;if(s.blink<0)s.blink=random()<.2?.28:rr(1.6,5.5);
    s.earV=max(0,s.earV-dt*3);if(random()<dt*.12)s.earV=.7;s.happy=max(0,s.happy-dt);
    // 毛の ぷるぷる
    s.sqv+=(-s.sq*210-s.sqv*8.5)*dt;s.sq=clamp(s.sq+s.sqv*dt,-.42,.32);
    const ax=clamp(s.v.x-s.pv.x,-3,3),ay=clamp(s.v.y-s.pv.y,-3,3),az=clamp(s.v.z-s.pv.z,-3,3);s.pv.copy(s.v);s.jvx+=-ax*.62;s.jvy+=-ay*.30;s.jvz+=-az*.62;const D=exp(-dt*7);
    s.jvx=(s.jvx-s.jx*190*dt)*D;s.jvy=(s.jvy-s.jy*230*dt)*D;s.jvz=(s.jvz-s.jz*190*dt)*D;s.jx=clamp(s.jx+s.jvx*dt,-.16,.16);s.jy=clamp(s.jy+s.jvy*dt,-.12,.12);s.jz=clamp(s.jz+s.jvz*dt,-.16,.16);
    if(this.W.normal&&s.g&&!s.on){s.up=this.W.normal(s.pos.x,s.pos.z,s.up||new V3(0,1,0))}else if(s.up)s.up.lerp(new V3(0,1,0),.2).normalize()}
}
