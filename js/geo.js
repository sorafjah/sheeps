// 羊のかたち：ぜんぶ計算でつくる。羊毛フェルトの人形のイメージ
import * as T from 'three';
import {mergeVertices,mergeGeometries} from '../lib/BufferGeometryUtils.js';
const {sin,cos,PI,max,min,abs,sqrt,hypot,acos,pow,exp}=Math;
export const V3=T.Vector3;
const ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const ico=d=>{const g=new T.IcosahedronGeometry(1,d);g.deleteAttribute('uv');g.deleteAttribute('normal');return mergeVertices(g,1e-4)};
function fib(n,seed,j=.25){const R=rng(seed),o=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=sqrt(1-y*y),a=i*2.399963+(R()-.5)*j;o.push(new V3(cos(a)*r,y+(R()-.5)*j*.3,sin(a)*r).normalize())}return o}
// 色（頂点）を ひとつ／関数で
export function paint(g,f){const p=g.attributes.position,c=new Float32Array(p.count*3),k=new T.Color();for(let i=0;i<p.count;i++){if(typeof f==='function')f(k,p.getX(i),p.getY(i),p.getZ(i));else k.set(f);k.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
const grey=v=>k=>k.setRGB(v,v,v);
// もこもこ。kind：moko（こぶ多め）cloud（大きなこぶ）long（たれる長毛）shorn（毛刈りあと）
export function wool(kind,detail){
  const g=ico(detail),p=g.attributes.position,n=p.count,ao=new Float32Array(n*3),v=new V3();
  const K={moko:[58,.46,.235,3],cloud:[24,.74,.30,8],long:[96,.42,.12,5],shorn:[10,.5,.02,4],knot:[15,.82,.38,11],tail:[14,.85,.22,6],mini:[9,1.05,.34,2]}[kind],B=fib(K[0],K[3],kind==='shorn'?.1:.5),R=rng(K[3]+40),sz=B.map(()=>.82+R()*.36);
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);const d=v.clone();let q=d;
    if(kind==='long'){q=new V3(d.x*1.25,d.y*.50+.0,d.z*1.25).normalize()}
    let h=0,h2=0;for(let b=0;b<B.length;b++){const a=acos(max(-1,min(1,q.dot(B[b]))))/(K[1]*sz[b]);if(a<1){const u=sqrt(1-a*a)*sz[b];if(u>h){h2=h;h=u}else if(u>h2)h2=u}}
    let r=1+K[2]*(h-.55),a=.52+.48*ss(.25,.92,h);
    if(kind==='shorn'){const w=sin(d.y*34+sin(d.z*4)*.6);r=1+.012*w;a=.93+.07*w}
    if(kind==='long'){const lo=ss(.35,-.75,d.y);r*=1+lo*.13;}
    v.multiplyScalar(r);if(kind==='long'&&d.y<0)v.y-=.13*ss(0,-.6,d.y)*(1+.5*(h-.5));
    // おなかは少し平ら、下は すこし暗く
    if(!['knot','tail','mini'].includes(kind)){if(v.y<-.55)v.y=-.55-(v.y<-.55?(-.55-v.y)*.62:0);a*=.80+.20*ss(-1,.0,d.y)}
    p.setXYZ(i,v.x,v.y,v.z);ao[i*3]=a;ao[i*3+1]=pow(a,1.12);ao[i*3+2]=pow(a,1.22)}
  g.setAttribute('color',new T.BufferAttribute(ao,3));g.computeVertexNormals();return g}
// あたま：前が +z。はなづらは 細く すこし下へ
export function headPt(v){const z=max(0,v.z),t=ss(.30,1,z),k=1-.40*t;return v.set(v.x*.226*k*(1+.07*ss(0,.8,-v.y)),v.y*.232*(1-.38*t)-.070*t,v.z*(v.z>0?.262+.075*t:.205))}
export function head(d=12){const g=ico(d),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);headPt(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
  return paint(g,(k,x,y,z)=>{const a=.86+.14*ss(-.24,.05,y);k.setRGB(a,a,a)})}
