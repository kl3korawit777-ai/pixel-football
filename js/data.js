// ข้อมูลพื้นฐาน: ค่าพลัง ตำแหน่ง แผน ทีม และตัวสุ่ม
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clone=o=>JSON.parse(JSON.stringify(o));
let uidN=0; // ตัวนับกันรหัสซ้ำเมื่อสร้างนักเตะจำนวนมากในมิลลิวินาทีเดียว
const uid=()=>'p'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)+'_'+(uidN++).toString(36);
function seeded(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(str){let h=2166136261;for(const c of String(str))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}

const STATS=[['pac','ความเร็ว'],['sho','ยิง'],['pas','ส่ง'],['dri','เลี้ยง'],['def','รับ'],['phy','ร่างกาย'],['gk','ผู้รักษาประตู']];
const POS={GK:'ผู้รักษาประตู',CB:'เซ็นเตอร์แบ็ก',LB:'แบ็กซ้าย',RB:'แบ็กขวา',DM:'กลางรับ',CM:'กลาง',AM:'กลางรุก',LW:'ปีกซ้าย',RW:'ปีกขวา',ST:'กองหน้า'};
// น้ำหนัก OVR ตามลำดับ pac sho pas dri def phy gk (รวม 100)
const FULLBACK=[22,2,18,14,30,14,0],WING=[24,20,16,30,2,8,0];
const WEIGHT={GK:[4,0,8,0,0,8,80],CB:[10,0,10,4,50,26,0],LB:FULLBACK,RB:FULLBACK,DM:[8,4,24,12,34,18,0],CM:[10,12,32,20,14,12,0],AM:[12,22,28,30,2,6,0],LW:WING,RW:WING,ST:[20,42,8,16,0,14,0]};
const PROFILE={GK:[-20,-35,-10,-25,-30,-2,4],CB:[-8,-28,-8,-14,5,6,-60],LB:[6,-18,0,0,1,0,-60],RB:[6,-18,0,0,1,0,-60],DM:[-4,-10,2,-2,4,5,-60],CM:[0,-3,5,2,-5,0,-60],AM:[2,1,3,4,-25,-8,-60],LW:[7,-1,-1,5,-28,-8,-60],RW:[7,-1,-1,5,-28,-8,-60],ST:[4,5,-8,1,-35,4,-60]};
const ovrAt=(p,pos)=>{const w=WEIGHT[pos];let s=0;STATS.forEach(([k],i)=>s+=p.st[k]*w[i]);return Math.round(s/100)};
const ovr=p=>ovrAt(p,p.pos);

// ทักษะติดตัว: ได้เองเมื่อค่าพลังถึงเกณฑ์ เงิน 75 ทอง 85 [ชื่อ, ชื่อย่อ, ผลเงิน, ผลทอง]
const SKILL_AT=[75,85],TIER=['','เงิน','ทอง'];
const SKILLS={
pac:['สปีดระเบิด','เร็ว','สปรินต์ตอนมีบอลเร็วขึ้น 12% นาน 3 วินาที','สปรินต์ตอนมีบอลเร็วขึ้น 18% นาน 5 วินาที'],
sho:['เท้าสังหาร','ยิง','ยิงแม่นขึ้น 15% บอลแรงขึ้น 5%','ยิงแม่นขึ้น 30% บอลแรงขึ้น 10%'],
pas:['จ่ายทะลุใจ','ส่ง','ส่งบอลแม่นขึ้น 20%','ส่งบอลแม่นขึ้น 40%'],
dri:['บอลติดเท้า','เลี้ยง','เลี้ยงเร็วขึ้น ถูกแย่งยากขึ้น 6%','เลี้ยงเร็วขึ้นอีก ถูกแย่งยากขึ้น 12%'],
def:['นักล่าบอล','รับ','แย่งบอลสำเร็จเพิ่ม 6% ฟาวล์น้อยลง','แย่งบอลสำเร็จเพิ่ม 12% และเอื้อมไกลขึ้น'],
phy:['ปอดเหล็ก','แกร่ง','เหนื่อยช้าลง 20%','เหนื่อยช้าลง 35% และเบียดชนะง่ายขึ้น'],
gk:['มือกาว','เซฟ','โอกาสเซฟเพิ่ม 4%','โอกาสเซฟเพิ่ม 8%']};
const skillLv=(p,k)=>k==='gk'&&p.pos!=='GK'?0:p.st[k]>=SKILL_AT[1]?2:p.st[k]>=SKILL_AT[0]?1:0;
// ทักษะประจำตัว: เป็นเอกลักษณ์ของคนนั้น ไม่มีระดับและไม่ขึ้นกับค่าพลัง มีได้ไม่เกิน 2 อย่าง
// n ชื่อ, s ชื่อย่อ, d ผล, pos ตำแหน่งที่มีได้, w โอกาสที่นักเตะในเกมมีติดตัว (* = ตำแหน่งอื่น), u เงื่อนไขปลดในอาชีพ [ยอดสะสม, จำนวน, หน่วย]
const OUTF=['CB','LB','RB','DM','CM','AM','LW','RW','ST'],TRAIT_MAX=2;
const TRAITS={
curl:{n:'ปั่นโค้ง',s:'ปั่นโค้ง',d:'ยิงด้วยข้างเท้าด้านใน บอลโค้งกลับเข้าเสา ผู้รักษาประตูอ่านทางยาก ออกเองเมื่อมุมยิงเข้ากับเท้าที่ถนัด ใช้กับฟรีคิกได้',pos:OUTF,w:{LW:.25,RW:.25,AM:.25,ST:.14,CM:.14,CB:.02,'*':.07},u:['g',12,'ประตู']},
triv:{n:'ไซด์ก้อย',s:'ไซด์ก้อย',d:'ยิงโค้งด้วยข้างเท้าด้านนอกในมุมที่ปั่นโค้งใช้ไม่ได้ และจ่ายทะลุช่องโค้งอ้อมกองหลัง',pos:OUTF,w:{AM:.14,LW:.12,RW:.12,CM:.08,ST:.07,CB:.01,'*':.05},u:['a',8,'แอสซิสต์']},
lead:{n:'ความเป็นผู้นำ',s:'ผู้นำ',d:'ใช้ได้เมื่ออายุ 25 ขึ้นไป เพื่อนทั้งทีมส่งแม่นขึ้น แย่งบอลดีขึ้น และเหนื่อยช้าลง แรงขึ้นอีกเมื่อทีมตามหลังหรือเป็นกัปตัน',pos:['GK',...OUTF],w:{'*':.07},u:['age',25,'อายุ']},
wall:{n:'ปราการเหล็ก',s:'ปราการ',d:'บล็อกลูกยิงและตัดบอลได้มากขึ้น เบียดชนะ แย่งบอล และดวลลูกกลางอากาศได้ดีขึ้น',pos:['CB','LB','RB','DM','CM'],w:{CB:.25,DM:.16,CM:.05,'*':.08},u:['tk',14,'แย่งบอล']},
sup:{n:'ซุปเปอร์เซฟ',s:'ซุปเปอร์เซฟ',d:'พุ่งได้ไกลขึ้น และมีโอกาสปัดลูกที่กำลังจะเสียประตูออกไปได้อีกครั้ง',pos:['GK'],w:{'*':.25},u:['sv',55,'เซฟ']},
gold:{n:'เท้าชั่งทอง',s:'ชั่งทอง',d:'บอลยาว ลูกโยน และลูกทะลุช่องแม่นขึ้นมาก วางบอลได้ตรงเท้าเพื่อนจากระยะไกล',pos:['DM','CM','AM'],w:{'*':.07},u:['pc',300,'ส่งสำเร็จ']},
cut:{n:'ตัวตัดเกม',s:'ตัดเกม',d:'อ่านทางส่งของคู่แข่ง เอื้อมตัดบอลได้กว้างขึ้น และแย่งบอลสำเร็จบ่อยขึ้น',pos:['DM','CM','AM','LB','RB'],w:{DM:.12,LB:0,RB:0,'*':.05},u:['tk',10,'แย่งบอล']},
head:{n:'ตัวโหม่ง',s:'โหม่ง',d:'ชนะดวลลูกกลางอากาศบ่อยขึ้น โหม่งได้แรงและตรงกรอบกว่าเดิม',pos:['CB','LB','RB','LW','RW','ST'],w:{CB:.1,ST:.08,'*':.02},u:['ap',22,'นัด']},
solo:{n:'เลี้ยงเดี่ยว',s:'เลี้ยงเดี่ยว',d:'เจอคู่แข่งตัวต่อตัวแล้วเลี้ยงเร็วขึ้นและถูกแย่งยากขึ้น ไม่ช่วยเมื่อโดนรุม',pos:['LB','RB','DM','CM','AM','LW','RW','ST'],w:{LW:.08,RW:.08,AM:.06,'*':.02},u:['ap',26,'นัด']},
cls:{n:'เหนือชั้น',s:'เหนือชั้น',d:'จับบอลแรกนิ่ง ถูกบีบใกล้ตัวแล้วยังส่งและยิงได้แม่นเกือบเท่าตอนว่าง',pos:OUTF,w:{AM:.03,CM:.025,'*':.006},u:['pc',420,'ส่งสำเร็จ']},
low:{n:'ยิงต่ำ',s:'ยิงต่ำ',d:'ยิงเลียดแรงในระยะใกล้กรอบ ผู้รักษาประตูลงถึงยากขึ้น',pos:['ST','LW','RW','AM','CM'],w:{'*':.02},u:['g',18,'ประตู']},
fin:{n:'ตัวทำประตู',s:'ตัวทำประตู',d:'ยิงแม่นขึ้นเมื่ออยู่ในเขตโทษหรือหลุดเดี่ยว',pos:['ST','LW','RW','AM'],w:{ST:.06,'*':.012},u:['g',25,'ประตู']},
long:{n:'นักส่องไกล',s:'ส่องไกล',d:'ยิงจากนอกเขตโทษแรงและตรงกรอบขึ้น',pos:OUTF,w:{CM:.03,AM:.02,'*':.005},u:['g',20,'ประตู']},
fox:{n:'จิ้งจอก',s:'จิ้งจอก',d:'หาที่ยืนในเขตโทษเก่ง ถึงลูกกระดอนก่อน และจบจังหวะเดียวได้คมขึ้น',pos:['ST','LW','RW','AM'],w:{ST:.045,'*':.012},u:['g',30,'ประตู']},
thr:{n:'ทุ่มไกล',s:'ทุ่มไกล',d:'ทุ่มบอลถึงหน้าประตู เพื่อนตัวสูงขึ้นไปรอในเขตโทษเมื่อได้ทุ่มในแดนบน',pos:['LB','RB','DM','CM','LW','RW'],w:{LB:.05,RB:.05,'*':.006},u:['ap',34,'นัด']},
cre:{n:'ผู้สร้างสรรค์',s:'สร้างสรรค์',d:'ลูกทะลุช่องและลูกเปิดในแดนบนแม่นขึ้น เพื่อนออกวิ่งหาช่องบ่อยขึ้น',pos:['AM','CM','DM','LW','RW','LB','RB'],w:{AM:.04,CM:.03,'*':.012},u:['a',14,'แอสซิสต์']}};
const TRAIT_K=Object.keys(TRAITS),traitOk=(k,pos)=>TRAIT_K.includes(k)&&TRAITS[k].pos.includes(pos);
const fixTraits=(l,pos,max=TRAIT_MAX)=>[...new Set(l)].filter(k=>traitOk(k,pos)).slice(0,max);
// นักเตะที่ไม่ได้เลือกเอง ได้ทักษะจากรหัส ค่าเดิมทุกครั้ง ส่วนใหญ่ไม่มี
const ageOk=(k,p)=>k!=='lead'||(+p.age||17)>=TRAITS.lead.u[1]; // ผู้นำใช้ได้ตั้งแต่อายุ 25
function traitsOf(p){
  if(Array.isArray(p.tr))return fixTraits(p.tr,p.pos).filter(k=>ageOk(k,p));if(!String(p.id).includes('_'))return[];
  const r=seeded(hash(p.id+'trait')),o=[];for(const k of TRAIT_K){const v=r(),w=TRAITS[k].w;if(traitOk(k,p.pos)&&v<(w[p.pos]??w['*']))o.push(k)}return o.slice(0,TRAIT_MAX).filter(k=>ageOk(k,p))}
const skillsOf=p=>STATS.map(([k])=>[k,skillLv(p,k)]).filter(x=>x[1]);

const FORMS={
'4-3-3':[['GK',.0,.5],['LB',.24,.1],['CB',.17,.36],['CB',.17,.64],['RB',.24,.9],['DM',.4,.5],['CM',.52,.28],['CM',.52,.72],['LW',.78,.1],['ST',.86,.5],['RW',.78,.9]],
'4-4-2':[['GK',.0,.5],['LB',.24,.1],['CB',.17,.36],['CB',.17,.64],['RB',.24,.9],['LW',.58,.09],['CM',.46,.36],['CM',.46,.64],['RW',.58,.91],['ST',.84,.38],['ST',.84,.62]],
'3-5-2':[['GK',.0,.5],['CB',.17,.22],['CB',.15,.5],['CB',.17,.78],['LW',.52,.06],['DM',.38,.5],['CM',.5,.3],['CM',.5,.7],['RW',.52,.94],['ST',.84,.38],['ST',.84,.62]],
'4-2-3-1':[['GK',.0,.5],['LB',.24,.1],['CB',.17,.36],['CB',.17,.64],['RB',.24,.9],['DM',.4,.35],['DM',.4,.65],['LW',.7,.1],['AM',.66,.5],['RW',.7,.9],['ST',.87,.5]]};

// react: เวลาตัดสินใจ, acc: ตัวคูณความคลาดเคลื่อน, press: ความถี่เข้าแย่ง, spd: ความเร็ว, gk: โบนัสเซฟ
const DIFF=[
{name:'ง่าย',react:.58,acc:1.8,press:.47,spd:.91,gk:-.17},
{name:'ปกติ',react:.31,acc:1.08,press:.9,spd:.985,gk:-.03},
{name:'ยาก',react:.18,acc:.69,press:1.5,spd:1.037,gk:.09},
{name:'ตำนาน',react:.125,acc:.52,press:2.15,spd:1.1,gk:.15}];
// ฝ่ายตรงข้ามเข้มขึ้นเมื่อทีมผู้เล่นยิงครบ 3 ลูก: k = ขั้น 1-5
const surgeAI=(a,k)=>({...a,react:a.react*(1-.07*k),acc:a.acc*(1-.06*k),press:a.press*(1+.15*k),gk:a.gk+.06*k});
const surgeSty=(s,k)=>({...s,up:s.up-1.4*k,dn:s.dn-1.8*k,mk:s.mk+.05*k,rn:s.rn*(1-.06*k)});

// สไตล์การเล่นของทีม: ตัวคูณหรือส่วนเพิ่มที่ ai.js อ่าน (สมดุล = ค่ากลางทั้งหมด)
// up/dn: ดันแนวตอนบุก/รับ (เมตร), w/dw: ความกว้างตอนบุก/รับ, rn: ความถี่วิ่งตัดหลัง, br: วิ่งและจ่ายเร็วหลังแย่งได้, pr: ความถี่เข้าแย่ง, cp: วินาทีที่รุมบีบหลังเสียบอล,
// fw: น้ำหนักบอลไปข้างหน้า, sh: ชอบบอลสั้น, sf: ชอบทางปลอดภัย, tp: เวลาคิด, nd: เกณฑ์ก่อนส่ง (ติดลบ = ส่งง่าย), th: โอกาสจ่ายทะลุ, st: ชอบยิง, mk: ประกบแน่น
const STY0={up:0,dn:0,w:1,dw:1,rn:1,br:1,pr:1,cp:0,fw:1,sh:1,sf:1,tp:1,nd:0,th:1,st:1,mk:0};
const STYLES={
bal:{n:'สมดุล',d:'ไม่เน้นด้านไหนเป็นพิเศษ'},
pos:{n:'ครองบอล',d:'ส่งปลอดภัย ใจเย็น ยืนกว้าง แต่บุกช้า',w:1.06,pr:1.15,fw:.7,sh:1.25,sf:1.15,nd:-.4,th:1,st:1.25,mk:.1},
tiki:{n:'ติกิตากา',d:'ส่งสั้นเร็ว ยืนใกล้กัน บีบทันทีที่เสียบอล แต่หลังโล่งและเหนื่อยเร็ว',up:2,dn:2,w:.88,rn:1.2,pr:1.2,cp:4,fw:.95,sh:2,sf:1.1,tp:.8,nd:-.45,th:1.1,st:1.15},
cnt:{n:'สวนกลับ',d:'ตั้งรับต่ำ ได้บอลแล้วพุ่งทันที แต่ครองบอลน้อย',up:-1,dn:-5,dw:.94,rn:1.2,br:4,pr:.95,fw:1.7,sh:.6,sf:.9,tp:.9,nd:-.1,th:1.3,st:1.05,mk:.1},
atk:{n:'เน้นบุก',d:'ดันสูง เติมคนเยอะ ยิงบ่อย แต่หลังโล่ง',up:5,dn:5,w:1.05,rn:1.25,pr:.95,fw:1.25,st:1.12,mk:-.32},
def:{n:'เน้นรับ',d:'แนวต่ำ ยืนแคบ ประกบแน่น แต่โอกาสยิงน้อย',up:-7,dn:-7,dw:.86,rn:.7,pr:1.1,fw:1.7,sh:.8,nd:-.15,st:1,mk:.2}};
for(const k in STYLES)STYLES[k]={...STY0,...STYLES[k]};
// ลูกตั้งเตะตามสไตล์ จุดยืน [ระยะจากเส้นประตู, ระยะข้างจากกลางประตู (บวก = ฝั่งบอล), ชนิด] ชนิด h = คนโหม่งเก่ง, s = รับลูกสั้น, e = หน้าเขต
// at: ตอนบุก, sh: โอกาสที่ AI เตะสั้น, far: ชอบเสาไกล, th: ทุ่ม (s สั้น, m กลาง, l ไกล), df: รับ {up ทิ้งไว้หน้า, post คุมเสา, zone คุมโซน, pr ออกบีบลูกสั้น, wall กำแพง} ที่เหลือประกบตัว
const SETP={
bal:{n:'กระจายเสาแรก กลาง เสาไกล',dn:'ผสมคุมโซนกับประกบตัว',at:[[5.5,5,'h'],[7,0,'h'],[6.5,-5,'h'],[10,2,'h'],[11,-4],[17,4,'e'],[19,-6,'e']],sh:.1,far:.4,th:'m',df:{up:1,post:1,zone:3,pr:0,wall:4}},
pos:{n:'เตะสั้น ต่อบอลใหม่',dn:'คุมโซนหน้าประตู',at:[[5,26,'s'],[5.5,4,'h'],[6.5,-4,'h'],[7,0,'h'],[18,7,'e'],[20,-4,'e'],[10,2,'h']],sh:.35,far:.4,th:'m',df:{up:1,post:0,zone:4,pr:0,wall:4}},
tiki:{n:'สามเหลี่ยมสั้น จ่ายย้อนหน้าเขต',dn:'ประกบใกล้และออกบีบลูกสั้น',at:[[4,26,'s'],[12,24,'s'],[17,8,'e'],[6,2,'h'],[7,-4,'h'],[19,-2,'e'],[10,9]],sh:.75,far:.5,th:'s',df:{up:1,post:0,zone:2,pr:2,wall:4}},
cnt:{n:'ขึ้นน้อยคน กันโดนสวน',dn:'ทิ้งสองคนไว้หน้า พร้อมสวน',at:[[6,3,'h'],[7,-3,'h'],[9,0,'h'],[17,2,'e']],sh:.1,far:.5,th:'l',df:{up:2,post:0,zone:4,pr:0,wall:4}},
atk:{n:'อัดคนในเขต เสาแรกและเสาไกล',dn:'ประกบตัว ทิ้งหนึ่งคนไว้หน้า',at:[[4,4.5,'h'],[5,-6,'h'],[7,0,'h'],[8,-7.5,'h'],[8.5,3],[14,1],[18,6,'e']],sh:.05,far:.6,th:'l',df:{up:1,post:0,zone:0,pr:0,wall:3}},
def:{n:'ส่งตัวโหม่งขึ้นไปไม่กี่คน',dn:'ลงครบ คุมเสาและหน้าประตู',at:[[6,2,'h'],[7,-2,'h'],[9,-5,'h'],[10,4,'h']],sh:0,far:.4,th:'l',df:{up:0,post:2,zone:5,pr:0,wall:5}}};
const FIRST='กันต์ ธีร์ ภูผา นที ศิลา เมฆ ปกรณ์ ก้อง ชาญ วายุ ตะวัน ดิน เข้ม ปั้น ต้นกล้า อาทิตย์ รัน โชกุน ไทเกอร์ พายุ คีน เจได ลูคัส มาโร เอนโซ่ ดิเอโก้ ยูตะ เคนจิ มินโฮ จุน อิบรา คาริม โอมาร์ เลโอ นิโค ราฟา บรูโน่ วิคเตอร์ แซม อเล็กซ์ ฮูโก้ เฟลิกซ์'.split(' ');
const LAST='ศรีสนาม ทองทุ่ง แก้วมณี พงศ์ไพร วงศ์วารี สายลม เพชรดำ ใจกล้า บุญยืน รุ่งเรือง ฟ้าคราม หินผา ดาวเหนือ ทรายทอง ซันโตเร่ มอนเตล ริเบโร่ คอสต้า เบลมองต์ วาเลนโต้ โอคาเดะ ทากามูระ ปาร์คซัน ดิอัลโล่ เอ็มบาย่า คูเลมา ฮาร์ทลี่ย์ นอร์ดิน เวสเตอร์ ซิลวาโน่'.split(' ');
const CLUBS=`บุรีรัมย์ ยูไนเต็ด|BRU|#1f3f9e|#d92b2b|plain
การท่าเรือ เอฟซี|PTF|#f2801e|#1f3f9e|half
บีจี ปทุม ยูไนเต็ด|BGP|#4aa3df|#2f7d32|plain
ทรู แบงค็อก ยูไนเต็ด|TBU|#d92b2b|#1c1428|stripes
เมืองทอง ยูไนเต็ด|MTU|#c4161c|#161616|plain
ราชบุรี เอฟซี|RBR|#f2801e|#161616|plain
สิงห์ เชียงราย ยูไนเต็ด|CRU|#e8451f|#ffffff|sleeves
สุโขทัย เอฟซี|SKT|#d92b2b|#f3c300|sash
อุทัยธานี เอฟซี|UTT|#7a2fa0|#f3c300|plain
พีที ประจวบ เอฟซี|PTP|#e8451f|#1f3f9e|half
ชลบุรี เอฟซี|CBI|#1f5fd0|#ffffff|plain
นครราชสีมา มาสด้า|NRM|#f2801e|#2f7d32|sleeves
ระยอง เอฟซี|RYG|#d92b2b|#1f3f9e|stripes
อยุธยา ยูไนเต็ด|AYU|#c4161c|#f3c300|sash
ลำพูน วอริเออร์|LPN|#2f7d32|#ffffff|plain
กาญจนบุรี พาวเวอร์|KPW|#5a2ca0|#f3c300|half
หนองบัว พิชญ|NBP|#f3c300|#1f5fd0|plain
ขอนแก่น ยูไนเต็ด|KKU|#8a4b2a|#ffffff|sleeves
ตราด เอฟซี|TRA|#ffffff|#d92b2b|hoops
เชียงใหม่ ยูไนเต็ด|CMU|#7d1128|#4aa3df|sash`.split('\n').map(x=>x.split('|'));
const SQUAD=['GK','LB','CB','CB','RB','DM','CM','CM','LW','ST','RW','GK','CB','RB','CM','AM','LW','ST'];

// ---------- สัญชาติ รูปร่าง อายุ ----------
// [รหัส, ชื่อ, ระดับทีมชาติ, สีเสื้อ, สีรอง, ธง]  ธง: h/v = แถบนอน/ตั้ง, อื่น ๆ วาดเฉพาะใน sprites.js
const NATS=[
['TH','ไทย',72,'#1f3f9e','#d92b2b','h:#d92b2b,#ffffff,#1f3f9e,#1f3f9e,#ffffff,#d92b2b'],['JP','ญี่ปุ่น',80,'#1f3f9e','#ffffff','dot:#ffffff,#d92b2b'],['KR','เกาหลีใต้',79,'#d92b2b','#1c1428','kr'],['VN','เวียดนาม',68,'#d92b2b','#ffd23c','star:#d92b2b,#ffd23c'],['ID','อินโดนีเซีย',69,'#d92b2b','#ffffff','h:#d92b2b,#ffffff'],
['MY','มาเลเซีย',65,'#ffd23c','#1c1428','canton:#d92b2b,#ffffff,#1f3f9e,#ffd23c'],['AU','ออสเตรเลีย',77,'#ffd23c','#2f7d32','canton:#1f3f9e,#1f3f9e,#d92b2b,#ffffff'],['SA','ซาอุดีอาระเบีย',74,'#2f7d32','#ffffff','bar:#2f7d32,#ffffff'],['QA','กาตาร์',73,'#7d1128','#ffffff','v:#ffffff,#7d1128,#7d1128'],['UZ','อุซเบกิสถาน',73,'#ffffff','#4aa3df','h:#4aa3df,#ffffff,#2f9e44'],
['BR','บราซิล',88,'#ffd23c','#2f7d32','br'],['FR','ฝรั่งเศส',88,'#1f3f9e','#ffffff','v:#1f3f9e,#ffffff,#d92b2b'],['AR','อาร์เจนตินา',88,'#4aa3df','#ffffff','h:#4aa3df,#ffffff,#4aa3df'],['EN','อังกฤษ',86,'#ffffff','#1f3f9e','cross:#ffffff,#d92b2b'],['DE','เยอรมนี',85,'#ffffff','#1c1428','h:#1c1428,#d92b2b,#ffd23c'],
['ES','สเปน',87,'#d92b2b','#ffd23c','h:#d92b2b,#ffd23c,#ffd23c,#d92b2b'],['IT','อิตาลี',84,'#1f5fd0','#ffffff','v:#2f9e44,#ffffff,#d92b2b'],['PT','โปรตุเกส',86,'#c4161c','#2f7d32','v:#2f7d32,#2f7d32,#d92b2b,#d92b2b,#d92b2b'],['NL','เนเธอร์แลนด์',85,'#f2801e','#ffffff','h:#d92b2b,#ffffff,#1f3f9e'],['NG','ไนจีเรีย',78,'#2f7d32','#ffffff','v:#2f7d32,#ffffff,#2f7d32'],['US','สหรัฐอเมริกา',79,'#ffffff','#1f3f9e','canton:#d92b2b,#ffffff,#1f3f9e,#ffffff'],
['TR','ตุรกี',82,'#d92b2b','#ffffff','star:#d92b2b,#ffffff'],['NO','นอร์เวย์',84,'#d92b2b','#1f3f9e','cross:#d92b2b,#1f3f9e'],['PL','โปแลนด์',79,'#ffffff','#d92b2b','h:#ffffff,#d92b2b'],['GE','จอร์เจีย',76,'#ffffff','#d92b2b','cross:#ffffff,#d92b2b'],['CO','โคลอมเบีย',83,'#ffd23c','#1f3f9e','h:#ffd23c,#ffd23c,#1f3f9e,#d92b2b'],['GH','กานา',78,'#ffffff','#1c1428','h:#d92b2b,#ffd23c,#2f7d32'],['BE','เบลเยียม',84,'#d92b2b','#1c1428','v:#1c1428,#ffd23c,#d92b2b'],['EG','อียิปต์',78,'#d92b2b','#ffffff','h:#d92b2b,#ffffff,#1c1428'],['CM','แคเมอรูน',77,'#2f7d32','#d92b2b','v:#2f7d32,#d92b2b,#ffd23c'],['HU','ฮังการี',79,'#d92b2b','#ffffff','h:#d92b2b,#ffffff,#2f7d32'],['SC','สกอตแลนด์',79,'#1f3f9e','#ffffff','cross:#1f3f9e,#ffffff'],['UY','อุรุกวัย',84,'#6ec1ff','#1c1428','h:#ffffff,#4aa3df,#ffffff,#4aa3df,#ffffff,#4aa3df'],['EC','เอกวาดอร์',81,'#ffd23c','#1f3f9e','h:#ffd23c,#ffd23c,#1f3f9e,#d92b2b'],['HR','โครเอเชีย',84,'#ffffff','#d92b2b','h:#d92b2b,#ffffff,#1f3f9e'],['SI','สโลวีเนีย',77,'#ffffff','#4aa3df','h:#ffffff,#1f5fd0,#d92b2b'],['RS','เซอร์เบีย',79,'#d92b2b','#ffffff','h:#d92b2b,#1f3f9e,#ffffff'],['CA','แคนาดา',80,'#d92b2b','#ffffff','v:#d92b2b,#ffffff,#ffffff,#d92b2b'],['MA','โมร็อกโก',85,'#d92b2b','#2f7d32','star:#d92b2b,#2f7d32'],['CH','สวิตเซอร์แลนด์',82,'#d92b2b','#ffffff','cross:#d92b2b,#ffffff'],['SE','สวีเดน',81,'#ffd23c','#1f5fd0','cross:#1f5fd0,#ffd23c']];
const NAT1=21,NAT0=20; // จำนวนชาติที่ใช้สุ่มให้นักเตะเดิม ห้ามเปลี่ยน ไม่อย่างนั้นสัญชาติในเซฟเก่าจะเปลี่ยน
const natRow=c=>NATS.find(n=>n[0]===c)||NATS[0];
const H_POS={GK:189,CB:186,LB:176,RB:176,DM:180,CM:177,AM:174,LW:173,RW:173,ST:182};
// สัญชาติ ส่วนสูง น้ำหนัก: ของที่ตั้งไว้ หรือคำนวณจากรหัสนักเตะ (นักเตะเดิมได้ค่าเดิมทุกครั้ง ค่าพลังไม่เปลี่ยน)
function bodyOf(p){
  const r=seeded(hash(p.id+'body')),club=String(p.id).includes('_'),h=Math.round((club?H_POS[p.pos]||178:178)+(club?(r()+r()-1)*9:0)),w=Math.round(72*(h/178)**2+(club?(r()-.5)*10:0)),u=r(),v=r();
  return{nat:NATS.some(n=>n[0]===p.nat)?p.nat:club&&u>.55?NATS[Math.floor(v*NAT0)][0]:'TH',h:clamp(Math.round(+p.h)||h,155,205),w:clamp(Math.round(+p.w)||w,50,110)}}
// วันเกิด [วัน, เดือน]: ที่ตั้งไว้ หรือคำนวณจากรหัสและชื่อ (ค่าเดิมทุกครั้ง)
const monthDays=m=>[31,29,31,30,31,30,31,31,30,31,30,31][m-1];
function bornOf(p){const b=p.bd;if(Array.isArray(b)&&b[1]>=1&&b[1]<=12&&b[0]>=1&&b[0]<=monthDays(b[1]))return[+b[0],+b[1]];const r=seeded(hash(p.id+p.name+'born')),m=1+Math.floor(r()*12);return[1+Math.floor(r()*(m===2?28:monthDays(m))),m]}
// ผลของรูปร่างต่อค่าเริ่มต้น จุดกลาง 178 ซม. 72 กก. = 0
function bodyFx(h,w){const a=h-178,b=w-72*(h/178)**2,f=v=>clamp(Math.round(v),-6,6)||0;return{pac:f(-a*.2-b*.22),dri:f(-a*.17-b*.06),phy:f(a*.22+b*.32),gk:f(a*.22)}}
const ageFx=a=>a>31?{pac:-Math.round((a-31)*1.3),phy:-Math.round((a-31)*.8)}:{};
// ---------- ปรับ OVR อิสระ ----------
const PASS_BAND=.1; // ครึ่งความกว้างของแถบแรงพอดีตอนส่งบอล
const PASS_T=D=>.85+D*.026; // เวลาลอยของลูกโด่งที่ผู้เล่นส่ง (วินาที)
const VERSION=22.5; // ต้องตรงกับ ?v= ใน index.html
const OVR_MIN=40,OVR_MAX=90,OVR_CAR=70; // OVR_CAR = เพดานตอนสร้างนักเตะใหม่ในอาชีพ
// เลื่อนค่าพลังทั้งชุดให้ได้ OVR ตามเป้า โดยคงจุดเด่นเดิม
function fitOvr(st,pos,target){
  const o={...st},w=WEIGHT[pos],use=STATS.map(([k],i)=>[k,w[i]]).filter(([k])=>k!=='gk'||pos==='GK'),put=(k,d)=>o[k]=clamp(Math.round(o[k]+d),5,99);
  for(let n=0;n<12;n++){const d=target-ovrAt({st:o},pos);if(!d)return o;use.forEach(([k])=>put(k,d))}
  for(let n=0;n<600;n++){const d=target-ovrAt({st:o},pos);if(!d)break;const q=use.filter(([k,v])=>v&&(d>0?o[k]<99:o[k]>5)).sort((a,b)=>b[1]-a[1]);if(!q.length)break;put(q[n%q.length][0],Math.sign(d))}
  return o}
// ผลรวมของรูปร่างและอายุ เปลี่ยนรูปแบบค่าพลังแต่ไม่เปลี่ยน OVR
const shapeFx=d=>{const b=bodyOf(d),f=bodyFx(b.h,b.w),a=ageFx(+d.age||17),o={};STATS.forEach(([k])=>o[k]=k==='gk'&&d.pos!=='GK'?0:(f[k]||0)+(a[k]||0));return o};
function buildSt(d,target){const f=shapeFx(d),st={};STATS.forEach(([k],i)=>st[k]=clamp(Math.round(target+PROFILE[d.pos][i]+f[k]),5,99));return fitOvr(st,d.pos,clamp(target,OVR_MIN,OVR_MAX))}
// นักเตะที่มีอยู่แล้วเปลี่ยนรูปร่าง: คิดจากค่าตั้งต้น o ทุกครั้ง ปรับกลับที่เดิมจึงได้ค่าเดิม OVR คงเดิม
function shapeTo(o,d){const A=bodyOf(o),B=bodyOf(d);if(A.h===B.h&&A.w===B.w)return clone(o.st);const a=shapeFx(o),b=shapeFx(d),st={};STATS.forEach(([k])=>st[k]=clamp(o.st[k]+b[k]-a[k],5,99));return fitOvr(st,o.pos,ovr(o))}
// ค่าพลังหลังกดรีเซ็ต: นักเตะใหม่ = ค่าเริ่มต้นของตำแหน่ง, นักเตะเดิม = ค่าตอนเปิดหน้าแก้ไข o (ปรับเข้าตำแหน่งใหม่ถ้าเปลี่ยน)
const OVR_NEW=65;
function resetSt(d,o){if(d.fresh||!o)return buildSt(d,OVR_NEW);if(o.pos===d.pos)return clone(o.st);const v=Math.min(OVR_MAX,ovr(o));return d.pos==='GK'||o.pos==='GK'?buildSt(d,v):fitOvr(o.st,d.pos,v)}
const sameSt=(a,b)=>STATS.every(([k])=>a[k]===b[k]);
// ---------- ความถนัดเท้า ----------
// 1-5 ดาวต่อเท้า 3 ดาวคือค่ากลาง FOOT_E = ตัวคูณความคลาด, FOOT_V = ตัวคูณความเร็วลูกยิง
const FOOT_E=[1,1.3,1.13,1,.92,.85],FOOT_V=[1,.94,.97,1,1.02,1.04];
const FOOTN={L:'ซ้าย',R:'ขวา'},footSet=(foot,s,w)=>foot==='L'?{L:s,R:w}:{L:w,R:s},okFoot=f=>!!f&&['L','R'].every(k=>Number.isInteger(f[k])&&f[k]>=1&&f[k]<=5);
// คนที่ไม่มีดาวในเซฟได้ค่าประจำตัวจาก OVR และรหัส
const feetOf=p=>{if(okFoot(p.ft))return p.ft;const r=seeded(hash(p.id+'ft')),s=clamp(Math.round(3+(ovr(p)-70)*.035+(r()-.5)*1.6),2,5);return footSet(p.foot,s,clamp(Math.round(s-.6-r()*2.2),1,4))};
// ---------- ท่าดีใจ ----------
const CHEERS=['ชูแขน','สไลด์เข่า','ตีลังกา','กางแขนเครื่องบิน','กระโดดชกลม','กระโดดหมุนตัว','เต้น','จุ๊ปาก','ทำรูปหัวใจ','กอดอก'];
const okCel=c=>Array.isArray(c)&&c.length===3&&new Set(c).size===3&&c.every(i=>Number.isInteger(i)&&CHEERS[i]);
function randCel(r=Math.random){const L=CHEERS.map((_,i)=>i),o=[];while(o.length<3)o.push(L.splice(Math.floor(r()*L.length),1)[0]);return o}
// 3 ท่าของนักเตะ คนที่ยังไม่เลือกได้ท่าประจำตัวจากรหัส
const celOf=p=>okCel(p.cel)?p.cel:randCel(seeded(hash(p.id+'cel')));
function genStats(pos,target,r=Math.random){
  const st={};STATS.forEach(([k],i)=>st[k]=clamp(Math.round(target+PROFILE[pos][i]+(r()-.5)*10),5,97));
  for(let n=0;n<5;n++){const d=target-ovrAt({st},pos);if(!d)break;STATS.forEach(([k],i)=>{if(WEIGHT[pos][i])st[k]=clamp(st[k]+d,5,98)})}
  return st;
}
function genPlayer(pos,target,r=Math.random,id=uid()){
  const age=17+Math.floor(r()*17);
  return{id,name:FIRST[Math.floor(r()*FIRST.length)]+' '+LAST[Math.floor(r()*LAST.length)],num:0,pos,foot:pos[0]==='L'||r()<.15?'L':'R',age,st:genStats(pos,Math.round(target),r)};
}
function genTeam(id,c,div,level,r){
  const [name,short,c1,c2,pat]=c;
  const t={id,name,short,div,form:pickForm(r),badge:Math.floor(r()*6),kit:{c1,c2,pat,short:c2,sock:c1},away:{c1:c1==='#ffffff'?'#20242e':'#ffffff',c2:c1==='#ffffff'?c2:c1,pat:'plain',short:c1==='#ffffff'?'#20242e':'#ffffff',sock:c1==='#ffffff'?c2:c1},players:[]};
  SQUAD.forEach((pos,i)=>{const p=genPlayer(pos,clamp(level+(i<11?1:-5)+(r()-.5)*8,40,94),r,id+'_'+i);p.num=i+1;t.players.push(p)});
  autoXI(t);return t;
}
const pickForm=r=>Object.keys(FORMS)[Math.floor(r()*4)];
// จัดตัวจริงที่เหมาะที่สุดในแต่ละช่อง; force = id ที่ต้องลงสนาม
function autoXI(t,force,ban=[]){
  const slots=FORMS[t.form],used=new Set(ban),xi=Array(11).fill(null);
  if(force){const p=t.players.find(q=>q.id===force);let b=0,bv=-1;slots.forEach((s,i)=>{const v=ovrAt(p,s[0])+(s[0]===p.pos?20:0);if(v>bv){bv=v;b=i}});xi[b]=force;used.add(force)}
  slots.forEach((s,i)=>{if(xi[i])return;let b=null,bv=-1;for(const p of t.players){if(used.has(p.id))continue;const v=ovrAt(p,s[0])+(p.pos===s[0]?4:0)-(p.pos==='GK'&&s[0]!=='GK'?50:0);if(v>bv){bv=v;b=p}}if(b){xi[i]=b.id;used.add(b.id)}});
  t.xi=xi;return xi;
}
// ซ่อมรายชื่อตัวจริงหลังเพิ่ม/ลบนักเตะ
function fixXI(t){const ids=new Set(t.players.map(p=>p.id));if(!t.xi||t.xi.length!==11||new Set(t.xi).size!==11||t.xi.some(i=>!ids.has(i)))autoXI(t)}
// ---------- โค้ช ----------
const STYLE_KEYS=Object.keys(STYLES);
const COACH_LV=['','มือใหม่','พอใช้','ชำนาญ','เก่ง','ระดับตำนาน'];
function genCoach(id,lv){const r=seeded(hash('coach'+id)),n=a=>a[Math.floor(r()*a.length)];return{id:'c'+hash(id),name:n(FIRST)+' '+n(LAST),lv:lv||1+Math.floor(r()*5),style:STYLE_KEYS[1+Math.floor(r()*5)]}}
// ทีมเก่าที่ยังไม่มีโค้ช ได้คนเดิมทุกครั้งจากรหัสทีม
const coachOf=t=>t.coach&&STYLES[t.coach.style]?t.coach:genCoach(t.id);
const styleOf=t=>STYLES[t.style]?t.style:t.div?coachOf(t).style:'bal';
const coachFit=(t,style=styleOf(t))=>{const c=coachOf(t);return c.style===style?clamp(+c.lv||1,1,5):0};
const byId=(t,id)=>t.players.find(p=>p.id===id);
// กัปตันทีม = OVR สูงสุดในตัวจริง ถ้าเท่ากันคนอายุมากกว่าได้ก่อน
const capCmp=(a,b)=>(b.capt||0)-(a.capt||0)||ovr(b)-ovr(a)||(b.age||0)-(a.age||0)||(a.id<b.id?-1:1);
// ---------- บาดเจ็บ ----------
// l = เจ็บเบา, h = เจ็บหนัก [ชื่อ, พักน้อยสุด, มากสุด (สัปดาห์ตามปฏิทิน), น้ำหนักการสุ่ม]
const INJ={foul:{p:.14,hv:.45,l:['ฟกช้ำที่หน้าแข้ง','ข้อเท้าเคล็ด'],h:[['ข้อเท้าพลิก',2,3,45],['เอ็นเข่าอักเสบ',3,6,30],['กระดูกเท้าร้าว',6,9,17],['เอ็นไขว้หน้าเข่าฉีก',12,16,8]]},
  shot:{p:.011,hv:.15,l:['ตะคริว','กล้ามเนื้อต้นขาตึง'],h:[['กล้ามเนื้อต้นขาฉีก',2,4,50],['กล้ามเนื้อขาหนีบฉีก',3,5,32],['เอ็นร้อยหวายอักเสบ',4,7,12],['เอ็นร้อยหวายฉีก',10,14,6]]}};
const frail=r=>clamp(1.6-(r.st.phy||60)/120,.7,1.4)*(1+Math.max(0,(r.age||25)-31)*.1); // ร่างกายอ่อนหรืออายุเกิน 31 เจ็บง่ายขึ้น
function injRoll(c,heavy){const I=INJ[c];if(!heavy)return{n:pick(I.l),h:false,w:0};let r=Math.random()*I.h.reduce((a,x)=>a+x[3],0);const k=I.h.find(x=>(r-=x[3])<0)||I.h[0];return{n:k[0],h:true,w:randi(k[1],k[2])}}
const injLong=w=>w+' สัปดาห์'+(w>=4?' (ราว '+Math.round(w/4.3)+' เดือน)':'');
const captainOf=t=>t.xi.map(i=>byId(t,i)).filter(Boolean).sort(capCmp)[0];
const teamPower=t=>teamOvr(t)+coachFit(t)*.4; // ใช้ตอนจำลองผล โค้ชที่ได้ใช้สไตล์ถนัดช่วยได้ไม่เกิน +2
const teamOvr=t=>Math.round(t.xi.reduce((s,id,i)=>s+ovrAt(byId(t,id),FORMS[t.form][i][0]),0)/11);
function baseTeams(){const r=seeded(20261);return CLUBS.map((c,i)=>genTeam('t'+i,c,i<10?1:2,i<10?82-i*1.5:67-(i-10)*1.2,r))}
function newTeam(name){const r=Math.random;const t=genTeam('u'+uid(),[name,'NEW','#e23b3b','#ffffff','plain'],0,68,r);return t}
function colorDist(a,b){const f=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));const x=f(a),y=f(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
