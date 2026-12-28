// เควสประจำสโมสรและการต่อรองสัญญา
// เควสสร้างจากรหัสสโมสร ตำแหน่ง และฤดูกาล จึงคงที่ทั้งฤดูกาลและไม่ต้องเก็บลงเซฟ
const STATUS=['ดาวรุ่ง','หมุนเวียน','ตัวหลัก','ซูเปอร์สตาร์'],ST_ADD=[-2.5,0,2.5,5]; // ผลต่อเกณฑ์ลงตัวจริง (แต้ม OVR)
const FOLLOW_MAX=3;
// key: [ข้อความ, หน่วย, ตัดสินตอนจบฤดูกาลเท่านั้นหรือไม่]
const QUESTS={
 g:['ยิง # ประตู','ประตู'],ag:['ยิงจากลูกกลางอากาศ # ประตู','ประตู'],on:['ยิงเข้ากรอบ # ครั้ง','ครั้ง'],a:['แอสซิสต์ # ครั้ง','ครั้ง'],ga:['ยิงรวมแอสซิสต์ # ครั้ง','ครั้ง'],
 pc:['ส่งบอลสำเร็จ # ครั้ง','ครั้ง'],tk:['แย่งบอลสำเร็จ # ครั้ง','ครั้ง'],cs:['ทีมไม่เสียประตู # นัดที่คุณลงเล่น','นัด'],sv:['เซฟ # ครั้ง','ครั้ง'],ap:['ลงสนาม # นัด','นัด'],gd:['ได้คะแนนฟอร์ม 7.5 ขึ้นไป # นัด','นัด'],
 avg:['คะแนนฟอร์มเฉลี่ย # ขึ้นไป (ลง 8 นัดขึ้นไป)','คะแนน',1],top3:['พาทีมจบ 3 อันดับแรก','อันดับ',1],champ:['พาทีมเป็นแชมป์ลีก','อันดับ',1],topg:['เป็นดาวซัลโวของลีก','ประตู',1]};
// กลุ่มตำแหน่ง: [ข้อหลัก, ข้อรอง, เป้า ต่ำสุดถึงสูงสุดตามระดับสโมสร]
const QPOS={
 fw:[['g'],['ag','on','ga'],{g:[5,13],ag:[1,3],on:[17,34],ga:[6,16],avg:[6.5,7.2],gd:[3,8]}],
 wg:[['a','g'],['ga','on','pc'],{a:[2,5],g:[2,6],ga:[4,11],on:[8,16],pc:[110,190],avg:[6.4,6.95],gd:[2,5]}],
 md:[['a','tk'],['pc','ga'],{a:[2,5],tk:[3,7],pc:[150,250],ga:[3,8],avg:[6.35,6.9],gd:[2,4]}],
 df:[['cs'],['tk','g','pc'],{cs:[3,7],tk:[4,8],g:[1,2],pc:[26,42],avg:[6.4,6.85],gd:[1,3]}],
 gk:[['sv'],['cs'],{sv:[20,40],cs:[3,6],avg:[6.3,6.6],gd:[1,2]}]};
