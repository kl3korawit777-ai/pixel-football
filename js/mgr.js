// โหมดผู้จัดการทีม: กติกาทั้งหมด ไม่ยุ่งกับหน้าจอ   node test/mgr.js
// เงินเป็นหน่วยกลาง (บาท) เหมือนโหมดอาชีพ ใช้ปฏิทิน ตาราง และถ้วยยุโรปชุดเดียวกัน (Cal, Car.draw/round/table, Ucl)
const M_ROLE=['ตัวหลัก','ตัวจริง','ตัวหมุนเวียน','ตัวสำรอง'],M_NEED=[.85,.62,.32,.06]; // สัดส่วนนัดที่แต่ละบทบาทคาดว่าจะได้ลง
const M_MIN=18,M_MAX=26,AC_MAX=10,AC_AGE=17,SC_MAX=3;
const M_REG={home:['ในประเทศ'],eu:['ยุโรป',['EN','ES','IT','DE','FR','TR']],as:['เอเชีย',['TH','JP','SA']],am:['อเมริกา',['US','BR']]};
const M_TR=[...STATS.map(([k,n])=>[k,n]),['fit','ฟิตเนส'],['rest','พัก']],M_INT=['เบา','ปกติ','หนัก'];
// ตำแหน่งใกล้เคียง เล่นแทนได้โดยเสียแค่ 2 ตำแหน่งที่ไม่คุ้นเสีย 7
const M_NEAR={GK:[],CB:['DM','LB','RB'],LB:['RB','CB','LW'],RB:['LB','CB','RW'],DM:['CM','CB'],CM:['DM','AM'],AM:['CM','LW','RW','ST'],LW:['RW','AM','ST','LB'],RW:['LW','AM','ST','RB'],ST:['AM','LW','RW']};
const M_PAT=[.7,1,1.25,1.5],M_BUD=[1.3,1,.86,.72],M_ASK=[.93,1,1.06,1.12]; // ความยาก: ความไม่อดทนของบอร์ด งบ และราคาต่อรอง
// บัญชี: [คีย์, ชื่อ, 1 = รายได้]
const M_LED=[['tick','ตั๋วเข้าชม',1],['tv','ถ่ายทอดสดและสปอนเซอร์',1],['prize','เงินอันดับ',1],['cup','ถ้วยยุโรป',1],['sell','ขายนักเตะ',1],['wage','ค่าเหนื่อย',0],['buy','ซื้อนักเตะ',0],['scout','แมวมอง',0],['acad','อะคาเดมี',0],['other','ยกเลิกสัญญาและอื่น ๆ',0]];
// คำพูดพักครึ่ง: [คีย์, ข้อความ, คำอธิบาย]
const M_TALK=[['calm','ใจเย็น เล่นตามแผน','ฟื้นแรงให้ทั้งทีมเล็กน้อย'],['push','ขออีก! ยังสู้ได้','ได้ผลดีเมื่อตามอยู่'],['praise','ทำได้ดีมาก','ได้ผลดีเมื่อนำหรือเสมอ'],['angry','แบบนี้ไม่ไหว','ได้ผลเมื่อตามหลายลูก แต่เสี่ยงเสียความสัมพันธ์']];

