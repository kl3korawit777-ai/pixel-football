// สนามและสภาพอากาศ: สนามผูกกับทีมเหย้า อากาศคงที่ต่อนัดตามประเทศและเดือน ผลกับการเล่นอยู่ที่ WXFX ใน match.js
const WXN={clear:'ฟ้าใส',cloud:'เมฆมาก',rain:'ฝนตก',fog:'หมอกลง',snow:'หิมะตก',hot:'อากาศร้อน'},WXK=Object.keys(WXN);
const WXD={rain:'บอลไหลเร็วขึ้น ส่งและยิงคลาดขึ้นเล็กน้อย',snow:'บอลไหลช้าลง',hot:'เหนื่อยเร็วขึ้นเล็กน้อย'};
const TIMES={day:['กลางวัน','15.00 น.'],eve:['เย็น','17.30 น.'],night:['กลางคืน','20.00 น.']};
// น้ำหนักของ [ฟ้าใส เมฆ ฝน หมอก หิมะ ร้อน] ในหน้าหนาว (ธ.ค.-ก.พ.) ใบไม้ผลิ ร้อน ใบไม้ร่วง
const CLIM={
 TH:[[6,2,.5,1,0,2],[3,1,1,0,0,6],[1,2,6,0,0,2],[1,2,6,0,0,2]],JP:[[5,3,1,0,2,0],[5,3,3,0,0,0],[2,2,4,0,0,4],[5,3,3,0,0,0]],
 EN:[[2,4,4,3,1,0],[4,4,4,1,0,0],[5,4,3,0,0,1],[2,4,5,3,0,0]],ES:[[5,3,2,1,.3,0],[6,2,2,0,0,1],[3,1,0,0,0,7],[6,2,2,0,0,1]],
 IT:[[3,3,3,4,.5,0],[5,3,2,0,0,0],[4,1,1,0,0,5],[4,3,3,2,0,0]],DE:[[2,3,2,2,5,0],[4,4,3,0,.4,0],[5,3,3,0,0,1],[3,4,3,3,0,0]],
 FR:[[3,4,3,2,1.5,0],[5,3,3,0,0,0],[5,2,1,0,0,3],[4,3,3,2,0,0]],US:[[4,3,1,0,4,0],[5,3,3,0,0,0],[4,2,2,0,0,4],[6,3,2,1,0,0]],
 BR:[[2,2,4,0,0,4],[4,3,2,0,0,2],[6,3,1,1,0,1],[4,2,3,0,0,3]],SA:[[7,2,.4,.5,0,1],[4,1,.2,0,0,6],[1,0,0,0,0,9],[5,1,0,0,0,5]],
 TR:[[3,3,3,1,1.5,0],[5,3,2,0,0,0],[5,1,.5,0,0,4],[5,3,2,0,0,0]]};
const GRASS=[['#3aa655','#349a4d'],['#45ad4c','#3a9c42'],['#2f9a58','#288a4d'],['#5aa845','#4e9a3b'],['#37a24a','#2c8f3f'],['#63ad3f','#549d35'],['#339c63','#2a8b56'],['#4db052','#419f47'],['#3f9f3f','#348f36'],['#6aa83e','#5b9835'],['#2f9f4f','#279045']];
// ลักษณะสนามประจำประเทศ: p ลายหญ้าที่ใช้, g โทนหญ้า, ad สีป้าย, tx ข้อความป้าย, st สีที่นั่ง
const LOOKV={
 TH:{p:[0,4],g:0,ad:['#1f3f9e','#ffffff','#d92b2b','#ffffff'],tx:['SIAM','GOAL','PIXEL','BALL'],st:['#3a2a66','#46346d']},
 EN:{p:[1,0],g:4,ad:['#4a1d6e','#ffffff','#e0479e','#fff6dd'],tx:['KICK','PIXEL','GOAL','BOOT'],st:['#7a1f34','#8d2a40']},
 ES:{p:[0,1],g:5,ad:['#c22a1e','#ffd23c','#c22a1e','#fff6dd'],tx:['OLE','GOL','SOL','PIXEL'],st:['#7d2430','#a8842c']},
 IT:{p:[2,0],g:6,ad:['#1f7d46','#ffffff','#c9302c','#ffffff'],tx:['CALCIO','GOL','CIAO','PIXEL'],st:['#1f4f7d','#2a5f92']},
 DE:{p:[1,2],g:7,ad:['#1c1428','#ffd23c','#d92b2b','#ffffff'],tx:['TOR','KICK','PIXEL','FANS'],st:['#2e2e38','#3c3c48']},
 FR:{p:[4,2],g:2,ad:['#22408f','#ffffff','#d43a4a','#ffffff'],tx:['ALLEZ','BUT','PIXEL','BLEU'],st:['#26346e','#314284']},
 JP:{p:[3,1],g:1,ad:['#ffffff','#d62f45','#ffffff','#1f2f6e'],tx:['SAKURA','GOAL','PIXEL','KICK'],st:['#8f3a58','#a34a69']},
 US:{p:[1,3],g:8,ad:['#23305f','#ff4b3e','#ffffff','#23305f'],tx:['SOCCER','STAR','GOAL','PIXEL'],st:['#3b465c','#4a566e']},
 BR:{p:[4,3],g:9,ad:['#ffd23c','#168a45','#ffd23c','#2456b8'],tx:['GOL','SAMBA','PIXEL','BOLA'],st:['#1b6a3c','#23784a']},
 SA:{p:[2,3],g:3,ad:['#0f6b43','#ffffff','#c9a13b','#ffffff'],tx:['FALCON','GOAL','PIXEL','OASIS'],st:['#0f5a3c','#1a6a49']},
 TR:{p:[0,2],g:10,ad:['#d92b2b','#ffffff','#1c1428','#f2a01e'],tx:['GOL','PIXEL','KICK','HAYDI'],st:['#6e1a2a','#842436']}};
