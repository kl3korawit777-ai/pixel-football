// โหมดเส้นทางอาชีพ: ฤดูกาล ซ้อม สัญญา ย้ายทีม ทีมชาติ เหตุการณ์
const WEEKS=18,NATW=[6,12];
const ACTS=[
 ['rest','พักผ่อนเต็มที่','พลังงาน +34'],['gym','เข้าฟิตเนส','ร่างกายและความเร็ว'],['coach','คุยกับโค้ช','ความเชื่อใจ +7'],
 ['friends','เที่ยวกับเพื่อน','กำลังใจ +16 พลังงาน -6'],['media','ออกสื่อพบแฟน','ชื่อเสียงและรายได้'],['family','กลับบ้านหาครอบครัว','กำลังใจ +10 พลังงาน +12']];
const EVENTS=[
 ['นักข่าวถามว่าคุณดีกว่ากองหน้าตัวเก๋าในทีมไหม',['ตอบอย่างถ่อมตัว',{trust:5,morale:2}],['บอกว่าผมเก่งกว่า',{fame:7,trust:-6}]],
 ['เพื่อนชวนไปงานวันเกิดคืนก่อนซ้อม',['ไปสนุกให้เต็มที่',{morale:14,energy:-18,trust:-3}],['ส่งของขวัญแล้วเข้านอน',{energy:8,morale:-3,trust:2}]],
 ['แบรนด์เครื่องดื่มเสนอสัญญาโฆษณา',['เซ็นสัญญา',{moneyX:4,fame:5,energy:-8}],['ขอโฟกัสฟุตบอล',{trust:6}]],
 ['เด็กในอะคาเดมีขอให้ช่วยสอนยิงประตู',['อยู่สอนหลังซ้อม',{morale:9,fame:3,energy:-6}],['ไว้คราวหน้า',{energy:4,morale:-2}]],
 ['คุณกับเพื่อนร่วมทีมเถียงกันเรื่องจังหวะส่งบอล',['ขอโทษและคุยกันดีๆ',{trust:5,morale:4}],['ยืนยันว่าตัวเองถูก',{morale:-5,trust:-5,fame:2}]],
 ['รู้สึกตึงกล้ามเนื้อต้นขา',['แจ้งทีมแพทย์แล้วพัก',{energy:20,trust:1}],['ฝืนซ้อมต่อ',{trust:4,energy:-12,injury:.35}]],
 ['คลิปทักษะของคุณกลายเป็นไวรัล',['ถ่ายคลิปต่อเนื่อง',{fame:10,energy:-6}],['ขอบคุณแล้วซ้อมต่อ',{fame:4,trust:4}]],
 ['โค้ชอยากให้คุณช่วยเกมรับมากขึ้น',['รับปากและทำตาม',{trust:9,energy:-5}],['ขอเล่นแบบถนัด',{trust:-7,morale:5}]],
 ['โรงเรียนเก่าเชิญไปเปิดสนามใหม่',['ไปร่วมงานและบริจาค',{fame:6,morale:9,moneyX:-1}],['ส่งเสื้อพร้อมลายเซ็น',{fame:2}]],
 ['แฟนบอลวิจารณ์ฟอร์มของคุณในโซเชียล',['ใช้เป็นแรงผลักดัน',{morale:4,trust:3}],['ตอบโต้กลับ',{fame:4,morale:-8}]],
 // เหตุการณ์เสียเงิน: cut = สัดส่วนของเงินในบัญชี, pay = กี่เท่าของค่าเหนื่อย, back = [โอกาสได้คืน, กี่เท่าของที่จ่าย]
 // ช่องที่ 4: must = เลี่ยงไม่ได้ (ฤดูกาลละไม่เกิน 1 ครั้ง), own = ต้องมีทรัพย์สินชนิดนี้
 ['ท่อน้ำที่บ้านแตก น้ำท่วมทั้งชั้นล่าง',['ซ่อมใหญ่ให้จบ',{cut:.2,morale:3}],['ซ่อมเท่าที่จำเป็น',{cut:.12,morale:-8}],{must:1,own:'home'}],
 ['สรรพากรเรียกเก็บภาษีย้อนหลัง',['จ่ายเต็มทันที',{cut:.18}],['จ้างทนายช่วยเจรจา',{cut:.12,energy:-10,fame:-3}],{must:1}],
 ['กลับจากซ้อมแล้วพบว่าของมีค่าถูกขโมย',['ติดระบบกันขโมยใหม่ด้วย',{cut:.17,morale:2}],['แจ้งความแล้วซื้อเท่าที่จำเป็น',{cut:.1,morale:-10}],{must:1}],
 ['ที่ปรึกษาการเงินหอบเงินของคุณหนีไป',['จ้างนักสืบและฟ้องร้อง',{cut:.3,back:[.4,.6]}],['ตัดใจและเริ่มเก็บเงินใหม่',{cut:.25,morale:-6}],{must:1}],
 ['เพื่อนสนิทชวนลงทุนเปิดร้านอาหาร',['ร่วมลงทุน',{pay:5,morale:4,back:[.3,2]}],['ปฏิเสธอย่างสุภาพ',{morale:-8}],{}],
 ['ญาติขอยืมเงินก้อนไปใช้หนี้',['ให้ยืม',{pay:4,morale:5,back:[.2,1]}],['บอกว่าช่วยไม่ได้',{morale:-10}],{}],
 ['รถเสียกลางทางก่อนถึงสนามซ้อม',['ซ่อมที่ศูนย์ทันที',{pay:2}],['จอดทิ้งไว้แล้วเรียกรถไปซ้อม',{energy:-10,trust:-4}],{own:'car'}],
 ['สโมสรสั่งปรับเพราะคุณมาซ้อมสาย',['ยอมจ่ายค่าปรับ',{pay:1.5,trust:1}],['โต้แย้งกับทีมงาน',{trust:-9,fame:-2}],{}]];
