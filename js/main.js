// ただただひつじ：進行、さわる操作、カメラ、設定
import * as T from 'three';
import {Flock,U} from './flock.js?v=2';
import {Herd,LABEL} from './herd.js?v=2';
import {CAST} from './cast.js?v=2';
import {Meadow,Desk} from './world.js?v=2';
import {Fx} from './fx.js?v=2';
import {Dog} from './dog.js?v=2';
import {Sound} from './audio.js?v=2';
const {sin,cos,PI,max,min,abs,random,hypot,exp,atan2}=Math,V3=T.Vector3,$=s=>document.querySelector(s),clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('sheeps.'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('sheeps.'+k,JSON.stringify(v))}catch{}};
const MAX=200,qs=new URLSearchParams(location.search),S={place:load('place','meadow'),sky:load('sky','day'),num:load('num',24),snd:load('snd',true),mus:load('mus',true)};
for(const k of['place','sky'])if(qs.get(k))S[k]=qs.get(k);if(qs.get('num'))S.num=+qs.get('num');
if(!['meadow','desk'].includes(S.place))S.place='meadow';if(!['day','eve','night','snow'].includes(S.sky))S.sky='day';S.num=clamp(S.num|0||24,1,MAX);
const cv=$('#cv');let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});if(!R.capabilities.isWebGL2)throw 0}catch(e){$('#load').textContent='この端末では 3Dを ひょうじできませんでした';throw e}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.95;
const small=min(screen.width,screen.height)<560,Q=small?1:2,prMax=min(devicePixelRatio,small?2:1.75);let pr=prMax;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.08,260),snd=new Sound(),fx=new Fx(scene),flock=new Flock(scene,MAX+4,Q),herd=new Herd(fx,snd),dog=new Dog(scene);
snd.on=S.snd;snd.music=S.mus;snd.cam=cam.position;herd.cam=fx.cam=cam.position;let W=null,dogOn=false,auto=false,follow=null;
// ---- ばしょ
function drop(o){o.traverse(x=>{if(x.geometry)x.geometry.dispose();for(const m of[].concat(x.material||[])){if(m.map)m.map.dispose();m.dispose()}if(x.shadow&&x.shadow.map)x.shadow.map.dispose()})}
let bn=0;async function build(){const my=++bn;G.ready=false;$('#load').hidden=false;await new Promise(r=>setTimeout(r,40));if(my!==bn)return;if(herd.count)stopCount(true);setDog(false);fx.clear();herd.food=[];held=null;act=null;follow=null;herd.hopL=null;if(W){scene.remove(W.group);drop(W.group)}
  W=herd.W=S.place==='desk'?new Desk(Q,S.sky):new Meadow(Q,S.sky);W.snd=snd;W.blobM=flock.blobM;W.setSky(S.sky);W.onSent=()=>toast('ぶちょうに メールを おくりました');scene.add(W.group);scene.fog=W.fog;scene.background=new T.Color(W.bg||'#bfe0ea');snd.kind=S.place;snd.sky=S.sky;herd.night=S.sky==='night';
  herd.list.length=0;herd.add(S.num,false);view(W.view);for(let i=0;i<40;i++)herd.update(1/30);R.compile(scene,cam);$('#load').hidden=true;G.ready=true;sync()}
