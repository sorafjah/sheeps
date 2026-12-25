// 群れを まとめて描く：からだの部品ごとに 1回の描画で 200ぴきぶん
import * as T from 'three';
import * as G from './geo.js?v=2';
const {sin,cos,PI,max,min,abs,exp,hypot}=Math;
export const U={uT:{value:0},uTouch:{value:new T.Vector4(0,-99,0,0)},uRim:{value:new T.Color('#fff')},uRimK:{value:.5},uSnow:{value:0}};
const N3=`float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// フェルトの質感。fuzz：毛羽だち　shell：外がわの 毛の層（0〜1）
export function felt({fuzz=1,jig=false,shell=0,glow=.5,gloss=0,grain=34,snow=false}={}){
  const m=gloss?new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:0}):new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='varying vec3 vO;varying vec3 vW;varying float vNy;uniform vec4 uTouch;uniform float uT;'+(jig?'attribute vec4 aJig;':'')+'\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vO=position;vNy=normal.y;${shell?`transformed+=normalize(objectNormal)*${(shell*.085).toFixed(4)}*(1.+.25*aJig.w);transformed.y-=${(shell*shell*.022).toFixed(4)};`:''}${jig?'transformed*=1.+aJig.w*.16;':''}`)
      .replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      mvPosition=instanceMatrix*mvPosition;
      #endif
      ${jig?'{float q=clamp(length(position),0.,1.4);mvPosition.xyz+=aJig.xyz*q*q;}':''}
      if(uTouch.w>0.){vec3 d=mvPosition.xyz-uTouch.xyz;float r=length(d);float k=1.-smoothstep(0.,uTouch.w,r);vec3 c=normalize(cameraPosition-uTouch.xyz);mvPosition.xyz-=c*k*uTouch.w*.42;mvPosition.xyz+=normalize(d+vec3(1e-4))*k*(1.-k)*uTouch.w*.35;}
      vW=mvPosition.xyz;mvPosition=viewMatrix*modelMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader='varying vec3 vO;varying vec3 vW;varying float vNy;uniform float uSnow;uniform vec3 uRim;uniform float uRimK;'+N3+'\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
      ${snow?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),uSnow*smoothstep(.25,.6,vNy+(nn(vO*3.)-.5)*.5));':''}
      float gr=nn(vO*${grain.toFixed(1)})*.6+nn(vO*${(grain*2.7).toFixed(1)})*.4;
      ${shell?`if(nn(vO*vec3(21.,17.,21.)+7.)*.62+nn(vO*46.)*.38<${(.34+shell*.36).toFixed(3)})discard;diffuseColor.rgb*=${(.97+shell*.09).toFixed(3)};`:''}
      diffuseColor.rgb*=1.+(gr-.5)*${(.22*fuzz).toFixed(3)};`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      ${fuzz?`{vec3 g=vec3(nn(vO*${grain.toFixed(1)}+3.),nn(vO*${grain.toFixed(1)}+11.),nn(vO*${grain.toFixed(1)}+19.))-.5;normal=normalize(normal+g*${(.55*fuzz).toFixed(3)});}`:''}`)
      .replace('#include <opaque_fragment>',`float nv=max(0.,dot(normalize(vViewPosition),normal));outgoingLight+=diffuseColor.rgb*uRim*uRimK*${glow.toFixed(2)}*pow(1.-nv,2.6);
      #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>['felt',fuzz,jig,shell,glow,gloss,grain,snow].join();return m}
const m4=new T.Matrix4(),mB=new T.Matrix4(),mH=new T.Matrix4(),mR=new T.Matrix4(),mT=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),w=new T.Vector3(),sc=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),col=new T.Color();
const lerp=(a,b,k)=>a+(b-a)*k;
export const RX=.39,RY=.365,RZ=.50;        // 毛もふくめた 胴の大きさ
export const LEG=.215;
// ひつじ1ぴきの ポーズの値。ぜんぶ なめらかに動かす
export const pose0=()=>({fold:0,pitch:0,roll:0,lift:0,graze:0,neckY:0,neckP:0,neckR:0,reach:0,legs:0,stiff:0,wig:0,open:0,jaw:0,eye:'open',lid:0,ear:0,tongue:0,puff:0,blink:0,look:[0,0]});
export class Flock{
  constructor(scene,cap=240,q=2){this.scene=scene;this.cap=cap;this.parts={};this.group=new T.Group();scene.add(this.group);this.q=q;
    const P=(k,g,mat,mul=1,o={})=>{const n=cap*mul,M=new T.InstancedMesh(g,mat,n);M.instanceMatrix.setUsage(T.DynamicDrawUsage);M.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);M.instanceColor.setUsage(T.DynamicDrawUsage);M.frustumCulled=false;M.castShadow=o.cast??false;M.receiveShadow=o.recv??true;M.count=0;if(o.jig){M.geometry=g.clone();M.geometry.setAttribute('aJig',this.jigA=new T.InstancedBufferAttribute(new Float32Array(n*4),4))}this.group.add(M);return this.parts[k]={M,n:0,hiG:g,lowG:o.lo||null,cs:!!o.cast,jig:o.jig?M.geometry.attributes.aJig:null,shells:[]}};
    const wm=felt({jig:true,glow:.85,fuzz:1,grain:9}),sk=felt({fuzz:.22,glow:.45,grain:95}),pl=felt({fuzz:0,glow:.0}),gl=felt({fuzz:0,glow:0,gloss:1}),tx=felt({fuzz:.8,glow:.5,grain:46});
    this.hi={};this.lo={};this.sh=[.33,.66,1].map(s=>{const m=felt({jig:true,shell:s,glow:1.0,fuzz:.8,grain:9});return m});
    for(const k of['moko','cloud','long','shorn']){this.hi[k]=G.wool(k,q>1?13:10);this.lo[k]=G.wool(k,7);const p=P('w_'+k,this.hi[k],wm,1,{jig:true});p.kind=k;p.hi=p.M.geometry;p.loG=this.lo[k].clone();p.loG.setAttribute('aJig',p.jig);
      if(k!=='shorn')for(const m of this.sh){const s=new T.InstancedMesh(p.M.geometry,m,1);s.instanceMatrix=p.M.instanceMatrix;s.instanceColor=p.M.instanceColor;s.frustumCulled=false;s.receiveShadow=true;s.count=0;this.group.add(s);p.shells.push(s)}
      // かげ用の かるい形
      const c=new T.InstancedMesh(G.wool(k==='shorn'?'shorn':'cloud',4),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),1);c.instanceMatrix=p.M.instanceMatrix;c.castShadow=true;c.frustumCulled=false;c.count=0;this.group.add(c);p.cast=c}
    const woolS=felt({glow:.8,fuzz:1,grain:20});
    P('knot',G.wool('knot',7),woolS,1,{lo:G.wool('knot',4)});P('tail',G.wool('tail',5),woolS);P('neck',G.wool('mini',5),woolS);
    P('head',G.head(q>1?11:9),sk,1,{cast:true,lo:G.head(6)});P('ear',G.ear(q>1?5:4),sk,2,{cast:true,lo:G.ear(2)});P('leg',G.leg(q>1?14:10),sk,4,{cast:true,lo:G.leg(7)});
    P('bead',G.eyeBead(),pl,2,{recv:false,lo:G.eyeBead(1)});P('derp',G.eyeDerp(),pl,2,{recv:false});P('arc',G.eyeArc(),pl,2,{recv:false});P('lid',G.lid(),sk,2,{recv:false});
    P('nose',G.nose(),pl);P('mouth',G.mouth(),pl);P('openM',G.openMouth(),pl);P('tongue',G.tongue(),pl);
    const ck=new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3});P('cheek',G.cheek(),ck,2,{recv:false});
    P('hornRam',G.hornRam(),tx,1,{cast:true});P('hornNub',G.hornNub(),tx);
    for(const k in G.acc)P('a_'+k,G.acc[k](),k==='bell'?gl:tx,1,{cast:['hat','cap','chick','scarf'].includes(k)});
    // 足もとの かげ（やわらかい円）
    const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.72)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);
    const bg=new T.PlaneGeometry(2,2);bg.rotateX(-PI/2);this.blobM=new T.MeshBasicMaterial({alphaMap:null,map:t,color:'#2a2440',transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:false});this.blobM.onBeforeCompile=s=>{s.vertexShader='varying float vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=instanceColor.r;');s.fragmentShader='varying float vK;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.a*=vK;')};
    const b=P('blob',bg,this.blobM,2,{recv:false});b.M.renderOrder=2;
    this.sel=null}
  put(k,m,c){const p=this.parts[k],i=p.n;if(i>=p.M.instanceMatrix.count)return-1;p.n++;m.toArray(p.M.instanceMatrix.array,i*16);const a=p.M.instanceColor.array;if(c){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}else a[i*3]=a[i*3+1]=a[i*3+2]=1;return i}
  begin(){for(const k in this.parts)this.parts[k].n=0}
  blob(x,y,z,r,rz,yaw,k,up){if(k<=.01)return;q.setFromAxisAngle(Y,yaw);if(up){q2.setFromUnitVectors(Y,up);q.premultiply(q2)}m4.compose(v.set(x,y+.012,z),q,sc.set(r,1,rz));this.put('blob',m4,col.setRGB(k,1,1))}
  // 1ぴきを ならべる。s：pos,yaw,look(見た目),p(ポーズ),jig[4],up
  draw(s){const L=s.look,p=s.p,S=L.size,f=p.fold,leg=LEG*L.leg,fat=L.fat;
    const cy=lerp(leg+RY*L.woolS*(L.wool==='shorn'?.70:.80),RY*L.woolS*.86,f)*(1-abs(sin(p.roll))*.10)+p.lift+(s.bob||0);
    const sq=s.sq,sy=1+sq,sx=1-sq*.5;
    // からだ
    e.set(p.pitch,s.yaw,p.roll,'YXZ');q.setFromEuler(e);if(s.up&&s.up.y<.999){q2.setFromUnitVectors(Y,s.up);q.premultiply(q2)}if(s.spin){q.multiply(s.spin)}
    v.copy(s.pos);v.y+=cy*S*(s.held?1:sy);mB.compose(v,q,sc.set(S*sx,S*sy,S*sx));
    s.cx=v.x;s.cy=v.y;s.cz=v.z;
    const ws=L.woolS*(L.wool==='shorn'?.74:1);
    m4.makeScale(RX*ws*fat,RY*ws*(L.wool==='shorn'?.95:1),RZ*ws*(1+(fat-1)*.4));m4.premultiply(mT.makeTranslation(0,.015,-.02)).premultiply(mB);
    const wk='w_'+L.wool,i=this.put(wk,m4,L.cW);if(i>=0){const a=this.parts[wk].jig.array;a[i*4]=s.jx;a[i*4+1]=s.jy;a[i*4+2]=s.jz;a[i*4+3]=p.puff}
    // しっぽ
    e.set(-.5+.2*sin(s.t*2+s.id),sin(s.t*(s.happy>0?26:3)+s.id)*(s.happy>0?.6:.12),0);m4.compose(v.set(0,-.02,-(RZ*ws*1.02)),q.setFromEuler(e),sc.set(.085,.125,.085)).premultiply(mB);this.put('tail',m4,L.cW);
    // あし
    const lx=.165*fat*min(1,ws+.08),lz=.235*min(1,ws+.05);
    for(let k=0;k<4;k++){const sd=k&1?1:-1,fr=k<2?1:-1,ph=s.gait+(k===0||k===3?0:PI)+(s.gallop*(fr>0?.0:.9));const am=p.legs,sw=sin(ph)*am,up=max(0,cos(ph))*am;let ax=-sw*.75,az=0,y=up*.05,sl=1;
      if(p.stiff>0){ax=lerp(ax,fr*-.32,p.stiff);az=sd*.18*p.stiff}if(p.wig>0){ax+=sin(s.t*15+k*1.9)*.55*p.wig;az+=sd*.25*p.wig}
      if(f>0){ax=lerp(ax,fr>0?-1.25:1.15,f);sl=lerp(1,.62,f)}if(s.splay){ax=lerp(ax,fr>0?-1.35:1.35,s.splay);az=lerp(az,sd*.45,s.splay)}
      e.set(ax,0,az);m4.compose(v.set(sd*lx,lerp(-cy+(LEG+.045)*L.leg,-cy+.075,f)+y,fr*lz),q.setFromEuler(e),sc.set(L.legW*1.06,L.leg*sl*.77,L.legW*1.06)).premultiply(mB);this.put('leg',m4,L.cL)}
    // くび と あたま
    const g=p.graze,hs=L.head,hy=lerp(.235+.02*L.leg,-cy+.265*hs,g)+p.reach*.05-(f*.045)*(1-g),hz=lerp(.500*ws+.06,.640,g)+p.reach*.12;
    e.set(p.neckP+g*.62-p.pitch*.55*(1-g),p.neckY,p.neckR,'YXZ');q.setFromEuler(e);
    const hx=sin(p.neckY)*.10;mH.compose(v.set(hx,hy,hz),q,sc.set(hs*L.hw,hs,hs*L.hl));
    // くび：胴と あたまの あいだ
    {const ax=0,ay=.10,az=.26*ws,dx=hx*.8,dy=hy-ay-.02,dz=hz-.06-az,l=hypot(dx,dy,dz)||.01;q.setFromUnitVectors(Z,w.set(dx/l,dy/l,dz/l));m4.compose(v.set(ax+dx*.5,ay+dy*.5,az+dz*.5),q,sc.set(.165*L.neck,.165*L.neck,l*.5+.12)).premultiply(mB);this.put('neck',m4,L.wool==='shorn'?L.cF:L.cW)}
    mH.premultiply(mB);this.put('head',mH,L.cF);s.hx=mH.elements[12];s.hy=mH.elements[13];s.hz=mH.elements[14];
    const on=(k,x,y,z,rx,ry,rz,sx,sy,sz,c)=>{e.set(rx,ry,rz,'YXZ');m4.compose(v.set(x,y,z),q.setFromEuler(e),sc.set(sx,sy??sx,sz??sx)).premultiply(mH);return this.put(k,m4,c)};
    // 毛の ぼうし（前がみ）
    if(L.knot>0)on('knot',0,.165+L.knotY,-.045+L.knotZ,-.12,0,0,.150*L.knot*L.kw,.112*L.knot,.140*L.knot,L.cK);
    // みみ
    const fl=p.ear+.05*sin(s.t*1.7+s.id*3),ea=L.ear+fl-s.earV*.6;for(const sd of[-1,1]){const a=ea+(sd>0?L.earA:0);on('ear',sd*.190,.055,-.045,.0,sd*-.22,sd>0?a:PI-a,L.earL,L.earW,1,L.cE)}
    // 目
    const E=L.eyeP,cl=p.eye==='happy'||p.eye==='sleep'||p.eye==='shut',bl=p.blink>.5;
    for(const sd of[-1,1]){const k=sd<0?E.l:E.r;const sz=L.eyeS*(sd>0?L.eyeA:1);
      if(cl||bl)on('arc',k.p.x,k.p.y,k.p.z+.002,k.rx,k.ry,p.eye==='happy'?0:PI,sz*1.05*(L.eye==='derp'?1.25:1));
      else if(p.eye==='tight')on('arc',k.p.x,k.p.y,k.p.z+.002,k.rx,k.ry,sd*PI/2,sz*.9);
      else if(L.eye==='derp'||p.eye==='wide'){const d=L.eye==='derp'?L.derp:null,lx=p.look[0]*.5+(d?d[sd<0?0:2]:0),ly=p.look[1]*.4+(d?d[sd<0?1:3]:0);const wz=p.eye==='wide'?1.12:1;on('derp',k.p.x,k.p.y,k.p.z-.006,k.rx*.6-ly,k.ry*.55+lx,0,sz*wz)}
      else on('bead',k.p.x,k.p.y,k.p.z-.004,k.rx,k.ry,0,sz);
      const ld=max(L.lid,p.lid);if(!cl&&!bl&&ld>.02&&p.eye!=='tight'&&p.eye!=='wide'){const t=L.lidT;on('lid',k.p.x,k.p.y+.056*sz*(1-ld*1.0),k.p.z-.010,k.rx+.15,k.ry,sd*t,sz*1.10*(L.eye==='derp'?1.32:1),sz*1.05,sz*1.15*(L.eye==='derp'?1.5:1),L.cLid)}}
    // はな・くち
    const F=L.noseP,jx=p.jaw*.018;on('nose',F.p.x,F.p.y,F.p.z+.002,F.rx,0,0,L.noseS,L.noseS,1,L.cN);
    if(p.open>.06)on('openM',F.p.x+jx,F.p.y-.048-.012*p.open,F.p.z-.014,F.rx+.25,0,0,.75+.35*p.open,p.open*1.05,1);else on('mouth',F.p.x+jx,F.p.y-.014,F.p.z+.004,F.rx,0,0,L.mouthS,L.mouthS*(1+abs(p.jaw)*.25),1,L.cM);
    const tg=max(L.tongue,p.tongue);if(tg>.05&&p.open<.06)on('tongue',F.p.x+jx+.012,F.p.y-.040,F.p.z-.004,F.rx+.1,0,.12,1,tg,1);
    if(L.blush>0||s.happy>0)for(const sd of[-1,1]){const k=sd<0?L.ck.l:L.ck.r;on('cheek',k.p.x+k.n.x*.004,k.p.y+k.n.y*.004,k.p.z+k.n.z*.004,k.rx,k.ry,0,1,1,1,L.cC)}
    if(L.horn==='ram')on('hornRam',0,0,0,0,0,0,L.hornS,undefined,undefined,L.cH);else if(L.horn==='nub')on('hornNub',0,0,0,0,0,0,L.hornS,undefined,undefined,L.cH);
    // かざり
    const A=L.acc;if(A){const c=L.cA;if(A==='ribbon')on('a_ribbon',.13,.225+L.knotY,.02,-.2,.3,-.45,1.15,undefined,undefined,c);else if(A==='flower')on('a_flower',-.145,.20+L.knotY*.7,.095,-.35,-.45,0,1.1,undefined,undefined,c);else if(A==='sprig')on('a_sprig',.02,F.p.y-.035,F.p.z-.012,0,.2,0,1.25);else if(A==='glasses')on('a_glasses',0,E.r.p.y,max(E.r.p.z,.21)+.045,-.05,0,0,1.02,undefined,undefined,c);else if(A==='hat')on('a_hat',0,.215+L.knotY,-.03,-.16,0,.08,1.02);else if(A==='cap')on('a_cap',0,.175+L.knotY,-.05,-.22,0,0,1.05,undefined,undefined,c);else if(A==='crown')on('a_crown',0,.185+L.knotY,-.02,-.12,0,0,1);
      else if(A==='bell'||A==='scarf'){const nx=0,ny=lerp(.045,-.18,g),nz=lerp(.36*ws+.06,.44,g);if(A==='scarf'){e.set(.75+g*.5,0,0);m4.compose(v.set(nx,ny+.02,nz-.05),q.setFromEuler(e),sc.set(1.02,1,1)).premultiply(mB);this.put('a_scarf',m4,c)}else{e.set(-.2+sin(s.t*7+s.id)*.25*min(1,p.legs),0,sin(s.gait)*.3*p.legs);m4.compose(v.set(nx,ny-.055,nz+.115),q.setFromEuler(e),sc.set(.95,.95,.95)).premultiply(mB);this.put('a_bell',m4)}}
      else if(A==='chick'){e.set(0,sin(s.t*.7+s.id)*.8,0);m4.compose(v.set(0,RY*ws*.98+abs(sin(s.t*3+s.id))*.012,-.10),q.setFromEuler(e),sc.set(1,1,1)).premultiply(mB);this.put('a_chick',m4)}}
  }
  end(n){const near=n<=(this.q>1?70:36),sh=this.noShell?0:n<=(this.q>1?90:40)?3:n<=(this.q>1?160:80)?1:0;
    for(const k in this.parts){const p=this.parts[k];if(p.lowG)p.M.geometry=near?p.hiG:p.lowG;if(k==='ear')p.M.castShadow=near;p.M.count=p.n;p.M.visible=p.n>0;if(p.n){p.M.instanceMatrix.clearUpdateRanges();p.M.instanceMatrix.addUpdateRange(0,p.n*16);p.M.instanceMatrix.needsUpdate=true;p.M.instanceColor.clearUpdateRanges();p.M.instanceColor.addUpdateRange(0,p.n*3);p.M.instanceColor.needsUpdate=true;if(p.jig){p.jig.clearUpdateRanges();p.jig.addUpdateRange(0,p.n*4);p.jig.needsUpdate=true}}
      if(p.hi){p.M.geometry=near?p.hi:p.loG;p.cast.count=p.n;p.shells.forEach((s,i)=>{const on=sh===3||(sh===1&&i===1);s.count=on?p.n:0;s.visible=on&&p.n>0;s.geometry=p.M.geometry})}}}
}
// 見た目の設定を 計算ずみにする
export function makeLook(o){const L={size:1,wool:'moko',woolS:1,fat:1,leg:1,legW:1,head:1,hw:1,hl:1,neck:1,knot:1,kw:1,knotY:0,knotZ:0,ear:-.25,earA:0,earL:1,earW:1,eye:'bead',eyeS:1,eyeA:1,eyeX:.60,eyeY:.16,lid:0,lidT:0,derp:[0,0,0,0],noseS:1,mouthS:1,tongue:0,blush:0,horn:'',hornS:1,acc:'',cw:'#fffaf0',cf:'#ffe4d0',...o};
  const C=x=>new T.Color(x);L.cW=C(L.cw);L.cF=C(L.cf);L.cK=C(L.ck2||L.cw);L.cE=C(L.ce||L.cf);L.cL=C(L.cl||L.cf);const lum=L.cF.r*.3+L.cF.g*.6+L.cF.b*.1;L.cN=C(L.cn||(lum>.25?'#e58d86':'#7d5a5c'));L.cM=C(lum>.25?'#6b423a':'#c9aaa6');L.cLid=L.cF.clone().multiplyScalar(lum>.1?.90:1.25);L.cC=C(L.cc||'#ff7f7a');L.cH=C(L.ch||'#d9c19a');L.cA=C(L.ca||'#e2574c');
  const at=(x,y)=>{const f=G.onFace(x,y);f.ry=Math.atan2(f.n.x,f.n.z);f.rx=-Math.asin(f.n.y);return f};
  L.eyeP={l:at(-L.eyeX,L.eyeY),r:at(L.eyeX,L.eyeY+(L.eyeDY||0))};L.noseP=at(0,-.02);L.noseP.p.x=0;L.noseP.rx*=.6;const k={l:at(-L.eyeX*1.10,L.eyeY-.36),r:at(L.eyeX*1.10,L.eyeY-.36)};L.ck=k;return L}