const poisson=l=>{let k=0,p=Math.exp(-l),s=p,u=Math.random();while(u>s&&k<9){k++;p*=l/k;s+=p}return k};
// ลูกที่ 4 ขึ้นไปเกิดยากขึ้นเรื่อย ๆ เหมือนในสนามที่คู่แข่งถอยตั้งรับ
const tame=n=>{let r=Math.min(n,3);while(r<n&&Math.random()<[.7,.5,.35][Math.min(r-3,2)])r++;return r};
const simScore=(a,b,f=1)=>[tame(poisson(1.4*f*Math.exp((a-b)/18))),tame(poisson(1.25*f*Math.exp((b-a)/18)))];
const HANG_AGE=30,LV_PT=2,LV_TR=1.8; // แต้มต่อเลเวล และ XP เลเวลต่อ XP ซ้อม
const Car={
  fresh:[], // ทักษะที่เพิ่งปลดล็อก รอแสดงให้ผู้เล่นเห็น
  takeFresh(){const f=Car.fresh;Car.fresh=[];return f},
  team:(C,id=C.club)=>C.teams.find(t=>t.id===id),
  me:C=>byId(Car.team(C),C.meId),
  mates:(C,d)=>C.teams.filter(t=>t.div===d),
  // ค่าตัวของคนในลีก ของเราคิดตามปีที่เหลือจริง
  val:(C,p=Car.me(C))=>valueOf(p,Car.land(C),p.id===C.meId?C.m.until-C.season+(Car.ended(C)?0:1):yrsOf(p,C.season)),
  footLock:C=>!!C&&C.tot.ap>=1, // ลงเล่นแล้ว 1 นัด เปลี่ยนเท้าถนัดไม่ได้
  // src: ผู้เล่นใหม่ หรือ null เมื่อเลือกนักเตะที่มีอยู่ (pid)
  // land: ประเทศที่เริ่ม C.teams เก็บเฉพาะลีกปัจจุบัน ลีกอื่นอยู่ใน C.world[ประเทศ]={s: ผ่านมาแล้วกี่ฤดูกาล, k: เก็บถาวร, teams}
  create(teams,clubId,player,pid,land='TH'){
    const own=teams.find(t=>t.id===clubId),ts=clone(land==='TH'?teams:World.base(land).concat(own?[own]:[]));let club=ts.find(t=>t.id===clubId);
    if(!club.div){const weak=ts.filter(t=>t.div===2).sort((a,b)=>teamOvr(a)-teamOvr(b))[0];weak.div=0;club.div=2}
    const C={v:1,sx:{},s0:0,land,world:land==='TH'?{}:{TH:{s:0,k:1,teams:clone(teams.filter(t=>t.div))}},want:null,teams:ts.filter(t=>t.div),club:clubId,season:1,week:1,acts:2,stage:'week',scorers:{},hist:[],trophies:[],caps:{ap:0,g:0},news:[],offers:[],
      m:{lv:1,lx:0,pt:0,money:20000,fame:5,energy:90,morale:70,trust:42,xp:{},injTo:0,ban:0,items:{},wage:0,until:3,st:pid?2:1,bonus:6},fol:[],base:{ap:0,g:0,a:0},stat:null,tot:{ap:0,g:0,a:0,tk:0,sv:0}};
    let p;if(pid){p=byId(club,pid);Object.assign(p,bodyOf(p));p.pot=Math.min(98,Math.max(ovr(p)+3,ovr(p)+(27-p.age)*2));C.m.fame=clamp((ovr(p)-55)*1.6,5,80);C.m.trust=60;C.m.money=wageOf(ovr(p))*LEAGUES[land].w*8}
    else{p=clone(player);p.id='me';p.bd=bornOf(p);p.age=clamp(Math.round(+p.age)||17,16,35);p.pot=Car.potOf(p.age,ovr(p));p.tr=fixTraits((p.tr||[]).filter(k=>k!=='lead'),p.pos,1);Car.join(C,club,p)}
    p.ft=pid?{...feetOf(p)}:footSet(p.foot,3,1);C.meId=p.id;Car.initTraits(C);Eco.begin(C);C.m.wage=Math.round(wageOf(ovr(p),C.m.fame)*LEAGUES[land].w/100)*100;C.day=Cal.from(1,1);C.bn=Car.nextBorn(C);Car.newSeason(C);Car.say(C,'เซ็นสัญญากับ '+club.name+' ถึง'+Cal.end(C.m.until));return C},
  // ---------- ทักษะประจำตัว ----------
  // C.tu = ปลดแล้ว, p.tr = ใช้อยู่ (ไม่เกิน 2), C.tf = ยังเลือกทักษะแรกฟรีได้
  initTraits(C){const p=Car.me(C);if(!p)return;p.tr=traitsOf(p).slice();C.tu=p.tr.slice();C.tf=C.tu.length?0:1},
  traitVal:(C,k)=>k==='lead'?+Car.me(C).age||0:(C.tot&&C.tot[TRAITS[k].u[0]])||0,
  traitDone:(C,k)=>Car.traitVal(C,k)>=TRAITS[k].u[1]&&(k!=='lead'||C.m.trust>=70),
  // ปลดทักษะที่ถึงเงื่อนไข ใส่ให้เลยถ้ายังมีช่องว่าง
  checkTraits(C){const p=Car.me(C),o=[];for(const k of TRAIT_K)if(traitOk(k,p.pos)&&!C.tu.includes(k)&&Car.traitDone(C,k)){C.tu.push(k);const on=p.tr.length<TRAIT_MAX;if(on)p.tr.push(k);const x='ปลดล็อกทักษะประจำตัว '+TRAITS[k].n+(on?'':' เลือกใช้ได้ที่หมวดทักษะประจำตัว');Car.fresh.push(x);Car.say(C,x);News.queue(C,'skill',p.name+' ได้ทักษะ '+TRAITS[k].n,k==='lead'?'โค้ชเชื่อใจและประสบการณ์วัย '+p.age+' ปีทำให้กลายเป็นเสียงหลักของทีม':'ผลงานสะสมในอาชีพ '+TRAITS[k].u[1]+' '+TRAITS[k].u[2]+'ทำให้กลายเป็นจุดเด่นประจำตัว','face');o.push(k)}return o},
  // แตะเพื่อใช้หรือถอด หรือเลือกทักษะแรก คืนข้อความเมื่อทำไม่ได้
  useTrait(C,k){const p=Car.me(C);if(!traitOk(k,p.pos))return'';
    if(!C.tu.includes(k)){if(!C.tf)return'';if(k==='lead')return'ความเป็นผู้นำต้องอายุ 25 ขึ้นไป และโค้ชเชื่อใจถึง 70';C.tf=0;C.tu.push(k);if(p.tr.length<TRAIT_MAX)p.tr.push(k);Car.say(C,'เลือกทักษะประจำตัว '+TRAITS[k].n);return''}
    const i=p.tr.indexOf(k);if(i>=0){p.tr.splice(i,1);return''}if(p.tr.length>=TRAIT_MAX)return'ใช้พร้อมกันได้ '+TRAIT_MAX+' อย่าง ถอดออกสักอย่างก่อน';p.tr.push(k);return''},
  // เพดานพัฒนาตามอายุที่เริ่ม
  potOf(a,o){if(a>=30)return Math.min(98,o+randi(1,3));const top=a<=18?97:a<=21?97-(a-18)*.67:a<=25?95-(a-21)*1.25:90-(a-25)*3;return clamp(Math.round(top-rand(0,7)),Math.min(98,o+2),98)},
  join(C,t,p){const nums=new Set(t.players.map(q=>q.num));if(nums.has(p.num)){let n=2;while(nums.has(n))n++;p.num=n}t.players.push(p);fixXI(t)},
  say(C,x){C.news.unshift({s:C.season,w:C.week,d:C.day,x});C.news.length=Math.min(C.news.length,30)},
  // ---------- ลีกต่างประเทศ ----------
  land:C=>C.land||'TH', // เซฟเก่าไม่มีค่านี้ = ไทย
  ended:C=>C.stage==='season'||C.stage==='tour', // จบฤดูกาลแล้ว ยังไม่เปิดฤดูกาลใหม่
  aged:C=>C.season-(Car.ended(C)?0:1),
  // ทีมของลีกใดก็ได้ ลีกที่เก็บไว้จะผ่านฤดูกาลที่ขาดไปก่อน
  league(C,land){
    if(land===Car.land(C))return C.teams;C.world=C.world||{};const now=Car.aged(C),w=C.world[land]||(C.world[land]=Car.newWorld(C,land,now));
    for(;w.s<now;w.s++){const R=d=>w.teams.filter(t=>t.div===d).map(t=>[t,teamPower(t)+gauss()*3]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),up=R(2).slice(0,2),dn=R(1).slice(-2);up.forEach(t=>t.div=1);dn.forEach(t=>t.div=2);Car.ageTeams(w.teams,land);Car.chase(C,w.teams);w.sv=null}
    const v=now+hash(JSON.stringify(C.sx));if(w.sv!==v){Stars.sync(C,w.teams,land,Math.max(0,now-(C.s0||0)));w.sv=v}return w.teams},
  // ลีกที่เพิ่งเปิดตามทันระดับที่ควรเป็นตามจำนวนฤดูกาลที่ผ่านไป
  newWorld(C,land,now){const teams=clone(land==='TH'?baseTeams():World.base(land));for(let i=0;i<Math.min(now,6);i++)Car.chase(C,teams);return{s:now,teams}},
  // ---------- คู่แข่งพัฒนาตามเรา ----------
  // ทีมอื่นไล่เข้าหา OVR ของเรา ดิวิชัน 1 ราว -4 ดิวิชัน 2 ราว -10 ขึ้นไม่เกิน 3 ต่อฤดูกาล ทีมใหญ่ยังนำทีมเล็ก และไม่มีทีมไหนถูกลดค่า
  chase(C,teams){const q=Car.me(C);if(!q)return;const o=ovr(q);for(const d of[1,2]){const L=teams.filter(t=>t.div===d&&t.id!==C.club);if(!L.length)continue;const v=L.map(teamOvr),avg=v.reduce((a,b)=>a+b,0)/v.length;
    L.forEach((t,i)=>{const n=clamp(Math.floor(o-(d===1?4:10)+clamp(v[i]-avg,-4,4)-v[i]),0,3);if(n)for(const q of t.players){const k=Math.min(n,Math.max(0,92-ovr(q)));STATS.forEach(([s],j)=>{if(WEIGHT[q.pos][j])q.st[s]=clamp(q.st[s]+k,20,96)})}})}},
  lgAvg(C){const L=C.teams.filter(t=>t.id!==C.club);return L.reduce((a,t)=>a+teamOvr(t),0)/L.length},
  natLv:(C,b)=>Math.max(b,Math.min(ovr(Car.me(C))-4,b+Math.min(12,2*(C.season-1)))),
  offTeam:(C,o)=>Car.league(C,o.land||Car.land(C)).find(t=>t.id===o.id),
  // ลบลีกที่สร้างไว้แค่เพื่อเสนอสัญญา ให้เซฟเล็ก
  prune(C){for(const k in C.world||{})if(!C.world[k].k&&!C.offers.some(o=>o.land===k))delete C.world[k]},
  decline(C){C.offers=[];Car.prune(C)},
  fit(C,t){const o=ovr(Car.me(C)),v=teamOvr(t);return v>o-9&&v<o+7+C.m.fame/25},
  // OVR ที่ทีมเล็กสุดของลีกเริ่มสนใจ และเพดานที่ทีมใหญ่สุดยังเหมาะ
  reach(C,land){const L=LEAGUES[land].lv;return[Math.ceil(L[3]-6-C.m.fame/25),L[0]+8]},
  // ---------- วันที่ ----------
  // เดินเวลาไปถึงวัน d และออกหนังสือพิมพ์ของทุกวันที่ผ่าน เวลาไม่เดินถอยหลัง
  goDay(C,d){C.day=Math.max(C.day,d);Car.birthday(C);Ucl.sync(C);News.sync(C)},
  // ---------- วันเกิด ----------
  // C.bn = วันเกิดครั้งถัดไป, C.bd = {a อายุที่เพิ่งครบ, seen} สิทธิ์ปรับรูปร่างที่ยังไม่ใช้
  nextBorn(C){const[d,m]=bornOf(Car.me(C));let y=Cal.at(C.day).y,n=Cal.of(y,m,d);if(n<=C.day)n=Cal.of(y+1,m,d);return n},
  birthday(C){
    if(C.stage==='retired'||C.bn===undefined)return;const p=Car.me(C);
    while(C.day>=C.bn){const[d,m]=bornOf(p);p.age++;C.bd={a:p.age,seen:0};C.bn=Cal.of(Cal.at(C.bn).y+1,m,d);Car.fx(C,{morale:5});Car.say(C,'ครบรอบวันเกิดอายุ '+p.age+' ปี');News.queue(C,'fan','สุขสันต์วันเกิด '+p.name+' อายุครบ '+p.age+' ปี','เพื่อนร่วมทีมและแฟนบอล '+Car.team(C).name+' ร่วมอวยพร','face')}},
  // ช่วงที่ปรับได้: ส่วนสูงเพิ่มได้ 3 ซม. ถึงวันเกิดอายุ 20, น้ำหนักขึ้นลงได้ 5 กก.
  growth(C){const b=bodyOf(Car.me(C));return{h:[b.h,Math.min(205,b.h+(C.bd&&C.bd.a<=20?3:0))],w:[Math.max(50,b.w-5),Math.min(110,b.w+5)]}},
  grow(C,h,w){if(!C.bd)return false;const p=Car.me(C),L=Car.growth(C),d={...p,...bodyOf(p),h:clamp(Math.round(+h)||L.h[0],...L.h),w:clamp(Math.round(+w)||bodyOf(p).w,...L.w)};p.st=shapeTo(p,d);p.h=d.h;p.w=d.w;C.bd=null;return true},
  // ใช้กิจกรรมหนึ่งครั้ง วันที่ขยับไปในช่วงก่อนนัดถัดไป
  spend(C){const left=Cal.match(C.season,C.week)-C.day;C.acts--;Car.goDay(C,C.day+Math.round(left/(C.acts+2)))},
  hurt:C=>C.m.injTo>C.day,
  // จำนวนนัดลีกที่จะพลาดเพราะบาดเจ็บ
  missN:C=>Cal.between(C.season,C.day,C.m.injTo),
  backText(C){const n=Car.missN(C);return'กลับมาได้ '+Cal.long(C.m.injTo)+(n?' พลาด '+n+' นัด':' ทันนัดต่อไป')},
  // เซฟเก่าที่ยังนับเป็นสัปดาห์ แปลงครั้งเดียวโดยพลาดจำนวนนัดเท่าเดิม
  upgrade(C){
    if(!C||!C.m)return C;Car.upDays(C);Stars.upgrade(C);
    // เซฟก่อนมีทักษะประจำตัว: ประตู แอสซิสต์ และนัดนับให้ทั้งหมด แย่งบอลและเซฟนับจากฤดูกาลนี้เพราะก่อนหน้านั้นไม่ได้บันทึก
    if(!Array.isArray(C.tu)&&Car.team(C)&&Car.me(C)){const t=C.tot=C.tot||{ap:0,g:0,a:0},s=C.stat||{};t.tk=t.tk||s.tk||0;t.sv=t.sv||s.sv||0;Car.initTraits(C);if(C.stage!=='retired'){Car.checkTraits(C);Car.takeFresh()}}
    {const p=C.stage!=='retired'&&Car.team(C)&&Car.me(C);if(p){if(C.bn===undefined){p.bd=bornOf(p);C.bn=Car.nextBorn(C)}if(+p.age<TRAITS.lead.u[1]&&Array.isArray(p.tr)&&Array.isArray(C.tu)&&C.tu.includes('lead')){p.tr=p.tr.filter(k=>k!=='lead');C.tu=C.tu.filter(k=>k!=='lead');if(!C.tu.length)C.tf=1}}}
    const me=Car.team(C)&&Car.me(C);if(me&&!okFoot(me.ft))me.ft=me.id==='me'?footSet(me.foot,3,1):{...feetOf(me)};if(me&&C.v0===undefined)C.v0=Car.val(C);return Eco.fix(Car.fixLv(C))},
  upDays(C){
    if(C.day!==undefined)return C;const s=C.season,w=Math.min(C.week,WEEKS),m=C.m,end=C.stage==='season',a=Cal.from(s,w);
    C.day=end?Cal.match(s,WEEKS)+1:a+Math.round((Cal.match(s,w)-a)*(2-clamp(+C.acts||0,0,2))/3);m.ban=0;m.injTo=0;
    let n=+m.inj||0;if(n>0){if(m.injN==='ติดโทษแบน'){m.ban=1;m.injN=''}else{const left=end?0:WEEKS-w+1;if(n<=left)m.injTo=Cal.match(s,w+n-1)+1;else m.injTo=n-left>6?Cal.match(s+1,Math.min(WEEKS,n-left-6))+1:Cal.match(s,WEEKS)+1}}delete m.inj;
    C.res=[];News.upgrade(C);return C},
  newSeason(C){
    C.week=1;C.acts=2;C.stage='week';C.day=Math.max(C.day||0,Cal.from(C.season,1));Car.birthday(C);C.res=[];C.stat={ap:0,g:0,a:0,rs:0,rn:0,mvp:0,cs:0,sv:0,tk:0,pc:0,on:0,ag:0,gd:0};C.v0=Car.val(C);Eco.newSeason(C);Car.draw(C);Ucl.begin(C);C.teams.forEach(t=>fixXI(t));News.week(C)},
  // จับคู่ทั้งฤดูกาลและล้างตาราง
  draw(C){
    C.scorers={};C.tbl={};C.fix={};
    for(const d of[1,2]){const ids=Car.mates(C,d).map(t=>t.id).sort(()=>Math.random()-.5);ids.forEach(i=>C.tbl[i]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
      const n=ids.length,R=[],a=ids.slice();for(let r=0;r<n-1;r++){const g=[];for(let i=0;i<n/2;i++){const h=a[i],w=a[n-1-i];g.push((r+i)%2?[h,w]:[w,h])}R.push(g);a.splice(1,0,a.pop())}
      C.fix[d]=R.concat(R.map(g=>g.map(([h,w])=>[w,h])))}},
  put(C,h,a,x,y){if(C.last)C.last.push([h,a,x,y]);const H=C.tbl[h],A=C.tbl[a];H.p++;A.p++;H.gf+=x;H.ga+=y;A.gf+=y;A.ga+=x;if(x>y){H.w++;H.pts+=3;A.l++}else if(x<y){A.w++;A.pts+=3;H.l++}else{H.d++;A.d++;H.pts++;A.pts++}},
  // จำลองทุกคู่ในสัปดาห์ mine = ผลนัดของเรา ถ้าไม่ส่งมาจะจำลองด้วย (ใช้ตอนย้ายเข้าลีกกลางฤดูกาล)
  round(C,w,mine){C.last=[];for(const d of[1,2])for(const [h,a] of C.fix[d][w-1]){if(mine&&(h===C.club||a===C.club)){const r=mine;Car.put(C,h,a,h===C.club?r.gf:r.ga,h===C.club?r.ga:r.gf);continue}const A=Car.team(C,h),B=Car.team(C,a),[x,y]=simScore(teamPower(A)+1,teamPower(B));Car.put(C,h,a,x,y);Car.assign(C,A,x,C.meId);Car.assign(C,B,y,C.meId)}},
  table:(C,d)=>Car.mates(C,d).map(t=>({t,...C.tbl[t.id]})).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf),
  rank:C=>Car.table(C,Car.team(C).div).findIndex(r=>r.t.id===C.club)+1,
  next(C){const g=C.fix[Car.team(C).div][C.week-1].find(g=>g.includes(C.club));return{home:g[0]===C.club,opp:Car.team(C,g[0]===C.club?g[1]:g[0])}},
  // ---------- โค้ช ภารกิจ และกัปตัน ----------
  isCap(C){const t=Car.team(C);return Car.role(C)==='start'&&captainOf(Car.lineup(C,t,true)).id===C.meId},
  // ได้เป็นกัปตันครั้งแรกของสโมสรนี้ ให้รางวัลครั้งเดียว
  checkCap(C){C.capAt=C.capAt||[];if(C.stage==='retired'||C.capAt.includes(C.club)||!Car.isCap(C))return false;C.capAt.push(C.club);Car.fx(C,{trust:10,fame:5});const x='ได้รับปลอกแขนกัปตันทีม '+Car.team(C).name+'!';Car.say(C,x);Car.fresh.push(x);News.queue(C,'club',Car.me(C).name+' รับปลอกแขนกัปตันทีม '+Car.team(C).name,'โค้ช'+coachOf(Car.team(C)).name+' มอบหน้าที่นำทีมให้ในนัดต่อไป','goal');return true},
  mission(C){const w=C.season*100+C.week;if(!C.mis||C.mis.w!==w||!Mission.row(C.mis.k))C.mis={w,k:Mission.pick(Car.me(C).pos)};return C.mis.k},
  askNeed:C=>Car.isCap(C)?45:60,
  canAsk:C=>C.ask!==C.season*100+C.week&&C.m.trust>=Car.askNeed(C)&&C.stage==='week',
  askStyle(C,k){
    const t=Car.team(C),c=coachOf(t);if(!STYLES[k]||styleOf(t)===k||!Car.canAsk(C))return null;C.ask=C.season*100+C.week;
    if(C.m.trust<80&&Math.random()<.5){Car.fx(C,{trust:-2});return'โค้ช'+c.name+' ยังไม่เห็นด้วยกับสไตล์'+STYLES[k].n+' ความเชื่อใจ -2'}
    t.style=k;Car.say(C,'โค้ชเปลี่ยนสไตล์ทีมเป็น'+STYLES[k].n+'ตามที่คุณเสนอ');return'โค้ช'+c.name+' ตกลงใช้สไตล์'+STYLES[k].n},
  // สถานะลงสนาม: start | sub | out
  role(C){const m=C.m,p=Car.me(C),t=Car.team(C);if(m.ban>0||m.injTo>Cal.match(C.season,C.week))return'out';const riv=t.players.filter(q=>q.id!==p.id).map(q=>ovrAt(q,p.pos)+(q.pos===p.pos?2:-3)).sort((a,b)=>b-a);const need=p.pos==='CB'||p.pos==='CM'||p.pos==='ST'?riv[1]:riv[0];
    const v=ovr(p)+(m.trust-45)*.28-(m.energy<30?7:0)+ST_ADD[m.st??1];return v>=need-1?'start':'sub'},
  // ---------- เลเวล ----------
  // XP เลเวลได้จากการซ้อม ลงแข่ง และภารกิจ ขึ้นหนึ่งเลเวลได้แต้มไปเพิ่มค่าพลังเอง เซฟเก่าเริ่มที่เลเวล 1
  fixLv(C){const m=C.m;m.lv=Math.max(1,Math.round(+m.lv)||1);m.lx=Math.max(0,+m.lx||0);m.pt=Math.max(0,Math.round(+m.pt)||0);return C},
  lvNeed:l=>70+l*10,
  lvXp(C,v){const m=Car.fixLv(C).m;m.lx+=Math.max(0,v);while(m.lx>=Car.lvNeed(m.lv)){m.lx-=Car.lvNeed(m.lv);m.lv++;m.pt+=LV_PT;Car.fresh.push('เลเวล '+m.lv+'! ได้แต้มค่าพลัง '+LV_PT+' แต้ม')}},
  ptCost:(v,k)=>(v>=85?2:1)+(k==='gk'?1:0), // รักษาประตูเป็นค่าเดียวที่กำหนด OVR ของตำแหน่ง จึงแพงกว่า
  // คืนข้อความเมื่อเพิ่มไม่ได้ เพดานเดียวกับการซ้อม
  ptErr(C,k){const p=Car.me(C),v=p.st[k];if(k==='gk'&&p.pos!=='GK'||!(k in p.st))return'เพิ่มไม่ได้';if(v>=99)return'เต็มแล้ว';if((C.m.pt||0)<Car.ptCost(v,k))return'แต้มไม่พอ';return ovrAt({st:{...p.st,[k]:v+1}},p.pos)>(p.pot||92)?'ถึงเพดานศักยภาพแล้ว':''},
  usePt(C,k){if(C.stage==='retired'||Car.ptErr(C,k))return false;C.m.pt-=Car.ptCost(Car.me(C).st[k],k);Car.bump(C,k);return true},
  // ดาวความถนัดเท้า อัปดาวที่ n ใช้ n แต้ม
  ftErr(C,k){const f=Car.me(C).ft;if(!f||!(k==='L'||k==='R'))return'เพิ่มไม่ได้';return f[k]>=5?'เต็มแล้ว':(C.m.pt||0)<f[k]+1?'แต้มไม่พอ':''},
  useFt(C,k){if(C.stage==='retired'||Car.ftErr(C,k))return false;const p=Car.me(C);C.m.pt-=p.ft[k]+1;p.ft={...p.ft,[k]:p.ft[k]+1};if(p.ft[k]===5){const x='เท้า'+FOOTN[k]+'เต็ม 5 ดาว!';Car.fresh.push(x);Car.say(C,x)}return true},
  // เพิ่มค่าพลัง 1 และประกาศเมื่อปลดล็อกทักษะ
  bump(C,k){const p=Car.me(C),lv=skillLv(p,k);p.st[k]++;const n=skillLv(p,k);if(n>lv){const x='ปลดล็อกทักษะ '+SKILLS[k][0]+' สี'+TIER[n]+'!';Car.fresh.push(x);Car.say(C,x)}},
  need:(v,k)=>(8+Math.pow(Math.max(0,v-45),1.35)*.2)*(k==='gk'?3.2:1),
  xp(C,k,v){const p=Car.me(C),m=C.m,ups=[];m.xp[k]=(m.xp[k]||0)+v;while(m.xp[k]>=Car.need(p.st[k],k)){if(p.st[k]>=99||ovr(p)>=(p.pot||92)){m.xp[k]=0;break}m.xp[k]-=Car.need(p.st[k],k);Car.bump(C,k);ups.push(k)}return ups.length},
  fx(C,e){const m=C.m;for(const k of['energy','morale','trust','fame'])if(e[k])m[k]=clamp(m[k]+e[k],0,100);if(e.moneyX>0)Eco.earn(C,'media',e.moneyX*m.wage);if(e.moneyX<0)Eco.pay(C,'give',-e.moneyX*m.wage);if(e.injury&&Math.random()<e.injury)Car.injure(C,randi(1,3))},
  // พัก w สัปดาห์นับจากวันนี้ กลับมาได้ในวันถัดไป
  injure(C,w,n='กล้ามเนื้ออักเสบ'){const m=C.m,to=C.day+w*7+1;if(to>m.injTo){m.injTo=to;m.injN=n}Car.say(C,n+' ต้องพัก '+injLong(w));News.queue(C,'body',Car.me(C).name+' '+n+' ต้องพัก '+injLong(w),'ทีมแพทย์ของ '+Car.team(C).name+' คาดว่าจะ'+Car.backText(C),'inj')},
  injName:C=>C.m.injN||'บาดเจ็บ',
  hurtK:C=>Eco.gear(C,'heal','physio')*(C.m.energy<20?3:1), // ตัวคูณโอกาสเจ็บของเราในนัดแข่ง
  // กดจำลองผล: โอกาสต่อการยิงและต่อการโดนฟาวล์เท่ากับในสนามจริง
  simHurt(C,p,shots,mins){const k=frail(p)*Car.hurtK(C);let c=null;for(let i=0;i<shots&&!c;i++)if(Math.random()<INJ.shot.p*k*2)c='shot';if(!c&&Math.random()<.05*mins/90*INJ.foul.p*k*1.2)c='foul';return c&&injRoll(c,Math.random()<INJ[c].hv)},
  // ส่วนที่การซ้อมทุกแบบใช้ร่วมกัน: ข้อห้าม ตัวคูณ XP และค่าใช้จ่าย
  trainErr:C=>Car.hurt(C)?'ยังบาดเจ็บ ซ้อมหนักไม่ได้':C.m.energy<10?'เหนื่อยเกินไป ต้องพักก่อน':null,
  trainMul(C){const m=C.m,p=Car.me(C),age=p.age<=21?1.15:p.age<=27?1:p.age<=31?.7:.4;return age*(m.energy<25?.5:m.energy<50?.8:1)*(.8+m.morale/300)*Eco.gear(C,'trainer','trainer')},
  trainXp:(C,s)=>5.4*Car.trainMul(C)*(s==='sho'||s==='dri'?Eco.gear(C,'boots','boots'):1),
  trainMsg:(C,s,u,g)=>STATS.find(x=>x[0]===s)[1]+(u?' +'+u+' เป็น '+Car.me(C).st[s]:' คืบหน้า +'+g.toFixed(0)+' XP'),
  trainHurt(C){const m=C.m;if(Math.random()<(m.energy<25?.12:.015)*Eco.gear(C,'heal','physio')){Car.injure(C,randi(1,3));return' แต่ได้รับบาดเจ็บ ต้องพัก '+injLong(Math.round((m.injTo-C.day-1)/7))+' '+Car.backText(C)}return''},
  // เล่นด่านแทนการกดซ้อม: จ่ายทุกอย่างและได้ XP 60% ตั้งแต่เริ่ม ที่เหลือได้ตอนจบตามดาว (0/1/2/3 ดาว = รวม 60/100/125/150%)
  drillStart(C,k){
    if(C.acts<=0||C.stage!=='week')return{err:'ไม่มีกิจกรรมเหลือให้ซ้อมแล้ว'};if(k==='gk'&&Car.me(C).pos!=='GK')return{err:'ด่านนี้สำหรับผู้รักษาประตู'};const err=Car.trainErr(C);if(err)return{err};
    const g=Car.trainXp(C,k),u=Car.xp(C,k,g*.6);Car.lvXp(C,g*LV_TR*.6);Car.fx(C,{energy:-15,trust:1.5});let msg=Car.trainMsg(C,k,u,g*.6);const h=Car.trainHurt(C);msg+=h;Car.trainNews(C,k);Car.spend(C);const f=Car.takeFresh();if(f.length)msg+=' '+f.join(' ');return{tok:{k,g,u,f,h},msg}},
  drillEnd(C,tok,stars){
    if(!tok||tok.end)return'';tok.end=1;const q=[.6,1,1.25,1.5][clamp(Math.floor(stars)||0,0,3)],u=(tok.u||0)+(q>.6?Car.xp(C,tok.k,tok.g*(q-.6)):0);Car.lvXp(C,tok.g*LV_TR*(q-.6));const f=(tok.f||[]).concat(Car.takeFresh());return Car.trainMsg(C,tok.k,u,tok.g*q)+(f.length?' '+f.join(' '):'')},
  act(C,k){
    const m=C.m;if(C.acts<=0||C.stage!=='week')return null;let msg='';const mul=Car.trainMul(C);
    if(k.startsWith('t_')){const s=k.slice(2),e=Car.trainErr(C);if(e)return e;const g=Car.trainXp(C,s),u=Car.xp(C,s,g);Car.lvXp(C,g*LV_TR);Car.fx(C,{energy:-15,trust:1.5});msg=Car.trainMsg(C,s,u,g);msg+=Car.trainHurt(C);Car.trainNews(C,s)}
    else if(k==='rest'){Car.fx(C,{energy:34});msg='ร่างกายสดชื่นขึ้น';if(Car.hurt(C)&&Math.random()<.4){m.injTo=Math.max(C.day,m.injTo-7);msg+=' อาการดีขึ้น '+(Car.hurt(C)?Car.backText(C):'หายดีแล้ว')}}
    else if(k==='gym'){if(Car.hurt(C))return'ยังบาดเจ็บ เข้าฟิตเนสไม่ได้';if(m.energy<10)return'เหนื่อยเกินไป ต้องพักก่อน';const u=Car.xp(C,'phy',3.3*mul)+Car.xp(C,'pac',2.4*mul);Car.lvXp(C,5.4*mul*LV_TR);Car.fx(C,{energy:-12});msg=u?'ค่าพลังเพิ่มขึ้น '+u+' แต้ม':'แข็งแรงขึ้นอีกนิด'}
    else if(k==='coach'){Car.fx(C,{trust:7});msg='โค้ชเข้าใจคุณมากขึ้น'}
    else if(k==='friends'){Car.fx(C,{morale:16,energy:-6});msg='ได้หัวเราะเต็มที่'}
    else if(k==='media'){const c=Eco.earn(C,'media',m.wage*(.4+m.fame/80));Car.fx(C,{fame:4,energy:-8});msg='ได้รายได้ '+cash(C,c)}
    else if(k==='family'){Car.fx(C,{morale:10,energy:12});msg='ได้กำลังใจจากที่บ้าน'}
    Car.spend(C);const f=Car.takeFresh();if(f.length)msg+=' '+f.join(' ');return msg},
  trainNews(C,k){const p=Car.me(C),n=STATS.find(x=>x[0]===k)[1];News.queue(C,'train',p.name+' ซ้อม'+n+'ก่อนพบ '+Car.next(C).opp.name,'ตอนนี้ค่า'+n+'ของ '+p.name+' อยู่ที่ '+p.st[k],'train',1)},
  // ทีมที่ใช้แข่ง โดยใส่ตัวเราตามสถานะ
  lineup(C,t,withMe){const c=clone(t);if(t.id===C.club){const p=byId(c,C.meId);p.inj=!withMe;autoXI(c,withMe?C.meId:null,withMe?[]:[C.meId])}return c},
  nation:C=>natRow(Car.me(C).nat),natName:C=>'ทีมชาติ'+Car.nation(C)[1],
  natTeam(C){const p=clone(Car.me(C)),N=Car.nation(C);
    if(N[0]!=='TH'){const t=genTeam('nat_'+N[0],['ทีมชาติ'+N[1],N[0],N[3],N[4],'sleeves'],0,N[2],seeded(hash(N[0]+C.season)));t.players.forEach(q=>{q.nat=N[0];if(LEAGUES[N[0]])q.name=World.name(N[0],seeded(hash(q.id+C.season)))});Stars.nation(C,t,N[0]);Car.join(C,t,p);autoXI(t,C.meId);t.style=coachOf(t).style;return t}
    const all=Car.league(C,'TH').flatMap(t=>t.players).filter(q=>q.id!==C.meId).map(clone);const pl=[p];for(const pos of SQUAD){const q=all.filter(x=>x.pos===pos&&!pl.includes(x)).sort((a,b)=>ovr(b)-ovr(a))[0];if(q)pl.push(q)}
    const t={id:'nat',name:'ทีมชาติไทย',short:'THA',badge:4,form:'4-3-3',kit:{c1:'#1f3f9e',c2:'#d92b2b',pat:'sleeves',short:'#1f3f9e',sock:'#1f3f9e'},away:{c1:'#ffffff',c2:'#d92b2b',pat:'sleeves',short:'#ffffff',sock:'#ffffff'},players:pl};pl.forEach((q,i)=>q.num=i+1);autoXI(t,C.meId);return t},
  natOpp(o,C){const N=NATS.find(n=>n[1]===o[0]),t=genTeam('opp',[o[0],N?N[0]:o[0].slice(0,3),N?N[3]:'#d92b2b',N?N[4]:'#ffffff','plain'],0,o[1],Math.random);if(N)t.players.forEach(q=>{q.nat=N[0];if(LEAGUES[N[0]])q.name=World.name(N[0])});if(N&&C){Stars.nation(C,t,N[0]);autoXI(t)}t.style=pick(STYLE_KEYS);return t},
  assign(C,t,n,skip){const W={ST:9,LW:5,RW:5,AM:4.5,CM:2,DM:1,LB:.6,RB:.6,CB:.8,GK:0},xi=t.xi.map(i=>byId(t,i)).filter(p=>p&&p.id!==skip);const one=f=>{let s=xi.reduce((a,p)=>a+f(p),0)*Math.random();for(const p of xi)if((s-=f(p))<=0)return p;return xi[0]};
    for(let i=0;i<n;i++){const p=one(q=>W[q.pos]*Math.exp((q.st.sho-70)/18));Car.score(C,p,t,1,0);if(Math.random()<.7){const a=one(q=>q===p?0:(q.pos==='GK'?.1:1)*Math.exp((q.st.pas-70)/18));Car.score(C,a,t,0,1)}}},
  score(C,p,t,g,a){const s=C.scorers[p.id]||(C.scorers[p.id]={n:p.name,t:t.short,g:0,a:0});s.g+=g;s.a+=a},
  // จำลองนัดของเรา
  sim(C,a,b,role){
    const [gf,ga]=simScore(teamPower(a),teamPower(b));if(role==='out')return{gf,ga,me:null};
    const p=byId(a,C.meId),mins=role==='sub'?30:90,S={ST:.36,LW:.2,RW:.2,AM:.2,CM:.11,DM:.06,CB:.05,LB:.03,RB:.03,GK:0}[p.pos],q=clamp(Math.exp((ovr(p)-teamOvr(a))/14),.4,2.2)*mins/90;let g=0,as=0;for(let i=0;i<gf;i++)if(Math.random()<S*q)g++;else if(Math.random()<{GK:.01,CB:.04}[p.pos]||Math.random()<(p.pos==='GK'||p.pos==='CB'?0:.17)*q)as++;
    const R=(k,v)=>poisson(v*mins/90*(k?Math.exp((p.st[k]-70)/45):1)),on=g+poisson({ST:1.8,AM:1.1,LW:.7,RW:.7,CM:.35,DM:.15,CB:.08}[p.pos]*q||0),X={sv:p.pos==='GK'?poisson(2.1*Math.exp((teamOvr(b)-teamOvr(a))/30)*Math.exp((p.st.gk-teamOvr(a))/60)):0,tk:R('def',{DM:.5,CM:.35,CB:.4,LB:.35,RB:.35}[p.pos]||.08),pc:Math.round(Math.max(0,({ST:15,LW:12,RW:12,AM:17,CM:15,DM:13}[p.pos]||3)*mins/90*Math.exp((p.st.pas-70)/90)*(1+gauss()*.22))),on,ag:0};for(let i=0;i<g;i++)if(Math.random()<({ST:.2,CB:.55}[p.pos]||.12))X.ag++;const inj=Car.simHurt(C,p,Math.round(on*1.4),mins);
    const cs=ga===0&&['GK','CB','LB','RB'].includes(p.pos)?.7:0;return{gf,ga,me:{g,a:as,...X,inj,mins,rate:clamp(6.15+g*1.05+as*.65+cs+(gf-ga)*.12+(ovr(p)-teamOvr(b))*.02+gauss()*.55,3.5,10)}}},
  // ผลจากการแข่งที่เล่นเอง
  fromMatch(C,m,side){const e=m.all.filter(p=>p.ref.id===C.meId&&p.t===side)[0];return{gf:m.score[side],ga:m.score[1-side],mis:C.mis?Mission.done(C.mis.k,m,e):null,ord:m.ords?{ok:m.ords.filter(o=>o.ok===true).length,no:m.ords.filter(o=>o.ok===false).length}:null,red:!!(e&&e.red),me:e?{g:e.s.g,a:e.s.a,sv:e.s.sv,tk:e.s.tk,pc:e.s.pc,on:e.s.on,ag:e.s.ag||0,inj:e.hurt,mins:Math.max(1,Math.round(e.s.out-e.s.in)),rate:e.s.rate}:null,goals:m.all.filter(p=>p.s.g||p.s.a).map(p=>({id:p.ref.id,t:p.t===side?0:1,g:p.s.g,a:p.s.a}))}},
  gain(C,r){ // ผลของฟอร์มต่อตัวเรา
    const m=C.m,p=Car.me(C),R=r.me;if(R){m.energy=clamp(m.energy-R.mins*.24*(1.2-p.st.phy/250),0,100);const w=WEIGHT[p.pos],x=Math.max(0,R.rate-5.2)*3.2*(R.mins>45?1:.6)*(p.age<=24?1.2:p.age<=30?.9:.45);STATS.forEach(([k],i)=>{if(w[i])Car.xp(C,k,x*w[i]/30)});Car.lvXp(C,x*2);
      Car.fx(C,{trust:(R.rate-6.3)*3.2,fame:(R.rate-6.4)*1.1+R.g*.7,morale:(R.rate-6.2)*3});const h=R.inj;if(h){if(!h.h)Car.fx(C,{energy:-12});const w=h.h?h.w:Math.random()<.3?1:0;if(w)Car.injure(C,w,h.n);r.hurtText=h.n+(w?' ต้องพัก '+injLong(w)+' '+Car.backText(C):' แต่ไม่ต้องพัก พลังงาน -12')}}
    else Car.fx(C,{morale:-2});if(r.ord&&r.ord.ok+r.ord.no){const t=r.ord.ok*1.5-r.ord.no*.5;Car.fx(C,{trust:t});if(r.ord.ok)Car.lvXp(C,r.ord.ok*4);r.ordText='ทำตามคำสั่งโค้ชสำเร็จ '+r.ord.ok+' จาก '+(r.ord.ok+r.ord.no)+' ข้อ ความเชื่อใจ '+(t>0?'+':'')+t+(r.ord.ok?' XP เลเวล +'+r.ord.ok*4:'')}Car.fx(C,{morale:r.gf>r.ga?3:r.gf<r.ga?-3:0});if(r.red){m.ban=1;Car.say(C,'ใบแดง พักการแข่งขัน 1 นัด')}},
  finishWeek(C,r){
    const m=C.m,t=Car.team(C),n=Car.next(C),ban0=m.ban;Car.goDay(C,Cal.match(C.season,C.week));C.res=C.res||[];C.res.push({d:C.day,o:n.opp.name,h:n.home?1:0,f:r.gf,a:r.ga});
    Car.round(C,C.week,r);
    if(r.goals)r.goals.forEach(g=>{const T=g.t?n.opp:t,p=byId(T,g.id);if(p)Car.score(C,p,T,g.g,g.a)});
    else{if(r.me&&(r.me.g||r.me.a))Car.score(C,Car.me(C),t,r.me.g,r.me.a);Car.assign(C,t,r.gf-(r.me?r.me.g:0),C.meId);Car.assign(C,n.opp,r.ga)}
    if(r.me){const s=C.stat;s.ap++;s.g+=r.me.g;s.a+=r.me.a;s.rs+=r.me.rate;s.rn++;if(r.me.rate>=8.5)s.mvp++;if(r.me.rate>=7.5)s.gd=(s.gd||0)+1;if(!r.ga)s.cs++;for(const k of['sv','tk','pc','on','ag'])s[k]=(s[k]||0)+(r.me[k]||0);C.tot.ap++;C.tot.g+=r.me.g;C.tot.a+=r.me.a;C.tot.tk=(C.tot.tk||0)+(r.me.tk||0);C.tot.sv=(C.tot.sv||0)+(r.me.sv||0);C.tot.pc=(C.tot.pc||0)+(r.me.pc||0)}
    Car.say(C,(n.home?'เหย้า ':'เยือน ')+n.opp.name+' '+r.gf+'-'+r.ga+(r.me?' คะแนนฟอร์ม '+r.me.rate.toFixed(1):' ไม่ได้ลงสนาม'));
    if(C.mis&&typeof r.mis==='boolean'){const M=Mission.row(C.mis.k);r.misText=r.mis?'ภารกิจจากโค้ชสำเร็จ ความเชื่อใจ +4 และ XP '+STATS.find(s=>s[0]===M[4])[1]:'ภารกิจจากโค้ชไม่สำเร็จ ความเชื่อใจ -1';Car.fx(C,{trust:r.mis?4:-1});if(r.mis){Car.xp(C,M[4],4);Car.lvXp(C,8)}}C.mis=null;
    Car.gain(C,r);Car.checkTraits(C);Eco.match(C,r);m.energy=clamp(m.energy+Eco.gear(C,'rest','physio'),0,100);m.morale=clamp(m.morale+(Eco.hasHome(C)?1:-1.5),0,100);if(ban0>0&&!r.red)m.ban=0;
    const w=C.week;C.acts=2;C.day++;Car.birthday(C);
    if(w>=WEEKS){if(C.bye===C.season)C.farew={o:n.opp.name,oid:n.opp.id,h:n.home?1:0,f:r.gf,a:r.ga,me:r.me?{g:r.me.g,a:r.me.a,r:+r.me.rate.toFixed(1),m:r.me.mins}:null};C.stage='season';C.nq=[];C.sum=Car.endSeason(C);return}
    C.week++;Car.checkCap(C);News.week(C,{r,opp:n.opp.id,home:n.home});
    if(NATW.includes(w)&&!m.ban&&m.injTo<=Cal.nat(C.season,C.week)&&ovr(Car.me(C))>=Math.max(70,Car.nation(C)[2]-10)&&m.fame>=22){const o=pick(NATS.filter(n=>n!==Car.nation(C)));C.nat=[o[1],Car.natLv(C,o[2])];C.stage='nat';Car.say(C,'ติดทีมชาติ พบกับ '+C.nat[0])}
    else if(Ucl.after(C,w));
    else if(w===9&&(C.offers=Car.makeOffers(C)).length){C.stage='offers';Car.goDay(C,Cal.jan(C.season))}
    else if(Math.random()<.34){C.ev=pick(EVENTS.map((e,i)=>i).filter(i=>Car.evOk(C,i)));C.stage='event'}},
  finishNat(C,r){Car.goDay(C,Cal.nat(C.season,C.week));(C.res=C.res||[]).push({d:C.day,o:C.nat[0],h:1,f:r.gf,a:r.ga,n:1});C.caps.ap++;if(r.me)C.caps.g+=r.me.g;Car.gain(C,r);Car.fx(C,{fame:5+(r.gf>r.ga?4:0),morale:5});Eco.earn(C,'nat',C.m.wage*.5);const x=Car.natName(C)+' '+r.gf+'-'+r.ga+' '+C.nat[0];Car.say(C,x);News.queue(C,'nat',Car.natName(C)+(r.gf>r.ga?' ชนะ ':r.gf<r.ga?' แพ้ ':' เสมอ ')+C.nat[0]+' '+r.gf+'-'+r.ga,r.me?Car.me(C).name+(r.me.g?' ยิง '+r.me.g+' ประตู':' ลงเล่น '+r.me.mins+' นาที')+' ได้คะแนน '+r.me.rate.toFixed(1)+' ติดทีมชาติรวม '+C.caps.ap+' นัด':'','nat');Car.goDay(C,C.day+1);C.nat=null;C.stage='week'},
  skipNat(C){Car.fx(C,{fame:-6,energy:10});C.nat=null;C.stage='week'},
  // เหตุการณ์เสียเงินเกิดเมื่อมีเงินพอให้เสีย และมีทรัพย์สินที่เกี่ยวข้อง
  evOk(C,i){const x=EVENTS[i][3],m=C.m;if(!x)return true;if(x.own&&!Object.keys(m.own||{}).some(k=>k.startsWith(x.own)))return false;return x.must?m.hitS!==C.season&&m.money>=m.wage*2:m.money>=m.wage*EVENTS[i][1][1].pay},
  // จำนวนเงินที่ต้องเสียจริง ปัดเป็นหลักร้อยและไม่เกินเงินที่มี
  evCost(C,e){const v=e.cut?C.m.money*e.cut:e.pay?C.m.wage*e.pay:0;return v?Math.min(Math.floor(C.m.money),Math.max(100,Math.round(v/100)*100)):0},
  answer(C,i){
    const E=EVENTS[C.ev],e=E[1+i],f=e[1],c=Car.evCost(C,f);let x='';if(E[3]&&E[3].must)C.m.hitS=C.season;
    if(c){Eco.pay(C,'bad',c);x='เสียเงิน '+cash(C,c);if(f.back){const ok=Math.random()<f.back[0];x+=ok?' ได้คืน '+cash(C,Eco.earn(C,'back',c*f.back[1])):' ไม่ได้เงินคืน'}Car.say(C,E[0]+' '+x)}
    Car.fx(C,f);C.ev=null;C.stage='week';return[e[0],f,x]},
  makeOffers(C){const m=C.m,o=ovr(Car.me(C)),here=Car.land(C),want=C.want&&C.want!==here?C.want:null,n=Math.random()<(.25+m.fame/90+Eco.gear(C,'offer','agent')+(want?.12:0))*(Car.me(C).age>36?.45:1)?randi(1,Eco.lv(C,'agent')>2?3:2):0,out=[],used=new Set([C.club]);
    // แต่ละข้อเสนอสุ่มว่ามาจากลีกไหน ลีกที่ไม่มีทีมเหมาะสมใช้ลีกปัจจุบันแทน
    const ok=k=>{const[a,b]=Car.reach(C,k);return o>=a&&o<=b},far=LANDS.filter(k=>k!==here&&ok(k));
    for(let i=0;i<n;i++){let k=want&&ok(want)&&Math.random()<.65?want:far.length&&Math.random()<.3?pick(far):here;
      for(const g of[k,here]){const l=Car.league(C,g).filter(t=>!used.has(t.id)&&Car.fit(C,t));if(!l.length)continue;const t=pick(l);used.add(t.id);out.push(Car.offer(C,t,g));break}}
    // สโมสรที่ติดตาม: ทำเควสครบ 3 ข้อได้ข้อเสนอแน่นอน 2 ข้อมีโอกาส
    for(const id of(C.fol||[]).slice().reverse()){const q=Quest.done(C,id);if(q<2)continue;const k=Quest.landOf(C,id),t=Car.league(C,k).find(t=>t.id===id);if(!t||id===C.club||(q===2&&(o<teamOvr(t)-12||Math.random()>.45)))continue;const i=out.findIndex(x=>x.id===id);if(i>=0)out.splice(i,1);out.unshift(Car.offer(C,t,k,q))}
    C.offers=out;Car.prune(C);return out},
  offer(C,t,land=Car.land(C),q=0){const o=ovr(Car.me(C)),lv=teamOvr(t);return{id:t.id,land,wage:Math.round(wageOf(o,C.m.fame)*LEAGUES[land].w*rand(1,1.3)*(t.div===1?1.12:.9)*Eco.gear(C,'pay','agent')*(q>2?1.1:1)/100)*100,years:randi(2,4),q,st:clamp((o-lv>=7?3:o-lv>=0?2:o-lv>=-7?1:0)+(q>2?1:0),0,3),bonus:6,trust:clamp(Math.round(48+(o-lv)*2),30,72)}},
  // สถิติที่ทำไว้กับสโมสรปัจจุบัน (เซฟเก่าไม่มีจุดเริ่ม ใช้ประวัติรายฤดูกาลแทน)
  spell(C){const T=C.tot;if(C.base)return{ap:T.ap-C.base.ap,g:T.g-C.base.g,a:T.a-C.base.a};const r=C.stage==='season'?{ap:0,g:0,a:0}:{ap:C.stat.ap,g:C.stat.g,a:C.stat.a};for(let i=C.hist.length-1;i>=0&&C.hist[i].club===Car.team(C).name;i--)for(const k in r)r[k]+=C.hist[i][k];return r},
  move(C,o){const from=Car.land(C),to=o.land||from,a=Car.team(C),b=Car.offTeam(C,o),p=Car.me(C),lv=teamOvr(a);a.players=a.players.filter(q=>q!==p);a.players.push(World.dress(genPlayer(p.pos,clamp(lv-2,45,90)),from));a.players[a.players.length-1].num=p.num;fixXI(a);
    if(to!==from){const teams=Car.league(C,to);C.world[from]={s:Car.aged(C),k:1,teams:C.teams};delete C.world[to];C.teams=teams;C.land=to;if(C.want===to)C.want=null}
    Car.join(C,b,p);C.club=b.id;if(to!==from&&C.stage!=='season'){Car.draw(C);for(let w=1;w<C.week;w++)Car.round(C,w);C.mis=null}
    if(C.stage!=='season')C.joinS=C.season;C.fol=(C.fol||[]).filter(x=>x!==b.id);C.base={ap:C.tot.ap,g:C.tot.g,a:C.tot.a};C.m.st=o.st??1;C.m.bonus=o.bonus||6;News.add(C,'move',p.name+' ย้ายซบ '+b.name,'ย้ายจาก '+a.name+(to!==from?' ไปเล่นในลีก'+landName(to):'')+' สัญญา '+o.years+' ปี ถึง'+Cal.end(C.season+o.years-(C.stage==='season'?0:1))+' ค่าเหนื่อย '+cash(C,o.wage)+' ต่อนัด','sign|'+b.id);
    C.m.wage=o.wage;C.m.until=C.season+o.years-(C.stage==='season'?0:1);C.m.trust=o.trust;Eco.earn(C,'sign',o.wage*4);Car.fx(C,{fame:b.div===1?5:0,morale:6});Car.decline(C);Car.say(C,'ย้ายไป '+b.name+(to!==from?' ลีก'+landName(to):''))},
  // q = ทำเป้าหมายในสัญญาได้กี่ข้อ ไม่สำเร็จเลยข้อเสนอจะต่ำลง
  renewOffer:(C,q=1)=>({wage:Math.round(Math.max(Eco.market(C),Math.min(C.m.wage*1.05,Eco.market(C)*1.3))*(q?1:.85)/100)*100,years:randi(2,3),st:C.m.st??1,bonus:C.m.bonus||6,q}),
  renew(C,o){C.m.wage=o.wage;C.m.st=o.st??C.m.st??1;C.m.bonus=o.bonus||6;C.m.until=C.season+o.years;Car.decline(C);C.renew=null;Car.say(C,'ต่อสัญญากับ '+Car.team(C).name)},
  endSeason(C){
    const t=Car.team(C),p=Car.me(C),s=C.stat,rank=Car.rank(C),T1=Car.table(C,1),T2=Car.table(C,2),tr=[],avg=s.rn?s.rs/s.rn:0;
    if(rank===1)tr.push((t.div===1?'แชมป์ลีกสูงสุด':'แชมป์ดิวิชัน 2 ')+landName(Car.land(C)));
    const top=Object.entries(C.scorers).filter(([id])=>Car.mates(C,t.div).some(x=>byId(x,id))).sort((a,b)=>b[1].g-a[1].g)[0];
    if(top&&top[0]===C.meId&&top[1].g>0)tr.push('ดาวซัลโว '+top[1].g+' ประตู');if(avg>=7.5&&s.ap>=12)tr.push('นักเตะยอดเยี่ยมแห่งปี');if(p.age<=21&&avg>=7&&s.ap>=10)tr.push('ดาวรุ่งยอดเยี่ยม');
    tr.forEach(x=>C.trophies.push({s:C.season,x}));if(tr.length)Car.fx(C,{fame:tr.length*6,morale:12});
    if(Ucl.big(Car.land(C)))C.uq={s:C.season,l:Car.land(C),ids:T1.slice(0,4).map(r=>r.t.id)};
    C.qf={s:C.season,club:C.club,rank,topg:!!(top&&top[0]===C.meId&&top[1].g>0)};const quest=Quest.settle(C),biz=Eco.yearEnd(C);
    const up=T2.slice(0,2).map(r=>r.t),down=T1.slice(-2).map(r=>r.t),champ=T1[0].t.name,div=t.div;up.forEach(x=>x.div=1);down.forEach(x=>x.div=2);
    C.hist.push({s:C.season,land:Car.land(C),age:p.age,club:t.name,div,rank,ap:s.ap,g:s.g,a:s.a,avg:+avg.toFixed(2),ovr:ovr(p),v:Car.val(C,p)});
    for(const x of[...T1.slice(-2),...T2.slice(-2)].map(r=>r.t)){x.coach=World.coach(x.id+'s'+C.season,Car.land(C));delete x.style;if(x===t)Car.say(C,'สโมสรแต่งตั้งโค้ชใหม่ '+x.coach.name+' สไตล์'+STYLES[x.coach.style].n)}
    const before=ovr(p),lg0=Car.lgAvg(C),gone=[];Car.ageAll(C,gone);Car.chase(C,C.teams);const sm=Stars.market(C);Car.starNews(C,sm);const lg=[lg0,Car.lgAvg(C)].map(x=>+x.toFixed(1)),last=C.bye===C.season;C.offers=last?[]:Car.makeOffers(C);const end=!last&&C.m.until<=C.season;
    C.renew=end&&C.m.trust>=25?Car.renewOffer(C,quest?quest.n:1):null;if(end&&!C.renew&&!C.offers.length)C.offers=[Car.offer(C,C.teams.filter(x=>x.id!==C.club).sort((a,b)=>Math.abs(teamOvr(a)-ovr(p)+3)-Math.abs(teamOvr(b)-ovr(p)+3))[0])];
    return{rank,div,uq:div===1&&rank<=4&&Ucl.big(Car.land(C)),land:Car.land(C),tr,champ,up:up.map(x=>x.name),down:down.map(x=>x.name),avg,stat:s,before,after:ovr(p),end,moved:t.div-div,quest,biz,lg,last,gone:Car.goneTop(C,gone)}},
  starNews(C,{mv,ret}){const tx=x=>x.s.name+' ย้ายจาก '+x.from+' ไป '+x.to;C.sm=mv.slice(0,6).map(tx);const x=mv[0];if(x)News.queue(C,'move',x.s.name+' ย้ายซบ '+x.to,['ปิดดีลย้ายจาก '+(x.from||'สโมสรเดิม')+' ไปลีก'+landName(x.l),...mv.slice(1,3).map(tx),...ret.slice(0,3).map(s=>s.name+' ประกาศเลิกเล่น')].join(', '),'fan|'+x.tid,1)},
  ageAll:(C,gone)=>Car.ageTeams(C.teams,Car.land(C),C.meId,gone),
  // โอกาสที่นักเตะคนอื่นเลิกเล่นตามอายุ: เริ่ม 33 (ผู้รักษาประตู 35) คนเก่งเล่นได้นานกว่า ไม่มีใครเกิน 39
  quitP(p){if(isStar(p)&&p.age<STAR[p.id].age+2)return 0;const a=p.age-(p.pos==='GK'?34:32);return p.age>39?1:a<1?0:clamp(a*.13-(ovr(p)-70)*.01,.03,.9)},
  // คนที่เลิกเล่น: เพื่อนร่วมทีมทั้งหมดและดาวดังของลีก 6 คน
  goneTop(C,L){const m=L.filter(x=>x.tid===C.club),s=L.filter(x=>x.tid!==C.club).sort((a,b)=>b.o-a.o).slice(0,6);return m.concat(s).map(({n,pos,age,o,t,tid})=>({n,pos,age,o,t,tid,m:tid===C.club?1:0}))},
  ageTeams(teams,land,meId,gone){for(const t of teams){t.players=t.players.map(p=>{if(p.id===meId){if(p.age>31){const n=p.age-31,old=p.age>36;for(const k of['pac','phy','dri','sho','def','gk'].concat(old?'pas':[]))p.st[k]=clamp(p.st[k]-Math.round(rand(.5,k==='pac'?2.2+n*.5:1.6+n*.35)*(old?1.5:1)),10,99);p.pot=Math.min(p.pot,ovr(p)+1)}return p}p.age++;
      if(!isStar(p)&&Math.random()<Car.quitP(p)){if(gone)gone.push({n:p.name,pos:p.pos,age:p.age,o:ovr(p),t:t.name,tid:t.id});const q=World.dress(genPlayer(p.pos,clamp(ovr(p)+randi(-3,6),48,90)),land);q.age=randi(17,20);q.num=p.num;return q}
      const d=p.age<=23?randi(0,3):p.age<=29?randi(-1,1):randi(-3,0);STATS.forEach(([k],i)=>{if(WEIGHT[p.pos][i])p.st[k]=clamp(p.st[k]+d,20,96)});return p});fixXI(t);autoXI(t)}},
  mustSign:C=>C.bye!==C.season&&C.sum&&C.sum.end&&C.m.until<=C.season,
  nextSeason(C){const last=C.sum;C.season++;C.sum=null;Car.decline(C);C.renew=null;C.m.energy=95;C.m.ban=0;C.prev=last&&{land:last.land,champ:last.champ,up:last.up,down:last.down,tr:last.tr,rank:last.rank,div:last.div,lg:last.lg,gone:last.gone};Car.newSeason(C)},
  retire(C){const p=Car.me(C),s=C.stat;
    // เลิกกลางฤดูกาล: เก็บผลงานที่ค้างอยู่ลงประวัติก่อน
    if(C.stage!=='season'&&s&&s.ap)C.hist.push({s:C.season,land:Car.land(C),age:p.age,club:Car.team(C).name,div:Car.team(C).div,rank:Car.rank(C),ap:s.ap,g:s.g,a:s.a,avg:+(s.rn?s.rs/s.rn:0).toFixed(2),ovr:ovr(p)});
    C.stage='retired';C.retired={age:p.age}},
  // ---------- ฤดูกาลอำลา ----------
  // C.bye = เลขฤดูกาลสุดท้าย ประกาศได้ตั้งแต่อายุ 30 ยกเลิกได้จนกว่าจะแข่งนัดสุดท้าย
  canHang:C=>C.stage!=='retired'&&Car.me(C).age>=HANG_AGE,
  sayBye(C){if(!Car.canHang(C)||C.bye>=C.season)return false;const p=Car.me(C);C.bye=C.season+(C.stage==='season'?1:0);Car.fx(C,{fame:4,morale:8});Car.say(C,'ประกาศแขวนสตั๊ดเมื่อจบฤดูกาล '+Cal.sName(C.bye));News.queue(C,'club',p.name+' ประกาศแขวนสตั๊ดหลังจบฤดูกาล '+Cal.sName(C.bye),'แข้งวัย '+p.age+' ปีของ '+Car.team(C).name+' ลงเล่นมาแล้ว '+C.tot.ap+' นัด ยิง '+C.tot.g+' ประตู','fan|'+C.club);return true},
  canUnbye:C=>!!C.bye&&C.stage!=='retired'&&(C.bye>C.season||C.bye===C.season&&C.stage!=='season'),
  unBye(C){if(!Car.canUnbye(C))return false;C.bye=0;const p=Car.me(C);Car.say(C,'เปลี่ยนใจ ยังไม่แขวนสตั๊ด');News.queue(C,'club',p.name+' เปลี่ยนใจ ขอเล่นต่อ','แฟนบอล '+Car.team(C).name+' ได้เห็น '+p.name+' ในสนามต่อไป','fan|'+C.club);return true},
  // เส้นทางสโมสร รวมฤดูกาลที่อยู่ทีมเดียวกันติดกัน
  path(C){const L=[];for(const h of C.hist){const l=L[L.length-1];if(l&&l.club===h.club){l.to=h.s;l.ap+=h.ap;l.g+=h.g;l.a+=h.a}else L.push({club:h.club,land:h.land,from:h.s,to:h.s,ap:h.ap,g:h.g,a:h.a})}return L},
  verdict(C){const s=C.trophies.length*6+C.tot.g*.18+C.tot.a*.12+C.caps.ap*.8+C.tot.ap*.05+C.m.fame*.2;return s>130?'ตำนานลูกหนัง':s>80?'ซูเปอร์สตาร์':s>45?'ขวัญใจแฟนบอล':s>20?'นักเตะอาชีพตัวจริง':'นักสู้แห่งสนามหญ้า'}
};
