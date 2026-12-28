// ถ้วยยุโรป "ยูโรแชมเปียนส์": 4 อันดับแรกของ 5 ลีกใหญ่ เพลย์ออฟ 8 ทีมเอา 4 แล้วน็อกเอาต์ 16 ทีม   node test/ucl.js
// ชื่อ โลโก้ และเพลงทำขึ้นเองทั้งหมด ไม่เกี่ยวกับการแข่งขันจริง
const UCLN='ยูโรแชมเปียนส์',UCLK=['EN','ES','IT','DE','FR'],UCL_SEQ=['po','r16','qf','sf','f'];
// w = แข่งกลางสัปดาห์หลังนัดลีกที่เท่าไร (สองค่า = เหย้าเยือน), pay = โบนัสเข้ารอบเป็นจำนวนเท่าของค่าเหนื่อย
const UCLR={po:{n:'เพลย์ออฟ',s:'เพลย์ออฟ',w:[2],pay:.3},r16:{n:'รอบ 16 ทีม',s:'16 ทีม',w:[4,5],pay:.5},qf:{n:'รอบ 8 ทีม',s:'8 ทีม',w:[10,11],pay:.8},sf:{n:'รองชนะเลิศ',s:'รองชนะเลิศ',w:[14,15],pay:1.2},f:{n:'ชิงชนะเลิศ',s:'ชิง',w:[17],pay:3}};
const UCL_FEE=.3;
// C.ucl = {s, T: ข้อมูลย่อของ 20 ทีม, by: ทีมที่รอในรอบ 16 ทีม, R: [{k,t:[{a,b,g:[[ประตู a, ประตู b],...],p: ลูกโทษ,w: ผู้ชนะ}]}], leg, ban, st, champ}
// C.uq = {s,l,ids}: 4 อันดับแรกของลีกที่เราเล่นเมื่อฤดูกาลก่อน
const Ucl={
  big:l=>UCLK.includes(l),
  on:C=>!!(C.ucl&&C.ucl.s===C.season),
  cur:C=>C.ucl.R[C.ucl.R.length-1],
  date:(C,k,leg)=>Cal.cup(C.season,UCLR[k].w[leg]),
  // ---------- คัดทีมและจับสลาก ----------
  teams(C,l){return l===Car.land(C)?C.teams:C.world&&C.world[l]?Car.league(C,l):Car.newWorld(C,l,Car.aged(C)).teams},
  top4(C,l){const L=Ucl.teams(C,l),q=C.uq&&C.uq.l===l&&C.uq.s===C.season-1?C.uq.ids.map(i=>L.find(t=>t.id===i)).filter(Boolean):[];
    return q.concat(L.filter(t=>t.div===1&&!q.includes(t)).sort((a,b)=>teamOvr(b)-teamOvr(a))).slice(0,4)},
  brief:(t,l)=>({id:t.id,name:t.name,short:t.short,badge:t.badge||0,kit:t.kit,land:l,o:teamOvr(t),pw:+teamPower(t).toFixed(1)}),
  begin(C){
    const Q=UCLK.map(l=>Ucl.top4(C,l).map(t=>Ucl.brief(t,l))),T={},o=(a,b)=>b.o-a.o;Q.flat().forEach(t=>T[t.id]=t);
    const th=Q.map(q=>q[2]).sort(o),by=Q.flatMap(q=>q.slice(0,2)).concat(th.slice(0,2)).map(t=>t.id),po=th.slice(2).concat(Q.map(q=>q[3])).sort(o).map(t=>t.id);
    C.ucl={s:C.season,T,by,R:[],leg:0,ban:0,st:{ap:0,g:0,a:0},champ:null};Ucl.round(C,'po',Ucl.pair(C,po.slice(0,4),po.slice(4)))},
  // จับคู่โดยเลี่ยงทีมจากประเทศเดียวกันเท่าที่ทำได้
  pair(C,A,B){let best=null,m=99;const T=C.ucl.T;for(let i=0;i<60&&m;i++){const x=(B?B.slice():A.slice()).sort(()=>Math.random()-.5),L=B?A.map((a,j)=>[a,x[j]]):x.slice(0,x.length/2).map((a,j)=>[a,x[x.length/2+j]]),n=L.filter(([a,b])=>T[a].land===T[b].land).length;if(n<m){m=n;best=L}}return best},
  round(C,k,L){const u=C.ucl;u.R.push({k,t:L.map(([a,b])=>({a,b,g:[],p:null,w:null}))});u.leg=0;const M=Ucl.mine(C);
    if(M)News.queue(C,'ucl',Car.team(C).name+' พบ '+M.o.name+' ใน'+UCLN+' '+UCLR[k].n,(k==='f'?'ชิงถ้วยนัดเดียวที่สนามกลาง ':k==='po'?'แข่งนัดเดียว ผู้ชนะเข้ารอบ 16 ทีม ':'แข่งเหย้าเยือน นับสกอร์รวม ')+'วันที่ '+Cal.long(Ucl.date(C,k,0)),'ucl')},
  // ---------- คู่ของเรา ----------
  // {t คู่, k รอบ, leg, home, o ทีมคู่แข่งแบบย่อ, fin, agg:[เรา,เขา] ของนัดแรก}
  mine(C){if(!Ucl.on(C)||C.ucl.champ)return null;const u=C.ucl,R=Ucl.cur(C),t=R.t.find(t=>!t.w&&(t.a===C.club||t.b===C.club));if(!t)return null;const A=t.a===C.club,g=t.g[0];
    return{t,k:R.k,leg:u.leg,A,home:R.k==='f'||(u.leg===0)===A,o:u.T[A?t.b:t.a],fin:R.k==='f',agg:g?[g[A?0:1],g[A?1:0]]:null}},
  inIt:C=>Ucl.on(C)&&!!C.ucl.T[C.club],
  out:C=>Ucl.inIt(C)&&C.ucl.R.some(R=>R.t.some(t=>t.w&&t.w!==C.club&&(t.a===C.club||t.b===C.club))),
  after(C,w){const M=Ucl.mine(C);if(!M||UCLR[M.k].w[M.leg]!==w)return false;C.stage='ucl';return true},
  role(C){const m=C.m,u=C.ucl,M=Ucl.mine(C);if(u.ban>0||m.injTo>Ucl.date(C,M.k,M.leg))return'out';const s=[m.ban,m.injTo];m.ban=m.injTo=0;const r=Car.role(C);[m.ban,m.injTo]=s;return r},
  why:C=>C.ucl.ban>0?'ติดโทษแบนในถ้วยนี้ 1 นัด':Car.injName(C)+' '+Car.backText(C),
  // ทีมเต็มของคู่แข่ง สร้างจากต้นฉบับของลีกแล้วปรับให้เท่าระดับที่บันทึกไว้ เซฟจึงไม่ต้องเก็บนักเตะ
  opp(C,id){const b=C.ucl.T[id],W=C.world&&C.world[b.land],live=C.teams.find(t=>t.id===id)||(W&&W.teams.find(t=>t.id===id));if(live)return clone(live);
    const t=Stars.sync(C,[clone(World.base(b.land).find(t=>t.id===id))],b.land)[0];for(let i=0;i<4;i++){const n=b.o-teamOvr(t);if(n<=0)break;for(const q of t.players){const k=Math.min(n,Math.max(0,92-ovr(q)));STATS.forEach(([s],j)=>{if(WEIGHT[q.pos][j])q.st[s]=clamp(q.st[s]+k,20,96)})}}fixXI(t);return t},
  pw(C,id){const t=C.teams.find(t=>t.id===id);return t?teamPower(t):C.ucl.T[id].pw},
  // ---------- ผลการแข่ง ----------
  // ดวลจุดโทษจำลอง: ข้างละ 5 แล้วต่อทีละคู่ หยุดเมื่อตามไม่ทัน
  pens(){const p=[[],[]],s=i=>p[i].reduce((a,b)=>a+b,0);for(let n=0;n<60;n++){const i=n%2;p[i].push(Math.random()<.76?1:0);const L=j=>Math.max(0,5-p[j].length);if(p[0].length>=5&&p[1].length>=5?p[0].length===p[1].length&&s(0)!==s(1):s(0)>s(1)+L(1)||s(1)>s(0)+L(0))return p}p[0].push(1);p[1].push(0);return p},
  sum:t=>t.g.reduce((a,g)=>[a[0]+g[0],a[1]+g[1]],[0,0]),
  // เล่นหนึ่งเลกของทุกคู่ mine = [เรา,เขา]
  play(C,mine){const u=C.ucl,R=Ucl.cur(C),leg=u.leg,last=leg===UCLR[R.k].w.length-1;
    for(const t of R.t){const me=mine&&(t.a===C.club||t.b===C.club);let g;if(me)g=t.a===C.club?mine:[mine[1],mine[0]];else{const f=R.k==='f'?0:1,x=Ucl.pw(C,t.a),y=Ucl.pw(C,t.b);g=leg===0?simScore(x+f,y):simScore(y+f,x).reverse()}
      t.g.push([g[0],g[1]]);if(last){const s=Ucl.sum(t);let d=s[0]-s[1];if(!d){t.p=Ucl.pens();d=t.p[0].reduce((a,b)=>a+b,0)-t.p[1].reduce((a,b)=>a+b,0)}t.w=d>0?t.a:t.b}}
    if(!last)return void u.leg++;const w=R.t.map(t=>t.w),i=UCL_SEQ.indexOf(R.k);
    if(R.k==='f'){u.champ=w[0];if(w[0]!==C.club)News.queue(C,'ucl',u.T[w[0]].name+' คว้าแชมป์'+UCLN,'ชนะ '+u.T[R.t[0].a===w[0]?R.t[0].b:R.t[0].a].name+' ในนัดชิงชนะเลิศ ฤดูกาล '+Cal.sName(C.season),'ucl|cup',1);return}
    if(R.k!=='po')return Ucl.round(C,UCL_SEQ[i+1],Ucl.pair(C,w));
    // รอบ 16 ทีม: 12 ทีมที่รอกับ 4 ผู้ชนะเพลย์ออฟ ทีมจากเพลย์ออฟไม่เจอกันเอง
    const by=u.by.slice().sort(()=>Math.random()-.5),L=Ucl.pair(C,w,by.slice(0,4)).concat(Ucl.pair(C,by.slice(4)));Ucl.round(C,'r16',L)},
  // คู่ที่ไม่มีเราเดินไปตามปฏิทิน
  sync(C){let n=0;while(Ucl.on(C)&&!C.ucl.champ&&C.stage!=='ucl'&&Ucl.date(C,Ucl.cur(C).k,C.ucl.leg)<=C.day&&n++<12)Ucl.play(C)},
  // จบนัดของเรา r แบบเดียวกับ finishWeek คืน r.u สำหรับหน้าผล
  finish(C,r,rest){
    const u=C.ucl,m=C.m,M=Ucl.mine(C),d=Ucl.date(C,M.k,M.leg),me=Car.team(C).name,ban=m.ban,had=u.ban,sc=r.gf+'-'+r.ga;
    C.stage='week';Ucl.play(C,[r.gf,r.ga]);Car.goDay(C,d);(C.res=C.res||[]).push({d:C.day,o:M.o.name,h:M.home?1:0,f:r.gf,a:r.ga,u:1});
    if(r.me){const R=r.me,H=C.uh=C.uh||{ap:0,g:0,a:0,w:0};for(const o of[u.st,H,C.tot]){o.ap++;o.g+=R.g;o.a+=R.a}for(const k of['tk','sv','pc'])C.tot[k]=(C.tot[k]||0)+(R[k]||0);Eco.earn(C,'ucl',m.wage*UCL_FEE)}
    Car.gain(C,r);m.ban=ban;u.ban=r.red?1:had?0:u.ban;if(rest)Car.fx(C,{energy:8,trust:-3});Car.checkTraits(C);
    const t=M.t,done=!!t.w,adv=t.w===C.club,champ=done&&adv&&M.fin,s=Ucl.sum(t),agg=M.A?s:[s[1],s[0]],p=t.p&&(M.A?t.p:[t.p[1],t.p[0]]),ps=p&&p.map(x=>x.reduce((a,b)=>a+b,0)),fee=done&&adv?Eco.earn(C,'ucl',m.wage*UCLR[M.k].pay):0;
    r.u={k:M.k,fin:M.fin,o:M.o,done,adv,champ,agg,p,ps,fee,two:t.g.length>1};
    Car.fx(C,{fame:champ?14:done&&adv?3:r.gf>r.ga?1.5:0,morale:champ?20:done?adv?8:-8:0});if(done&&adv)Car.lvXp(C,champ?60:15);
    if(champ){C.trophies.push({s:C.season,x:'แชมป์'+UCLN});if(C.uh)C.uh.w++;else C.uh={ap:0,g:0,a:0,w:1}}
    const x=UCLN+' '+UCLR[M.k].n+' '+me+' '+sc+' '+M.o.name+(ps?' จุดโทษ '+ps.join('-'):'');Car.say(C,x);
    const hero=r.me&&r.me.g?Car.me(C).name+' ยิง '+r.me.g+' ประตู ':'',pen=ps?' หลังดวลจุดโทษ '+ps.join('-'):'';
    News.queue(C,'ucl',champ?me+' คว้าแชมป์'+UCLN+'!':done?adv?me+' ผ่านเข้ารอบต่อไปใน'+UCLN:me+(M.fin?' ได้รองแชมป์':' ตกรอบ')+UCLN:me+(r.gf>r.ga?' ชนะ ':r.gf<r.ga?' แพ้ ':' เสมอ ')+M.o.name+' '+sc+' ใน'+UCLN,hero+(r.u.two?'สกอร์รวม '+agg.join('-'):'ผลการแข่งขัน '+sc)+' กับ '+M.o.name+pen,champ?'cup':'ucl|'+(r.gf>r.ga?'w':r.gf<r.ga?'l':'d'));
    Car.goDay(C,C.day+1);return r},
  // แข่งด่วน: ได้เฉพาะสองทีมจาก 5 ลีกใหญ่
  quickOk:(a,b)=>[a,b].every(t=>t.div&&Ucl.big(World.landOf(t.id)))
};