function setNum(n,drp=true){n=clamp(n,1,MAX);const d=n-herd.list.length;if(d>0)herd.add(d,drp);else if(d<0)herd.remove(-d);if(follow&&!herd.list.includes(follow))follow=null;if(herd.count)for(const s of herd.list)if(s.st==='fall'||s.st==='stand')s.wantC=1;S.num=herd.list.length;save('num',S.num);badge()}
const badge=()=>{$('#badge').textContent=herd.list.length;$('#num').textContent=herd.list.length+'ひき';$('#range').value=herd.list.length};
// ---- カメラ
const ctl={target:new V3(),yaw:0,pitch:.3,dist:9,T:new V3(),Y:0,P:.3,D:9,vy:0,vp:0,shot:0,drift:0};
const tall=()=>innerWidth<innerHeight,fit=d=>{const a=innerWidth/innerHeight;return a<1?d*(S.place==='desk'?1.42:1.22):a<1.4?d*1.06:d};
function view(v){ctl.v=v;ctl.T.set(...v.target);ctl.Y=v.yaw;ctl.P=v.pitch+(tall()?.06:0);ctl.D=fit(v.dist);ctl.target.copy(ctl.T);ctl.yaw=ctl.Y;ctl.pitch=ctl.P;ctl.dist=ctl.D;ctl.vy=ctl.vp=0;follow=null}
function home(){const v=ctl.v;follow=null;ctl.T.set(...v.target);ctl.D=fit(v.dist);ctl.P=v.pitch+(tall()?.06:0)}
const FUN={binky:3,ride:4,butt:4,flop:3.5,faint:4,king:3,trip:3,mug:4,type:3.5,tag:2,sneeze:3,eat:2,sit:3,circle:2.5,roll:5,hurdle:3.5,oshiri:3.5,brave:3,boke:1.5,plop:1.5,back:3,tip:3,sleep:1.5,hang:4,come:2.5};
function camera(dt){const v=ctl.v,k=1-exp(-dt*(auto?1.5:9));
  if(auto){ctl.shot-=dt;if(ctl.shot<0||(follow&&!herd.list.includes(follow))){const wide=random()<.28;ctl.shot=wide?6:6+random()*4;if(wide){follow=null;ctl.T.set(...v.target);ctl.D=fit(v.dist)*.85;ctl.P=v.pitch+random()*.12;ctl.Y=v.yaw+(random()-.5)*1.1}else{let b=null,m=-1;for(const s of herd.list){const q=(FUN[s.st]||.6)*(.4+random())*(s===follow?.3:1);if(q>m){m=q;b=s}}follow=b;ctl.D=(3.0+random()*1.6)*(tall()?1.2:1)*lerp(.8,1,b.look.size);ctl.P=.14+random()*.22;ctl.Y=b.yaw+(random()-.5)*1.5}ctl.drift=(random()-.5)*.12}ctl.Y+=ctl.drift*dt}
  else if(!ptr.size){ctl.Y+=ctl.vy*dt;ctl.P+=ctl.vp*dt;const f=exp(-dt*4.5);ctl.vy*=f;ctl.vp*=f}
  if(follow){tmp.set(follow.cx||0,(follow.cy||0)+.12*follow.look.size,follow.cz||0);ctl.T.lerp(tmp,1-exp(-dt*(auto?3:5)))}
  ctl.D=clamp(ctl.D,v.min,v.max*(tall()?1.25:1));ctl.P=clamp(ctl.P,v.pitchMin??.04,1.35);
  const nr=y=>{while(y>PI)y-=2*PI;while(y<-PI)y+=2*PI;return y};if(v.yawLim){if(abs(ctl.Y)>PI)ctl.Y=nr(ctl.Y);ctl.Y=clamp(ctl.Y,-v.yawLim,v.yawLim)}else if(auto||ctl.turnTo){const d=nr(ctl.Y-ctl.yaw);ctl.Y=ctl.yaw+d;ctl.turnTo=0}
  ctl.yaw+=(ctl.Y-ctl.yaw)*k;ctl.pitch+=(ctl.P-ctl.pitch)*k;ctl.dist+=(ctl.D-ctl.dist)*k;ctl.target.lerp(ctl.T,follow?1-exp(-dt*(auto?2.2:8)):k);
  cam.position.set(sin(ctl.yaw)*cos(ctl.pitch),sin(ctl.pitch),cos(ctl.yaw)*cos(ctl.pitch)).multiplyScalar(ctl.dist).add(ctl.target);const gy=(S.place==='desk'?max(0,W.H(cam.position.x,cam.position.z)):W.H(cam.position.x,cam.position.z))+.22;if(cam.position.y<gy)cam.position.y=gy;cam.lookAt(ctl.target);cam.updateMatrixWorld()}