const Mgr={
  df:()=>1, // ระดับความยาก หน้าจอเป็นคนกำหนด
  cache:{},
  // ---------- พื้นฐาน ----------
  team:C=>Car.team(C),
  sq:(C,id)=>C.sq[id],
  out(C,id,day=Mgr.date(C)){const s=C.sq[id];return!!s&&(s.ban>0||s.inj>day)},
  date:C=>C.stage==='ucl'&&Ucl.mine(C)?Ucl.date(C,Ucl.mine(C).k,Ucl.mine(C).leg):Cal.match(C.season,Math.min(C.week,WEEKS)),
  open:C=>C.stage!=='season'&&C.stage!=='jobs'&&(C.week<=3||C.week===10),
  winText:C=>Mgr.open(C)?(C.week===10?'ตลาดเดือนมกราคมเปิด ปิดเมื่อแข่งนัดที่ 10':'ตลาดเปิด ปิดเมื่อแข่งนัดที่ 3 จบ'):C.week<10?'ตลาดปิด เปิดอีกครั้งหลังนัดที่ 9 (เดือนมกราคม)':'ตลาดปิด เปิดอีกครั้งก่อนเริ่มฤดูกาลหน้า',
  // ความคุ้นตำแหน่ง
  mal:(p,pos)=>pos===p.pos||(p.alt||[]).includes(pos)?0:M_NEAR[p.pos].includes(pos)?2:7,
  at:(p,pos)=>ovrAt(p,pos)-Mgr.mal(p,pos),
  // OVR ของตัวจริงตามตำแหน่งที่จัดไว้
  power(t){return Math.round(t.xi.reduce((s,id,i)=>s+Mgr.at(byId(t,id),FORMS[t.form][i][0]),0)/11)},
  say(C,h,b='',g=''){C.box.unshift({d:C.day,h,b,g,n:1});C.box.length=Math.min(C.box.length,30)},
  // ข่าวจากถ้วยยุโรปเข้ากล่องจดหมาย
  drain(C){for(const q of C.nq||[])Mgr.say(C,q[1],q[2],'ucl');C.nq=[]},
  goDay(C,d){C.day=Math.max(C.day,d);Ucl.sync(C);Mgr.drain(C)},
  // ---------- เงิน ----------
  // ค่าเหนื่อยต่อฤดูกาลที่สโมสรจ่าย (รวมทุกอย่าง) และรายได้มาตรฐานของสโมสรระดับ o
  mw:(o,land)=>2e6*Math.pow(1.115,o-55)*LEAGUES[land].w,
  rev:(o,land)=>Mgr.mw(o,land)*M_MIN*1.18,
  R:C=>Mgr.rev(C.rep,C.land),
  bill:C=>Mgr.team(C).players.reduce((s,p)=>s+C.sq[p.id].w,0),
  led(C,k,v){v=Math.round(v);C.fin.led[k]=(C.fin.led[k]||0)+v;C.fin.bank+=M_LED.find(l=>l[0]===k)[2]?v:-v;return v},
  scCost:C=>C.sc.reduce((s,x)=>s+Mgr.scPay(C,x.lv),0),
  scPay:(C,lv)=>nice(Mgr.mw(C.rep,C.land)*(.08+lv*.1)),
  acCost:C=>nice(Mgr.mw(C.rep,C.land)*C.ac.lv*.35),
  acUp:C=>nice(Mgr.R(C)*.035*(C.ac.lv+1)),
  acUpErr:C=>C.ac.lv>=5?'ระดับสูงสุดแล้ว':C.fin.tb<Mgr.acUp(C)?'งบไม่พอ':'',
  upAcad(C){if(Mgr.acUpErr(C))return false;const v=Mgr.acUp(C);C.fin.tb-=v;Mgr.led(C,'acad',v);C.ac.lv++;Mgr.say(C,'อะคาเดมีเป็นระดับ '+C.ac.lv,'เด็กที่รับเข้ามาจะมีศักยภาพสูงขึ้น','acad');return true},
  // งบต้นฤดูกาล: แบ่งจากเงินในสโมสร
  budget(C){const f=C.fin,R=Mgr.R(C);f.tb=nice(Math.max(0,Math.min(f.bank*.7,R*.55))*M_BUD[Mgr.df()]*(.75+C.bd.tr/240));f.tb=Math.min(f.tb,Math.max(0,f.bank));f.wb=nice(Math.max(R*.92,Mgr.bill(C)*1.06))},
  val:(C,p,land=C.land)=>valueOf(p,land,C.sq[p.id]?C.sq[p.id].u-C.season+(C.stage==='season'?0:1):yrsOf(p,C.season)),
  // ---------- เริ่มงาน ----------
  // mg = {name, look, nat, h, w, age, style}, y0 = ฤดูกาลที่อายุเท่ากับ age
  create(teams,clubId,land,mg){
    const own=teams.find(t=>t.id===clubId&&!t.div),ts=clone(land==='TH'?teams:World.base(land).concat(own?[own]:[])),club=ts.find(t=>t.id===clubId);
    if(own){const weak=ts.filter(t=>t.div===2).sort((a,b)=>teamOvr(a)-teamOvr(b))[0];weak.div=0;club.div=2}
    const C={v:1,mgr:1,sx:{},s0:0,land,world:{},teams:ts.filter(t=>t.div),club:null,season:1,week:1,stage:'week',day:Cal.from(1,1),scorers:{},hist:[],trophies:[],box:[],gone:[],free:[],off:[],jobs:[],rp:[],nq:[],res:[],
      mg:{...mg,y0:1,style:STYLES[mg.style]?mg.style:'bal',rep:0,until:3},as:{tac:0,tr:1,sc:0},sq:{},ac:{lv:1,kids:[]},sc:[],plans:[null,null,null],cap:null,neg:null,lv:{},fin:{bank:0,tb:0,wb:0,led:{},hist:[]},bd:{tr:60,tgt:1,warn:0,ask:0,time:0},rep:60};
    C.teams.forEach(t=>C.lv[t.id]=teamOvr(t));C.mg.rep=clamp(Math.round((teamOvr(club)-50)*1.4),8,60);Mgr.join(C,clubId);Mgr.newSeason(C);return C},
  // เข้ารับงานที่สโมสรในลีกปัจจุบัน
  join(C,id){
    const t=C.teams.find(x=>x.id===id),o=teamOvr(t);C.club=id;C.rep=o;C.sq={};C.neg=null;C.off=[];C.jobs=[];C.plans=[null,null,null];C.cap=null;
    for(const p of t.players){p.pot=potOf(p);C.sq[p.id]=Mgr.deal(C,p,C.season+yrsOf(p,C.season)-1,Mgr.mw(ovr(p),C.land)*rand(.82,1),null)}
    const rk=t.players.slice().sort((a,b)=>ovr(b)-ovr(a));rk.forEach((p,i)=>C.sq[p.id].r=i<4?0:i<11?1:i<15?2:3);
    t.coach={id:'mgr',name:C.mg.name,lv:clamp(1+Math.floor(C.mg.rep/22),1,5),style:C.mg.style};t.style=C.mg.style;autoXI(t);
    const R=Mgr.R(C);C.fin={bank:Math.round(R*.34),tb:0,wb:0,led:{},hist:C.fin.hist};C.ac={lv:clamp(Math.round((o-50)/9),1,4),kids:[]};C.sc=[];C.pool=Mgr.scPool(C);C.bd={tr:60,tgt:1,warn:0,ask:0,time:0};C.mg.until=C.season+2;
    Mgr.target(C);Mgr.budget(C);for(let i=0;i<4;i++)C.ac.kids.push(Mgr.kid(C));Mgr.assist(C)},
  deal:(C,p,u,w,r=2)=>({u,w:nice(w),r:r??2,rel:62,en:92,inj:0,ban:0,t:[Mgr.focus(p),1],xp:{},pl:.5,st:{ap:0,g:0,a:0,rs:0}}),
  // อันดับที่บอร์ดหวัง: จากความแข็งเทียบเพื่อนร่วมดิวิชัน
  target(C){const t=Mgr.team(C),L=Car.mates(C,t.div).sort((a,b)=>teamOvr(b)-teamOvr(a)),e=L.indexOf(t)+1;C.bd.tgt=clamp(e+[2,1,1,0][Mgr.df()],e<=1?1:2,8)},
  tgtText:C=>C.bd.tgt===1?'คว้าแชมป์':Mgr.team(C).div===2&&C.bd.tgt===2?'เลื่อนชั้น (2 อันดับแรก)':C.bd.tgt===8?'รอดตกชั้น (อันดับ 8 ขึ้นไป)':'จบไม่ต่ำกว่าอันดับ '+C.bd.tgt,
  newSeason(C){
    C.week=1;C.stage='week';C.day=Math.max(C.day,Cal.from(C.season,1));C.res=[];C.fin.led={};C.bd.ask=0;C.bd.time=0;C.sc.forEach(s=>s.job=null);C.pool=Mgr.scPool(C);
    for(const id in C.sq)Object.assign(C.sq[id],{st:{ap:0,g:0,a:0,rs:0},en:94,ban:0});
    Car.draw(C);Ucl.begin(C);C.teams.forEach(t=>{if(t.id!==C.club)autoXI(t)});Mgr.fill(C);Mgr.freeAgents(C);Mgr.drain(C);
    Mgr.say(C,'เป้าหมายฤดูกาล '+Cal.sName(C.season)+': '+Mgr.tgtText(C),'งบซื้อตัว '+cash(C,C.fin.tb)+' และงบค่าเหนื่อย '+cash(C,C.fin.wb)+' ต่อฤดูกาล','board');
    const E=Mgr.team(C).players.filter(p=>C.sq[p.id].u===C.season);if(E.length)Mgr.say(C,'นักเตะ '+E.length+' คนเหลือสัญญาปีสุดท้าย',E.map(p=>p.name).join(', '),'squad');
    Mgr.offers(C);Mgr.assist(C)},
  // ---------- โลกนอกลีกของเรา ----------
  // ทีมของลีกอื่น ณ ฤดูกาลนี้ คำนวณจากต้นฉบับทุกครั้ง เซฟจึงไม่ต้องเก็บ
  world(C,land){
    Stars.note(C);const k=land+C.season+'|'+hash(JSON.stringify(C.sx))+'|'+C.gone.length+'|'+hash(C.gone.join());if(Mgr.cache[land]&&Mgr.cache[land].k===k)return Mgr.cache[land].v;
    const gone=new Set(C.gone),B=clone(land==='TH'?baseTeams():World.base(land));for(const t of B){t.players=t.players.filter(p=>!isStar(p)).map(p=>Mgr.aged(p,C.season-1,land)).filter(p=>!gone.has(p.id)).concat(t.players.filter(p=>isStar(p)&&Stars.at(C,STAR[p.id])===t.id).map(p=>({...Stars.make(STAR[p.id],Stars.n(C)),num:p.num})));Mgr.refill(t,land,1,gone);autoXI(t)}Stars.sync(C,B,land);
    Mgr.cache[land]={k,v:B};return B},
  // นักเตะต้นฉบับเมื่อผ่านไป n ฤดูกาล เลิกเล่นแล้วมีดาวรุ่งรหัสใหม่มาแทน (ผลเหมือนเดิมทุกครั้ง)
  aged(p,n,land){
    let q=p,a=+p.age,g=0;const base=ovr(p);
    while(n>0){const end=33+Math.floor(seeded(hash(q.id+'end'))()*4);if(a+n<=end)break;n-=end-a+1;g++;const r=seeded(hash(p.id+'g'+g));q={...genPlayer(p.pos,clamp(base-9+r()*6,42,86),r,p.id+'g'+g),num:p.num};q.age=a=17+Math.floor(r()*3);if(land!=='TH')World.dress(q,land,r)}
    if(q===p)q=clone(p);const r=seeded(hash(q.id+'gr'));for(let i=0;i<n;i++){a++;const d=a<=20?1+r()*3:a<=23?r()*3:a<=29?r()*1.6-.7:-r()*2.2;STATS.forEach(([k],j)=>{if(WEIGHT[q.pos][j])q.st[k]=clamp(Math.round(q.st[k]+d),20,95)})}
    q.age=a;return q},
  // เติมทีมที่คนไม่ครบด้วยดาวรุ่ง (seed = ให้ผลเดิม)
  refill(t,land,seed,gone){let i=0;const o=t.players.length?t.players.reduce((s,p)=>s+ovr(p),0)/t.players.length:60;while(t.players.length<M_MIN||!t.players.some(p=>p.pos==='GK')){const n=k=>t.players.filter(p=>p.pos===k).length,x=(()=>{while(gone&&gone.has(t.id+'_f'+i))i++})(),pos=n('GK')<2?'GK':SQUAD.slice().sort((a,b)=>n(a)/SQUAD.filter(x=>x===a).length-n(b)/SQUAD.filter(x=>x===b).length)[0],r=seed?seeded(hash(t.id+'fill'+i+t.players.length)):Math.random;
      const p=World.dress(seed?genPlayer(pos,clamp(o-4,42,88),r,t.id+'_f'+i):genPlayer(pos,clamp(o-4,42,88)),land,r);p.age=17+Math.floor(r()*6);let k=2;const N=new Set(t.players.map(x=>x.num));while(N.has(k))k++;p.num=k;t.players.push(p);i++}},
  // หานักเตะจากรหัส: ในลีก หมดสัญญา หรือต่างลีก
  find(C,id,land){
    for(const t of C.teams){const p=byId(t,id);if(p)return{p,t,land:C.land,src:t.id===C.club?'own':'lg'}}
    const f=C.free.find(p=>p.id===id);if(f)return{p:f,t:null,land:C.land,src:'free'};
    if(land&&land!==C.land&&LEAGUES[land])for(const t of Mgr.world(C,land)){const p=byId(t,id);if(p)return{p,t,land,src:'ab'}}
    return null},
  freeAgents(C){
    const o=teamOvr(Mgr.team(C)),n=[...'xxxxxxxx'].map((_,i)=>{const p=World.dress(genPlayer(pick(SQUAD),clamp(o+rand(-11,1),44,84)),C.land);p.age=i<2?randi(18,21):randi(25,35);p.num=0;p.pot=potOf(p);return p});
    C.free=C.free.filter(p=>p.age<35).slice(0,4).concat(n).slice(0,10)},
  // ---------- จัดทีม ----------
  // เติมช่องที่คนหายไป (ขาย เลิกเล่น) โดยไม่แตะช่องอื่น
  fill(C){
    const t=Mgr.team(C),F=FORMS[t.form],ids=new Set(t.players.map(p=>p.id)),used=new Set();t.xi=(t.xi||[]).slice(0,11);while(t.xi.length<11)t.xi.push(null);
    t.xi=t.xi.map(i=>ids.has(i)&&!used.has(i)?(used.add(i),i):null);
    t.xi=t.xi.map((i,k)=>{if(i)return i;const b=Mgr.best(C,F[k][0],used);used.add(b.id);return b.id});
    if(C.cap&&!ids.has(C.cap))C.cap=null;C.plans=C.plans.map(p=>p&&{...p,xi:p.xi.map(i=>ids.has(i)?i:null)})},
  best(C,pos,used,day){const L=Mgr.team(C).players.filter(p=>!used.has(p.id)),A=L.filter(p=>!Mgr.out(C,p.id,day)),v=p=>Mgr.at(p,pos)-(p.pos==='GK'&&pos!=='GK'?50:0)-Math.max(0,60-C.sq[p.id].en)*.15;return(A.length?A:L).sort((a,b)=>v(b)-v(a))[0]},
  // ให้ผู้ช่วยจัดตัวจริงที่ดีที่สุดในแผนปัจจุบัน
  auto(C){const t=Mgr.team(C),F=FORMS[t.form],used=new Set(),xi=Array(11).fill(null);F.map((s,i)=>i).sort((a,b)=>(F[a][0]==='GK'?-1:0)-(F[b][0]==='GK'?-1:0)).forEach(i=>{const p=Mgr.best(C,F[i][0],used);xi[i]=p.id;used.add(p.id)});
    // สลับคู่จนไม่มีคู่ไหนดีขึ้นอีก
    for(let n=0;n<3;n++)for(let i=0;i<11;i++)for(let j=i+1;j<11;j++){const a=byId(t,xi[i]),b=byId(t,xi[j]);if(Mgr.at(a,F[j][0])+Mgr.at(b,F[i][0])>Mgr.at(a,F[i][0])+Mgr.at(b,F[j][0])){xi[i]=b.id;xi[j]=a.id}}
    t.xi=xi},
  setForm(C,f){if(!FORMS[f])return;const t=Mgr.team(C);if(f===t.form)return;const L=t.xi.slice(),F=FORMS[f],used=new Set(),xi=Array(11).fill(null);
    // คนเดิม 11 คน แค่ย้ายช่องให้เหมาะกับแผนใหม่
    F.forEach((s,i)=>{const p=L.filter(id=>!used.has(id)).map(id=>byId(t,id)).sort((a,b)=>Mgr.at(b,s[0])-(b.pos==='GK'&&s[0]!=='GK'?50:0)-Mgr.at(a,s[0])+(a.pos==='GK'&&s[0]!=='GK'?50:0))[0];xi[i]=p.id;used.add(p.id)});t.form=f;t.xi=xi},
  swap(C,a,b){const t=Mgr.team(C),i=t.xi.indexOf(a),j=t.xi.indexOf(b);if(!byId(t,a)||!byId(t,b)||i<0&&j<0||a===b)return false;if(i>=0)t.xi[i]=b;if(j>=0)t.xi[j]=a;return true},
  savePlan(C,i){const t=Mgr.team(C);if(i in C.plans)C.plans[i]={form:t.form,style:styleOf(t),xi:t.xi.slice(),cap:C.cap}},
  loadPlan(C,i){const p=C.plans[i],t=Mgr.team(C);if(!p||!FORMS[p.form])return false;t.form=p.form;t.style=p.style;t.xi=p.xi.slice();C.cap=p.cap;Mgr.fill(C);return true},
  // ทีมที่ลงแข่งจริง: แทนคนเจ็บหรือติดแบนเฉพาะนัดนี้ แผนที่ตั้งไว้ไม่เปลี่ยน คืน {t, rep:[{o,i}]}
  lineup(C,day=Mgr.date(C)){
    const t=clone(Mgr.team(C)),F=FORMS[t.form],used=new Set(t.xi),rep=[];
    t.xi=t.xi.map((id,k)=>{if(!Mgr.out(C,id,day))return id;const b=Mgr.best(C,F[k][0],used,day);if(!b)return id;used.add(b.id);rep.push({o:byId(t,id).name,i:b.name});return b.id});
    t.players=t.players.filter(p=>t.xi.includes(p.id)||!Mgr.out(C,p.id,day));
    for(const p of t.players){const s=C.sq[p.id],i=t.xi.indexOf(p.id),d=clamp((s.rel-55)/22,-2,2)-Math.max(0,68-s.en)/9-(i>=0?Mgr.mal(p,F[i][0]):0);p.en=s.en;p.capt=p.id===C.cap?1:0;if(d)STATS.forEach(([k],j)=>{if(WEIGHT[p.pos][j]||i>=0&&WEIGHT[F[i][0]][j])p.st[k]=clamp(p.st[k]+d,5,99)})}
    // ม้านั่งสำรอง: ผู้รักษาประตูหนึ่งคนก่อน แล้วเรียงตามความเก่ง
    const B=t.players.filter(p=>!t.xi.includes(p.id)).sort((a,b)=>ovr(b)-ovr(a)),gk=B.find(p=>p.pos==='GK');t.players=t.players.filter(p=>t.xi.includes(p.id)).concat(gk?[gk]:[],B.filter(p=>p!==gk));return{t,rep}},
  // ---------- ผู้ช่วย ----------
  focus(p){if(p.pos==='GK')return'gk';let b='pas',v=-1;STATS.forEach(([k],i)=>{const x=WEIGHT[p.pos][i]*(100-p.st[k]);if(x>v){v=x;b=k}});return b},
  assist(C){
    if(C.as.tr){for(const p of Mgr.team(C).players){const s=C.sq[p.id];if(s.t[0].slice(0,2)==='p:')continue;s.t=s.en<55?['rest',0]:[Mgr.focus(p),s.en>78&&p.age<30?2:1]}for(const p of C.ac.kids)p.t=[Mgr.focus(p),1]}
    if(C.as.tac&&C.stage!=='season')Mgr.auto(C);
    if(C.as.sc)for(const s of C.sc)if(!s.job){const t=Mgr.team(C),F=FORMS[t.form],i=t.xi.map((id,k)=>[Mgr.at(byId(t,id),F[k][0]),k]).sort((a,b)=>a[0]-b[0])[0][1];Mgr.send(C,s.id,{reg:pick(Object.keys(M_REG)),pos:F[i][0],a0:16,a1:29,max:Math.max(C.fin.tb,1e6)})}},
  // ---------- ซ้อม ----------
  setTr(C,id,f,n){const p=byId(Mgr.team(C),id)||C.ac.kids.find(q=>q.id===id);if(!p)return false;const s=C.sq[id]||p,ok=f==='fit'||f==='rest'||(f in p.st&&(f!=='gk'||p.pos==='GK'))||(f.slice(0,2)==='p:'&&POS[f.slice(2)]&&p.pos!=='GK'&&f!=='p:GK'&&Mgr.mal(p,f.slice(2))>0);if(!ok)return false;s.t=[f,clamp(+n||0,0,2)];C.as.tr=0;return true},
  trName:f=>f.slice(0,2)==='p:'?'ฝึกเล่น'+POS[f.slice(2)]:(M_TR.find(x=>x[0]===f)||['','-'])[1],
  // ซ้อมหนึ่งช่วงระหว่างนัด คืนค่าพลังที่เพิ่ม
  drill(C,p,s,kid){
    const[f,n]=s.t||['pas',1],a=+p.age,am=a<=18?1.15:a<=21?1:a<=24?.72:a<=28?.42:a<=31?.2:.08,k=clamp(C.mg.rep/22,0,5),x=(kid?4.6+C.ac.lv*.5:5+(s.pl||0)*2.2)*am*[.6,1,1.4][n]*(.9+k*.05)*((s.en??90)<45?.5:1);let up=0;
    if(!kid)s.en=clamp(s.en+(f==='rest'?16:f==='fit'?8:[5,0,-6][n]),0,100);
    if(f==='rest')return 0;s.xp=s.xp||{};
    if(f.slice(0,2)==='p:'){const z='p_'+f.slice(2);s.xp[z]=(s.xp[z]||0)+6*[.6,1,1.4][n];if(s.xp[z]>=60){delete s.xp[z];p.alt=[...(p.alt||[]),f.slice(2)].slice(-3);s.t=[Mgr.focus(p),1];Mgr.say(C,p.name+' เล่นตำแหน่ง'+POS[f.slice(2)]+'ได้แล้ว','ลงเล่นตำแหน่งนี้โดยไม่เสียค่าพลัง','train')}return 0}
    const q=f==='fit'?'phy':f;s.xp[q]=(s.xp[q]||0)+x*(f==='fit'?.7:1);while(s.xp[q]>=Car.need(p.st[q],q)){if(p.st[q]>=97||ovr(p)>=(p.pot||ovr(p))){s.xp[q]=0;break}s.xp[q]-=Car.need(p.st[q],q);p.st[q]++;up++}
    if(!kid&&n===2&&Math.random()<(s.en<45?.03:.006)*frail(p)){const w=randi(1,3);Mgr.hurt(C,p,{n:'กล้ามเนื้ออักเสบ',w});Mgr.say(C,p.name+' เจ็บจากการซ้อมหนัก','พัก '+injLong(w),'train')}return up},
  hurt(C,p,h){const s=C.sq[p.id],to=C.day+h.w*7+1;if(to>s.inj){s.inj=to;s.injN=h.n}},
  // ---------- อะคาเดมี ----------
  kid(C){const l=C.ac.lv,o=C.rep,p=World.dress(genPlayer(pick(SQUAD),clamp(o-23+l*1.4+gauss()*3,34,68)),C.land);p.age=randi(14,16);p.pot=clamp(Math.round(Math.random()<.02+l*.012?rand(87,95):o-9+l*2.6+gauss()*5),ovr(p)+4,95);p.num=0;p.t=[Mgr.focus(p),1];p.xp={};return p},
  intake(C){const n=Math.min(AC_MAX-C.ac.kids.length,randi(1,2)+(C.ac.lv>2?1:0)+(C.ac.lv>4?1:0));if(n<=0)return void Mgr.say(C,'อะคาเดมีเต็ม รับเด็กใหม่ไม่ได้','มีได้ไม่เกิน '+AC_MAX+' คน','acad');const L=[];for(let i=0;i<n;i++){const p=Mgr.kid(C);C.ac.kids.push(p);L.push(p)}Mgr.say(C,'อะคาเดมีรับเด็กใหม่ '+n+' คน',L.map(p=>p.name+' '+POS[p.pos]+' '+p.age+' ปี').join(', '),'acad')},
  upErr(C,id){const p=C.ac.kids.find(q=>q.id===id);return!p?'ไม่พบนักเตะ':p.age<AC_AGE?'ต้องอายุ '+AC_AGE+' ปีขึ้นไป':Mgr.team(C).players.length>=M_MAX?'ทีมเต็ม '+M_MAX+' คนแล้ว':''},
  promote(C,id){if(Mgr.upErr(C,id))return false;const p=C.ac.kids.find(q=>q.id===id),xp=p.xp;C.ac.kids=C.ac.kids.filter(q=>q!==p);delete p.t;delete p.xp;Mgr.add(C,p,C.season+3,Mgr.mw(ovr(p),C.land)*.5,3);Object.assign(C.sq[id],{xp:xp||{},rel:76,home:1});Mgr.say(C,p.name+' ขึ้นชุดใหญ่','เซ็นสัญญาอาชีพฉบับแรกถึง'+Cal.end(C.sq[id].u),'squad');return true},
  dropKid(C,id){C.ac.kids=C.ac.kids.filter(p=>p.id!==id)},
  add(C,p,u,w,r){const t=Mgr.team(C),N=new Set(t.players.map(q=>q.num));if(!p.num||N.has(p.num)){let n=2;while(N.has(n))n++;p.num=n}p.pot=p.pot||potOf(p);t.players.push(p);C.sq[p.id]=Mgr.deal(C,p,u,w,r)},
  // ---------- แมวมอง ----------
  scPool:C=>[0,1,2,3].map(i=>{const lv=clamp(randi(1,3)+(C.mg.rep>45?1:0)+(Math.random()<.2?1:0),1,5);return{id:'s'+C.season+'_'+i+randi(100,999),name:World.name(C.land),lv}}),
  hire(C,id){const s=C.pool.find(x=>x.id===id);if(!s||C.sc.length>=SC_MAX)return false;C.pool=C.pool.filter(x=>x!==s);C.sc.push({...s,job:null});return true},
  fire(C,id){C.sc=C.sc.filter(s=>s.id!==id)},
  scTime:(s,reg)=>clamp((reg==='home'?1:3)-(s.lv>=4?1:0),1,3),
  // q = {reg, pos ('' = ทุกตำแหน่ง), a0, a1, max ราคาสูงสุด}
  send(C,id,q){const s=C.sc.find(x=>x.id===id);if(!s||s.job||!M_REG[q.reg]||q.pos&&!POS[q.pos])return false;const n=Mgr.scTime(s,q.reg);s.job={reg:q.reg,pos:q.pos||'',a0:clamp(+q.a0||16,16,40),a1:clamp(+q.a1||40,16,40),max:Math.max(0,+q.max||0),left:n,n};return true},
  report(C,s){
    const j=s.job,L=j.reg==='home'?C.teams.filter(t=>t.id!==C.club).map(t=>[t,C.land]):M_REG[j.reg][1].filter(l=>l!==C.land).flatMap(l=>Mgr.world(C,l).map(t=>[t,l])),me=teamOvr(Mgr.team(C));
    const A=L.flatMap(([t,l])=>t.players.filter(p=>(!j.pos||p.pos===j.pos)&&p.age>=j.a0&&p.age<=j.a1).map(p=>({p,t,l,o:ovr(p),v:valueOf(p,l,yrsOf(p,C.season))}))).filter(x=>(!j.max||x.v*1.15<=j.max)&&x.o<=me+5+C.mg.rep/40);
    const top=A.map(x=>({...x,s:x.o+Math.max(0,potOf(x.p)-x.o)*.45+gauss()*(7-s.lv)*1.3-Math.max(0,x.o-me-5)*2})).sort((a,b)=>b.s-a.s).slice(0,2+s.lv),e=6-s.lv;
    const R=top.map(({p,t,l,o,v})=>{const a=randi(0,e),b=e-a,po=potOf(p),c=randi(0,e+1),d=e+1-c;return{id:p.id,land:l,tid:t.id,n:p.name,pos:p.pos,age:p.age,tn:t.name,lo:Math.max(1,o-a),hi:Math.min(99,o+b),pl:Math.max(1,po-c),ph:Math.min(99,po+d),v,s:C.season,by:s.name}});
    C.rp=R.concat(C.rp.filter(r=>!R.some(x=>x.id===r.id))).slice(0,24);s.job=null;Mgr.say(C,'แมวมอง '+s.name+' กลับมาพร้อมรายงาน',R.length?'พบ '+R.length+' คน: '+R.map(r=>r.n).join(', '):'ไม่พบคนที่ตรงเงื่อนไข ลองเพิ่มราคาหรือขยายช่วงอายุ','scout')},
  // ---------- ซื้อ ----------
  gapOk:(C,p)=>ovr(p)<=teamOvr(Mgr.team(C))+5+C.mg.rep/40+(p.age>=31?2:0),
  buyErr(C,id,land){const f=Mgr.find(C,id,land);if(!f||f.src==='own')return'ไม่พบนักเตะคนนี้แล้ว';if(f.src!=='free'&&!Mgr.open(C))return'ตลาดปิดอยู่';if(C.stage==='season'||C.stage==='jobs')return'ยังเซ็นตอนนี้ไม่ได้';if(Mgr.team(C).players.length>=M_MAX)return'ทีมเต็ม '+M_MAX+' คนแล้ว';if((C.no||[]).includes(id))return'อีกฝ่ายไม่อยากคุยต่อในช่วงนี้';if(!Mgr.gapOk(C,f.p))return'เขาเก่งเกินระดับทีม จึงยังไม่สนใจย้ายมา';return''},
  // ราคาที่สโมสรอยากได้ ตัวจริงแพงกว่า
  ask(C,f){const v=valueOf(f.p,f.land,yrsOf(f.p,C.season)),r=seeded(hash(f.p.id+'ask'+C.season+(C.week>3?'j':'s')));return nice(v*(f.t.xi.includes(f.p.id)?1.18:.95)*(.94+r()*.2)*M_ASK[Mgr.df()])},
  wants(C,p,kind){
    const t=Mgr.team(C),o=ovr(p),k=t.players.filter(q=>q.id!==p.id&&ovr(q)>=o).length,s=C.sq[p.id],r=k<4?0:k<11?1:k<16?2:3,x=seeded(hash(p.id+'w'+C.season+kind));
    let w=Mgr.mw(o,C.land)*(.92+x()*.16)*M_ASK[Mgr.df()];if(kind==='renew'){w=Math.max(w,s.w*(p.age>=32?.8:1))*(1.13-s.rel*.0022)}else w*=1+clamp((o-teamOvr(t))*.02,-.05,.14);
    return{w:nice(w),y:p.age>=33?1:p.age>=30?2:3+Math.floor(x()*2),r}},
  startBuy(C,id,land){const e=Mgr.buyErr(C,id,land);if(e)return e;const f=Mgr.find(C,id,land),ab=f.src==='ab',W=Mgr.wants(C,f.p,'buy');
    C.neg={k:'buy',id,land:f.land,src:f.src,n:f.p.name,st:f.src==='free'?'wage':'fee',ask:f.src==='free'?0:Mgr.ask(C,f),bid:ab||f.t?nice(valueOf(f.p,f.land,yrsOf(f.p,C.season))*.9):0,fee:0,pt:3,want:W,off:{w:W.w,y:W.y,r:W.r},msg:''};C.neg.off.w=nice(Mgr.mw(ovr(f.p),C.land)*.9);return''},
  // ยื่นราคา: คืน 'ok' ตกลง, 'no' ยังไม่พอ, 'end' เลิกคุย หรือข้อความเมื่อยื่นไม่ได้
  bid(C,v){const n=C.neg;if(!n||n.st!=='fee')return'';v=Math.max(0,Math.round(+v||0));n.bid=v;if(v>C.fin.tb)return'งบซื้อตัวไม่พอ';
    if(v>=n.ask){n.fee=v;n.st='wage';n.pt=3;n.msg='สโมสรตกลงขายที่ '+cash(C,v)+' ต่อไปคุยค่าเหนื่อยกับนักเตะ';return'ok'}
    n.pt-=v<n.ask*.7?2:1;if(n.pt<=0)return Mgr.fail(C,'สโมสรถอนตัวจากการเจรจา');
    const c=nice(n.ask+(n.ask-v)*.12);n.cnt=v<n.ask*.7?0:c;if(n.cnt)n.ask=Math.min(n.ask,Math.round(n.ask*.985));n.msg=n.cnt?'สโมสรขอราว '+cash(C,n.cnt):'ต่ำเกินไปมาก สโมสรไม่พอใจ';return'no'},
  fail(C,x){const n=C.neg;C.no=[...(C.no||[]),n.id].slice(-20);n.st='end';n.msg=x;return'end'},
  setOff(C,k,v){const n=C.neg;if(!n||n.st!=='wage')return;if(k==='w')n.off.w=nice(clamp(+v,n.want.w*.4,n.want.w*2));if(k==='y')n.off.y=clamp(+v,1,5);if(k==='r')n.off.r=clamp(+v,0,3)},
  offWageErr(C){const n=C.neg,b=Mgr.bill(C)-(n.k==='renew'?C.sq[n.id].w:0)+n.off.w;return b>C.fin.wb*1.15?'ค่าเหนื่อยรวมเกินงบมากไป บอร์ดไม่อนุมัติ':''},
  offerDeal(C){
    const n=C.neg;if(!n||n.st!=='wage')return'';const e=Mgr.offWageErr(C);if(e)return e;const o=n.off,W=n.want,v=o.w/W.w+(W.r-o.r)*.06-Math.abs(o.y-W.y)*.02;
    if(v>=.995)return n.k==='renew'?Mgr.doRenew(C):Mgr.doBuy(C);n.pt--;if(n.pt<=0)return Mgr.fail(C,n.k==='renew'?'นักเตะไม่อยากคุยเรื่องสัญญาอีกในช่วงนี้':'นักเตะปฏิเสธที่จะย้ายมา');
    n.msg=o.w<W.w*.97?'ขอค่าเหนื่อยราว '+cash(C,nice(W.w*(1+(1-v)*.1)))+' ต่อฤดูกาล':o.r>W.r?'อยากได้บทบาท'+M_ROLE[W.r]:'อยากได้สัญญา '+W.y+' ปี';return'no'},
  doBuy(C){
    const n=C.neg,f=Mgr.find(C,n.id,n.land);if(!f||f.src==='own')return Mgr.fail(C,'นักเตะย้ายไปทีมอื่นแล้ว');if(n.fee>C.fin.tb)return'งบซื้อตัวไม่พอ';if(Mgr.team(C).players.length>=M_MAX)return'ทีมเต็ม '+M_MAX+' คนแล้ว';const p=clone(f.p);
    p.pot=potOf(f.p);if(f.src==='lg'){f.t.players=f.t.players.filter(q=>q.id!==p.id);Mgr.refill(f.t,C.land);autoXI(f.t)}else if(f.src==='free')C.free=C.free.filter(q=>q.id!==p.id);else Mgr.leave(C,p.id,C.club);
    if(n.fee){C.fin.tb-=n.fee;Mgr.led(C,'buy',n.fee)}Mgr.add(C,p,C.season+n.off.y-1,n.off.w,n.off.r);C.rp=C.rp.filter(r=>r.id!==p.id);C.sq[p.id].fee=n.fee;Mgr.say(C,'เซ็นสัญญา '+p.name,(n.fee?'ค่าตัว '+cash(C,n.fee):'ไม่มีค่าตัว')+' ค่าเหนื่อย '+cash(C,n.off.w)+' ต่อฤดูกาล ถึง'+Cal.end(C.sq[p.id].u),'squad');n.st='done';n.msg=p.name+' เข้าร่วมทีมแล้ว';return'ok'},
  leave(C,id,to){if(STAR[id]){Stars.set(C,id,to||'free');return}C.gone.push(id);C.gone=C.gone.slice(-400)},
  // ---------- ต่อสัญญา ----------
  renewErr(C,id){const s=C.sq[id];return!s?'ไม่พบนักเตะ':C.stage==='season'&&s.u<C.season?'หมดสัญญาแล้ว':(C.no||[]).includes(id)?'นักเตะยังไม่อยากคุยในช่วงนี้':s.rel<38?'ความสัมพันธ์ต่ำเกินไป นักเตะไม่ยอมต่อสัญญา':s.u>C.season+3?'สัญญายังเหลืออีกนาน':''},
  startRenew(C,id){const e=Mgr.renewErr(C,id);if(e)return e;const p=byId(Mgr.team(C),id),W=Mgr.wants(C,p,'renew');C.neg={k:'renew',id,land:C.land,src:'own',n:p.name,st:'wage',ask:0,bid:0,fee:0,pt:3,want:W,off:{w:C.sq[id].w,y:W.y,r:C.sq[id].r},msg:''};return''},
  doRenew(C){const n=C.neg,s=C.sq[n.id];Object.assign(s,{w:n.off.w,r:n.off.r,u:C.season+n.off.y});s.rel=clamp(s.rel+6,0,100);s.rq=0;s.ls=0;n.st='done';n.msg=n.n+' ต่อสัญญาถึง'+Cal.end(s.u)+' แล้ว';Mgr.say(C,n.n+' ต่อสัญญา','ถึง'+Cal.end(s.u)+' ค่าเหนื่อย '+cash(C,s.w)+' ต่อฤดูกาล','squad');return'ok'},
  // ---------- ขาย ----------
  sellErr(C,id){const L=Mgr.team(C).players;return L.length<=M_MIN?'ต้องมีนักเตะอย่างน้อย '+M_MIN+' คน':L.some(p=>p.pos==='GK'&&p.id!==id)?'':'ต้องเหลือผู้รักษาประตูอย่างน้อย 1 คน'},
  buyers(C,p){const o=ovr(p),L=C.teams.filter(t=>t.id!==C.club&&t.players.length<M_MAX).map(t=>[t,C.land]);for(const l of LANDS)if(l!==C.land&&Math.random()<.35)L.push(...Mgr.world(C,l).map(t=>[t,l]));return L.filter(([t])=>{const v=teamOvr(t);return o>=v-5&&o<=v+6})},
  offers(C){
    C.off=[];if(!Mgr.open(C))return;const t=Mgr.team(C),top=new Set(t.players.slice().sort((a,b)=>ovr(b)-ovr(a)).slice(0,5).map(p=>p.id));
    for(const p of t.players){const s=C.sq[p.id],pr=s.ls?.6:s.rq?.4:top.has(p.id)?.07:.02;if(C.off.length>=5||Math.random()>=pr)continue;const b=Mgr.buyers(C,p);if(!b.length)continue;const[x,l]=pick(b);
      C.off.push({id:p.id,tid:x.id,land:l,tn:x.name,fee:nice(Mgr.val(C,p)*(s.ls?rand(.78,1.08):s.rq?rand(.85,1.1):rand(1.05,1.5)))});Mgr.say(C,x.name+' ยื่นข้อเสนอซื้อ '+p.name,'ค่าตัว '+cash(C,C.off[C.off.length-1].fee)+' ตอบก่อนแข่งนัดหน้า','market')}},
  answer(C,id,a){const o=C.off.find(x=>x.id===id);if(!o)return'';if(a==='no'){C.off=C.off.filter(x=>x!==o);const s=C.sq[id];if(s.rq)s.rel=clamp(s.rel-6,0,100);return'ปฏิเสธข้อเสนอแล้ว'}
    if(a==='more'){if(o.up)return'';o.up=1;if(Math.random()<.5){o.fee=nice(o.fee*rand(1.08,1.2));return o.tn+' เพิ่มเป็น '+cash(C,o.fee)}C.off=C.off.filter(x=>x!==o);return o.tn+' ถอนข้อเสนอ'}
    const e=Mgr.sellErr(C,id);if(e)return e;if(!Mgr.open(C))return'ตลาดปิดอยู่';return Mgr.sell(C,o)},
  sell(C,o){const t=Mgr.team(C),p=byId(t,o.id);if(!p)return'';C.off=C.off.filter(x=>x.id!==o.id);Mgr.drop(C,o.id);Mgr.led(C,'sell',o.fee);C.fin.tb+=Math.round(o.fee*.85);const b=o.land===C.land&&C.teams.find(x=>x.id===o.tid);if(b)Mgr.take(b,p);else Mgr.leave(C,p.id,o.tid);Mgr.say(C,p.name+' ย้ายไป '+o.tn,'ค่าตัว '+cash(C,o.fee)+' เข้างบซื้อตัว 85%','money');return p.name+' ย้ายไป '+o.tn+' แล้ว'},
  // ทีมอื่นรับนักเตะเข้า เกิน 22 คนตัดคนที่อ่อนที่สุดออก
  take(t,p){const N=new Set(t.players.map(q=>q.num));if(N.has(p.num)){let n=2;while(N.has(n))n++;p.num=n}t.players.push(p);autoXI(t);while(t.players.length>22){const w=t.players.filter(q=>!t.xi.includes(q.id)&&(q.pos!=='GK'||t.players.filter(z=>z.pos==='GK').length>2)).sort((a,b)=>ovr(a)-ovr(b))[0];t.players=t.players.filter(q=>q!==w)}},
  drop(C,id){const t=Mgr.team(C);t.players=t.players.filter(p=>p.id!==id);delete C.sq[id];if(C.neg&&C.neg.id===id)C.neg=null;C.off=C.off.filter(x=>x.id!==id);Mgr.fill(C)},
  relCost:(C,id)=>{const s=C.sq[id];return nice(s.w*Math.max(.25,s.u-C.season+1-(C.week-1)/WEEKS)*.5)},
  release(C,id){const e=Mgr.sellErr(C,id);if(e)return e;const p=byId(Mgr.team(C),id),v=Mgr.relCost(C,id);if(!p)return'';if(v>C.fin.bank)return'เงินในสโมสรไม่พอจ่ายชดเชย';Mgr.led(C,'other',v);Mgr.drop(C,id);p.num=0;C.free=[p,...C.free].slice(0,12);return p.name+' ออกจากทีมแล้ว จ่ายชดเชย '+cash(C,v)},
  list(C,id){const s=C.sq[id];s.ls=s.ls?0:1;if(s.ls&&!s.rq)s.rel=clamp(s.rel-(s.r<2?10:3),0,100)},
  // ทีมอื่นในลีกแลกตัวกันเอง: ทีมที่แข็งกว่าดึงคนเก่ง แล้วส่งคนตำแหน่งเดียวกันกลับ
  trades(C){const L=C.teams.filter(t=>t.id!==C.club);for(let i=0;i<2;i++){const a=pick(L),b=pick(L);if(a===b||teamOvr(a)<teamOvr(b))continue;const p=b.players.filter(q=>b.xi.includes(q.id)).sort((x,y)=>ovr(y)-ovr(x))[randi(0,2)],q=p&&a.players.filter(x=>x.pos===p.pos).sort((x,y)=>ovr(x)-ovr(y))[0];if(!q||ovr(q)>=ovr(p)||C.neg&&[p.id,q.id].includes(C.neg.id))continue;
      a.players=a.players.filter(x=>x!==q);b.players=b.players.filter(x=>x!==p);Mgr.take(a,p);Mgr.take(b,q);if(ovr(p)>=teamOvr(Mgr.team(C))-2)Mgr.say(C,p.name+' ย้ายจาก '+b.name+' ไป '+a.name,'ข่าวตลาดซื้อขายในลีก','')}},
  // ---------- ความสัมพันธ์ ----------
  talkErr(C,id){const s=C.sq[id];return!s?'ไม่พบนักเตะ':s.tk===C.season*100+C.week?'คุยไปแล้วก่อนนัดนี้':''},
  talk(C,id,k){
    if(Mgr.talkErr(C,id))return'';const s=C.sq[id],p=byId(Mgr.team(C),id),L=s.lr,add=v=>{s.rel=clamp(s.rel+v,0,100);return' ความสัมพันธ์ '+(v>0?'+':'')+v};s.tk=C.season*100+C.week;
    if(k==='praise')return L===undefined||L>=6.5?p.name+' ยิ้มรับคำชม'+add(4):p.name+' รู้ตัวว่าเล่นไม่ดี คำชมจึงฟังไม่จริงใจ'+add(-2);
    if(k==='blame'){if(L!==undefined&&L<6.3){s.en=clamp(s.en+6,0,100);return Math.random()<.65?p.name+' ยอมรับและจะตั้งใจขึ้น'+add(2):p.name+' ไม่พอใจที่ถูกตำหนิ'+add(-4)}return p.name+' มองว่าไม่ยุติธรรม'+add(-8)}
    if(k==='prom'){if(s.pm)return p.name+' ยังรอคำสัญญาเดิมอยู่';s.pm={w:C.week+4,s:C.season,n:0};return p.name+' จะรอลงตัวจริง 2 นัดใน 4 นัดข้างหน้า'+add(6)}return''},
  // ปรับความสัมพันธ์หลังนัด: ini = ลงตัวจริง, mins, rate
  mood(C,p,R,w){
    const s=C.sq[p.id];if(s.inj>C.day||s.ban)return;const on=R?R.mins>=45?1:.5:0;s.pl=s.pl*.82+on*.18;let d=clamp((s.pl-M_NEED[s.r])*5,-2.4,1)+w*.35;if(R)d+=R.rate>=7.4?.9:R.rate<5.6?-.4:0;s.rel=clamp(s.rel+d-(s.rel-60)*.012,0,100);
    if(s.pm){if(R&&R.st)s.pm.n++;if(s.pm.n>=2){s.pm=null;s.rel=clamp(s.rel+8,0,100);Mgr.say(C,p.name+' ขอบคุณที่รักษาสัญญา','ได้ลงตัวจริงตามที่คุยกันไว้','squad')}else if(s.pm.s<C.season||C.week>=s.pm.w){s.pm=null;s.rel=clamp(s.rel-20,0,100);Mgr.say(C,p.name+' โกรธที่ผิดสัญญา','ไม่ได้ลงตัวจริงตามที่รับปาก ความสัมพันธ์ -20','squad')}}
    if(s.rel<24&&!s.rq){s.rq=1;Mgr.say(C,p.name+' ขอย้ายทีม','ไม่พอใจเรื่องบทบาทหรือเวลาลงเล่น คุยหรือให้ลงสนามมากขึ้นได้','squad')}else if(s.rq&&s.rel>45){s.rq=0;Mgr.say(C,p.name+' ถอนคำขอย้ายทีม','','squad')}},
  relText:v=>v>=80?'เชื่อใจมาก':v>=60?'ดี':v>=40?'เฉย ๆ':v>=24?'ไม่พอใจ':'อยากย้าย',
  // ---------- ผลการแข่ง ----------
  // จำลองนัดของเรา คืน {gf,ga,pl:[{id,g,a,mins,rate,st,red,inj}]}
  sim(C,a,b,adv=0){
    const[gf,ga]=simScore(teamPower(a)+adv,teamPower(b)),F=FORMS[a.form],k0={},xi=a.xi.map(i=>byId(a,i)),d=teamOvr(a)-teamOvr(b),K={scorers:{}};Car.assign(K,a,gf);
    const bench=a.players.filter(p=>!a.xi.includes(p.id)&&p.pos!=='GK').slice(0,7).sort(()=>Math.random()-.5).slice(0,3),off=xi.filter(p=>p.pos!=='GK').sort((x,y)=>(x.en??90)-(y.en??90)+gauss()*8).slice(0,bench.length);
    const row=(p,m,st)=>{const s=K.scorers[p.id]||{g:0,a:0},cs=!ga&&['GK','CB','LB','RB'].includes(p.pos)?.6:0;return{id:p.id,g:s.g,a:s.a,mins:m,st,rate:clamp(6.25+s.g*1.05+s.a*.6+cs+(gf-ga)*.13+(ovr(p)-teamOvr(b))*.015+gauss()*.55,3.5,10),red:Math.random()<.006*m/90,inj:Math.random()<.032*m/90*frail(p)*((p.en??90)<45?2:1)?injRoll('foul',Math.random()<INJ.foul.hv):null}};
    return{gf,ga,pl:xi.map(p=>row(p,off.includes(p)?randi(60,82):90,1)).concat(bench.map(p=>row(p,randi(10,30),0)))}},
  fromMatch(C,m,side){return{gf:m.score[side],ga:m.score[1-side],talk:m.talkR||null,pl:m.all.filter(p=>p.t===side).map(p=>({id:p.ref.id,g:p.s.g,a:p.s.a,mins:Math.max(1,Math.round((p.s.out??90)-p.s.in)),st:p.s.in<1?1:0,rate:p.s.rate,red:!!p.red,inj:p.hurt||null})),opp:m.all.filter(p=>p.t!==side&&(p.s.g||p.s.a)).map(p=>({id:p.ref.id,g:p.s.g,a:p.s.a}))}},
  // ผลต่อนักเตะทุกคน ใช้ทั้งนัดลีกและถ้วย
  apply(C,r,cup){
    const t=Mgr.team(C),w=Math.sign(r.gf-r.ga),B={};for(const p of t.players)B[p.id]=C.sq[p.id].ban;
    for(const p of t.players){const s=C.sq[p.id],R=r.pl.find(x=>x.id===p.id);if(B[p.id]>0)s.ban--;
      if(R){s.st.ap++;s.st.g+=R.g;s.st.a+=R.a;s.st.rs+=R.rate;s.lr=+R.rate.toFixed(1);s.en=clamp(s.en-R.mins*.24*(1.25-p.st.phy/250),0,100);if(!cup&&(R.g||R.a))Car.score(C,p,t,R.g,R.a);
        if(R.red){s.ban=1;Mgr.say(C,p.name+' โดนใบแดง','ติดโทษแบน 1 นัด','tac')}
        if(R.inj){const h=R.inj,wk=h.h?h.w:Math.random()<.3?1:0;if(wk){Mgr.hurt(C,p,{n:h.n,w:wk});Mgr.say(C,p.name+' บาดเจ็บ: '+h.n,'พัก '+injLong(wk),'tac')}else s.en=clamp(s.en-10,0,100)}}
      Mgr.mood(C,p,R,w)}
    if(r.talk)for(const p of t.players)C.sq[p.id].rel=clamp(C.sq[p.id].rel+r.talk,0,100)},
  finish(C,r){
    const t=Mgr.team(C),n=Car.next(C),w=C.week,f=C.fin,R=Mgr.R(C),day=Cal.match(C.season,w),b0=C.bd.tr;Mgr.goDay(C,day);C.res.push({d:day,o:n.opp.name,h:n.home?1:0,f:r.gf,a:r.ga});
    Car.round(C,w,r);if(r.opp)r.opp.forEach(g=>{const p=byId(n.opp,g.id);if(p)Car.score(C,p,n.opp,g.g,g.a)});else Car.assign(C,n.opp,r.ga);Mgr.apply(C,r);
    // เงินของนัดนี้
    const I=n.home?Mgr.led(C,'tick',R*.36/9*(.72+C.bd.tr/180)):0,tv=Mgr.led(C,'tv',R*.62/WEEKS),E=Mgr.led(C,'wage',Mgr.bill(C)/WEEKS)+Mgr.led(C,'scout',Mgr.scCost(C)/WEEKS)+Mgr.led(C,'acad',Mgr.acCost(C)/WEEKS);
    const rank=Car.rank(C),pt=r.gf>r.ga?3:r.gf===r.ga?1:0,d=C.rep-teamPower(n.opp)+(n.home?1:-1),ex=clamp(1.37+d*.105,.3,2.7);
    let tr=(pt-ex)*2.4+(w>=4?clamp((C.bd.tgt-rank)*.55,-1.8,1.2):0);if(tr<0)tr*=M_PAT[Mgr.df()];if(Mgr.bill(C)>f.wb)tr-=.7;Mgr.trust(C,tr);
    if(f.bank<0){f.bank=0;f.tb=0;Mgr.trust(C,-12);Mgr.say(C,'บอร์ดต้องเติมเงินให้สโมสร','ค่าใช้จ่ายสูงกว่ารายได้ งบซื้อตัวเป็นศูนย์ ลดค่าเหนื่อยหรือขายนักเตะ','money')}f.tb=Math.min(f.tb,f.bank);
    C.ls={w,o:n.opp.name,h:n.home?1:0,gf:r.gf,ga:r.ga,inc:I+tv,exp:E,tr:+(C.bd.tr-b0).toFixed(1),rank,best:r.pl.slice().sort((a,b)=>b.rate-a.rate)[0]};
    if(Mgr.review(C))return;C.day++;
    if(w>=WEEKS){C.stage='season';C.sum=Mgr.endSeason(C);return}
    C.week++;Mgr.turn(C);if(Ucl.after(C,w))Mgr.drain(C)},
  // หนึ่งช่วงระหว่างนัด
  turn(C){
    const t=Mgr.team(C);C.neg=null;if(C.week===2||C.week===10)C.no=[];for(const p of t.players){const s=C.sq[p.id];s.en=clamp(s.en+21,0,100);if(s.inj<=C.day){if(s.inj&&s.injN){Mgr.say(C,p.name+' หายเจ็บแล้ว','','tac');s.injN='';s.inj=0}const u=Mgr.drill(C,p,s);if(u)s.up=(s.up||0)+u}}
    for(const p of C.ac.kids)Mgr.drill(C,p,p,1);for(const s of C.sc)if(s.job&&--s.job.left<=0)Mgr.report(C,s);
    if(C.week===10){Mgr.freeAgents(C);const E=t.players.filter(p=>C.sq[p.id].u===C.season);Mgr.say(C,'ตลาดเดือนมกราคมเปิดแล้ว',E.length?'สัญญาจะหมดเดือนพฤษภาคม: '+E.map(p=>p.name).join(', '):'ปิดเมื่อแข่งนัดที่ 10','market')}if(C.week===4)Mgr.say(C,'ตลาดซื้อขายปิดแล้ว','เปิดอีกครั้งในเดือนมกราคม','');
    if(Mgr.open(C))Mgr.trades(C);Mgr.offers(C);Mgr.assist(C)},
  // ---------- ถ้วยยุโรป ----------
  finishUcl(C,r){
    const M=Ucl.mine(C),d=Ucl.date(C,M.k,M.leg),R=Mgr.R(C);C.stage='week';Ucl.play(C,[r.gf,r.ga]);Mgr.goDay(C,d);C.res.push({d,o:M.o.name,h:M.home?1:0,f:r.gf,a:r.ga,u:1});Mgr.apply(C,r,1);
    const t=M.t,done=!!t.w,adv=t.w===C.club,champ=done&&adv&&M.fin,s=Ucl.sum(t),agg=M.A?s:[s[1],s[0]],p=t.p&&(M.A?t.p:[t.p[1],t.p[0]]),ps=p&&p.map(x=>x.reduce((a,b)=>a+b,0)),fee=Mgr.led(C,'cup',R*.012+(done&&adv?R*.035*UCLR[M.k].pay:0));C.fin.tb+=Math.round(fee*.5);
    r.u={k:M.k,fin:M.fin,o:M.o,done,adv,champ,agg,p,ps,fee,two:t.g.length>1};Mgr.trust(C,champ?25:done?adv?5:-1:0);if(champ){C.trophies.push({s:C.season,x:'แชมป์'+UCLN});C.mg.rep=clamp(C.mg.rep+12,0,100)}
    Mgr.say(C,(champ?'คว้าแชมป์':done?adv?'ผ่านเข้ารอบต่อไปใน':'ตกรอบ':'จบเลกแรกใน')+UCLN,Mgr.team(C).name+' '+r.gf+'-'+r.ga+' '+M.o.name+(ps?' จุดโทษ '+ps.join('-'):''),'ucl');Mgr.goDay(C,C.day+1);Mgr.assist(C);return r},
  // ---------- บอร์ด ----------
  trust(C,v){C.bd.tr=clamp(C.bd.tr+v,0,100)},
  // เตือนก่อนเสมอ แล้วให้เวลา 3 นัด คืน true เมื่อถูกไล่ออก
  review(C){const b=C.bd;if(b.warn){if(--b.warn>0){if(b.tr>=42){b.warn=0;Mgr.say(C,'บอร์ดถอนคำเตือน','ผลงานดีขึ้นแล้ว','board')}return false}if(b.tr<36&&b.tr<b.w0+9){Mgr.sack(C);return true}b.warn=0;Mgr.say(C,'บอร์ดให้โอกาสต่อ','ผลงานดีขึ้นพอสมควร','board');return false}
    if(b.tr<27&&C.week>=4&&C.week<WEEKS){b.warn=3;b.w0=b.tr;Mgr.say(C,'บอร์ดเตือน: เหลือเวลา 3 นัด','ถ้าผลงานยังไม่ดีขึ้น คุณจะถูกปลดออกจากตำแหน่ง','board')}return false},
  sack(C,quit){const t=Mgr.team(C);C.mg.rep=clamp(C.mg.rep-(quit?4:9),3,100);C.hist.push({s:C.season,land:C.land,club:t.name,div:t.div,rank:Car.rank(C),tgt:C.bd.tgt,ovr:teamOvr(t),end:quit?'ลาออก':'ถูกปลด'});C.out={n:t.name,quit:quit?1:0};Mgr.exit(C);C.stage='jobs';C.jobs=Mgr.jobList(C,teamOvr(t),-1);Mgr.say(C,(quit?'ลาออกจาก ':'ถูกปลดจาก ')+t.name,'เลือกงานใหม่จากข้อเสนอที่มี','')},
  // ออกจากสโมสรเดิม คืนโค้ชให้ทีม
  exit(C){const t=Mgr.team(C);t.coach=World.coach(t.id+'s'+C.season,C.land);delete t.style;C.off=[];C.neg=null},
  // ข้อเสนองาน: dir -1 = ทีมเล็กกว่าเดิม, 1 = ทีมใหญ่กว่า
  jobList(C,o,dir){
    const L=[];for(const land of LANDS)for(const t of(land===C.land?C.teams:Mgr.world(C,land)))if(t.id!==C.club)L.push({id:t.id,land,n:t.name,div:t.div,o:teamOvr(t)});
    if(dir>0)return L.filter(x=>x.o>o&&x.o<=o+3+C.mg.rep/14).sort(()=>Math.random()-.5).slice(0,randi(1,3));
    const S=L.filter(x=>x.o<o-1&&x.o>=o-16),A=(S.length>=3?S:L.sort((a,b)=>a.o-b.o).slice(0,8)).sort(()=>Math.random()-.5),h=A.find(x=>x.land===C.land);return[...new Set([h,...A].filter(Boolean))].slice(0,4).sort((a,b)=>b.o-a.o)},
  // ก่อนรับงาน: งบและเป้าโดยประมาณ
  preview(C,id,land){const T=C&&C.land===land?C.teams:C?Mgr.world(C,land):land==='TH'?null:World.base(land),t=(T||[]).find(x=>x.id===id);return t&&Mgr.peek(t,T,land)},
  peek(t,T,land){const o=teamOvr(t),e=T.filter(x=>x.div===t.div&&teamOvr(x)>o).length+1,R=Mgr.rev(o,land);return{o,tgt:clamp(e+[2,1,1,0][Mgr.df()],e<=1?1:2,8),tb:nice(R*.34*.7*M_BUD[Mgr.df()]),wb:nice(R*.92)}},
  // รับงานใหม่ ระหว่างฤดูกาลหรือหลังจบฤดูกาล
  takeJob(C,i){
    const j=C.jobs[i];if(!j)return false;const end=C.stage==='season';if(end)Mgr.exit(C);
    if(j.land!==C.land){Stars.note(C);const T=clone(Mgr.world(C,j.land));C.land=j.land;C.teams=T;C.lv={};C.free=[];T.forEach(t=>C.lv[t.id]=teamOvr(t));C.rp=C.rp.filter(r=>r.land!==j.land)}
    C.club=j.id;const t=Mgr.team(C);C.mg.rep=clamp(C.mg.rep,3,100);
    if(end){C.season++;C.sum=null;C.stage='week';Mgr.join(C,j.id);Mgr.newSeason(C)}
    else{const w=C.week;if(!C.tbl[j.id]){Car.draw(C);for(let k=1;k<=Math.min(w,WEEKS);k++)Car.round(C,k)}Mgr.join(C,j.id);C.stage='week';C.day++;Mgr.freeAgents(C);if(w>=WEEKS){C.stage='season';C.sum=Mgr.endSeason(C)}else{C.week=w+1;Mgr.offers(C);if(Ucl.after(C,w))Mgr.drain(C)}}
    Mgr.say(C,'รับงานคุม '+t.name,'เป้าหมาย: '+Mgr.tgtText(C),'board');return true},
  boardErr(C,k){const b=C.bd;return C.stage==='season'||C.stage==='jobs'?'ยังคุยไม่ได้ตอนนี้':k==='renew'?(C.mg.until>C.season+1?'สัญญายังเหลืออีกนาน':b.tr<50?'ต้องมีความเชื่อมั่น 50 ขึ้นไป':''):k==='time'?(b.time?'ขอไปแล้วฤดูกาลนี้':''):b.ask>=C.week&&b.ask?'เพิ่งคุยไป รอนัดที่ '+(b.ask+1):''},
  askBoard(C,k){
    if(Mgr.boardErr(C,k))return'';const b=C.bd,f=C.fin;
    if(k==='renew'){C.mg.until=C.season+2;Mgr.trust(C,3);return'ต่อสัญญาผู้จัดการถึง'+Cal.end(C.mg.until)}
    if(k==='time'){b.time=1;if(Math.random()<.35+b.tr/120){if(b.warn)b.warn+=2;else b.tgt=Math.min(8,b.tgt+1);return b.warn?'บอร์ดให้เวลาเพิ่ม 2 นัด':'บอร์ดลดเป้าเป็น: '+Mgr.tgtText(C)}Mgr.trust(C,-3);return'บอร์ดไม่ให้เวลาเพิ่ม ความเชื่อมั่น -3'}
    b.ask=C.week+4;if(Math.random()<(b.tr-35)/60){const v=Math.min(nice(Mgr.R(C)*(k==='wage'?.05:.08)),k==='wage'?1e15:Math.max(0,f.bank-f.tb));if(k==='wage'){f.wb+=v;Mgr.trust(C,-3);return'เพิ่มงบค่าเหนื่อย '+cash(C,v)}if(v<=0)return'สโมสรไม่มีเงินเหลือให้เพิ่ม';f.tb+=v;Mgr.trust(C,-3);return'เพิ่มงบซื้อตัว '+cash(C,v)}Mgr.trust(C,-2);return'บอร์ดปฏิเสธ ความเชื่อมั่น -2'},
  // ---------- จบฤดูกาล ----------
  endSeason(C){
    const t=Mgr.team(C),T1=Car.table(C,1),T2=Car.table(C,2),div=t.div,rank=Car.rank(C),row=C.tbl[C.club],R=Mgr.R(C),b=C.bd,tr=[],land=C.land,o0=teamOvr(t);
    if(rank===1)tr.push((div===1?'แชมป์ลีกสูงสุด':'แชมป์ดิวิชัน 2 ')+landName(land));tr.forEach(x=>C.trophies.push({s:C.season,x}));
    const prize=Mgr.led(C,'prize',R*.016*(11-rank)*(div===1?1:.8)),up=T2.slice(0,2).map(r=>r.t),dn=T1.slice(-2).map(r=>r.t);if(Ucl.big(land))C.uq={s:C.season,l:land,ids:T1.slice(0,4).map(r=>r.t.id)};
    up.forEach(x=>x.div=1);dn.forEach(x=>x.div=2);const mv=t.div-div,gap=b.tgt-rank;Mgr.trust(C,clamp(gap*3.5,-16,14)+(rank===1?10:0)+(mv<0?10:mv>0?-10:0));b.warn=0;C.mg.rep=clamp(C.mg.rep+clamp(gap*1.4,-5,6)+(rank===1?div===1?6:3:0)+(mv<0?3:0),3,100);
    const f=C.fin,inc=M_LED.filter(l=>l[2]).reduce((s,l)=>s+(f.led[l[0]]||0),0),exp=M_LED.filter(l=>!l[2]).reduce((s,l)=>s+(f.led[l[0]]||0),0);f.hist.push({s:C.season,inc,exp,bank:f.bank});f.hist=f.hist.slice(-12);
    C.hist.push({s:C.season,land,club:t.name,div,rank,tgt:b.tgt,pts:row.pts,ovr:o0,cup:C.trophies.some(x=>x.s===C.season&&x.x==='แชมป์'+UCLN)?1:0});
    // อายุ: ทีมอื่นถูกดึงกลับหาระดับเดิม ลีกจึงไม่แข็งหรืออ่อนลงเรื่อย ๆ
    const L=C.teams.filter(x=>x!==t);up.concat(dn).forEach(x=>{if(x!==t)C.lv[x.id]=clamp(C.lv[x.id]+(up.includes(x)?1.5:-1.5),50,90)});Car.ageTeams(L,land);
    for(const x of L){const n=clamp(Math.round(C.lv[x.id]-teamOvr(x)),-3,3);if(n)for(const p of x.players)STATS.forEach(([k],j)=>{if(WEIGHT[p.pos][j])p.st[k]=clamp(p.st[k]+n,20,95)});autoXI(x)}
    // ทีมเรา: อายุเพิ่ม เลิกเล่น หมดสัญญา
    const out=[],ret=[],kids=[];for(const p of t.players.slice()){const s=C.sq[p.id];p.age++;const a=p.age;
      if(Math.random()<Car.quitP(p)){ret.push(p.name);Mgr.cut(C,p.id);if(isStar(p))C.sx[p.id]=0;continue}if(s.u<=C.season){out.push(p.name);Mgr.cut(C,p.id);p.num=0;C.free.unshift(p);continue}
      const d=a<=21?rand(0,1.4):a<=29?0:a<=31?-rand(0,1.6):-rand(.4,2.6);if(d)STATS.forEach(([k],j)=>{if(WEIGHT[p.pos][j]&&(d<0||ovr(p)<p.pot))p.st[k]=clamp(Math.round(p.st[k]+d),20,97)});if(a>=30)p.pot=Math.min(p.pot,ovr(p)+1);s.o0=ovr(p);s.up=0}
    for(const p of C.ac.kids.slice()){p.age++;if(p.age>=20){kids.push(p.name);Mgr.dropKid(C,p.id)}}
    C.free.forEach(p=>p.age++);C.free=C.free.slice(0,8);const n0=t.players.length;Mgr.refill(t,land);for(const p of t.players)if(!C.sq[p.id]){p.pot=potOf(p);C.sq[p.id]=Mgr.deal(C,p,C.season+2,Mgr.mw(ovr(p),land)*.7,3)}Mgr.fill(C);
    const sm=Stars.market(C);C.sm=sm.mv.slice(0,6).map(x=>x.s.name+' ย้ายจาก '+(x.from||'สโมสรเดิม')+' ไป '+x.to);if(sm.mv.length)Mgr.say(C,'ตลาดซุปตาร์: '+C.sm[0],[...C.sm.slice(1),...sm.ret.map(s=>s.name+' เลิกเล่น')].join(', ').slice(0,190),'market');
    C.rep=clamp(C.rep+clamp((teamOvr(t)-C.rep)*.3,-1.2,1.2)+(mv<0?1:mv>0?-1.5:0)+(rank<=2?.4:0),50,92);
    // เงินล้นเกินสองเท่าของรายได้ เจ้าของนำไปปรับปรุงสนาม
    const top=Mgr.R(C)*1.1;let inv=0;if(f.bank>top){inv=Math.round((f.bank-top)*.7);f.bank-=inv}
    const end=C.mg.until<=C.season,keep=b.tr>=38;C.jobs=b.tr>=66&&gap>=0&&Math.random()<.55?Mgr.jobList(C,teamOvr(t),1):[];if(end&&!keep){C.out={n:t.name,quit:0,end:1};C.jobs=Mgr.jobList(C,teamOvr(t),-1)}else if(end)C.mg.until=C.season+2;
    Tour.auto(C);const sc=Object.entries(C.scorers).sort((a,b)=>b[1].g-a[1].g)[0];
    return{rank,div,tgt:b.tgt,mv,tr,prize,inc,exp,inv,ret,out,kids,add:t.players.length-n0,champ:T1[0].t.name,up:up.map(x=>x.name),down:dn.map(x=>x.name),uq:Ucl.big(land)&&div===1&&rank<=4,must:end&&!keep,ren:end&&keep,top:sc?[sc[1].n,sc[1].t,sc[1].g]:null}},
  cut(C,id){const t=Mgr.team(C);t.players=t.players.filter(p=>p.id!==id);delete C.sq[id]},
  nextSeason(C){if(C.sum&&C.sum.must)return false;C.season++;C.sum=null;delete C.tour;C.jobs=[];Mgr.target(C);Mgr.budget(C);Mgr.intake(C);Mgr.newSeason(C);return true},
  // เซฟที่ขาดค่าใหม่
  upgrade(C){if(!C||!C.mgr||!Array.isArray(C.teams)||!C.sq)return null;for(const[k,v]of Object.entries({box:[],gone:[],free:[],off:[],jobs:[],rp:[],nq:[],res:[],world:{},plans:[null,null,null],as:{tac:0,tr:1,sc:0},sc:[],pool:[]}))if(C[k]===undefined)C[k]=v;return Stars.upgrade(C)}
};
