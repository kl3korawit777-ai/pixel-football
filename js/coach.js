// โค้ช: ปรับแผนกลางนัด รายชื่อให้จ้าง และภารกิจในโหมดอาชีพ ไม่ยุ่งกับหน้าจอ
const COACH_POOL=[3,4,5,2,3,4,5,3].map((lv,i)=>({...genCoach('pool'+i,lv),style:STYLE_KEYS[1+i%5]}));
const REVIEW=[45,60,75];
Object.assign(Match.prototype,{
  // แผนที่โค้ชอยากใช้ตามสกอร์และเวลา
  coachWant(t,min){const d=this.score[t]-this.score[1-t],base=this.base[t];if(d<=-2||(d<0&&min>=60))return'atk';if(d>=1&&min>=75)return'def';if(d>=2&&min>=60)return'cnt';return base},
  // ทบทวนตอนพักครึ่ง นาที 60 และ 75 ทีมที่ผู้เล่นคุมเองได้แค่คำแนะนำ
  coachReview(){
    const min=REVIEW[this.revI];if(min===undefined||this.clock<min||(min===45&&this.half<2))return;this.revI++;
    for(const t of[0,1]){const c=coachOf(this.teams[t]);if(Math.random()>.5+c.lv*.1)continue;const k=this.coachWant(t,min);if(k===this.style[t])continue;
      if(t===this.human&&!this.lock||t===this.boss2&&!this.auto)this.on('advise',{t,k,c});else{this.setStyle(t,k);this.on('style',{t,k,c})}}}
});
// ---------- คำสั่งข้างสนามของผู้จัดการ ----------
const MENT_N={atk:'บุก',bal:'สมดุล',def:'ตั้งรับ',press:'เพรสสูง'};
Object.assign(Match.prototype,{
  setMent(t,k){if(!(k in MENT)||this.ment[t]===k)return false;this.ment[t]=k;this.useStyle();return true},
  // สลับตำแหน่งสองคนในสนาม
  swapPos(a,b){if(a===b||a.t!==b.t||!this.pl.includes(a)||!this.pl.includes(b))return false;for(const k of['slot','i','gk'])[a[k],b[k]]=[b[k],a[k]];if(a.gk||b.gk){a.img={};b.img={}}this.predT=0;return true},
  // พูดกับทีมช่วงพักครึ่ง ใช้ได้ครั้งเดียว ผลขึ้นกับสกอร์ คืนข้อความ (talkR = ผลต่อความสัมพันธ์หลังนัด)
  teamTalk(t,k){
    if(this.talked)return'';this.talked=k;const d=this.score[t]-this.score[1-t],L=this.pl.filter(p=>p.t===t),up=(v,s)=>{for(const p of L){p.sta=clamp(p.sta+s,.05,1);this.rate(p,v)}};
    if(k==='calm'){up(0,.08);return'ทีมใจเย็นลงและพักได้เต็มที่'}
    if(k==='push'){if(d<=0){up(.05,.1);this.talkR=1;return'ทีมฮึกเหิม พร้อมสู้ต่อ'}up(0,.03);return'ทีมนำอยู่แล้ว จึงได้ผลเล็กน้อย'}
    if(k==='praise'){if(d>=0){up(.1,.06);this.talkR=2;return'ทีมมั่นใจขึ้น'}this.talkR=-1;return'ทีมตามอยู่ คำชมฟังไม่ขึ้น'}
    if(d<=-2){up(0,.12);this.talkR=Math.random()<.5?-2:1;return this.talkR>0?'ทีมตื่นตัวและอยากแก้ตัว':'ทีมตื่นตัว แต่บางคนไม่พอใจ'}this.talkR=-3;return'ทีมรู้สึกว่าไม่ยุติธรรม'}
});
// ภารกิจ: [คีย์, ข้อความ, จำนวนฐานต่อนัด 6 นาที (0 = ไม่นับจำนวน), ตำแหน่งที่ใช้, ค่าพลังที่ได้ XP, วัดผล]
const MISSIONS=[
 ['pass','ส่งบอลสำเร็จ # ครั้ง',10,['CB','LB','RB','DM','CM','AM','LW','RW'],'pas',e=>e.s.pc],
 ['tackle','แย่งบอลสำเร็จ # ครั้ง',2,['CB','LB','RB','DM','CM'],'def',e=>e.s.tk],
 ['shot','ยิงเข้ากรอบ # ครั้ง',2,['ST','LW','RW','AM'],'sho',e=>e.s.on],
 ['goal','ยิงหรือส่งให้เพื่อนยิงประตู',0,['ST','LW','RW','AM','CM'],'dri',e=>e.s.g+e.s.a>0],
 ['clean','ทีมไม่เสียประตู',0,['GK','CB','LB','RB','DM'],'phy',(e,m)=>!m.score[1-e.t]],
 ['save','เซฟ # ครั้ง',2,['GK'],'gk',e=>e.s.sv],
 ['form','ทำคะแนนฟอร์มให้ถึง 6.8',0,null,'phy',e=>e.s.rate>=6.8],
 ['win','พาทีมชนะ',0,null,'pac',(e,m)=>m.score[e.t]>m.score[1-e.t]]];
