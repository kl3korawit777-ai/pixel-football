// ข้อมูลพื้นฐาน: ค่าพลัง ตำแหน่ง แผน ทีม และตัวสุ่ม
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>'p'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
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
pac:['สปีดระเบิด','เร็ว','เริ่มสปรินต์แล้วเร็วขึ้น 12% นาน 3 วินาที','เริ่มสปรินต์แล้วเร็วขึ้น 18% นาน 5 วินาที'],
sho:['เท้าสังหาร','ยิง','ยิงแม่นขึ้น 15% บอลแรงขึ้น 5%','ยิงแม่นขึ้น 30% บอลแรงขึ้น 10%'],
pas:['จ่ายทะลุใจ','ส่ง','ส่งบอลแม่นขึ้น 20%','ส่งบอลแม่นขึ้น 40%'],
dri:['บอลติดเท้า','เลี้ยง','เลี้ยงเร็วขึ้น ถูกแย่งยากขึ้น 6%','เลี้ยงเร็วขึ้นอีก ถูกแย่งยากขึ้น 12%'],
def:['นักล่าบอล','รับ','แย่งบอลสำเร็จเพิ่ม 6% ฟาวล์น้อยลง','แย่งบอลสำเร็จเพิ่ม 12% และเอื้อมไกลขึ้น'],
phy:['ปอดเหล็ก','แกร่ง','เหนื่อยช้าลง 20%','เหนื่อยช้าลง 35% และเบียดชนะง่ายขึ้น'],
gk:['มือกาว','เซฟ','โอกาสเซฟเพิ่ม 4%','โอกาสเซฟเพิ่ม 8%']};
const skillLv=(p,k)=>k==='gk'&&p.pos!=='GK'?0:p.st[k]>=SKILL_AT[1]?2:p.st[k]>=SKILL_AT[0]?1:0;
const skillsOf=p=>STATS.map(([k])=>[k,skillLv(p,k)]).filter(x=>x[1]);

const FORMS={
'4-3-3':[['GK',.0,.5],['LB',.24,.1],['CB',.17,.36],['CB',.17,.64],['RB',.24,.9],['DM',.4,.5],['CM',.52,.28],['CM',.52,.72],['LW',.78,.1],['ST',.86,.5],['RW',.78,.9]],
'4-4-2':[['GK',.0,.5],['LB',.24,.1],['CB',.17,.36],['CB',.17,.64],['RB',.24,.9],['LW',.58,.09],['CM',.46,.36],['CM',.46,.64],['RW',.58,.91],['ST',.84,.38],['ST',.84,.62]],
'3-5-2':[['GK',.0,.5],['CB',.17,.22],['CB',.15,.5],['CB',.17,.78],['LW',.52,.06],['DM',.38,.5],['CM',.5,.3],['CM',.5,.7],['RW',.52,.94],['ST',.84,.38],['ST',.84,.62]],
'4-2-3-1':[['GK',.0,.5],['LB',.24,.1],['CB',.17,.36],['CB',.17,.64],['RB',.24,.9],['DM',.4,.35],['DM',.4,.65],['LW',.7,.1],['AM',.66,.5],['RW',.7,.9],['ST',.87,.5]]};

// react: เวลาตัดสินใจ, acc: ตัวคูณความคลาดเคลื่อน, press: ความถี่เข้าแย่ง, spd: ความเร็ว, gk: โบนัสเซฟ
const DIFF=[
{name:'ง่าย',react:.62,acc:1.9,press:.42,spd:.9,gk:-.2},
{name:'ปกติ',react:.36,acc:1.2,press:.75,spd:.97,gk:-.07},
{name:'ยาก',react:.24,acc:.85,press:1.15,spd:1.02,gk:.05},
{name:'ตำนาน',react:.15,acc:.62,press:1.6,spd:1.07,gk:.1}];