// ถ้วยยุโรป: หญ้าเขียวตามสนามเหย้า รอบสนามเป็นน้ำเงินทั้งหมด
const LOOKU={ad:['#0f2a8c','#1d4fd6','#0b1c66','#2f7bf0'],tx:['EURO','CUP','EURO','NIGHT'],st:['#142a78','#1b368f']};
// บรรยากาศของทัวร์นาเมนต์ทีมชาติ
const TOUR_LOOK={wc:{ad:['#0d5b49','#c98a12','#0a4437','#17806a'],tx:['WORLD','NATIONS','GOAL','WORLD'],st:['#0f4a3c','#146152'],base:'#0f5a46',line:'#ffd23c',kit:'#17806a',hot:'#ffd23c',beam:'255,215,120'},eu:{ad:['#3b2a8f','#c2407a','#2a1d6b','#5a3fc0'],tx:['EURO','NATIONS','EURO','GOAL'],st:['#2a1d6b','#3b2a8f'],base:'#3b2a8f',line:'#ffb3d9',kit:'#5a3fc0',hot:'#ff9acb',beam:'220,150,255'}};
Object.assign(LOOKU,{base:'#17389f',line:'#4f8cff',kit:'#2456d8',hot:'#6fb0ff',beam:'70,130,255'});
const lookOfCup=c=>TOUR_LOOK[c]||LOOKU;
const Venue={
  // สนามของทีม: ลายหญ้าและสีมาจากประเทศ ชนิดอัฒจันทร์และลู่วิ่งเป็นของแต่ละทีม
  team(t,div=t.div,land=World.landOf(t.id)||'TH'){const r=seeded(hash('venue'+t.id)),n=k=>Math.floor(r()*k),L=LOOKV[land]||LOOKV.TH;return{land,pat:L.p[n(2)],tone:L.g,stand:n(4),track:r()<.25,fill:div===1?.93:div===2?.68:.82}},
  // key = ข้อความที่บอกนัดนั้น ค่าเดิมให้ผลเดิมเสมอ
  sky(land,month,key){const r=seeded(hash('sky'+land+month+key)),W=(CLIM[land]||CLIM.TH)[Math.floor(month%12/3)],x=r(),time=x<.3?'day':x<.55?'eve':'night';let v=r()*W.reduce((a,b)=>a+b,0),i=0;while(i<5&&(v-=W[i])>=0)i++;
    let wx=WXK[i];if(wx==='hot'&&time==='night'&&land!=='TH'&&land!=='SA')wx='clear';return{time,wx}},
  make(t,land,month,key,div){return{...this.team(t,div,land),...this.sky(land,month,key)}},
  career(C){const n=Car.next(C),h=n.home?Car.team(C):n.opp,M=Cal.match(C.season,C.week);return this.make(h,Car.land(C),Cal.at(M).m,h.id+M)},
  nat(C){return this.make({id:'nat',div:1},Car.nation(C)[0] in LOOKV?Car.nation(C)[0]:'TH',Cal.at(Cal.nat(C.season,C.week)).m,'n'+C.season+C.week)},
  // นัดถ้วยยุโรป: กลางคืนเสมอ นัดชิงใช้สนามกลาง
  cup(t,land,month,key){const v=this.make(t,land,month,'u'+key,1);if(v.wx==='hot')v.wx='clear';return{...v,cup:1,time:'night',track:false,fill:.97,stand:v.stand===2?0:v.stand}},
  ucl(C){const M=Ucl.mine(C),d=Ucl.date(C,M.k,M.leg),l=UCLK[C.season%5],h=M.fin?{id:'final'+C.season,div:1}:M.home?Car.team(C):M.o;return this.cup(h,M.fin?l:C.ucl.T[h.id].land,Cal.at(d).m,h.id+d)},
  tour(T){const k=Tour.cur(T),L=Object.keys(LOOKV),l=L[(T.y>>1)%L.length];return{...this.cup({id:'tour'+T.k+T.y+k+(Tour.mine(T)||{}).o,div:1},l,Cal.at(Tour.date(T)).m,k),cup:T.k}},
  quick(t){return this.make(t,World.landOf(t.id)||'TH',randi(1,12),Math.random())},
  plain:t=>({...Venue.team(t),time:'day',wx:'clear'}),
  text:v=>TIMES[v.time][1]+' '+TIMES[v.time][0]+' '+WXN[v.wx]
};
