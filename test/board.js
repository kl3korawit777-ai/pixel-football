// กระดานจัดทีม: ลากทุกแบบ จำกัด 5 คน ผู้รักษาประตู ใบแดง คืนค่าเดิม และเปลี่ยนแผนกลางนัด
const A=require('assert'),X=require('./load')(['data.js','match.js','ai.js','coach.js','board.js'],'Match,Lineup,FORMS,baseTeams,ovrAt,rand');const L=X.Lineup,T=X.baseTeams(),cp=o=>JSON.parse(JSON.stringify(o));
const mk=(n=600)=>{const m=new X.Match({teams:cp([T[3],T[7]]),mins:6,human:-1,boss:0});for(let i=0;i<n;i++)m.step(1/30,null);return m};
const ok=(m,t=0)=>{const P=m.pl.filter(p=>p.t===t),F=X.FORMS[m.teams[t].form];A.equal(new Set(P.map(p=>p.ref.id)).size,P.length,'คนซ้ำ');A.equal(P.filter(p=>p.gk).length,1,'ผู้รักษาประตูหนึ่งคน');A.equal(new Set(P.map(p=>p.i)).size,P.length);for(const p of P)A.equal((p.gk?F[0]:F[p.i]).join(),p.slot.join(),'ช่องไม่ตรงแผน');for(const r of m.bench[t])A(!P.some(p=>p.ref===r));A(m.subs[t]<=5)};
const id=(D,i)=>D.on.find(s=>s.p.i===i).r.id,at=(m,i,t=0)=>m.pl.find(p=>p.t===t&&p.i===i).ref.id;
{// ลากสำรองไปทับ = เปลี่ยนตัว ทั้งสองทิศ, ยังไม่มีผลจนกว่าจะยืนยัน
 for(const rev of[0,1]){const m=mk(),D=L.make(m,0),b=D.bench.find(r=>r.pos!=='GK').id,o=id(D,5),was=m.pl.map(p=>p.ref.id).join();A.equal(rev?L.drop(D,o,b):L.drop(D,b,o),'');A(L.dirty(D));A.equal(L.left(D),4);A.equal(L.rest(D)[0].id,o);A.equal(m.pl.map(p=>p.ref.id).join(),was);A.equal(m.subs[0],0);A.equal(L.commit(D),1);A.equal(at(m,5),b);A.equal(m.subs[0],1);A.equal(m.swaps.length,1);ok(m)}}
{// ลากคนออกกลับเข้าที่เดิม = ยกเลิก
 const m=mk(),D=L.make(m,0),b=D.bench[3].id,o=id(D,6);L.drop(D,b,o);L.drop(D,o,b);A(!L.dirty(D));A.equal(L.commit(D),0);A.equal(m.subs[0],0);ok(m)}
{// สลับตำแหน่งในสนาม แล้วส่งสำรองลงช่องที่สลับ
 const m=mk(),D=L.make(m,0),a=id(D,2),c=id(D,9),b=D.bench.find(r=>r.pos!=='GK').id;L.drop(D,a,c);A.equal(id(D,9),a);L.drop(D,b,a);A.equal(L.commit(D),1);A.equal(at(m,2),c);A.equal(at(m,9),b);ok(m)}
{// เกิน 5 คน, สำรองกับสำรอง, คนเดิม, ไม่มีคนนี้
 const m=mk(),D=L.make(m,0),B=D.bench.filter(r=>r.pos!=='GK').map(r=>r.id);A(B.length>=6);for(let i=0;i<5;i++)A.equal(L.drop(D,B[i],id(D,i+1)),'');const w=L.drop(D,B[5],id(D,7));A(/ครบ 5/.test(w));A.equal(L.left(D),0);A.equal(L.drop(D,B[5],id(D,1)),'','แทนคนที่เพิ่งใส่ยังได้');A.equal(L.drop(D,B[0],B[6]||B[0]),'-');A.equal(L.drop(D,id(D,1),id(D,1)),'-');A.equal(L.drop(D,'zz',id(D,1)),'-');A.equal(L.commit(D),5);A.equal(m.subs[0],5);ok(m);const E=L.make(m,0);A(/ครบ 5/.test(L.drop(E,E.bench[0].id,id(E,3))));A.equal(L.drop(E,id(E,3),id(E,8)),'')}
{// ผู้รักษาประตูสำรองลงแทน และสลับผู้เล่นไปเฝ้าเสา
 const m=mk(),D=L.make(m,0),g=D.bench.find(r=>r.pos==='GK');A(g);L.drop(D,g.id,id(D,0));L.commit(D);ok(m);A.equal(m.pl.find(p=>p.t===0&&p.gk).ref,g);const E=L.make(m,0),f=id(E,4);L.drop(E,f,id(E,0));L.commit(E);ok(m);A.equal(m.pl.find(p=>p.t===0&&p.gk).ref.id,f)}
{// ใบแดง: เหลือ 10 คน รวมถึงผู้รักษาประตูโดนไล่ออก
 for(const gk of[0,1]){const m=mk(),r=m.pl.find(p=>p.t===0&&(gk?p.gk:p.i===4));m.red(r);const D=L.make(m,0);A.equal(D.on.length,10);A.equal(L.drop(D,D.bench[2].id,r.ref.id),'-');L.drop(D,D.bench.find(x=>x.pos!=='GK').id,D.on[5].r.id);L.form(D,m.teams[0].form==='4-4-2'?'4-3-3':'4-4-2');L.commit(D);A.equal(m.pl.filter(p=>p.t===0).length,10);ok(m);for(let i=0;i<900;i++)m.step(1/30,null);A(m.pl.every(p=>isFinite(p.x)))}}
{// เปลี่ยนแผนกลางนัดทุกแผน เลือกคนเหมาะช่อง และทีมต้นทางไม่เปลี่ยน
 for(const f of Object.keys(X.FORMS)){const m=mk(),src=m.teams[0],f0=src.form,D=L.make(m,0);L.form(D,f);A.equal(new Set(D.on.map(s=>s.r.id)).size,11);A.equal(L.commit(D),0);A.equal(m.teams[0].form,f);A.equal(src.form,f0);A.equal(m.subs[0],0);ok(m);ok(m,1);for(let i=0;i<600;i++)m.step(1/30,null)}}
{// สุ่มลาก 400 ครั้ง แล้วยืนยันเป็นช่วง ๆ ต้องตรงกับที่เห็นบนกระดานเสมอ
 for(let n=0;n<40;n++){const m=mk(30+n*13);for(let k=0;k<3;k++){const D=L.make(m,0),all=()=>D.on.map(s=>s.r.id).concat(L.rest(D).map(r=>r.id));for(let i=0;i<8;i++){const a=all();A.equal(new Set(a).size,a.length);L.drop(D,a[Math.random()*a.length|0],a[Math.random()*a.length|0]);if(i===4&&k)L.form(D,Object.keys(X.FORMS)[Math.random()*4|0]);A(L.left(D)>=0)}const want=D.on.map(s=>s.p.i+s.r.id).sort().join(),q=L.ins(D).length,s0=m.subs[0];L.commit(D);A.equal(m.subs[0],s0+q);A.equal(m.pl.filter(p=>p.t===0).map(p=>p.i+p.ref.id).sort().join(),want);ok(m);for(let i=0;i<90;i++)m.step(1/30,null)}}}
console.log('board ok');
