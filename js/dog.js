// わんこ：ゆびに ついてくる 牧羊犬（コーギー）
import * as T from 'three';
import {mergeGeometries} from '../lib/BufferGeometryUtils.js';
import {felt} from './flock.js?v=1';import {paint,ball} from './geo.js?v=1';
const {sin,cos,PI,max,min,hypot,exp,atan2,abs}=Math,V3=T.Vector3;
const mk=L=>mergeGeometries(L.map(([g,c,p,s=[1,1,1],r=[0,0,0]])=>{if(g.attributes.uv)g.deleteAttribute('uv');g=paint(g,c);g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new V3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new V3(...s)));return g}));
export class Dog{
  constructor(scene){const O='#e9a35a',W='#fff6ea',K='#2a1d1a',m=felt({fuzz:.7,glow:.7,grain:26}),S=(...a)=>ball(1,20,14);this.root=new T.Group();this.root.visible=false;scene.add(this.root);const M=(g,par)=>{const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;par.add(e);return e};
    this.body=new T.Group();this.root.add(this.body);M(mk([[S(),O,[0,0,-.02],[.21,.195,.36]],[S(),W,[0,-.05,.20],[.165,.165,.19]],[S(),W,[0,-.075,-.05],[.175,.13,.29]],[S(),W,[0,-.02,-.30],[.12,.12,.09]],[new T.TorusGeometry(.165,.026,8,24),'#e2574c',[0,.085,.235],[1,1,1],[-.45,0,0]],[S(),'#f7c23c',[0,-.06,.385],[.032,.032,.025]]]),this.body);
    this.head=new T.Group();this.head.position.set(0,.20,.33);this.body.add(this.head);M(mk([[S(),O,[0,0,0],[.195,.175,.18]],[S(),W,[0,-.02,.10],[.070,.165,.12]],[S(),W,[0,-.065,.17],[.092,.066,.11]],[S(),K,[0,-.035,.275],[.031,.024,.020]],[S(),K,[-.088,.02,.150],[.024,.030,.016]],[S(),K,[.088,.02,.150],[.024,.030,.016]],[S(),'#ffffff',[-.094,.032,.165],[.008,.009,.005]],[S(),'#ffffff',[.082,.032,.165],[.008,.009,.005]],[S(),'#f58f98',[0,-.135,.215],[.030,.012,.048],[.5,0,0]]]),this.head);
    this.ears=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.115,.12,-.01);g.rotation.z=-s*.28;M(mk([[new T.ConeGeometry(.078,.20,14),O,[0,.08,0],[1,1,.45]],[new T.ConeGeometry(.045,.13,12),'#ffd0c0',[0,.065,.022],[1,1,.4]]]),g);this.head.add(g);return g});
    this.legs=[0,1,2,3].map(i=>{const g=new T.Group();g.position.set((i&1?1:-1)*.115,-.10,i<2?.20:-.23);M(mk([[new T.CylinderGeometry(.052,.048,.17,12),i<2?W:O,[0,-.075,0]],[S(),W,[0,-.155,.018],[.058,.036,.070]]]),g);this.body.add(g);return g});
    this.tail=new T.Group();this.tail.position.set(0,.09,-.35);M(mk([[S(),O,[0,.045,-.02],[.055,.075,.055]]]),this.tail);this.body.add(this.tail);
    this.pos=new V3();this.v=new V3();this.yaw=0;this.t=0;this.go=null;this.gait=0;this.sp=0;this.idle=0;this.y=0;this.vy=0;this.barkT=1}
  show(v,x,z,W){this.on=v;this.root.visible=v;if(v){this.pos.set(x,0,z);this.y=2.2;this.vy=0;this.go=null;this.idle=0}}
  update(dt,W,snd,fx){if(!this.on)return;this.t+=dt;const p=this.pos;let sp=0;if(this.go){const dx=this.go[0]-p.x,dz=this.go[1]-p.z,d=hypot(dx,dz);if(d>.12){sp=min(6.2,d*5);const a=atan2(dx,dz);let w=a-this.yaw;while(w>PI)w-=2*PI;while(w<-PI)w+=2*PI;this.yaw+=w*(1-exp(-dt*13))}}this.sp+=(sp-this.sp)*(1-exp(-dt*9));p.x+=sin(this.yaw)*this.sp*dt;p.z+=cos(this.yaw)*this.sp*dt;const q=W.inside(p.x,p.z,.3);p.x=q[0];p.z=q[1];
    for(const o of W.solids){if(o.top+(o.y0||0)-p.y<.3)continue;const ex=p.x-o.x,ez=p.z-o.z,R=.3;if(o.r){const d=hypot(ex,ez)||.01;if(d<o.r+R){p.x=o.x+ex/d*(o.r+R);p.z=o.z+ez/d*(o.r+R)}}else if(!o.fence){const lx=ex*o.c-ez*o.s,lz=ex*o.s+ez*o.c;if(abs(lx)<o.hw+R&&abs(lz)<o.hd+R){const a=o.hw+R-abs(lx),b=o.hd+R-abs(lz);let ux=0,uz=0;if(a<b)ux=(lx<0?-1:1)*a;else uz=(lz<0?-1:1)*b;p.x+=ux*o.c+uz*o.s;p.z+=-ux*o.s+uz*o.c}}}
    const h=W.sup(p.x,p.z,p.y+.5);this.vy-=13*dt;this.y+=this.vy*dt;if(this.y<=h){if(this.vy<-3){snd.poff();this.vy*=-.3}else this.vy=0;this.y=h}else if(this.y-h<.12&&this.vy<=0)this.y=h;p.y=h;
    const run=min(1,this.sp/3.5);this.gait+=dt*(this.sp*5.2);this.idle=this.sp<.2?this.idle+dt:0;const sit=min(1,max(0,this.idle-1.2)*3);
    this.root.position.set(p.x,this.y,p.z);this.root.rotation.y=this.yaw;this.body.position.y=.285+abs(sin(this.gait))*.07*run-sit*.03;this.body.rotation.x=sin(this.gait*1)*.11*run-sit*.62;this.body.rotation.z=0;
    this.legs.forEach((l,i)=>{l.rotation.x=sin(this.gait+(i<2?0:2.4)+(i&1)*.5)*.95*run+sit*(i<2?.62:-.75)});this.head.rotation.x=sit*.55-run*.1;this.head.rotation.z=sin(this.t*1.1)*.12*(1-run);this.tail.rotation.z=sin(this.t*(12+run*9))*.7;this.ears.forEach((e,i)=>{e.rotation.x=-run*.55+sin(this.gait*2)*.1*run});
    if(run>.6&&(this.dT=(this.dT||0)-dt)<0){this.dT=.13;fx.puff(p.x,p.y+.05,p.z,1)}if(run>.5&&(this.barkT-=dt)<0){this.barkT=1.4+Math.random()*2.4;snd.bark()}}
}
