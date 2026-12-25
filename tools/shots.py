# 説明の絵・なかまカード・紹介画像を つくる
import sys;sys.path.insert(0,'/home/claude/sheeps/tools')
from pw import *
D='/home/claude/sheeps/img/'
RUN="(n)=>{for(let i=0;i<n;i++){__G.step(.033);__G.flock.begin();for(const s of __G.herd.list)__G.flock.draw(s)}__G.draw()}"
HIDE="*{transition:none!important}#top,#bar,#tip,#chip,#cnt,#cx,#load{display:none!important}"
def op(u,w,h):
    pg=page(w,h);pg.goto(f'http://127.0.0.1:{PORT}/sheeps/?{u}');pg.wait_for_function('window.__G&&__G.ready');pg.evaluate("__G.manual=true;__G.close()");pg.add_style_tag(content=HIDE);return pg
def sh(pg):return Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
def sv(im,n,w,h):im.resize((w,h),Image.LANCZOS).save(D+n+'.jpg',quality=86,optimize=True)
CAM="([x,y,z,Y,P,D])=>{const c=__G.ctl;c.T.set(x,y,z);c.target.set(x,y,z);c.Y=c.yaw=Y;c.P=c.pitch=P;c.D=c.dist=D;c.vy=c.vp=0}"
PUT="(L)=>{const h=__G.herd;h.list.length=0;for(const[i,x,z,yaw,st,o]of L){while(h.list.length<1||true){break}h.add(1,false,[x,z]);const s=h.list[h.list.length-1];}}"
MK="""(L)=>{const h=__G.herd,C=h.list[0].constructor;h.list.length=0;for(const[i,x,z,yaw,st,o]of L){const s=new C(h,i);s.pos.set(x,__G.W.sup(x,z,9),z);s.yaw=s.hd=yaw;s.g=true;s.set(st,99);Object.assign(s,o||{});h.list.push(s)}}"""
def main(which):
    if 'how' in which:
        pg=op('place=meadow&num=3',720,540)
        pg.evaluate(MK,[[0,.0,4.2,.35,'happy'],[2,-1.7,3.0,.8,'graze'],[1,1.7,2.9,-.6,'stand']]);pg.evaluate(CAM,[0,.55,4.2,.1,.16,3.6]);pg.evaluate(RUN,20)
        pg.evaluate("()=>{const s=__G.herd.list[0];__G.U.uTouch.value.set(s.cx+.12,s.cy+.36,s.cz+.05,.5);__G.herd.list[0].emo('♥');__G.fx.update(.25);__G.draw()}");sv(sh(pg),'how-pet',480,360)
        pg.evaluate(MK,[[9,0,4,.5,'stare'],[2,-2.2,2.8,.8,'stand'],[11,2.2,2.9,-.5,'stare']]);pg.evaluate("""()=>{const h=__G.herd,C=h.list[0].constructor,s=new C(h,5);s.pos.set(.05,1.42,4);s.yaw=s.hd=.45;s.set('held',99);s.held=true;h.list.push(s)}""");pg.evaluate(CAM,[0,1.0,4,.05,.12,5.4]);pg.evaluate(RUN,30);sv(sh(pg),'how-lift',480,360)
        pg.evaluate("()=>{__G.herd.list.length=0;__G.herd.add(40,false)}");pg.evaluate(CAM,[0,1.7,1,.2,.18,10]);pg.evaluate(RUN,30);pg.evaluate("()=>{const h=__G.herd;for(let i=0;i<26;i++){h.add(1,true,[(i%7-3)*.75,1+(i%4)*.6]);const s=h.list[h.list.length-1];s.pos.y=1.2+((i*37)%26)*.19;s.g=false}}");pg.evaluate(RUN,4);sv(sh(pg),'how-more',480,360)
        pg.evaluate("()=>{const h=__G.herd;h.list.length=0;h.add(16,false);h.list.forEach((s,i)=>{const x=-2.4+(i%4)*.95-(i>>2)*.2,z=2.4+(i>>2)*.85;s.pos.set(x,__G.W.H(x,z),z)});__G.setDog(true);__G.dog.pos.set(4,0,4.6);__G.dog.y=0;__G.dog.go=[1.6,4]}");pg.evaluate(CAM,[.5,.6,3.4,.1,.36,7.8]);pg.evaluate(RUN,16);sv(sh(pg),'how-dog',480,360);pg.evaluate("__G.setDog(false)")
        pg.evaluate(MK,[[0,-.75,3.5,.35,'graze'],[11,.25,3.35,-.05,'stand'],[2,1.35,3.4,-.5,'graze'],[5,-1.9,3.9,.9,'stand'],[7,2.5,2.6,-.8,'stand']]);pg.evaluate("()=>{__G.herd.addFood(.2,4.75);for(const s of __G.herd.list){s.st=s.id===0||s.id===2?'graze':'stand';s.wait=0}}");pg.evaluate(CAM,[0,.5,4,.0,.26,5.0]);pg.evaluate(RUN,24);sv(sh(pg),'how-food',480,360)
        pg.evaluate("()=>{__G.herd.food=[];__G.fx.clear();__G.W.setSky('night')}");pg.evaluate(MK,[[0,.0,2.2,1.57,'stand'],[7,-1.7,2.2,1.57,'stand'],[9,-3.0,2.0,1.57,'stand'],[14,-2.6,.8,1.4,'stand'],[4,2.2,1.4,1.2,'stand']]);pg.evaluate("()=>{const s=__G.herd.list[0];s.set('stand',9);s.pos.y+=.62;s.g=false;s.v.set(1.0,.3,0)}");pg.evaluate(CAM,[-.1,.95,1.9,.05,.12,6.2]);pg.evaluate("()=>{__G.step(.02);const s=__G.herd.list[0];s.p.pitch=-.12;s.p.eye='happy';s.p.legs=.9;s.gait=1.2;__G.draw()}");sv(sh(pg),'how-count',480,360)
        for k,c in(('meadow',[0,.9,1.5,.28,.22,9.0]),('desk',[0,1.1,.6,.1,.34,11.5])):
            pg=op(f'place={k}&num=30',720,480);pg.evaluate(CAM,c);pg.evaluate(RUN,40);sv(sh(pg),'p-'+k,480,320)
    if 'card' in which:
        pg=page(400,300);pg.goto(f'http://127.0.0.1:{PORT}/sheeps/tools/model.html');pg.wait_for_function('window.ok');keys=pg.evaluate("import('../js/cast.js?v=2').then(m=>m.CAST.map(c=>c.key))")
        P={'moko':{},'taisho':{'p':{'neckP':-.15}},'pokan':{'p':{'neckR':.2}},'nemu':{'big':2.95,'p':{'eye':'sleep','neckP':.15,'neckR':.12}},'pyon':{'p':{'eye':'happy','lift':.22,'legs':1},'gait':1},'biku':{'p':{'eye':'wide','stiff':1}},'gon':{'p':{'neckP':.18}},'mee':{'p':{'open':1,'neckP':-.25,'eye':'happy'}},'koro':{'p':{'roll':3.14,'wig':1,'eye':'open'}},'mofu':{'p':{'neckR':.18}},'tsuru':{'p':{'eye':'open'}},'howa':{'p':{'neckP':-.18,'neckR':.28,'tongue':1}},'kun':{'p':{'neckP':.3,'reach':.6}},'don':{'p':{'neckP':.15}},'noso':{'p':{'eye':'open'}},'peta':{'p':{'fold':1,'lid':.45}}}
        for i,k in enumerate(keys):
            c=P.get(k,{});s=pg.evaluate("i=>__s=window.__m?0:0",0) if 0 else None
            im=img(pg.evaluate("""([i,o])=>{const s=mk(i,0,0,.30,o),z=s.look.size,w=Math.max(1,s.look.woolS**.8),d=(z<.7?3.5:o.big||2.65)*z*w;return shot([s],600,520,[d*.05,.62*z+d*.24,d],[.10*z,.50*z*w+(o.p&&o.p.lift?.1:0),.1],30)}""",[i,c]));sv(im,'c-'+k,300,260)
    if 'ogp' in which:
        pg=op('place=meadow&num=70',1200,630);pg.evaluate(CAM,[0,1.35,1.8,.18,.20,9.4]);pg.evaluate(RUN,60)
        pg.evaluate("()=>{for(const s of __G.herd.list){if(!s.on&&!s.busy){s.set('stare',99);s.yaw=s.hd=.18+Math.sin(s.id*7)*.55}}}");pg.evaluate(RUN,45);pg.evaluate("()=>{for(const e of __G.fx.sp)e.s.visible=false;__G.draw()}")
        pg.add_style_tag(content="@font-face{font-family:'ZM';font-weight:900;src:url(/work/package/files/zen-maru-gothic-japanese-900-normal.woff2)}");pg.evaluate("document.fonts.load('900 90px ZM','ただひつじ')")
        F="font-family:ZM,'Zen Maru Gothic','M PLUS Rounded 1c','BIZ UDPGothic','Noto Sans CJK JP',sans-serif"
        pg.evaluate("(F)=>{const d=document.createElement('div');d.id='og';d.innerHTML=`<div style=\"position:fixed;z-index:9;left:0;right:0;top:34px;text-align:center;${F};font-weight:900;font-size:104px;line-height:1.1;color:#4a3a3c;-webkit-text-stroke:20px #fffaf0;paint-order:stroke fill\">ただただひつじ</div>`;document.body.append(d)}",F)
        sh(pg).save('/home/claude/sheeps/ogp.jpg',quality=88,optimize=True)
        pg=page(400,300);pg.goto(f'http://127.0.0.1:{PORT}/sheeps/tools/model.html');pg.wait_for_function('window.ok');im=img(pg.evaluate("shot([mk(0,0,0,.18,{})],720,720,[.05,.95,2.5],[.0,.60,.12],27)"));im.resize((256,256),Image.LANCZOS).save('/home/claude/sheeps/icon.png')
main(sys.argv[1:] or['how','card','ogp'])
