// ฟุตบอลโลกและยูโร: จำนวนทีม นัด อันดับ แชมป์ และโหมดอาชีพ
const A=require('assert'),X=require('./load')(['data.js','match.js','ai.js','coach.js','venue.js','career.js'],'Tour,TOURS,TOUR_EU,NATS,natRow,Car,Cal,Mgr,baseTeams,teamOvr,ovr,byId,Ucl,Stars,clone');
const{Tour,TOURS,NATS,Car,Cal}=X;A.equal(NATS.length,41);for(const c of X.TOUR_EU)A(NATS.some(n=>n[0]===c),c);
A.deepEqual([1,2,3,4,5,6,8].map(Tour.kind),[null,'eu',null,'wc',null,'eu','wc']);
const N=+process.argv[2]||150,W={wc:{},eu:{}},sz=[];
for(const k of['wc','eu'])for(let n=0;n<N;n++){const me=k==='wc'?['TH','MY','BR'][n%3]:['GE','TH','FR'][n%3],T=Tour.create(k,2030,{me}),S=TOURS[k].size;
  A.equal(T.me,k==='eu'&&me==='TH'?null:me);const all=T.G.flat();A.equal(all.length,S);A.equal(new Set(all).size,S);if(T.me)A(all.includes(me),'ชาติของผู้เล่นต้องได้ไป');if(k==='eu')A(all.every(c=>X.TOUR_EU.includes(c)));
  let g=0,seen=0;while(!T.champ){const L=Tour.games(T),M=Tour.mine(T);if(M){seen++;A([M.a,M.b].includes(me)&&M.o!==me)}g+=L.length;Tour.play(T)}
  A.equal(g,k==='wc'?48+15:24+7);A(!T.me||seen>=3);const f=Tour.final(T);A.equal(f.ch,T.champ);A.notEqual(f.ch,f.ru);A(f.g[0]>f.g[1]||f.p&&f.p[0]>f.p[1]);
  for(let i=0;i<T.G.length;i++){const t=Tour.table(T,i);A(t.every(r=>r.p===3));A.equal(t.reduce((a,r)=>a+r.f-r.a,0),0);for(let j=1;j<4;j++)A(t[j-1].pts>=t[j].pts);const Q=T.R[0].t.flatMap(q=>[q.a,q.b]);A(Q.includes(t[0].c)&&Q.includes(t[1].c)&&!Q.includes(t[2].c))}
  for(const q of T.R[0].t)A(!T.G.some(g=>g.includes(q.a)&&g.includes(q.b)),'กลุ่มเดียวกันเจอกันรอบแรก');
  const go=T.S.flat().reduce((a,m)=>a+m[2]+m[3],0)+T.R.flatMap(r=>r.t).reduce((a,t)=>a+t.g[0]+t.g[1],0);A.equal(Object.values(T.sc).reduce((a,s)=>a+s.g,0),go,'ผู้ทำประตูครบ');
  sz.push(JSON.stringify(T).length);W[k][T.champ]=(W[k][T.champ]||0)+1}
A(Math.max(...sz)<10240,'เซฟใหญ่ '+Math.max(...sz));
for(const k of['wc','eu']){const L=Object.entries(W[k]).sort((a,b)=>b[1]-a[1]);console.log(k,L.slice(0,8).map(([c,n])=>c+' '+Math.round(n/N*100)+'%').join(' '));A(L[0][1]/N<.45,'ผูกขาด');A(L.length>=5);A(X.natRow(L[0][0])[2]>=82)}
// ผลที่เล่นเองเข้าตารางถูกฝั่ง
{const T=Tour.create('wc',2030,{me:'TH'});for(let i=0;i<3;i++){const r=Tour.play(T,null,{gf:4,ga:1});A.equal(r.f,4)}const g=T.G.findIndex(g=>g.includes('TH')),t=Tour.table(T,g);A.equal(t[0].c,'TH');A.equal(t[0].f,12);A.equal(t[0].pts,9);while(!T.champ){const r=Tour.play(T,null,{gf:1,ga:1});A.equal(r.ps.length,2);A.equal(r.w,r.ps[0]>r.ps[1]);if(!r.w)break}}
// ทีมเดิมได้คนเดิมทั้งรายการ แม้โหลดเซฟใหม่
{const T=Tour.create('eu',2028),U=X.clone(T),c=T.G[0][0];A.deepEqual(JSON.stringify(Tour.team(T,c)),JSON.stringify(Tour.team(U,c)))}
// อาชีพ 12 ฤดูกาล
for(const nat of['TH','EN']){const teams=X.baseTeams(),t0=teams[0],p=X.clone(t0.players.find(q=>q.pos==='ST'));p.nat=nat;p.name='ทด สอบ';const C=Car.create(teams,t0.id,p,null),got=[];let n=0,played=0;Car.me(C).nat=nat;for(const k in Car.me(C).st)Car.me(C).st[k]=88;Car.me(C).age=18;
  while(C.season<=12&&n++<2000){C.m.fame=60;C.m.injTo=0;
    if(C.stage==='season'){if(Car.mustSign(C)){if(C.renew)Car.renew(C,C.renew);else Car.move(C,C.offers[0])}const s=C.season,c0=C.caps.ap,tr=C.trophies.length;
      if(Tour.begin(C)){const T=C.tour;got.push([s,T.k,T.y]);A.equal(T.me,nat==='TH'&&T.k==='eu'?null:nat);let q=0;while(!T.champ&&q++<20){const M=Tour.mine(T);if(Tour.role(C)==='start'){played++;const a=Tour.team(T,T.me,C),b=Tour.team(T,M.o,C);A(X.byId(a,C.meId)&&a.xi.includes(C.meId));Tour.finish(C,Car.sim(C,a,b,'start'))}else Tour.watch(C,q%2)}A(T.champ&&T.end);if(T.c)A(C.caps.ap>=c0+1&&T.st.ap===C.caps.ap-c0);A.equal(C.trophies.length-tr,T.c&&T.champ===T.me?1:0);A.equal(C.season,s);A(C.day<Cal.from(s+1,1));A(Tour.close(C));A(!C.tour);A.equal(C.season,s+1);A(['week','nat','ucl'].includes(C.stage),C.stage)}else Car.nextSeason(C)}
    else if(C.stage==='week'){const x=Car.next(C),r=Car.sim(C,Car.lineup(C,Car.team(C),true),x.opp,'start');Car.finishWeek(C,r)}else if(C.stage==='event')Car.answer(C,0);else if(C.stage==='nat')Car.skipNat(C);else if(C.stage==='ucl')X.Ucl.finish(C,Car.sim(C,Car.team(C),X.Ucl.opp(C,X.Ucl.mine(C).o.id),'out'));else{Car.decline(C);C.stage='week'}}
  A.deepEqual(got.map(g=>g.join()),['2,eu,2028','4,wc,2030','6,eu,2032','8,wc,2034','10,eu,2036','12,wc,2038']);A(C.tours.length===6);console.log(nat,'ลงเล่น',played,'นัด แชมป์',C.trophies.filter(t=>/โลก|ยูโร \d/.test(t.x)).length)}
console.log('ok tour save max',Math.max(...sz))
