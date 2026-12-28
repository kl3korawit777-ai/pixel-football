// เศรษฐกิจในอาชีพ: ค่าเหนื่อย ภาษี สกุลเงิน ร้านค้า ทรัพย์สิน และธุรกิจ
// เงินทุกยอดในเซฟเก็บเป็นหน่วยกลาง (บาท) แปลงเป็นสกุลของลีกเฉพาะตอนแสดงผล ย้ายลีกแล้วมูลค่าจึงไม่เปลี่ยน
const CUR={TH:['฿',1],JP:['¥',.22],EN:['£',44],ES:['€',38],IT:['€',38],DE:['€',38],FR:['€',38],US:['$',33],BR:['R$',6],SA:['SAR ',9],TR:['TL ',.8]};
const money=(n,land)=>{const[s,r]=CUR[land]||CUR.TH,v=Math.round(n/r),a=Math.abs(v);return(v<0?'-':'')+s+(a>=1e6?(a/1e6).toLocaleString('en-US',{maximumFractionDigits:a>=1e8?0:2})+' ล้าน':a.toLocaleString('en-US'))};
const cash=(C,n)=>money(n,C.land||'TH');
const wageOf=(o,f=0)=>Math.round(8000*Math.pow(1.075,o-55)*(1+f/250)/100)*100;

