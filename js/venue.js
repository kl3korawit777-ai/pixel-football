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
 BR:[[2,2,4,0,0,4],[4,3,2,0,0,2],[6,3,1,1,0,1],[4,2,3,0,0,3]],SA:[[7,2,.4,.5,0,1],[4,1,.2,0,0,6],[1,0,0,0,0,9],[5,1,0,0,0,5]]};
const GRASS=[['#3aa655','#349a4d'],['#45ad4c','#3a9c42'],['#2f9a58','#288a4d'],['#5aa845','#4e9a3b']];
const Venue={
  team(t,div=t.div){const r=seeded(hash('venue'+t.id)),n=k=>Math.floor(r()*k);return{pat:n(5),tone:n(GRASS.length),stand:n(4),track:r()<.25,fill:div===1?.93:div===2?.68:.82}},
  // key = ข้อความที่บอกนัดนั้น ค่าเดิมให้ผลเดิมเสมอ
  sky(land,month,key){const r=seeded(hash('sky'+land+month+key)),W=(CLIM[land]||CLIM.TH)[Math.floor(month%12/3)],x=r(),time=x<.3?'day':x<.55?'eve':'night';let v=r()*W.reduce((a,b)=>a+b,0),i=0;while(i<5&&(v-=W[i])>=0)i++;
    let wx=WXK[i];if(wx==='hot'&&time==='night'&&land!=='TH'&&land!=='SA')wx='clear';return{time,wx}},
  make(t,land,month,key,div){return{...this.team(t,div),...this.sky(land,month,key)}},
  career(C){const n=Car.next(C),h=n.home?Car.team(C):n.opp,M=Cal.match(C.season,C.week);return this.make(h,Car.land(C),Cal.at(M).m,h.id+M)},
  nat(C){return this.make({id:'nat',div:1},'TH',Cal.at(Cal.nat(C.season,C.week)).m,'n'+C.season+C.week)},
  quick(t){return this.make(t,World.landOf(t.id)||'TH',randi(1,12),Math.random())},
  plain:t=>({...Venue.team(t),time:'day',wx:'clear'}),
  text:v=>TIMES[v.time][1]+' '+TIMES[v.time][0]+' '+WXN[v.wx]
};