// 顔の表面の1点と むき。x,y は −1〜1
export function onFace(x,y){const z=sqrt(max(0,1-x*x-y*y)),e=.02,f=(a,b)=>headPt(new V3(a,b,sqrt(max(0,1-a*a-b*b)))),p=f(x,y),u=f(x+e,y).sub(p),w=f(x,y+e).sub(p);return{p,n:u.cross(w).normalize()}}
export function ear(d=5){const g=ico(d),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=(x+1)/2,w=(.42+.75*sin(min(1,t*1.02)*PI*.80));p.setXYZ(i,t*.215,y*.062*w,z*.026+(z>0?-.016*(1-y*y)*sin(t*PI):0)-.012*t*t)}g.computeVertexNormals();
  return paint(g,(k,x,y,z)=>{const N=z>-.006-.012*(x/.215)**2&&abs(y)<.040&&x>.04&&x<.19;k.setRGB(1,N?.76:1,N?.74:1)})}
export function leg(sg=14){const pts=[[0,0],[.050,.002],[.062,.012],[.060,.050],[.050,.066],[.048,.12],[.054,.22],[.064,.32],[.050,.37],[0,.385]].map(a=>new T.Vector2(...a)),g=new T.LatheGeometry(pts,sg);g.translate(0,-.34,0);g.deleteAttribute('uv');
  return paint(g,(k,x,y)=>y<-.281?k.setRGB(.36,.30,.30):k.setRGB(1,1,1))}