const tmp=new V3(),tm2=new V3(),ray=new T.Raycaster(),nd=new T.Vector2();
// ---- さわる
const ptr=new Map();let act=null,held=null,pinch=null;
const rayAt=(x,y)=>{nd.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(nd,cam);return ray.ray};
function hitSheep(r,only){let b=null;for(const s of only?[only]:herd.list){if(s.cx===undefined)continue;const z=s.look.size;for(const[x,y,zz,q]of[[s.cx,s.cy,s.cz,.43*z*s.look.woolS],[s.hx,s.hy,s.hz,.27*z]]){tmp.set(x,y,zz).sub(r.origin);const t=tmp.dot(r.direction),d2=tmp.lengthSq()-t*t,R2=(q+(only?.10:.02+t*.004))**2;if(t>0&&d2<R2){const u=t-Math.sqrt(R2-d2);if(!b||u<b.t)b={s,t:u,p:r.origin.clone().addScaledVector(r.direction,u)}}}}return b}
function hitGround(r){if(r.direction.y>-.015)return null;let y=0,p=null;for(let i=0;i<8;i++){const t=(y-r.origin.y)/r.direction.y;if(t<0)return null;p=r.origin.clone().addScaledVector(r.direction,t);y=S.place==='desk'?0:W.H(p.x,p.z)}return p}
function dogTo(x,y){const g=hitGround(rayAt(x,y));if(g){const q=W.inside(g.x,g.z,.3);dog.go=q}}
function down(e){if(!G.ready)return;snd.start();try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptr.size===2){release();act=null;const[a,b]=[...ptr.values()];pinch={d:hypot(a.x-b.x,a.y-b.y),D:ctl.D,x:(a.x+b.x)/2,y:(a.y+b.y)/2};stopAuto();return}if(ptr.size>2)return;
  if(dogOn){act={id:e.pointerId,mode:'dog'};dogTo(e.clientX,e.clientY);bye('dog');return}
  const h=hitSheep(rayAt(e.clientX,e.clientY));act={id:e.pointerId,x0:e.clientX,y0:e.clientY,t:performance.now(),mode:h?'on':'cam',h,n:0};ctl.vy=ctl.vp=0;if(h)name(h.s)}
function move(e){const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&G.ready)cv.style.cursor=dogOn?'crosshair':hitSheep(rayAt(e.clientX,e.clientY))?'grab':'default';return}const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(pinch&&ptr.size>=2){const[a,b]=[...ptr.values()],d=hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;ctl.D=pinch.D*pinch.d/max(20,d);if(dogOn){ctl.Y-=(mx-pinch.x)*.006;ctl.P+=(my-pinch.y)*.005}else if(!follow){const s=ctl.dist*.0013;ctl.T.x-=(mx-pinch.x)*s*cos(ctl.yaw)+(my-pinch.y)*s*sin(ctl.yaw);ctl.T.z-=-(mx-pinch.x)*s*sin(ctl.yaw)+(my-pinch.y)*s*cos(ctl.yaw);const l=hypot(ctl.T.x,ctl.T.z);if(l>9){ctl.T.x*=9/l;ctl.T.z*=9/l}}pinch.x=mx;pinch.y=my;return}
  if(!act||act.id!==e.pointerId)return;if(act.mode==='dog'){dogTo(e.clientX,e.clientY);return}const far=hypot(e.clientX-act.x0,e.clientY-act.y0);if(act.mode==='on'&&far>9)act.mode='pet';
  if(act.mode==='cam'&&(far>7||act.moved)){act.moved=true;stopAuto();const s=.0062;ctl.Y-=dx*s;ctl.P+=dy*s*.8;const dt=max(.008,(performance.now()-act.t)/1000);act.t=performance.now();ctl.vy=lerp(ctl.vy,-dx*s/dt,.35);ctl.vp=lerp(ctl.vp,dy*s*.8/dt,.35)}
  if(act.mode==='pet')pet(e.clientX,e.clientY,dx,dy)}
