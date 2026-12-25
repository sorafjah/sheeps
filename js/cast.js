// なかまたち：見た目と 性格
import {makeLook} from './flock.js?v=2';
// 性格：like=その行動の出やすさ  follow=つられやすさ  nerve=びっくりしやすさ  speed=はやさ
export const PERS={
  boss:{kind:'リーダー気どり',follow:.05,nerve:.5,speed:1,like:{march:9,stare:2,hopline:3,climb:3}},
  tail:{kind:'ついてくだけ',follow:1.6,nerve:.9,speed:1,like:{tag:7,march:0}},
  glut:{kind:'くいしんぼう',follow:.4,nerve:.3,speed:.9,like:{graze:16,sleep:1}},
  doze:{kind:'いつも ねむい',follow:.25,nerve:.15,speed:.6,like:{sleep:12,tip:4,loaf:5}},
  faint:{kind:'びびり',follow:1,nerve:3,speed:1.1,like:{faint:3,stare:2,tag:3}},
  butt:{kind:'あばれんぼう',follow:.2,nerve:.2,speed:1.25,like:{butt:11,hopline:2}},
  daze:{kind:'ぼんやり',follow:.35,nerve:.25,speed:.7,like:{stare:10,forget:8,wall:3}},
  hop:{kind:'はねっこ',follow:.6,nerve:.8,speed:1.35,like:{binky:13,ride:6,hopline:5}},
  cling:{kind:'あまえんぼう',follow:.5,nerve:.5,speed:1,like:{come:10,flop:2}},
  contra:{kind:'へそまがり',follow:-1,nerve:.4,speed:1,like:{march:2,sit:5,stare:2}},
  clumsy:{kind:'うっかりもの',follow:.7,nerve:.7,speed:1.1,like:{trip:9,wall:7,flop:5}},
  mount:{kind:'のりたがり',follow:.4,nerve:.4,speed:1.1,like:{ride:13,climb:7}},
  slow:{kind:'マイペース',follow:.08,nerve:.08,speed:.5,like:{loaf:7,graze:7,sit:4}},
  bleat:{kind:'おしゃべり',follow:.7,nerve:.7,speed:1,like:{bleat:12}},
  spin:{kind:'ぐるぐるずき',follow:.5,nerve:.5,speed:1.1,like:{circle:12}},
  sneeze:{kind:'くしゃみや',follow:.6,nerve:.7,speed:1,like:{sneeze:10}},
  boke:{kind:'ぼけーっと',follow:.05,nerve:.05,speed:.6,like:{boke:14,stare:3}},
  oshiri:{kind:'おしりおい',follow:.8,nerve:.4,speed:1.15,like:{oshiri:16}},
  brave:{kind:'こわいものしらず',follow:.2,nerve:0,speed:1.15,brave:true,like:{come:4,climb:5,hurdle:5,butt:2}},
  noro:{kind:'のんびりや',follow:.3,nerve:.05,speed:.28,slow:true,like:{march:3,stare:3,loaf:2}},
  suwari:{kind:'すわりこみ',follow:.4,nerve:.1,speed:.8,like:{plop:14,sit:5}}
};
const c=(key,name,p,about,look,x={})=>({key,name,p,about,look,...x});
export const CAST=[
  c('moko','もこ','tail','まえの おしりだけを 見て あるく。どこへ いくのかは しらない。',{blush:1},{vo:1}),
  c('taisho','たいしょう','boss','じしん まんまんで 先頭を あるく。いきさきは きめていない。',{size:1.22,cf:'#6b5550',cl:'#5a4743',horn:'ram',hornS:1.12,cw:'#f7ecd6',lid:.36,lidT:.32,knot:.8,eyeS:.95,fat:1.08},{vo:.62}),
  c('mugi','むぎ','glut','いつでも くちに くさが ある。たべながら ねる。',{size:1.08,fat:1.2,cw:'#f3deb4',cf:'#fbe9d2',acc:'sprig',blush:1,eyeX:.64},{vo:.85}),
  c('pokan','ぽかん','daze','なにか しようとして、わすれる。きょうも わすれた。',{eye:'derp',derp:[-.42,.10,.38,-.22],eyeA:1.16,cw:'#fffdf6',cf:'#ffe3cc',tongue:.9,ear:.1,knot:.9},{vo:.95}),
  c('nemu','ねむ','doze','たったまま ねて、たおれる。たおれても ねている。',{wool:'cloud',woolS:1.08,cw:'#dfe3f2',cf:'#8d86a0',cl:'#7b7490',lid:.55,acc:'cap',ca:'#7f9fe0',knot:.7,ear:-.55},{vo:.75}),
  c('pyon','ぴょん','hop','うれしいと はねる。うれしくなくても はねる。',{size:.62,head:1.30,leg:1.15,eyeS:1.18,cw:'#fffaf2',cf:'#ffe6d8',blush:1,knot:.75,earL:1.15,acc:'ribbon',ca:'#f0697e'},{vo:1.5}),
  c('kuro','くろべえ','contra','みんなが 右なら 左。みんなが 左でも 左。',{cw:'#6a606e',cf:'#574c58',cl:'#4a414b',lid:.42,lidT:.42,knot:1.05,ear:-.1},{vo:.8}),
  c('biku','びくすけ','faint','おどろくと かたまって、そのまま よこに たおれる。',{size:.86,eye:'derp',derp:[0,0,0,0],eyeS:.95,cw:'#fbf3e6',cf:'#ffdcc8',head:1.08,ear:-.75,fat:.92,knot:.85},{vo:1.25}),
  c('gon','ごんた','butt','ずつきの めいじん。ただし、だいたい はずれる。',{size:1.12,cw:'#c69a6d',cf:'#7d5a48',cl:'#6a4a3b',horn:'ram',ch:'#efdcb4',lid:.40,lidT:.52,knot:.7,legW:1.2},{vo:.66}),
  c('wata','わたあめ','slow','毛を かりわすれて 3ねん。まえは 見えていない。',{wool:'moko',woolS:1.46,size:1.05,knot:1.75,kw:1.1,knotZ:.075,knotY:-.035,cw:'#fff6f3',cf:'#f7d8cd',ear:-.6,leg:.95,blush:1,neck:1.4},{vo:.7}),
  c('tsuru','つるりん','sneeze','きのう 毛を かられた。ちょっと さむい。',{wool:'shorn',cw:'#fbe3d8',cf:'#f8d5c4',knot:.95,ck2:'#fffaf0',acc:'scarf',ca:'#e8604f',eyeX:.58,blush:1,neck:.8},{vo:1.1}),
  c('mee','めーこ','bleat','めえ、と いうと だれかが めえ、と いう。それが たのしい。',{cw:'#fffaf0',cf:'#c98f6c',cl:'#b67d5c',ce:'#d79e7c',acc:'flower',ca:'#ffffff',eyeS:1.06,knot:1.1},{vo:1.15}),
  c('koro','ころん','clumsy','なにも ない ところで ころぶ。あおむけに なると おきられない。',{size:.92,wool:'cloud',fat:1.16,cw:'#fff8ea',cf:'#fbe0cc',eyeX:.68,eyeY:.08,eyeS:.92,blush:1,leg:.82,earA:-.7,knot:.9},{vo:1.05}),
  c('noko','のっこ','mount','たかい ところが すき。だれかの せなかも たかい ところ。',{size:.66,head:1.24,leg:1.05,cw:'#e9d3ae',cf:'#fff1e2',horn:'nub',ch:'#b79a72',eyeS:1.12,blush:1,knot:.7},{vo:1.45}),
  c('mofu','ろん毛','cling','じまんの ロングヘア。なでてもらうまで はなれない。',{wool:'long',cw:'#f6e3c0',cf:'#f1cfae',knot:1.35,kw:1.05,knotZ:.055,knotY:-.015,acc:'bell',size:1.02,ear:-.5,blush:1,eyeY:.06},{vo:.95}),
  c('guru','ぐるめ','spin','まわりはじめると とまらない。めがねは だて。',{cw:'#efe9e2',cf:'#83706c',cl:'#70605c',acc:'glasses',ca:'#e0a33a',eyeS:.95,knot:1.25},{vo:.9}),
  c('howa','ほわ','boke','とおくを 見ている。なにも 見ていないかもしれない。',{wool:'cloud',cw:'#e6f1fb',cf:'#fde6d6',eye:'derp',derp:[.05,.3,-.05,.32],eyeS:1.05,knot:1.15,blush:1,ear:-.7},{vo:.9}),
  c('kun','くんくん','oshiri','まえの おしりが 気になって しかたない。',{size:.9,cw:'#f8ecd2',cf:'#b98266',cl:'#a5715a',noseS:1.45,eyeS:1.08,knot:.65,earL:1.25,ear:-.6},{vo:1.2}),
  c('don','どんと','brave','こわい ものが ない。わんこにも むかっていく。',{size:1.1,cw:'#fffaf0',cf:'#57494a',cl:'#4a3d3f',acc:'scarf',ca:'#3f8fc9',lid:.25,lidT:.45,knot:.85,horn:'nub',ch:'#e3cfa8'},{vo:.72}),
  c('noso','のそり','noro','ついた ころには、みんな かえっている。',{size:1.15,fat:1.15,cw:'#d9ccb4',cf:'#ead3bd',lid:.55,knot:.9,ear:-.85,leg:.85},{vo:.6}),
  c('peta','ぺたん','suwari','すぐ すわる。すわったら、てこでも うごかない。',{size:.95,fat:1.22,leg:.8,cw:'#ffe9ee',cf:'#fff0e2',acc:'flower',ca:'#ffb4c8',blush:1,lid:.2,knot:1.1},{vo:1.0})
];
for(const m of CAST){m.L=makeLook(m.look)}
// 17ひきめからは くみあわせで うまれる。番号が おなじなら いつも おなじ子
const N1='しらたま わたげ ぽてと だんご まんじゅう うどん とうふ もなか ゆきみ めれんげ ぽわん ふかふか もふみ めんま くもすけ わんたん ぎょうざ はんぺん しろみ おもち きなこ あんず ここあ らて まろん ぷりん ばにら ちくわ こむぎ おこげ すあま ういろう まくら ふとん けいと せーた ぽんぽん ふわり そふと くるみ ごま しめじ なめこ えのき おでん ちゃい もか めめ めろ めぐ めんたい めだま めんどう めいじん めっきり めきめき ほっけ にぼし たくあん おかゆ ぬか いなり おふ ゆば しらす みそ とろろ てんかす ねぎま あられ おかき かすてら ばうむ しふぉん ましゅ まろ ぺんね にょき ぽんず わらび さとう しお こしょう ぼんやり のんき ひなた うたた すやり ぐう むにゃ とぼけ ぽけ へのへの もへじ たろう はなこ よしお かずこ しげる ぶちょう かちょう しんじん ばいと たなか すずき さとうさん やまだ'.split(' ');
const rng=s=>{s=(s*7919+13)%2147483647;return()=>(s=(s*16807)%2147483647)/2147483647};
export function member(i){if(i<CAST.length)return CAST[i];const R=rng(i+3);for(let k=0;k<5;k++)R();const pick=(a)=>a[R()*a.length|0],pk=Object.keys(PERS);const P=pick(pk);const lamb=R()<.24,rare=(i%47)===0;
  const wools=[['#fffaf0',5],['#fbf0da',4],['#f0dcb6',2.4],['#d9c3a2',1.2],['#b08a64',1.1],['#8a7a74',1],['#c9c4c6',1.4],['#6a606e',1.2],['#eee8e4',2]],faces=['#ffe4d0','#ffe9d9','#6b5550','#574c58','#c98f6c','#8c6a5a','#fbe0cc','#83706c','#e9c7a6','#fff3e6'];let r=R()*wools.reduce((a,b)=>a+b[1],0),cw='#fff';for(const[w,k]of wools){r-=k;if(r<0){cw=w;break}}
  let cf=pick(faces);if(cw==='#6a606e'&&R()<.5)cf='#e9c7a6';const L={cw,cf,size:lamb?.58+R()*.12:.88+R()*.32,head:lamb?1.2+R()*.12:.94+R()*.14,hw:.94+R()*.14,hl:.92+R()*.2,leg:lamb?1.1:.8+R()*.4,fat:.9+R()*.32,wool:pick(['moko','moko','moko','cloud','cloud','long','shorn'].slice(0,R()<.55?4:7)),woolS:.94+R()*.2,knot:R()<.12?0:.65+R()*.7,ear:-.8+R()*1.0,earA:R()<.15?(R()-.5)*1.4:0,earL:.85+R()*.35,eyeX:.54+R()*.15,eyeY:.05+R()*.14,eyeS:.86+R()*.32,blush:R()<.45?1:0,tongue:R()<.08?1:0,noseS:.9+R()*.3};
  if(R()<.13){L.eye='derp';L.derp=[(R()-.5)*.9,(R()-.5)*.4,(R()-.5)*.9,(R()-.5)*.4];L.eyeA=.9+R()*.35}if(R()<.22){L.lid=.25+R()*.35;L.lidT=(R()-.35)*.8}if(!lamb&&R()<.2){L.horn='ram';L.hornS=.8+R()*.4;L.ch=pick(['#d9c19a','#a58d72','#f0e2c4'])}else if(R()<.15)L.horn='nub';if(L.wool==='long'){L.knot*=1.2;L.knotZ=.04}if(R()<.06){L.woolS=1.4;L.wool='moko';L.knot=1.6;L.knotZ=.06}
  if(R()<.30){L.acc=pick(['bell','ribbon','flower','sprig','scarf','glasses','hat','crown','chick','cap','bell']);L.ca=pick(['#e2574c','#3f8fc9','#f0b13c','#5aa35a','#e87fa0','#8f78c9'])}
  if(rare){Object.assign(L,[{cw:'#ffc3d4',cf:'#fff1ea',blush:1,acc:'crown'},{cw:'#ffd257',cf:'#fff0c9',blush:1,horn:'ram'},{cw:'#b9dcf7',cf:'#f4f8ff',blush:1,wool:'cloud'},{cw:'#cfeec0',cf:'#fff6e6',blush:1,acc:'flower',ca:'#fff'}][(i/47|0)%4])}
  const n=N1[(i-CAST.length)%N1.length];return{key:'m'+i,name:n+(i-CAST.length>=N1.length?' 2ごう':''),p:P,look:L,L:makeLook(L),vo:lamb?1.35+R()*.3:.65+R()*.6,rare}}
