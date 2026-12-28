// ปฏิทิน การเดินวัน บาดเจ็บตามวันจริง โทษแบน และแปลงเซฟเก่า   node test/cal.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Cal,Car,News,Quest,WEEKS,GAPS,baseTeams,genPlayer');
const {Cal,Car,News}=X;
if(!process.argv[2]){const{spawnSync}=require('child_process');for(const TZ of['Asia/Bangkok','America/Los_Angeles','Pacific/Kiritimati']){const r=spawnSync(process.execPath,[__filename,'tz'],{env:{...process.env,TZ},encoding:'utf8'});A.equal(r.status,0,TZ+r.stderr)}}
// วันที่: ไปกลับตรง ปีอธิกสุรทิน และตารางเดือน
A.equal(Cal.full(Cal.of(2026,8,15)),'วันเสาร์ที่ 15 สิงหาคม 2026');A.equal(Cal.long(Cal.of(2028,2,28)+1),'29 กุมภาพันธ์ 2028');A.equal(Cal.long(Cal.of(2027,2,28)+1),'1 มีนาคม 2027');A.equal(Cal.sName(1),'2026/27');A.equal(Cal.sName(74),'2099/00');A.equal(Cal.end(3),'พฤษภาคม 2029');
for(let y=2026;y<2060;y++)for(let m=1;m<13;m++){const g=Cal.grid(y,m),d=g.filter(x=>x!==null);A.equal(g.length%7,0);A.equal(d.length,new Date(Date.UTC(y,m,0)).getUTCDate());g.forEach((n,i)=>{if(n!==null){const p=Cal.at(n);A(p.w===i%7&&p.y===y&&p.m===m)}})}
// ทุกนัดเป็นวันเสาร์ อยู่ในช่วงสิงหาคม-พฤษภาคม
A.deepEqual([1,6,7,9,10,12,13,18].map(w=>Cal.long(Cal.match(1,w))),['15 สิงหาคม 2026','24 ตุลาคม 2026','14 พฤศจิกายน 2026','12 ธันวาคม 2026','9 มกราคม 2027','6 กุมภาพันธ์ 2027','27 กุมภาพันธ์ 2027','8 พฤษภาคม 2027']);A.equal(X.GAPS.length,X.WEEKS);
for(let s=1;s<=40;s++){const a=Cal.at(Cal.match(s,1)),z=Cal.at(Cal.match(s,18));A(a.y===2025+s&&a.m===8&&a.d>=12&&a.d<=18);A(z.y===2026+s&&z.m===5);for(let w=1;w<=18;w++){const n=Cal.match(s,w);A.equal(Cal.at(n).w,5);A(Cal.from(s,w)<n);if(w>1)A(n-Cal.match(s,w-1)>=14)}A(Cal.match(s,9)<Cal.jan(s)&&Cal.jan(s)<Cal.match(s,10));A(Cal.from(s+1,1)>Cal.match(s,18)+60)}
if(process.argv[2])return;
const mk=(pos='ST')=>Car.create(X.baseTeams(),'t14',{...X.genPlayer(pos,64),age:18,num:9,name:'ทดสอบ'});
const play=(C,me={g:0,a:0,mins:90,rate:6.5},x={})=>Car.finishWeek(C,{gf:1,ga:0,me,...x}),free=C=>{if(C.stage==='nat')Car.skipNat(C);if(C.stage==='event')C.ev=null;C.offers=[];C.stage='week'};
// วันเดินหน้าเสมอ ไม่เลยวันแข่ง ทุกแบบของการใช้กิจกรรม
for(let r=0;r<6;r++){const C=mk();let d=C.day;for(let g=0;g<400&&C.season<4;g++){A(C.day>=d);d=C.day;if(C.stage==='season'){A.equal(C.res.filter(x=>!x.n).length,18);C.m.until=99;Car.nextSeason(C);A.equal(C.day,Cal.from(C.season,1));A.equal(C.res.length,0);continue}
    if(C.stage==='nat'){Car.finishNat(C,{gf:1,ga:1,me:{g:0,a:0,mins:90,rate:6.5}});continue}if(C.stage!=='week'){free(C);continue}
    const M=Cal.match(C.season,C.week);A(C.day<M&&C.day>=Cal.from(C.season,C.week));for(let i=0;i<r%3;i++){const b=C.day,q=C.acts;Car.act(C,i?'rest':'t_pas');A(C.acts<q?C.day>b&&C.day<M:C.day===b)}play(C);if(C.stage!=='offers')A.equal(C.day,M+1);else A.equal(C.day,Cal.jan(C.season))}A.equal(C.season,4)}