let touchW=0;function pet(x,y,dx,dy){const r=rayAt(x,y);let s=act.h.s,h=hitSheep(r,s);const o=hitSheep(r);if(o&&o.s!==s&&(!h||o.t<h.t-.1)){act.h=o;s=o.s;h=o;name(s)}if(!h)return;act.hit=performance.now();U.uTouch.value.set(h.p.x,h.p.y,h.p.z,0);touchW=.46*s.look.size;const m=hypot(dx,dy);act.n+=m;
  tmp.set(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(dx);tm2.set(0,1,0).applyQuaternion(cam.quaternion).multiplyScalar(-dy);tmp.add(tm2).multiplyScalar(.020);s.jvx+=clamp(tmp.x,-.5,.5);s.jvy+=clamp(tmp.y,-.4,.4);s.jvz+=clamp(tmp.z,-.5,.5);snd.rub();bye('pet');
  if(act.n>50){if(s.st==='flop')herd.help(s);else if(!s.busy&&s.st!=='count'){if(s.st!=='happy')s.set('happy',1.6);else s.T=max(s.T,1.2)}s.happy=1.2;if(act.n>(act.hn||160)){act.hn=act.n+230;s.emo('♥');if(random()<.35)s.say(.7)}}}
function up(e){ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;if(!act||act.id!==e.pointerId){if(!ptr.size)act=null;return}const a=act;act=null;if(a.mode==='dog')return;if(performance.now()-a.t>90&&a.mode==='cam')ctl.vy=ctl.vp=0;if(held){release();return}if(e.type==='pointercancel')return;
  if(a.mode==='on'){herd.poke(a.h.s);U.uTouch.value.set(a.h.p.x,a.h.p.y,a.h.p.z,0);touchW=.5*a.h.s.look.size;return}
  if(a.mode==='cam'&&!a.moved){const r=rayAt(e.clientX,e.clientY);if(S.place==='desk'){const g=hitGround(r);if(g&&abs(g.x+4.35)<.7&&abs(g.z-1.2)<1.3){W.ph=0;return}}const g=hitGround(r);if(g){const q=W.inside(g.x,g.z,.2);if(hypot(q[0]-g.x,q[1]-g.z)<1.6)feed(g.x,g.z)}}}
function feed(x,z){herd.addFood(x,z);snd.drop();bye('food')}
function grab(){const s=act.h.s;act.mode='held';if(s.on)s.dismount();s.pin=null;if(W.mug&&W.mug.who===s)W.mug.who=null;if(follow===s){follow=null;ctl.T.copy(ctl.target)}s.set('held',9999);s.held=true;s.g=false;s.leap=null;held={s,d:act.h.t+.1,v:new V3(),t:0};s.sqv+=2.5;s.say(.9);navigator.vibrate?.(12)}
function hold(dt){const o=held,s=o.s,c=ptr.get(act?.id);if(!c)return;o.t+=dt;const r=rayAt(c.x,c.y-min(30,o.t*140)),g=tmp.copy(r.origin).addScaledVector(r.direction,o.d);const q=W.kind==='desk'?[clamp(g.x,-9.6,9.6),clamp(g.z,-4,5)]:W.inside(g.x,g.z);g.x=q[0];g.z=q[1];g.y=clamp(g.y-.35*s.look.size,max(0,W.sup(g.x,g.z,9))+.25,6);tm2.copy(g).sub(s.pos);o.v.addScaledVector(tm2,dt*170).multiplyScalar(exp(-dt*17));s.pos.addScaledVector(o.v,dt);s.v.copy(o.v);s.yaw+=(Math.atan2(sin(ctl.yaw+.5-s.yaw),cos(ctl.yaw+.5-s.yaw)))*min(1,dt*5);s.hd=s.yaw;s.P.roll=clamp(-(o.v.x*cos(ctl.yaw)-o.v.z*sin(ctl.yaw))*.13,-.9,.9)+sin(o.t*3)*.05;
  o.on=null;let b=1e9;const ps=scr(s.pos.x,s.pos.y,s.pos.z);for(const x of herd.list){if(x===s||x.rider||x.held||x.st==='flop'||isOn(x,s))continue;const px=scr(x.pos.x,x.pos.y+x.top,x.pos.z),dx=abs(px[0]-ps[0]),dy=px[1]-ps[1],w=max(26,px[2]*.42*x.look.size);if(dx<w&&dy>-w*.7&&dy<w*3.2){const d=dx+abs(dy)*.6;if(d<b){b=d;o.on=x}}}tip(o.on?'はなすと '+o.on.name+'に のる':'')}
const scr=(x,y,z)=>{tm2.set(x,y,z);const d=tm2.distanceTo(cam.position);tm2.project(cam);return[(tm2.x+1)/2*innerWidth,(1-tm2.y)/2*innerHeight,innerHeight/(2*d*Math.tan(cam.fov*PI/360))]};
const isOn=(x,s)=>{let q=x,n=0;while(q&&n++<30){if(q===s)return true;q=q.on}return false};
function release(){if(!held)return;const o=held,s=o.s;held=null;s.held=false;tip('');bye('lift');s.v.copy(o.v).multiplyScalar(.7);const l=hypot(s.v.x,s.v.z);if(l>6){s.v.x*=6/l;s.v.z*=6/l}s.v.y=clamp(s.v.y,-2,4);s.set('fall',5);s.spinY=clamp(s.v.x*.6,-3,3);if(o.on){const x=o.on,H=x.pos.y+x.top;s.pos.y=max(s.pos.y,H+.12);const vy=2.2,tt=(vy+Math.sqrt(vy*vy+26*(s.pos.y-H)))/13;s.v.set((x.pos.x-s.pos.x)/tt,vy,(x.pos.z-s.pos.z)/tt);s.leap=x;s.T=16;s.spinY=.01;s.noSol=tt;s.noPair=max(0,tt-.12);if(!x.busy&&x.st!=='sleep')x.set('stare',tt+2.5)}else if(W.kind==='desk'){const q=W.inside(s.pos.x,s.pos.z);if(hypot(q[0]-s.pos.x,q[1]-s.pos.z)>.5)s.wild=true}}
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{e.preventDefault();ctl.D*=exp(clamp(e.deltaY,-120,120)*.0014);stopAuto()},{passive:false});
for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(e.target===cv)e.preventDefault()},{passive:false});
// ---- ボタン
const chip=$('#chip');let chipT=0,chipS=null,toastT=0;const name=s=>{chipS=s;chipT=6};
function tip(s){const e=$('#tip');if(toastT>0)return;if(e.textContent!==s&&s)e.textContent=s;e.classList.toggle('on',!!s)}function toast(s,t=3){toastT=0;tip(s);toastT=t}
const hints={food:'じめんを タップすると くさが 出ます',lift:'ながおしで もちあげて、だれかに のせられます'};let hintT=0;const bye=k=>{delete hints[k]};
function stopAuto(){if(!auto)return;auto=false;$('#bAuto').setAttribute('aria-pressed',false);ctl.Y=ctl.yaw;ctl.P=ctl.pitch;ctl.D=ctl.dist;ctl.T.copy(ctl.target)}
// ふやす：おしっぱなしで どさどさ
let pour=0,pourN=0;const bMore=$('#bMore');const drop1=()=>{if(herd.list.length>=MAX){if(!pourN)toast('200ぴき。まんいんです');return}const a=random()*7,r=random()*1.3,q=W.inside(clamp(ctl.T.x,-6,6)+cos(a)*r,clamp(ctl.T.z,-5,2.6)+sin(a)*r+(S.place==='desk'?1.2:0),.5);herd.add(1,true,q);const s=herd.list[herd.list.length-1];if(s.m.rare)toast('めずらしい ひつじ：'+s.name);S.num=herd.list.length;badge();if(pourN++%3===0)snd.fall()};
bMore.addEventListener('pointerdown',e=>{if(!G.ready)return;snd.start();try{bMore.setPointerCapture(e.pointerId)}catch{}pour=.34;pourN=0;drop1()});for(const n of['pointerup','pointercancel','lostpointercapture'])bMore.addEventListener(n,()=>{pour=0;save('num',S.num)});bMore.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();drop1()}});bMore.addEventListener('contextmenu',e=>e.preventDefault());
const spot=()=>W.inside(ctl.T.x*.8+(random()-.5)*2.4,ctl.T.z*.8+(random()-.5)*1.6+(S.place==='desk'?1.9:.6),.6);
$('#bFood').onclick=()=>{snd.start();const q=spot();feed(...q)};
$('#bCall').onclick=()=>{snd.start();snd.whistle();const f=W.front(cam.position);herd.whistle(S.place==='desk'?ctl.T.x*.5:f[0]*.55,S.place==='desk'?2.1:f[1]*.55)};
function setDog(v){dogOn=v;$('#bDog').setAttribute('aria-pressed',v);herd.dog=v?dog:null;if(v){const q=W.inside(ctl.T.x,ctl.T.z+2.6,.5);dog.show(true,q[0],q[1],W)}else dog.show(false)}
$('#bDog').onclick=()=>{snd.start();setDog(!dogOn);if(dogOn){stopAuto();if(follow)home();snd.bark();toast('ゆびを うごかすと わんこが おいかけます',4)}else snd.ui()};
let skyB=null;$('#bCount').onclick=()=>{snd.start();setDog(false);stopAuto();follow=null;if(herd.list.length<8)setNum(8);skyB=S.sky;if(S.sky!=='night'){W.setSky('night');herd.night=true;snd.sky='night'}const J=W.jump;ctl.back=[ctl.T.clone(),ctl.Y,ctl.P,ctl.D];ctl.T.set(J.x+.2,.85,J.z-.5);ctl.Y=.12;ctl.turnTo=1;ctl.P=.20;ctl.D=tall()?11.5:8.2;herd.startCount();$('#cn').textContent=0;document.body.classList.add('counting');snd.ui()};
herd.onCount=n=>{const e=$('#cn');e.textContent=n;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')};
function stopCount(quiet){if(!herd.count)return;const n=herd.count.n;herd.endCount();document.body.classList.remove('counting');if(!quiet){W.setSky(skyB);herd.night=skyB==='night';snd.sky=skyB;[ctl.T,ctl.Y,ctl.P,ctl.D]=[ctl.back[0],ctl.back[1],ctl.back[2],ctl.back[3]];toast(n+'ひき かぞえました')}}
$('#cx').onclick=()=>{stopCount();snd.ui()};
$('#bAuto').onclick=()=>{snd.start();if(auto){stopAuto();home()}else{setDog(false);auto=true;ctl.shot=0;$('#bAuto').setAttribute('aria-pressed',true)}snd.ui()};
$('#bCam').onclick=()=>{snd.start();snd.shutter();R.render(scene,cam);cv.toBlob(async b=>{const n='tadatada-hitsuji.jpg',f=new File([b],n,{type:'image/jpeg'}),F=$('#flash');F.classList.remove('go');void F.offsetWidth;F.classList.add('go');if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)},'image/jpeg',.93)};
$('#bSnd').onclick=()=>{S.snd=!S.snd;save('snd',S.snd);snd.start();snd.setOn(S.snd);sync()};
const close1=s=>{stopAuto();setDog(false);follow=s;ctl.D=3.2*lerp(.75,1,s.look.size)*max(1,s.look.woolS)**1.35*(tall()?1.25:1);ctl.P=.20};
chip.onclick=()=>{if(!chipS)return;if(follow===chipS&&!auto)home();else close1(chipS);chipT=6;snd.ui()};
const sheet=$('#sheet');let first=true;
function open(p){sheet.hidden=false;$('#how').hidden=p!==0;$('#pick').hidden=p!==1;$('#crew').hidden=p!==2;if(p===2)album();sheet.scrollTop=0;document.body.classList.add('sheet')}
function close(){sheet.hidden=true;document.body.classList.remove('sheet');save('seen',1);first=false;snd.start();sync()}
$('#toPick').onclick=()=>{snd.start();if(first)open(1);else close()};$('#go').onclick=()=>{close();snd.baa(1.1)};$('#bHow').onclick=()=>open(0);$('#bSet').onclick=()=>open(1);$('#bCrew').onclick=()=>open(2);$('#x').onclick=close;sheet.addEventListener('click',e=>{if(e.target===sheet&&!first)close()});
function album(){const L=$('#cards');if(L.children.length)return;CAST.forEach((c,i)=>{const b=document.createElement('button'),m=new Image(300,260),n=document.createElement('b'),k=document.createElement('span'),a=document.createElement('small'),d=document.createElement('div');m.src='img/c-'+c.key+'.jpg?v=2';m.alt='';n.textContent=c.name;k.textContent=KIND[c.p];a.textContent=c.about;d.append(n,k,a);b.append(m,d);b.onclick=()=>{let s=herd.list.find(s=>s.id===i);if(!s){setNum(max(herd.list.length,i+1));s=herd.list.find(s=>s.id===i)}close();if(!s)return;name(s);close1(s);ctl.Y=s.yaw+.25;ctl.turnTo=1;s.reply=.4};L.append(b)})}
import {PERS} from './cast.js?v=2';const KIND=Object.fromEntries(Object.entries(PERS).map(([k,v])=>[k,v.kind]));
function sync(){for(const b of document.querySelectorAll('[data-set]'))b.setAttribute('aria-pressed',String(S[b.dataset.set])===b.dataset.val);badge();$('#mus').setAttribute('aria-pressed',S.mus);$('#bSnd').setAttribute('aria-pressed',S.snd);$('#bSnd').setAttribute('aria-label',S.snd?'音をけす':'音をだす');$('#toPick').textContent=first?'つぎへ':'とじる';$('#go').textContent=first?'めでる':'とじる';$('#x').hidden=first}
for(const b of document.querySelectorAll('[data-set]'))b.onclick=()=>{const k=b.dataset.set,v=b.dataset.val;if(S[k]===v)return;S[k]=v;save(k,v);sync();snd.ui();if(k==='sky'){W.setSky(v);snd.sky=v;herd.night=v==='night';if(W.bg)scene.background.set(W.bg)}else build()};
$('#range').oninput=e=>{if(G.ready)setNum(+e.target.value)};$('#less').onclick=()=>G.ready&&setNum(herd.list.length-1);$('#more').onclick=()=>G.ready&&setNum(herd.list.length+1);$('#mus').onclick=()=>{S.mus=!S.mus;save('mus',S.mus);snd.start();snd.setMusic(S.mus);sync()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!first&&!sheet.hidden)close()});
// ---- 1コマ
function step(dt){if(!W)return;U.uT.value+=dt;if(act&&act.mode==='on'&&performance.now()-act.t>320)grab();
  if(pour>0&&(pour-=dt)<=0){pour=max(.045,.12-pourN*.002);drop1()}
  if(herd.count)for(const s of herd.list)if(!s.held&&!s.on&&!['count','hang','fall','flop','trip','dizzy','happy','faint'].includes(s.st)&&s.g)s.set('count',9999,{ph:0,wait:random()*.4});
  if(dogOn){dog.update(dt,W,snd,fx);for(const s of herd.list)if(!s.busy&&s.st!=='flee'&&s.st!=='mug'&&s.st!=='brave'&&s.st!=='plop'){const d=hypot(s.pos.x-dog.pos.x,s.pos.z-dog.pos.z);if(s.pers.brave){if(d<3.2)s.set('brave',5)}else if(d<(dog.sp>1?3.1:1.7)*(.7+s.pers.nerve*.35)){s.set('flee',9);if(d<2&&random()<.4)s.emo('!');if(s.pers.like.faint&&random()<.25)s.set('faint',3)}}}
  herd.update(dt);if(held)hold(dt);fx.update(dt);herd.food=herd.food.filter(f=>!f.dead);W.update(dt,herd);if(W.steam&&(W.sT=(W.sT||0)-dt)<0){W.sT=.4;fx.steam(W.steam)}
  camera(dt);W.track(ctl.target);snd.update(dt);
  const tw=U.uTouch.value;touchW*=(act&&act.mode==='pet'&&performance.now()-(act.hit||0)<120)?1:exp(-dt*11);tw.w=touchW<.02?0:touchW;
  chipT-=dt;const c=auto?follow:chipT>0||(follow&&follow===chipS)?chipS:null;if(auto)chipS=c;const on=!!c&&sheet.hidden&&!held&&!herd.count&&herd.list.includes(c);chip.classList.toggle('on',on);if(on){const l=LABEL[c.st==='gather2'?'gather':c.st]||'',f=follow===c&&!auto,t=c.name+l+f;if(chip.dataset.t!==t){chip.dataset.t=t;chip.innerHTML='<b></b><span></span><i></i>';chip.children[0].textContent=c.name;chip.children[1].textContent=l;chip.children[2].textContent=f?'はなれる':'ちかくで見る'}}
  if(toastT>0){toastT-=dt;if(toastT<=0)tip('')}else if(sheet.hidden&&!held&&!auto&&!dogOn&&!herd.count){hintT+=dt;const k=hintT>5&&hintT<11?'food':hintT>20&&hintT<27?'lift':'';tip(k&&hints[k]?hints[k]:'')}}