const Mission={
  row:k=>MISSIONS.find(x=>x[0]===k),
  pick:pos=>pick(MISSIONS.filter(x=>!x[3]||x[3].includes(pos)))[0],
  // จำนวนที่ต้องทำ ปรับตามเวลานัดและครึ่งหนึ่งถ้าลงเป็นตัวสำรอง
  need(k,mins,late){const b=Mission.row(k)[2];return b?Math.max(1,Math.round(b*clamp(mins/6,.5,2)*(late?.5:1))):0},
  text(k,mins,late){return Mission.row(k)[1].replace('#',Mission.need(k,mins,late))},
  done(k,m,e){if(!e)return false;const v=Mission.row(k)[5](e,m),n=Mission.need(k,m.mins,m.o.startMin>0);return n?v>=n:!!v}
};
// ---------- โค้ชพูดระหว่างนัด: คำสั่ง คำชม คำเตือน และการเปลี่ยนตัวผู้เล่นออก ----------
// คำสั่ง: [คีย์, ข้อความ (# = จำนวน), จำนวนต่อ 15 นาทีของนัด 6 นาที แบบเล่นคนเดียว / คุมทั้งทีม, ตำแหน่ง, สถิติที่นับ, คำพูดโค้ช]
const ORDER_MIN=15,ORDER_MAX=3;
const ORDERS=[
 ['pass','ส่งบอลสำเร็จ # ครั้ง',3,10,['CB','LB','RB','DM','CM','AM','LW','RW'],'pc','ใจเย็น ต่อบอลให้ติดเท้าก่อน'],
 ['shot','ยิงประตู # ครั้ง',1,3,['ST','LW','RW','AM'],'sh','มีโอกาสแล้วยิงเลย อย่ารอ'],
 ['press','เข้ากดดันคนครองบอล # ครั้ง',2,6,['CB','LB','RB','DM','CM'],'pr','เข้าบีบเร็วขึ้น อย่าให้เขาเล่นสบาย'],
 ['goal','ช่วยทีมยิงให้ได้ 1 ประตู',0,0,null,'','เราตามอยู่ ต้องได้ประตูเดี๋ยวนี้'],
 ['hold','ช่วยกันไม่ให้เสียประตู',0,0,null,'','รักษาสกอร์ไว้ ลงมาช่วยเกมรับ']];
const PRAISE={
 g:['ยิงได้สวยมาก! แบบนี้แหละ','ประตูนี้มาจากความนิ่งของคุณ','เยี่ยม! เล่นต่อแบบนี้'],a:['จ่ายได้สุดยอด เพื่อนแค่ยิงให้เข้า','มองเห็นช่องได้ดีมาก'],
 tk:['แย่งได้ดี เข้าจังหวะพอดี','แบบนี้แหละที่ผมอยากเห็นในเกมรับ'],sv:['เซฟได้ยอดเยี่ยม','เซฟนี้ช่วยทีมไว้จริง ๆ'],pc:['ต่อบอลได้ลื่นมาก','คุมจังหวะเกมได้ดี ส่งแม่นทุกลูก'],
 ok:['ทำได้ตามที่สั่ง ดีมาก','ใช่เลย ผมไว้ใจคุณได้'],no:['ยังไม่ได้ตามที่ขอ ตั้งใจอีกนิด','ไม่เป็นไร เริ่มใหม่ มีสมาธิไว้'],up:['ดีขึ้นมากแล้ว เล่นต่อได้เลย'],
 yel:['ใจเย็น อีกใบเดียวคุณโดนไล่ออก']};