const qGroup=p=>({ST:'fw',LW:'wg',RW:'wg',AM:'wg',CM:'md',DM:'md',GK:'gk'})[p]||'df';
const Quest={
  landOf:(C,id)=>C.teams.some(t=>t.id===id)?Car.land(C):World.landOf(id)||'TH',
  // ทีมสำหรับแสดงผล ไม่สร้างลีกใหม่ลงเซฟ
  team(C,id){const k=Quest.landOf(C,id);return Car.team(C,id)||(C.world&&C.world[k]?C.world[k].teams:Quest.base(k)).find(t=>t.id===id)},
  base:k=>k==='TH'?(Quest.th=Quest.th||baseTeams()):World.base(k),
  // ระดับสโมสรใช้ค่าตั้งต้น เป้าจึงไม่ขยับระหว่างฤดูกาล
  level(C,id){const b=Quest.base(Quest.landOf(C,id)).find(t=>t.id===id);if(b)return teamOvr(b);C.qlv=C.qlv||{};return C.qlv[id]=C.qlv[id]||teamOvr(Quest.team(C,id))},
  list(C,id){
    const pos=Car.me(C).pos,G=QPOS[qGroup(pos)],r=seeded(hash(id+'|'+pos+'|'+C.season)),one=l=>l[Math.floor(r()*l.length)],d=clamp((Quest.level(C,id)-56)/34,0,1),A=['fw','wg'].includes(qGroup(pos));
    const main=one(G[0]),sec=one(G[1].filter(k=>k!==main)),gen=one(d<.35?['ap','avg','top3','gd']:d<.75?['avg','gd','top3','ap']:['avg','gd','top3','champ',...(A?['topg']:[])]);
    return[main,sec,gen].map(k=>{const R=G[2][k];if(!R)return{k,n:k==='ap'?Math.round(11+r()*3):k==='top3'?3:1};
      const v=R[0]+(R[1]-R[0])*clamp(d+(r()-.5)*.16,0,1);return{k,n:k==='avg'?+v.toFixed(1):k==='pc'?Math.round(v/10)*10:Math.max(1,Math.round(v))}})},
  // ค่าปัจจุบันของฤดูกาลนี้ หลังจบฤดูกาลใช้ผลที่บันทึกไว้ก่อนเลื่อนชั้นตกชั้น
  facts(C){const s=C.stat||{},f=C.qf&&C.qf.s===C.season?C.qf:null,rank=f?f.rank:Car.rank(C),L=f?null:Object.entries(C.scorers).filter(([id])=>Car.mates(C,Car.team(C).div).some(t=>byId(t,id))).sort((a,b)=>b[1].g-a[1].g)[0];
    return{end:!!f,rank,topg:f?f.topg:!!(L&&L[0]===C.meId&&L[1].g>0),s}},
  // {v: ค่าปัจจุบัน, n, pct, ok: สำเร็จแล้ว, txt, now}
  check(C,q,F=Quest.facts(C)){
    const D=QUESTS[q.k],s=F.s,txt=D[0].replace('#',q.n);let v,hit,pct;
    if(q.k==='champ'||q.k==='top3'){v=F.rank;hit=v<=q.n;pct=hit?100:clamp((11-v)/(11-q.n)*100,0,95);const played=F.end||C.week>1;return{...q,txt,v,ok:hit&&F.end,pct:played?pct:0,now:played?'อันดับ '+v:'ยังไม่เริ่ม'}}
    if(q.k==='topg'){hit=F.topg;return{...q,txt,v:s.g||0,ok:hit&&F.end,pct:hit?100:0,now:(s.g||0)+' ประตู'+(hit?' นำอยู่':'')}}
    if(q.k==='avg'){v=s.rn?s.rs/s.rn:0;hit=v>=q.n&&s.ap>=8;return{...q,txt,v,ok:hit&&F.end,pct:v?clamp((v-5)/(q.n-5)*100,0,hit?100:95):0,now:v?v.toFixed(2):'ยังไม่ได้ลงเล่น'}}
    v=q.k==='ga'?(s.g||0)+(s.a||0):s[q.k]||0;return{...q,txt,v,ok:v>=q.n,pct:clamp(v/q.n*100,0,100),now:v+'/'+q.n}},
  state(C,id){const F=Quest.facts(C);return Quest.list(C,id).map(q=>Quest.check(C,q,F))},
  done:(C,id)=>Quest.state(C,id).filter(q=>q.ok).length,
  // เป้าหมายในสัญญาเริ่มนับฤดูกาลหน้าถ้าย้ายมากลางฤดูกาล
  active:C=>C.joinS!==C.season,
  follow(C,id){C.fol=C.fol||[];if(C.fol.includes(id)){C.fol=C.fol.filter(x=>x!==id);return true}if(id===C.club||C.fol.length>=FOLLOW_MAX||!Quest.team(C,id))return false;C.fol.push(id);return true},
  // ผลของเป้าหมายในสัญญาตอนจบฤดูกาล
  settle(C){
    if(!Quest.active(C))return null;const m=C.m,n=Quest.done(C,C.club),old=m.st??1,wk=m.bonus||6,r={n,wage0:m.wage,st0:old,cash:0},cap=Eco.market(C)*1.3,up=k=>m.wage=Math.max(m.wage,Math.round(Math.min(m.wage*k,cap)/100)*100); // ค่าเหนื่อยโตได้ไม่เกิน 1.3 เท่าของราคาตลาด
    if(n===3){up(1.15);r.cash=m.wage*wk;Eco.earn(C,'quest',r.cash);m.st=Math.min(3,old+1);Car.fx(C,{trust:8,fame:4})}
    else if(n===2){up(1.05);Car.fx(C,{trust:3})}
    else if(n===0){m.st=Math.max(0,old-1);Car.fx(C,{trust:-5})}
    r.wage=m.wage;r.st=m.st??1;Car.say(C,'ทำเป้าหมายในสัญญาได้ '+n+'/3 ข้อ'+(r.cash?' ได้โบนัส '+cash(C,r.cash):''));return r}
};
// ---------- ต่อรองสัญญา ----------
// o = ข้อเสนอ {wage,years,st,bonus,neg:{r รอบที่เหลือ, p ความอดทน, end}} ต่อรองแล้วแก้ค่าใน o โดยตรง
// ผู้เล่นปรับค่าเหนื่อยเองไม่ได้ ให้เอเยนต์ไปขอเพิ่ม 5-30% รวมทุกรอบไม่เกิน 30% ของข้อเสนอแรก
const ASK=[5,10,15,20,25,30],ASK_MAX=1.3;
// เอเยนต์ตามระดับอัปเกรดในร้านค้า ระดับ 0 คือคนที่สโมสรจัดให้
const AGENTS=['พี่ต้น ฝ่ายประสานงาน','เจ๊หมวย ปากไว','ทนายก้อง','มาดามริน','ดอน วิกเตอร์','ราชินีดีลลี่'];
const Agent={
  of:C=>{const l=Eco.lv(C,'agent');return{id:'agent'+l,name:AGENTS[l],lv:l}},
  // คำพูดก่อนไปคุย ตามโอกาสสำเร็จ
  plan:(w,p)=>!w?'บอกมาได้เลยว่าอยากให้ขอเพิ่มเท่าไหร่ เดี๋ยวไปคุยให้':p>=.65?'ตัวเลขนี้คุยได้สบาย รอฟังข่าวดี':p>=.3?'พอมีลุ้น แต่สโมสรอาจต่อกลับมา':'เสี่ยงนะ ขอมากไปสโมสรอาจถอนข้อเสนอ',
  after:x=>x.ok?'เรียบร้อย เขายอมตามที่เราขอทุกข้อ':x.out?'ขอโทษด้วย เขาลุกออกจากโต๊ะไปแล้ว':x.end?'ดันสุดทางแล้ว ได้เท่านี้':'เขายังไม่ยอมทั้งหมด แต่ขยับตัวเลขมาให้แล้ว'
};
const Nego={
  begin(o){const N=o.neg=o.neg||{r:3,p:100,end:0};if(!N.w0)N.w0=o.wage;return N},
  // ค่าเหนื่อยที่จะขอเมื่อเพิ่ม w% และยังขอเพิ่มเท่านี้ได้หรือไม่
  ask(o,w){const N=Nego.begin(o),q=v=>Math.round(v/100)*100;return Math.max(o.wage,Math.min(q(o.wage*(1+w/100)),q(N.w0*ASK_MAX)))},
  canAsk:(o,w)=>ASK.includes(w)&&o.wage*(1+w/100)<=Nego.begin(o).w0*ASK_MAX+100,
  draft:o=>({w:0,years:o.years,st:o.st??1,bonus:o.bonus||6}), // w = ขอค่าเหนื่อยเพิ่มกี่ %
  cost:(o,d)=>d.w*1.1+Math.abs(d.years-o.years)*3+(d.st-(o.st??1))*(d.st>(o.st??1)?13:6)+(d.bonus-(o.bonus||6))*2.2,
  power(C,o,t){const m=C.m,me=ovr(Car.me(C));return clamp(12+(me-teamOvr(t))*1.4+m.fame/9+(o.q||0)*5+Eco.gear(C,'nego','agent'),5,55)},
  chance(C,o,t,d){const c=Nego.cost(o,d);return c<=0?1:clamp(1/(1+Math.exp((c-Nego.power(C,o,t))/6)),.02,.97)},
  label:p=>p>=.65?'สูง':p>=.3?'กลาง':'ต่ำ',
  // sole = เหลือทางเลือกเดียว สโมสรจะไม่ถอนตัว
  propose(C,o,t,d,sole){
    const N=Nego.begin(o);if(N.end||N.r<=0||d.w&&!Nego.canAsk(o,d.w))return null;const p=Nego.chance(C,o,t,d),k=clamp(p,.1,.6),near=(a,b)=>a+Math.round((b-a)*k);N.r--;
    if(Math.random()<p){o.wage=Nego.ask(o,d.w);o.years=d.years;o.st=d.st;o.bonus=d.bonus;N.end=1;return{ok:1,msg:'สโมสรตกลงตามที่คุณขอ'}}
    N.p=Math.max(0,N.p-Math.round(18+(1-p)*42));
    if(N.p<=0){if(sole){N.end=1;return{ok:0,msg:'สโมสรไม่เจรจาต่อแล้ว ข้อเสนอเดิมยังอยู่'}}N.end=2;return{ok:0,out:1,msg:'สโมสรหมดความอดทนและถอนข้อเสนอ'}}
    if(d.w>0)o.wage=Nego.ask(o,d.w*k);o.years=near(o.years,d.years);o.bonus=near(o.bonus||6,d.bonus);
    if(!N.r)N.end=1;return{ok:0,msg:N.r?'สโมสรยื่นข้อเสนอกลับมาแล้ว':'นี่คือข้อเสนอสุดท้ายของสโมสร'}}
};