// บาดเจ็บ: จำนวนนัดที่พลาดตามวันจริง
for(const[w,n]of[[1,0],[2,1],[3,1],[4,2],[8,4],[16,7]]){const C=mk();play(C,{g:0,a:0,mins:90,rate:6.5,inj:{n:'กระดูกเท้าร้าว',h:true,w}});free(C);A(Car.hurt(C));A(Car.trainErr(C));A.equal(Car.missN(C),n,w+' สัปดาห์');let k=0;while(Car.role(C)==='out'){k++;play(C,null);free(C)}A.equal(k,n)}
// ข้ามฤดูกาล และหายเองช่วงปิดฤดูกาล
for(const[w,hurt]of[[8,false],[16,true]]){const C=mk();C.m.until=99;while(C.week<18){play(C);free(C)}play(C,{g:0,a:0,mins:90,rate:6.5,inj:{n:'เอ็นไขว้หน้าเข่าฉีก',h:true,w}});A.equal(C.stage,'season');Car.nextSeason(C);A.equal(Car.role(C)==='out',hurt);A.equal(C.m.injTo,Cal.match(1,18)+w*7+1)}
// ใบแดงแบน 1 นัด ซ้อมได้
{const C=mk();play(C,undefined,{red:true});free(C);A.equal(Car.role(C),'out');A.equal(Car.trainErr(C),null);play(C,null);A(!C.m.ban);A.notEqual(Car.role(C),'out')}
// พักผ่อนช่วยให้หายเร็วขึ้น
{let up=0;for(let i=0;i<400;i++){const C=mk();Car.injure(C,8);const a=C.m.injTo;Car.act(C,'rest');A(C.m.injTo===a||C.m.injTo===a-7);if(C.m.injTo<a)up++}A(up>110&&up<210,'หายเร็วขึ้น '+up)}
// เซฟเก่า: พลาดเท่าเดิม และข้อมูลเก่ายังอยู่
const old=(w,inj,n,stage='week')=>{const C=mk();C.season=2;C.week=w;C.stage=stage;for(const k of['day','res','nq'])delete C[k];delete C.m.injTo;delete C.m.ban;C.m.inj=inj;C.m.injN=n;C.news=[{s:2,w:w-1,x:'เก่า'}];C.daily=[w,w-1].map(q=>({s:2,w:q,d:Array(7).fill(0).map((_,i)=>[[i?'fan':'match','ข่าวเก่า '+q+' '+i]])}));return JSON.parse(JSON.stringify(C))};
for(const w of[2,7,10,16])for(const inj of[0,1,3,7]){const C=Car.upgrade(old(w,inj,'ข้อเท้าพลิก'));A.equal(C.m.inj,undefined);A(C.day>=Cal.from(2,w)&&C.day<Cal.match(2,w));let k=0;while(C.stage!=='season'&&Car.role(C)==='out'){k++;play(C,null);if(C.stage!=='season')free(C)}A.equal(k,Math.min(inj,19-w));const C2=Car.upgrade(C);A.equal(C2,C)}
{const C=Car.upgrade(old(5,1,'ติดโทษแบน'));A.equal(C.m.ban,1);A(!Car.hurt(C));const L=News.list(C);A(L.some(x=>x.l.some(i=>i[1]==='ข่าวเก่า 4 3')));A(L.some(x=>x.l.some(i=>i[1]==='ข่าวเก่า 5 0')));A(L.every(x=>x.day<=C.day));A.equal(L[L.length-1].day,C.day)}
{const C=Car.upgrade(old(18,9,'ข้อเท้าพลิก','season'));C.sum={end:false};Car.nextSeason(C);A.equal(Car.missN(C),3)}
// ถ้วยยุโรป: ทุกนัดเป็นวันพุธ อยู่ระหว่างนัดลีกสองนัด และไม่ชนพักทีมชาติหรือตลาดมกราคม
for(let s=1;s<13;s++)for(const w of[2,4,5,10,11,14,15,17]){const d=Cal.cup(s,w);A.equal(new Date(d*864e5).getUTCDay(),3);A(d>Cal.match(s,w)&&d<Cal.match(s,w+1),'ถ้วย '+s+' '+w);A(![6,9,12].includes(w))}
A.equal(Car.upgrade(null),null);console.log('PASS cal');
