// ซุปตาร์ ชื่อสโมสร และตลาดย้ายทีม   node test/stars.js [ฤดูกาล]
const A=require('assert'),N=+process.argv[2]||12,X=require('./load')(['data.js','match.js','ai.js','coach.js','career.js'],'S,Car,Mgr,Ucl,Stars,STARS,STAR,isStar,tagName,World,LEAGUES,LANDS,OLD_CLUB,baseTeams,teamOvr,ovr,potOf,valueOf,byId,clone,traitsOf,traitOk,natRow,TRAIT_K,SQUAD,hash,genPlayer,lookOf,autoXI'.replace('S,',''));
const{Car,Mgr,Stars,STARS,STAR,World,LANDS}=X;
A.equal(STARS.length,102);A.equal(new Set(STARS.map(s=>s.id)).size,102);A.equal(new Set(STARS.map(s=>s.sn)).size,102);A.equal(LANDS.length,11);
const names=new Set();for(const l of LANDS){const T=l==='TH'?X.baseTeams():World.base(l);A.equal(T.length,20);for(const t of T){A(!names.has(t.name),t.name);names.add(t.name);A.equal(t.players.length,18);A(t.players.filter(p=>p.pos==='GK').length>=2,t.name)}}
let hi=0;for(const s of STARS){const id=Stars.home(s),t=World.team(id);A(t&&t.div===1,s.name+' '+id);const p=X.byId(t,s.id);A(p,s.name);A.equal(X.ovr(p),s.o);A.equal(X.natRow(s.nat)[0],s.nat);A(s.age>=18&&s.age<=41,s.name+s.age);A.deepEqual([...X.traitsOf(p)],[...s.tr],s.name);if(t.xi.includes(s.id))hi++;A(X.lookOf(p).skin===s.look.skin)}
console.log('ตัวจริง',hi,'/102');if(process.argv[3]==='v')for(const l of LANDS)console.log(l,(l==='TH'?X.baseTeams():World.base(l)).map(t=>t.short+X.teamOvr(t)+'('+t.players.filter(X.isStar).length+')').join(' '));
// ทุกคนอยู่ได้ทีมเดียวทั้งโลก
const once=(C,tag)=>{const c={};const add=(p,w)=>{if(X.isStar(p)){A(!c[p.id],tag+' ซ้ำ '+p.name+' '+c[p.id]+' '+w);c[p.id]=w}};for(const l of LANDS){const T=l===C.land?C.teams:C.mgr?Mgr.world(C,l):Car.league(C,l);for(const t of T){A(t.players.some(p=>p.pos==='GK'),tag+t.name);A.equal(new Set(t.players.map(p=>p.id)).size,t.players.length);A(t.xi.every(i=>X.byId(t,i)),tag+' xi '+t.name);t.players.forEach(p=>add(p,l+':'+t.name))}}(C.free||[]).forEach(p=>add(p,'free'));
  for(const s of STARS)if(Stars.at(C,s)!==0&&s.id!==C.meId&&!c[s.id])A(C.mgr,tag+' หาย '+s.name+' '+Stars.at(C,s));return Object.keys(c).length};
let moved=0;
for(const[land,i,star]of[['EN',12],['ES',0,'st_mbappe'],['TH',3],['TR',0]]){
  const T=X.baseTeams(),id=land==='TH'?'t'+i:land.toLowerCase()+i,C=Car.create(T,id,star?null:{...X.genPlayer('CM',70),name:'ทดสอบ คน'},star||null,land),me=C.meId;let ret=0;once(C,land);
  for(let n=0;n<N;n++){const a={...C.sx};const m=Stars.market(C);Car.ageAll(C,[]);C.season++;ret+=m.ret.length;moved+=m.mv.length;A(m.mv.length<=30);const k=once(C,land+n);A(C.teams.some(t=>t.id===C.club&&X.byId(t,me)),'ตัวผู้เล่นหาย');if(n===0)A(X.isStar({id:'st_messi'})&&C.sx.st_messi!==0,'เมสซี่ต้องเล่นอย่างน้อย 2 ฤดูกาล');
    if(n%4===2){const to=LANDS[(LANDS.indexOf(C.land)+3)%LANDS.length],t=Car.league(C,to)[5];Car.move(C,{id:t.id,land:to,wage:1e4,years:3,trust:50});once(C,land+'ย้าย'+n)}}
  A(N<12||ret>10);console.log(land,'เลิก',ret,'เซฟ',Math.round(JSON.stringify(C).length/1024)+'KB');
  const D=X.clone(C);Car.upgrade(D);A.deepEqual(JSON.stringify(D.sx),JSON.stringify(C.sx))}
console.log('ย้ายเฉลี่ยต่อปี',(moved/4/N).toFixed(1));console.log('ok stars');