// ---------- ค่าตัว ----------
// ศักยภาพ: ที่ตั้งไว้ หรือคำนวณจากรหัสและอายุ (ค่าเดิมทุกครั้ง)
const potOf=p=>{const o=ovr(p);return p.pot?Math.max(o,Math.round(+p.pot)):Math.min(96,o+Math.round(Math.max(0,26-(+p.age||17))*(.25+1.1*seeded(hash(p.id+'pot'))())))};
// ปีที่เหลือในสัญญาของนักเตะที่เกมไม่ได้เก็บสัญญาไว้
const yrsOf=(p,season=1)=>1+(((hash(p.id+'yr')-season)%4)+4)%4;
const V_AGE=[[17,1.3],[20,1.35],[23,1.25],[27,1],[29,.82],[31,.55],[33,.34],[35,.18],[38,.07]];
const ageVal=a=>{const L=V_AGE;if(a<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(a<=L[i][0]){const[x,y]=L[i-1],[u,v]=L[i];return y+(v-y)*(a-x)/(u-x)}return L[L.length-1][1]};
const V_POS={GK:.8,CB:.95,LB:.9,RB:.9,DM:.95,CM:1,AM:1.08,LW:1.1,RW:1.1,ST:1.15},V_YR=[.45,.62,.88,1,1.08,1.14];
const nice=v=>{if(v<1000)return Math.round(v);const k=10**(Math.floor(Math.log10(v))-1);return Math.round(v/k)*k}; // ปัดเหลือ 2 หลักนำหน้า
// ค่าตัวตลาด หน่วยกลาง (บาท): OVR อายุ ศักยภาพ ตำแหน่ง ลีก และปีที่เหลือในสัญญา
function valueOf(p,land='TH',yrs=3){const o=ovr(p),a=+p.age||17,up=a<27?Math.max(0,potOf(p)-o)*.028:0;return nice(16e5*Math.pow(1.18,o-55)*(LEAGUES[land]||LEAGUES.TH).w*ageVal(a)*(1+up)*(V_POS[p.pos]||1)*V_YR[clamp(Math.round(yrs),0,5)])}

// ของใช้: [รหัส, ชื่อ, ราคาเป็นเท่าของค่าเหนื่อยต่อนัด, ผล]
const USE=[['salt','เครื่องดื่มเกลือแร่',.15,'พลังงาน +15'],['massage','นวดฟื้นตัว',.35,'พลังงาน +28'],['trip','ตั๋วพักร้อน',.8,'กำลังใจ +25 พลังงาน +10'],
 ['tutor','โค้ชส่วนตัวรายครั้ง',1,'ได้ XP ค่าพลังหลักของตำแหน่ง ไม่เสียพลังงาน'],['doctor','แพทย์เฉพาะทาง',2.5,'หายเจ็บเร็วขึ้น 2 สัปดาห์']];
const USE_MAX=2;
// ของอัปเกรด: ราคาระดับ 1 แล้วคูณ 3 ทุกระดับ ระดับ 3 เท่ากับของรุ่นก่อนในเซฟเก่า
const GEAR=[['boots','สตั๊ด',6700],['trainer','ทีมเทรนเนอร์',28000],['physio','ทีมกายภาพ',20000],['agent','เอเยนต์',44000]];
const GEAR_FX={boots:[1,1.07,1.13,1.2,1.26,1.32],trainer:[1,1.08,1.16,1.25,1.32,1.4],heal:[1,.85,.68,.5,.42,.35],rest:[16,19,21,24,26,28],offer:[0,.1,.2,.3,.36,.42],pay:[1,1.05,1.1,1.15,1.18,1.22],nego:[0,4,8,12,16,20]};
// ทรัพย์สิน: [รหัส, ชื่อ, ราคากลาง, ชื่อเสียง, กำลังใจ] โบนัสได้ครั้งแรกครั้งเดียว
const ASSETS=[['watch1','นาฬิกาสปอร์ต',120000,1,4],['car1','รถเก๋งมือสอง',250000,1,5],['art1','ภาพวาดศิลปินรุ่นใหม่',400000,1,4],['home1','คอนโดกลางเมือง',600000,1,8],['watch2','นาฬิกาเรือนทอง',900000,3,6],['home2','บ้านเดี่ยวให้ครอบครัว',1500000,2,12],
 ['car2','รถสปอร์ต',3000000,8,15],['art2','ประติมากรรมหายาก',5000000,5,8],['car3','ซูเปอร์คาร์',9000000,9,15],['home3','คฤหาสน์ริมทะเล',12000000,8,20],['boat','เรือยอชต์',25000000,10,20],['jet','เครื่องบินส่วนตัว',60000000,14,25]];
// ธุรกิจ: [รหัส, ชื่อ, เงินลงทุนระดับ 1, กำไรต่ำสุด, กำไรสูงสุดต่อฤดูกาล, ชื่อเสียงต่อระดับ] ระดับถัดไปแพงขึ้น 1.7 เท่า
const BIZ=[['cafe','ร้านกาแฟ',200000,-.03,.09,.3],['found','มูลนิธิเพื่อเด็ก',300000,0,0,1.2],['brand','แบรนด์เสื้อผ้า',600000,-.08,.15,.5],['gym','ฟิตเนส',1500000,-.03,.1,.3],['acad','อะคาเดมีฟุตบอล',4000000,-.02,.08,.8]];
const TOP=5; // ระดับสูงสุดของอัปเกรดและธุรกิจ
const COLL=[['เหรียญ','ลูกบอล','เสื้อแข่ง','ตั๋วนัดชิง','รองเท้า','โปสเตอร์','ถ้วยจำลอง','การ์ดนักเตะ'],['รุ่นทอง','รุ่นครบรอบ 50 ปี','พร้อมลายเซ็นตำนาน','ยุคคลาสสิก','รุ่นพิมพ์ผิด','รุ่นแชมป์โลก']];
const LED={wage:'ค่าเหนื่อย',perf:'โบนัสประตูและแอสซิสต์',nat:'ทีมชาติ',ucl:'ถ้วยยุโรป',media:'ออกสื่อและโฆษณา',sign:'ค่าเซ็นสัญญา',quest:'โบนัสเป้าหมาย',sell:'ขายทรัพย์สิน',biz:'กำไรธุรกิจ',tax:'ภาษี',live:'ค่าครองชีพ',keep:'ค่าดูแลทรัพย์สิน',shop:'ซื้อของ',inv:'ลงทุนธุรกิจ',give:'บริจาค',loss:'ขาดทุนธุรกิจ',bad:'เหตุไม่คาดฝัน',back:'เงินที่ได้คืน'};
const SELL=.9,KEEP=.0015;

const Eco={
  // ค่าเหนื่อยราคาตลาดของเราในลีกปัจจุบัน
  market:C=>wageOf(ovr(Car.me(C)),C.m.fame)*LEAGUES[Car.land(C)].w,
  // เติมช่องที่เซฟยังไม่มี ปรับค่าเหนื่อยเซฟเก่าให้ตรงสูตรใหม่ครั้งเดียว เงินในบัญชีไม่ถูกแตะ
  fix(C){const m=C.m;if(m.eco)return C;m.eco=1;m.seed=randi(1,1e9);m.own=m.own||{};m.got=m.got||{};m.biz=m.biz||{};m.cols=m.cols||[];m.led={};
    const p=Car.team(C)&&Car.me(C),o=p?ovr(p):55,k=Math.pow(1.075/1.115,Math.max(0,o-55)),cut=x=>Math.max(100,Math.round(x*k/100)*100),I=m.items=m.items||{};
    if(m.wage)m.wage=cut(m.wage);if(C.renew)C.renew.wage=cut(C.renew.wage);for(const x of C.offers||[])x.wage=cut(x.wage);
    for(const[g]of GEAR)if(I[g])I[g]=3;for(const[a,b]of[['home','home2'],['car','car2']]){if(I[a]){m.own[b]=1;m.got[b]=1}delete I[a]}
    Eco.stock(C);return C},
  begin(C){const m=C.m;m.eco=1;m.seed=randi(1,1e9);Object.assign(m,{own:{},got:{},biz:{},cols:[],led:{}})},
  lv:(C,k)=>clamp(+C.m.items[k]||0,0,TOP),
  gear:(C,k,g)=>GEAR_FX[k][Eco.lv(C,g)],
  // ---------- บัญชี ----------
  log(C,k,v){const L=C.m.led=C.m.led||{};L[k]=Math.round((L[k]||0)+v)},
  earn(C,k,v){v=Math.round(v);C.m.money+=v;Eco.log(C,k,v);return v},
  pay(C,k,v){v=Math.min(Math.round(v),Math.floor(C.m.money));C.m.money-=v;Eco.log(C,k,-v);return v},
  taxRate:n=>clamp(.1+.2*Math.log(Math.max(1,n)/10000)/Math.log(40),.1,.3),
  keep:C=>Math.round(Eco.worth(C)*KEEP),
  // รายรับรายจ่ายของนัด หักรวมกันไม่เกินรายรับ เงินจึงไม่ลดเพราะรายจ่ายประจำ
  match(C,r){
    const m=C.m,wage=m.wage,perf=r.me?Math.round((r.me.g+r.me.a)*wage*.15):0,inc=wage+perf,tax=Math.round(inc*Eco.taxRate(inc)),live=Math.round(wage*.12),keep=Math.min(Eco.keep(C),inc-tax-live);
    m.money+=inc-tax-live-keep;for(const[k,v]of Object.entries({wage,perf,tax:-tax,live:-live,keep:-keep}))if(v)Eco.log(C,k,v);m.last={wage,perf,tax,live,keep,net:inc-tax-live-keep}},
  // ---------- ของใช้ ----------
  usedN:C=>C.m.use&&C.m.use.w===C.season*100+C.week?C.m.use.n:0,
  usePrice:(C,k)=>Math.max(100,Math.round(C.m.wage*USE.find(u=>u[0]===k)[2]/100)*100),
  useErr(C,k){if(C.stage!=='week')return'ใช้ได้ตอนเตรียมนัดต่อไป';if(Eco.usedN(C)>=USE_MAX)return'ใช้ครบ '+USE_MAX+' ชิ้นแล้วก่อนนัดนี้';if(k==='doctor'&&!Car.hurt(C))return'ตอนนี้ไม่ได้บาดเจ็บ';if(k==='tutor'&&Car.hurt(C))return'ยังบาดเจ็บ ซ้อมไม่ได้';if((k==='salt'||k==='massage')&&C.m.energy>=100)return'พลังงานเต็มแล้ว';return C.m.money<Eco.usePrice(C,k)?'เงินไม่พอ':''},
  use(C,k){
    if(!USE.some(u=>u[0]===k)||Eco.useErr(C,k))return'';const m=C.m;Eco.pay(C,'shop',Eco.usePrice(C,k));m.use={w:C.season*100+C.week,n:Eco.usedN(C)+1};
    if(k==='salt'){Car.fx(C,{energy:15});return'พลังงานเพิ่มขึ้น'}if(k==='massage'){Car.fx(C,{energy:28});return'กล้ามเนื้อผ่อนคลาย พลังงานเพิ่มขึ้น'}if(k==='trip'){Car.fx(C,{morale:25,energy:10});return'ได้พักจริงๆ กำลังใจกลับมา'}
    if(k==='doctor'){m.injTo=Math.max(C.day,m.injTo-14);return'แพทย์ช่วยให้ฟื้นตัวเร็วขึ้น '+(Car.hurt(C)?Car.backText(C):'หายดีแล้ว')}
    const w=WEIGHT[Car.me(C).pos],s=STATS[w.indexOf(Math.max(...w))][0],g=2.7*Car.trainMul(C),u=Car.xp(C,s,g);Car.lvXp(C,g*LV_TR);const f=Car.takeFresh();return'ได้ XP '+STATS.find(x=>x[0]===s)[1]+(u?' ค่าพลังเพิ่มขึ้น '+u+' แต้ม':'')+(f.length?' '+f.join(' '):'')},
  // ---------- อัปเกรด ----------
  gearPrice(C,k){const g=GEAR.find(x=>x[0]===k),l=Eco.lv(C,k);return l>=TOP?0:Math.round(g[2]*3**l/100)*100},
  gearText(k,l){const F=GEAR_FX,pc=(a,b)=>Math.round(Math.abs(a-b)*100)+'%';return!l?'ยังไม่มี':k==='boots'?'ซ้อมยิงและเลี้ยงได้ผลขึ้น '+pc(F.boots[l],1):k==='trainer'?'ซ้อมทุกอย่างได้ผลขึ้น '+pc(F.trainer[l],1):k==='physio'?'เจ็บยากขึ้น '+pc(1,F.heal[l])+' ฟื้นพลังงานหลังนัด +'+F.rest[l]:'คุยค่าเหนื่อยเก่งขึ้น ข้อเสนอมากขึ้น ค่าเหนื่อยในข้อเสนอ +'+pc(F.pay[l],1)},
  upgradeGear(C,k){if(!GEAR.some(g=>g[0]===k))return false;const c=Eco.gearPrice(C,k);if(!c||C.m.money<c)return false;Eco.pay(C,'shop',c);C.m.items[k]=Eco.lv(C,k)+1;return true},
  // ---------- ทรัพย์สิน ----------
  // ราคาตลาดของฤดูกาล สุ่มคงที่ต่อเซฟ เปิดปิดเกมใหม่ไม่เปลี่ยน
  idx:(C,k,s=C.season)=>.92+.18*seeded(hash(C.m.seed+k+'s'+s))(),
  base:(C,k)=>{const a=ASSETS.find(x=>x[0]===k),c=!a&&C.m.cols.find(x=>x.id===k);return a?a[2]:c?c.p:0},
  price:(C,k)=>Math.round(Eco.base(C,k)*Eco.idx(C,k)/100)*100,
  sellPrice:(C,k)=>Math.floor(Eco.price(C,k)*SELL/100)*100,
  worth:C=>Object.keys(C.m.own).reduce((s,k)=>s+Eco.price(C,k),0)+C.m.cols.reduce((s,c)=>s+Eco.price(C,c.id),0),
  hasHome:C=>Object.keys(C.m.own).some(k=>k.startsWith('home')),
  buyAsset(C,k){const a=ASSETS.find(x=>x[0]===k),m=C.m;if(!a||m.own[k])return false;const c=Eco.price(C,k);if(m.money<c)return false;Eco.pay(C,'shop',c);m.own[k]=1;if(!m.got[k]){m.got[k]=1;Car.fx(C,{fame:a[3],morale:a[4]})}return true},
  // ของสะสมรุ่นจำกัด 3 ชิ้นต่อฤดูกาล ราคาตามค่าเหนื่อยตอนเปิดฤดูกาล จึงมีของที่ซื้อไหวเสมอ
  stock(C){const m=C.m,w=Math.max(1000,m.wage),n=[],r=seeded(hash(m.seed+'c'+C.season));m.shelf=[1.5,5,14].map((x,i)=>{let t;do t=COLL[0][Math.floor(r()*COLL[0].length)]+COLL[1][Math.floor(r()*COLL[1].length)];while(n.includes(t));n.push(t);return{id:'c'+C.season+'-'+i,n:t,p:Math.round(w*x*(.85+r()*.3)/100)*100}})},
  shelfPrice:(C,c)=>Math.round(c.p*Eco.idx(C,c.id)/100)*100,
  buyColl(C,id){const m=C.m,c=(m.shelf||[]).find(x=>x.id===id);if(!c||c.sold)return false;const v=Eco.shelfPrice(C,c);if(m.money<v)return false;Eco.pay(C,'shop',v);c.sold=1;m.cols.push({id:c.id,n:c.n,p:c.p});Car.fx(C,{morale:4,fame:1});return true},
  sell(C,k){const m=C.m,i=m.cols.findIndex(c=>c.id===k);if(!m.own[k]&&i<0)return 0;const v=Eco.sellPrice(C,k);if(i>=0)m.cols.splice(i,1);else delete m.own[k];return Eco.earn(C,'sell',v)},
  // ---------- ธุรกิจและการกุศล ----------
  bizLv:(C,k)=>clamp(+C.m.biz[k]||0,0,TOP),
  bizCost:(b,l)=>Math.round(b[2]*1.7**l/1000)*1000,
  bizPrice(C,k){const b=BIZ.find(x=>x[0]===k),l=Eco.bizLv(C,k);return l>=TOP?0:Eco.bizCost(b,l)},
  bizIn(C,k){const b=BIZ.find(x=>x[0]===k);let s=0;for(let l=0;l<Eco.bizLv(C,k);l++)s+=Eco.bizCost(b,l);return s},
  invest(C,k){if(!BIZ.some(b=>b[0]===k))return false;const c=Eco.bizPrice(C,k);if(!c||C.m.money<c)return false;Eco.pay(C,'inv',c);C.m.biz[k]=Eco.bizLv(C,k)+1;Car.fx(C,{fame:2,morale:k==='found'?8:3});return true},
  givePrice:C=>Math.max(100,C.m.wage),
  giveErr:C=>C.stage!=='week'?'บริจาคได้ตอนเตรียมนัดต่อไป':C.m.give===C.season*100+C.week?'บริจาคแล้วก่อนนัดนี้':C.m.money<Eco.givePrice(C)?'เงินไม่พอ':'',
  give(C){if(Eco.giveErr(C))return false;Eco.pay(C,'give',Eco.givePrice(C));C.m.give=C.season*100+C.week;Car.fx(C,{fame:2,morale:6});return true},
  // จบฤดูกาล: กำไรหรือขาดทุนของแต่ละธุรกิจ ขาดทุนได้ไม่เกินเงินที่มี
  yearEnd(C){const m=C.m,out=[];for(const b of BIZ){const l=Eco.bizLv(C,b[0]);if(!l)continue;const r=seeded(hash(m.seed+b[0]+'y'+C.season))(),v=Math.round(Eco.bizIn(C,b[0])*(b[3]+(b[4]-b[3])*r)/100)*100;out.push([b[0],v>=0?Eco.earn(C,'biz',v):-Eco.pay(C,'loss',-v)]);Car.fx(C,{fame:b[5]*l})}m.bizr=out;return out},
  newSeason(C){C.m.led={};Eco.stock(C)}
};