Object.assign(Match.prototype,{
  coachSay(x,k='say'){this.sayT=this.t;this.on('coach',{t:this.mine,c:coachOf(this.teams[this.mine]),x,k})},
  orderRow:k=>ORDERS.find(o=>o[0]===k),
  // คนที่คำสั่งนับผลให้: ตัวเราในอาชีพ หรือทั้งทีมเมื่อคุมทั้งทีม
  mySum(){const L=this.lock?this.all.filter(p=>p.ref.id===this.lock):this.all.filter(p=>p.t===this.mine),o={};for(const k of['g','a','tk','sv','pc','sh'])o[k]=L.reduce((s,p)=>s+(p.s[k]||0),0);o.pr=this.prN||0;o.yel=L.reduce((s,p)=>s+(p.red?0:p.yel),0);return o},
  orderText(o){return this.orderRow(o.k)[1].replace('#',o.n)},
  orderPick(){
    const d=this.score[this.mine]-this.score[1-this.mine],min=this.clock,p=this.ctrl,used=this.ords.map(o=>o.k);let k=null;
    if(d<0&&min>=52)k='goal';else if(d>0&&min>=60||(p&&p.gk&&this.lock))k='hold';
    if(!k||used.includes(k)){const L=ORDERS.filter(o=>o[4]&&!used.includes(o[0])&&(!this.lock||o[4].includes(p.slot[0])));if(!L.length)return null;k=pick(L)[0]}
    const r=this.orderRow(k),n=r[2]?Math.max(1,Math.round(r[this.lock?2:3]*clamp(this.mins/6,.5,2))):0;return{k,n,end:min+ORDER_MIN,s:r[5]?this.mySum()[r[5]]:0,f:this.score[this.mine],a:this.score[1-this.mine],v:0,ok:null}},
  orderEnd(ok){const o=this.ord;o.ok=ok;this.ord=null;this.ordT=this.clock+7;this.coachSay(pick(PRAISE[ok?'ok':'no']),ok?'ok':'no')},
  // เรียกทุกเฟรมจาก step เมื่อเปิดใช้ (o.talk) และยังมีคนเล่นอยู่
  coachTalk(){
    if(this.human<0||(this.lock&&!this.ctrl)||this.phase==='break')return;const c=this.b.owner;if(c&&c.t!==this.mine&&!c.gk&&this.b.kid!==this.prK&&this.ctrl&&dist(this.ctrl,c)<4.5){this.prK=this.b.kid;this.prN=(this.prN||0)+1}const S=this.mySum();
    if(!this.ords){this.ords=[];this.ordT=this.clock+5;this.was=S;this.sayT=-99;this.subW=0}
    const o=this.ord,W=this.was,quiet=this.t-this.sayT;
    if(o){const r=this.orderRow(o.k);if(r[5])o.v=Math.min(o.n,S[r[5]]-o.s);
      if(r[5]&&o.v>=o.n||o.k==='goal'&&this.score[this.mine]>o.f)this.orderEnd(true);else if(o.k==='hold'&&this.score[1-this.mine]>o.a)this.orderEnd(false);else if(this.clock>=o.end)this.orderEnd(o.k==='hold')}
    else if(this.phase==='play'&&this.ords.length<ORDER_MAX&&this.clock>=this.ordT&&this.clock<=74&&quiet>5){const n=this.orderPick();if(n){this.ords.push(n);this.ord=n;this.coachSay(this.orderRow(n.k)[6]+' ('+this.orderText(n)+')','order')}else this.ordT=99}
    for(const k of['g','a','yel','sv','tk','pc'])if(S[k]>W[k]){if(k==='pc'?Math.floor(S.pc/(this.lock?8:25))===Math.floor(W.pc/(this.lock?8:25)):k==='yel'&&!this.lock)continue;if(this.t-this.sayT>(k==='g'||k==='a'||k==='yel'?2:12)){this.coachSay(pick(PRAISE[k]),k==='yel'?'no':'ok');break}}
    this.was=S;this.subMe()},
  // ฟอร์มแย่หรือหมดแรงหลังนาที 60: เตือนก่อน อีก 10 นาทียังไม่ดีขึ้นจึงเปลี่ยนออกตอนบอลตาย ความเชื่อใจสูงโดนยากขึ้น
  subWhy(p){const x=Math.max(0,(this.o.trust??50)-50);return p.s.rate<5.8-x*.01?'form':p.sta<.25-x*.0015?'sta':''},
  subFor(p){return this.bench[p.t].filter(r=>r.pos!=='GK'&&!r.inj).sort((a,c)=>ovrAt(c,p.slot[0])-ovrAt(a,p.slot[0]))[0]},
  subMe(){
    const p=this.ctrl;if(!this.lock||!p||p.gk||p.inj===2||this.clock<60||this.clock>86||this.clock-p.s.in<20||this.subs[p.t]>=5)return;const w=this.subWhy(p);
    if(!this.subW){if(w&&this.subFor(p)){this.subW=this.clock;this.coachSay(w==='form'?'ฟอร์มยังไม่ใช่ ถ้าไม่ดีขึ้นผมต้องเปลี่ยนคุณออก':'คุณดูหมดแรง พักจังหวะบ้าง ไม่งั้นผมต้องเปลี่ยนตัว','no')}return}
    if(this.clock-this.subW<10||this.phase!=='dead'||this.hero)return;if(!w){this.subW=0;this.coachSay(PRAISE.up[0],'ok');return}
    const r=this.subFor(p);if(!r||!this.sub(p.t,p,r))return;this.ord=null;this.ctrl=null;this.charge=0;this.aim=null;this.on('sub',{t:p.t,n:r.name,o:p.ref.name});this.coachSay(w==='form'?'พอแค่นี้ก่อนวันนี้ นัดหน้าเอาใหม่':'ทำได้ดีแล้ว ออกมาพักก่อน','no');this.on('sentoff',{sub:1})}
});