const _c={x:0};function draw(){flock.begin();const L=herd.list;for(const s of L){flock.draw(s);const h=s.on?s.on.pos.y+s.on.top:s.held?W.sup(s.pos.x,s.pos.z,s.pos.y+.1):s.sup;if(!s.on&&h>-9){const a=max(0,s.pos.y-h),k=max(0,1-a*.28),f=s.look.woolS*s.look.size,up=W.normal&&h<W.H(s.pos.x,s.pos.z)+.02?W.normal(s.pos.x,s.pos.z,tmp):null;flock.blob(s.pos.x,h,s.pos.z,.50*f*(1+a*.25),.62*f*(1+a*.25),s.yaw,k*k*(s.pin?0:1),up)}}
  if(dog.on)flock.blob(dog.pos.x,dog.pos.y,dog.pos.z,.30,.48,dog.yaw,.9,W.normal?W.normal(dog.pos.x,dog.pos.z,tmp):null);for(const f of fx.foods)flock.blob(f.x,f.y,f.z,.55*(.4+.6*f.s),.55*(.4+.6*f.s),0,.7,W.normal?W.normal(f.x,f.z,tmp):null);flock.end(L.length);R.render(scene,cam)}
function size(){R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=tall()?42:34;cam.updateProjectionMatrix()}
addEventListener('resize',()=>{size();if(G.ready&&!follow&&!auto&&!herd.count)ctl.D=fit(ctl.v.dist)});
document.addEventListener('visibilitychange',()=>{const c=snd.c;if(c){document.hidden?c.suspend():c.resume();snd.bgm()}});
let last=0,ft=16,fn=0;function loop(t){requestAnimationFrame(loop);if(G.manual||!G.ready||document.hidden){last=t;return}const raw=t-last;last=t;if(raw<=0)return;step(min(raw/1000,1/20));draw();
  if(raw<250){ft+=(raw-ft)*.05;if(++fn>80){fn=0;if(ft>27){if(!flock.noShell&&herd.list.length>30)flock.noShell=true;else if(pr>.9){pr=max(.85,pr*.85);size()}else flock.noShell=true}else if(ft<13.5&&pr<prMax){pr=min(prMax,pr*1.06);size()}}}}
const G=window.__G={S,herd,flock,ctl,cam,R,scene,fx,dog,snd,step,draw,manual:false,ready:false,build,setNum,open,close,V3,U,get W(){return W},setDog,close1,home,LABEL,dogTo};
size();open(load('seen',0)?1:0);sync();build().catch(e=>{$('#load').textContent='よみこめませんでした';throw e});requestAnimationFrame(loop);