const FIRST='กันต์ ธีร์ ภูผา นที ศิลา เมฆ ปกรณ์ ก้อง ชาญ วายุ ตะวัน ดิน เข้ม ปั้น ต้นกล้า อาทิตย์ รัน โชกุน ไทเกอร์ พายุ คีน เจได ลูคัส มาโร เอนโซ่ ดิเอโก้ ยูตะ เคนจิ มินโฮ จุน อิบรา คาริม โอมาร์ เลโอ นิโค ราฟา บรูโน่ วิคเตอร์ แซม อเล็กซ์ ฮูโก้ เฟลิกซ์'.split(' ');
const LAST='ศรีสนาม ทองทุ่ง แก้วมณี พงศ์ไพร วงศ์วารี สายลม เพชรดำ ใจกล้า บุญยืน รุ่งเรือง ฟ้าคราม หินผา ดาวเหนือ ทรายทอง ซันโตเร่ มอนเตล ริเบโร่ คอสต้า เบลมองต์ วาเลนโต้ โอคาเดะ ทากามูระ ปาร์คซัน ดิอัลโล่ เอ็มบาย่า คูเลมา ฮาร์ทลี่ย์ นอร์ดิน เวสเตอร์ ซิลวาโน่'.split(' ');
const CLUBS=[
['บางลำพู ยูไนเต็ด','BLP','#d92b2b','#ffffff','plain'],['ล้านนา เอลเลเฟนต์','LNA','#ffffff','#7a2fa0','half'],['อันดามัน ชาร์กส์','ADM','#0fa3b8','#073b4c','hoops'],['โคราช ไททันส์','KRT','#f2801e','#1b1b1b','stripes'],['อยุธยา วอริเออร์ส','AYT','#7d1128','#f3c64b','sash'],
['ภูผา ซิตี้','PPC','#1f5fd0','#ffffff','stripes'],['สยาม โรเวอร์ส','SYR','#161616','#ffffff','sleeves'],['ระยอง เวฟส์','RYW','#18b28b','#ffffff','hoops'],['ท่าพระ แอธเลติก','TPA','#f3c300','#c4161c','plain'],['เมืองพิกเซล เอฟซี','PXL','#ff4f9a','#ffffff','half'],
['แม่สาย เรนเจอร์ส','MSR','#2f7d32','#ffffff','sleeves'],['ป่าตอง บีชบอยส์','PTB','#ffd23c','#1677c9','hoops'],['นครไฟ เดอะเฟลม','NKF','#e8451f','#ffd23c','sash'],['ลำน้ำมูล เอฟซี','LMM','#4aa3df','#ffffff','plain'],['หัวหิน เรลเวย์','HHR','#8a4b2a','#f7e7c1','stripes'],
['เขาใหญ่ ไวลด์','KYW','#50632b','#ffffff','half'],['ตลาดน้ำ ทาวน์','TNT','#ffffff','#d92b2b','stripes'],['สุพรรณ บัฟฟาโลส์','SPB','#3d3d46','#ff7b1c','sleeves'],['ริมโขง สตาร์ส','RKS','#5a2ca0','#ffffff','sash'],['เกาะแก้ว ยูธ','KGY','#9be15d','#14532d','plain']];
const SQUAD=['GK','LB','CB','CB','RB','DM','CM','CM','LW','ST','RW','GK','CB','RB','CM','AM','LW','ST'];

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
const byId=(t,id)=>t.players.find(p=>p.id===id);
const teamOvr=t=>Math.round(t.xi.reduce((s,id,i)=>s+ovrAt(byId(t,id),FORMS[t.form][i][0]),0)/11);
function baseTeams(){const r=seeded(20261);return CLUBS.map((c,i)=>genTeam('t'+i,c,i<10?1:2,i<10?82-i*1.5:67-(i-10)*1.2,r))}
function newTeam(name){const r=Math.random;const t=genTeam('u'+uid(),[name,'NEW','#e23b3b','#ffffff','plain'],0,68,r);return t}
function colorDist(a,b){const f=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));const x=f(a),y=f(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