export function ball(r=1,a=20,b=14){const g=new T.SphereGeometry(r,a,b);g.deleteAttribute('uv');return g}
const S=(g,x,y,z)=>g.scale(x,y,z),M=(g,x,y,z)=>g.translate(x,y,z),merge=a=>mergeGeometries(a.map(g=>{if(g.attributes.uv)g.deleteAttribute('uv');return g.index?g.toNonIndexed():g}));
const tube=(pts,r,c,n=16,taper=0)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>new V3(...p))),g=new T.TubeGeometry(cv,n,r,8,false);const e=[pts[0],pts[pts.length-1]].map(q=>M(ball(r,8,6),...q));return paint(merge([g,...e]),c)};
// 目：つぶらな黒目（ひかり2つ）
export const eyeBead=(lo)=>merge([paint(S(ball(1,lo?12:22,lo?8:16),.040,.053,.022),'#241614'),paint(M(S(ball(1,12,8),.0135,.0160,.006),-.012,.021,.0185),'#fff'),paint(M(S(ball(1,10,6),.0065,.0070,.004),.013,-.020,.0195),'#e8d8d0')]);
// ぎょろ目：白目に よこ長のひとみ（羊のひとみは よこ長）
export const eyeDerp=()=>merge([paint(S(ball(1,22,16),.062,.064,.046),'#fffdf6'),paint(M(S(ball(1,18,12),.027,.017,.012),0,0,.040),'#1d1413'),paint(M(S(ball(1,8,6),.006,.005,.004),-.010,.005,.0505),'#fff')]);
export const eyeArc=()=>{const a=[];for(let i=0;i<=8;i++){const t=PI*(.10+.80*i/8);a.push([cos(t)*.044,sin(t)*.030-.014,.004])}return tube(a,.0085,'#3a2622',14)};
// まぶた：上から かぶさる半円（ねむい・むすっ）
export const lid=()=>{const g=new T.SphereGeometry(1,20,8,0,PI*2,0,PI/2);g.deleteAttribute('uv');S(g,.050,.062,.034);return paint(g,(k,x,y)=>{const v=y<.004?.62:.94;k.setRGB(v,v,v)})};
export const nose=()=>{const g=ico(5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.040*(1+.42*y),y*.024,z*.018)}g.computeVertexNormals();return paint(g,'#fff')};
export const mouth=()=>merge([tube([[0,.0,.002],[0,-.022,.004]],.0050,'#fff',4),tube([[0,-.022,.004],[-.012,-.034,.002],[-.028,-.034,-.006],[-.040,-.024,-.016]],.0055,'#fff',10),tube([[0,-.022,.004],[.012,-.034,.002],[.028,-.034,-.006],[.040,-.024,-.016]],.0055,'#fff',10)]);
export const openMouth=()=>merge([paint(S(ball(1,18,12),.036,.034,.014),'#8a2f35'),paint(M(S(ball(1,14,8),.024,.017,.010),0,-.013,.008),'#f58f98')]);
export const tongue=()=>{const g=ico(4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.021,y*.034-.026,z*.009+.012*ss(.2,-1,y))}g.computeVertexNormals();return paint(g,'#f58f98')};
export const cheek=()=>{const g=new T.CircleGeometry(1,20),p=g.attributes.position;g.deleteAttribute('uv');S(g,.040,.026,1);return paint(g,'#fff')};
// つの
function spiral(s){const N=54,cs=[],P=[],I=[],C=[];for(let i=0;i<=N;i++){const t=i/N,a=-.35+t*6.6,q=.150*(1-t*.60);cs.push(new V3(s*(.105+.075*ss(0,.25,t)+t*.105),.055+cos(a)*q+.01,-.075-sin(a)*q))}const cv=new T.CatmullRomCurve3(cs),fr=cv.computeFrenetFrames(N);
  for(let i=0;i<=N;i++){const t=i/N,c=cv.getPointAt(t),rr=.062*pow(1-t*.93,.8)*(1+.07*sin(i*1.55)),sh=.84+.16*sin(i*1.55);for(let k=0;k<10;k++){const a=k/10*PI*2,w=fr.normals[i].clone().multiplyScalar(cos(a)*rr).addScaledVector(fr.binormals[i],sin(a)*rr);P.push(c.x+w.x,c.y+w.y,c.z+w.z);C.push(sh,sh,sh);if(i<N){const A=i*10+k,B=i*10+(k+1)%10;I.push(A,B,A+10,B,B+10,A+10)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  // うらがえり防止
  const p0=new V3(P[0],P[1],P[2]).sub(cs[0]),n0=new V3(g.attributes.normal.getX(0),g.attributes.normal.getY(0),g.attributes.normal.getZ(0));if(p0.dot(n0)<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}return g.toNonIndexed()}
export const hornRam=()=>mergeGeometries([spiral(1),spiral(-1)]);
export const hornNub=()=>merge([-1,1].map(s=>{const g=new T.ConeGeometry(.034,.13,12,3);g.translate(0,.065,0);g.rotateZ(-s*.35);g.rotateX(-.25);M(g,s*.10,.185,-.02);return paint(g,(k,x,y)=>k.setScalar(.8+.25*ss(.18,.30,y)))}));
// かざり（あたま基準）
export const acc={
  bell(){const b=paint(S(ball(1,20,14),.075,.072,.070),'#f2b632'),s=paint(M(new T.BoxGeometry(.075,.012,.012),0,-.030,.066),'#6b4a16'),c=paint(M(ball(.013,10,8),0,-.012,.070),'#6b4a16');const r=paint(M(new T.TorusGeometry(.030,.010,8,18),0,.080,0),'#d8982a');return merge([b,s,c,r])},
  ribbon(){const w=s=>{const g=ico(4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=(p.getX(i)+1)/2;p.setXYZ(i,s*x*.115,p.getY(i)*.062*(.35+.75*x),p.getZ(i)*.026)}if(s<0)g.setIndex([...g.index.array].reverse());g.computeVertexNormals();return paint(g,'#fff')};return merge([w(1),w(-1),paint(S(ball(1,12,10),.026,.030,.028),'#ddd')])},
  flower(){const a=[];for(let i=0;i<6;i++){const t=i/6*PI*2;a.push(paint(M(S(ball(1,12,8),.031,.031,.012),cos(t)*.041,sin(t)*.041,0),'#fff'))}a.push(paint(S(ball(1,12,8),.024,.024,.018),'#f7c23c'));return merge(a)},
  sprig(){const a=[tube([[0,0,0],[.05,.01,.02],[.12,.035,.03]],.005,'#6aa544',8)];for(const[x,y,r]of[[.12,.055,.4],[.135,.035,-.3],[.105,.052,1.4]]){const l=S(ball(1,10,8),.022,.020,.006);l.rotateZ(r);a.push(paint(M(l,x,y,.03),'#7cc053'))}return merge(a)},
  scarf(){const r=new T.TorusGeometry(.225,.062,12,30);r.scale(1,1,1);r.rotateX(PI/2);const e=ico(4),p=e.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*.052+.10,p.getY(i)*.12-.12,p.getZ(i)*.022+.245);e.computeVertexNormals();return merge([paint(r,(k,x,y,z)=>k.setScalar((Math.floor((Math.atan2(z,x)+PI)/.52)%2)?1:.80)),paint(e,(k,x,y)=>k.setScalar(Math.floor((y+1)/.045)%2?1:.80))])},
  glasses(){const a=[];for(const s of[-1,1])a.push(M(new T.TorusGeometry(.072,.009,8,28),s*.094,0,0));a.push(tube([[-.025,.012,0],[0,.022,.004],[.025,.012,0]],.008,'#fff',6));return paint(merge(a.map(g=>{g.deleteAttribute('color');return g})),'#fff')},
  hat(){const b=paint(S(ball(1,28,10),.30,.022,.30),'#e8c77c'),t=new T.SphereGeometry(.165,24,12,0,PI*2,0,PI/2);t.scale(1,.85,1);const r=new T.CylinderGeometry(.168,.170,.045,24,1,true);M(r,0,.030,0);return merge([b,paint(t,(k,x,y)=>k.set('#efd28c').multiplyScalar(.92+.08*sin(y*190))),paint(r,'#d9594c')])},
  cap(){const a=[];const c=[[0,0,0],[0,.11,-.02],[.05,.19,-.05],[.14,.20,-.07],[.20,.13,-.07]],cv=new T.CatmullRomCurve3(c.map(q=>new V3(...q))),N=18,P=[],I=[],C=[],fr=cv.computeFrenetFrames(N);for(let i=0;i<=N;i++){const t=i/N,q=cv.getPointAt(t),r=.165*pow(1-t,.75)+.012;for(let k=0;k<18;k++){const u=k/18*PI*2,w=fr.normals[i].clone().multiplyScalar(cos(u)*r).addScaledVector(fr.binormals[i],sin(u)*r);P.push(q.x+w.x,q.y+w.y,q.z+w.z);const s=Math.floor(t*7)%2;C.push(s?1:.62,s?1:.72,s?1:.95);if(i<N){const A=i*18+k,B=i*18+(k+1)%18;I.push(A,B,A+18,B,B+18,A+18)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const r=new T.TorusGeometry(.165,.034,10,24);r.rotateX(PI/2);return merge([g,paint(r,'#fff'),paint(M(ball(.045,14,10),.205,.105,-.07),'#fff')])},
  crown(){const a=[],n=9;for(let i=0;i<n;i++){const t=i/n*PI*2,x=cos(t)*.185,z=sin(t)*.185;for(let k=0;k<5;k++){const u=k/5*PI*2;a.push(paint(M(S(ball(1,8,6),.020,.012,.020),x+cos(u)*.026,.012,z+sin(u)*.026),i%3?'#ffffff':'#ffb3c4'))}a.push(paint(M(S(ball(1,8,6),.015,.016,.015),x,.018,z),'#f7c23c'))}const r=new T.TorusGeometry(.185,.012,6,30);r.rotateX(PI/2);a.push(paint(r,'#6aa544'));return merge(a)},
  chick(){return merge([paint(M(S(ball(1,18,14),.085,.078,.092),0,.07,0),'#ffd84d'),paint(M(ball(.062,16,12),0,.155,.03),'#ffdf66'),paint(M(new T.ConeGeometry(.017,.035,8).rotateX(PI/2),0,.150,.102),'#f08a2c'),paint(M(ball(.0085,8,6),-.026,.168,.083),'#241614'),paint(M(ball(.0085,8,6),.026,.168,.083),'#241614'),paint(M(S(ball(1,12,8),.018,.040,.055),.080,.075,-.01),'#f7c832'),paint(M(S(ball(1,12,8),.018,.040,.055),-.080,.075,-.01),'#f7c832')])}
};
