// ฟุตบอลโลกและยูโรของทีมชาติ: แบ่งกลุ่มแล้วน็อกเอาต์นัดเดียว   node test/tour.js
// ใช้ชื่อทั่วไป ถ้วยและลายทำขึ้นเอง ไม่เกี่ยวกับการแข่งขันจริง
const TOURS={wc:{n:'ฟุตบอลโลก',size:32,seq:['g1','g2','g3','r16','qf','sf','f'],fame:20,xp:100},eu:{n:'ยูโร',size:16,seq:['g1','g2','g3','qf','sf','f'],fame:14,xp:70}};
const TOUR_R={g1:['แบ่งกลุ่ม นัดที่ 1',0],g2:['แบ่งกลุ่ม นัดที่ 2',5],g3:['แบ่งกลุ่ม นัดที่ 3',10],r16:['รอบ 16 ทีม',17],qf:['รอบ 8 ทีม',22],sf:['รองชนะเลิศ',27],f:['ชิงชนะเลิศ',32]};
const TOUR_EU=['FR','EN','DE','ES','IT','PT','NL','TR','NO','PL','GE','BE','HU','SC','HR','SI','RS','CH','SE'],TOUR_AS=['TH','JP','KR','VN','ID','MY','AU','SA','QA','UZ'];
const TOUR_P=[[[0,1],[2,3]],[[0,2],[3,1]],[[3,0],[1,2]]];
// ชาติที่ไม่มีลีกในเกมยืมคลังชื่อของประเทศที่ใช้ภาษาใกล้กัน
const TOUR_NM={PT:'BR',AR:'ES',CO:'ES',UY:'ES',EC:'ES',BE:'FR',CM:'FR',MA:'FR',CH:'DE',NL:'DE',NO:'DE',SE:'DE',SC:'EN',AU:'EN',NG:'EN',GH:'EN',CA:'US',EG:'SA',QA:'SA',UZ:'TR',GE:'TR',HU:'DE',PL:'DE',HR:'IT',SI:'IT',RS:'TR'};
// T = {k,y ปีที่แข่ง, me ชาติของเรา, c ติดทีม, quit, ban, pw:{ชาติ:ความแกร่ง}, G:[[4 ชาติ]], S:[[ผลของกลุ่ม [i,j,ประตู i,ประตู j]]], i รอบที่, R:[{k,t:[{a,b,g,p,w}]}], sc ดาวซัลโว, st สถิติเรา, champ}
const Tour={
  mem:new WeakMap(),
  // ฤดูกาลที่ 2 จบปี 2028 = ยูโร ฤดูกาลที่ 4 จบปี 2030 = ฟุตบอลโลก แล้วสลับกันไป
  kind:s=>s>0&&s%2===0?(s%4===0?'wc':'eu'):null,
  can:(k,c)=>k==='wc'||TOUR_EU.includes(c),
  name:T=>TOURS[T.k].n+' '+T.y,
  cur:T=>TOURS[T.k].seq[T.i],
  date:(T,k=Tour.cur(T))=>Cal.of(T.y,6,11)+TOUR_R[k][1],
  group:T=>Tour.cur(T)[0]==='g',
  // ---------- ทีมชาติ ----------
  // สร้างจากรหัสชาติกับปี ได้คนเดิมทุกครั้ง เซฟจึงไม่ต้องเก็บนักเตะ
  build(c,y,C){const N=natRow(c),r=seeded(hash('tour'+c+y)),t=genTeam('tn_'+c,['ทีมชาติ'+N[1],c,N[3],N[4],'sleeves'],0,N[2],r),k=LEAGUES[c]?c:TOUR_NM[c];
    t.players.forEach(q=>{q.nat=c;if(k)q.name=World.name(k,r)});Stars.nation(C&&C.teams?C:{teams:[],season:1,s0:0,sx:{}},t,c);autoXI(t);t.style=coachOf(t).style;return t},
  team(T,c,C){if(C&&Tour.inSquad(T)&&c===T.me)return Car.natTeam(C);let M=Tour.mem.get(T);if(!M)Tour.mem.set(T,M={});return M[c]||(M[c]=Tour.build(c,T.y,C))},
  inSquad:T=>!!(T.c&&!T.quit),
  // ---------- คัดชาติและจับกลุ่ม ----------
  create(k,y,{C=null,me=null,called=0}={}){
    const X=TOURS[k],L=NATS.map(n=>n[0]).filter(c=>Tour.can(k,c)),T={k,y,me:me&&Tour.can(k,me)?me:null,c:0,quit:0,ban:0,pw:{},G:[],S:[],i:0,R:[],sc:{},st:{ap:0,g:0,a:0},champ:null};T.c=T.me&&called?1:0;
    const pick1=[...L].map(c=>[c,c===T.me?1e9:natRow(c)[2]/5-Math.log(-Math.log(Math.random()*.998+.001))]).sort((a,b)=>b[1]-a[1]).slice(0,X.size).map(x=>x[0]);
    for(const c of pick1)T.pw[c]=+teamPower(Tour.team(T,c,C)).toFixed(1);
    const S=pick1.sort((a,b)=>T.pw[b]-T.pw[a]),n=X.size/4,zone=c=>TOUR_EU.includes(c)?'e':TOUR_AS.includes(c)?'a':'o';let best=null,bv=1e9;
    for(let t=0;t<60&&bv;t++){const G=Array.from({length:n},()=>[]);for(let q=0;q<4;q++)S.slice(q*n,q*n+n).sort(()=>Math.random()-.5).forEach((c,i)=>G[i].push(c));
      const v=k==='eu'?0:G.reduce((s,g)=>{const m={};g.forEach(c=>m[zone(c)]=(m[zone(c)]||0)+1);return s+Math.max(0,(m.e||0)-2)+Math.max(0,(m.a||0)-1)+Math.max(0,(m.o||0)-2)},0);if(v<bv){bv=v;best=G}}
    T.G=best.map(g=>g.sort(()=>Math.random()-.5));T.S=T.G.map(()=>[]);return T},
  // ---------- ตารางและคู่แข่งขัน ----------
  table(T,g){
    const M=T.S[g],row=c=>({c,p:0,w:0,d:0,l:0,f:0,a:0,pts:0}),add=(R,L)=>{for(const[i,j,x,y]of L){const A=R[i],B=R[j];if(!A||!B)continue;A.p++;B.p++;A.f+=x;A.a+=y;B.f+=y;B.a+=x;if(x>y){A.w++;B.l++;A.pts+=3}else if(x<y){B.w++;A.l++;B.pts+=3}else{A.d++;B.d++;A.pts++;B.pts++}}return R};
    const R=add(T.G[g].map(row),M),key=r=>[r.pts,r.f-r.a,r.f],cmp=(a,b)=>{const x=key(a),y=key(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return y[i]-x[i];return 0};
    const lot=c=>hash('lot'+T.y+c);return R.sort((a,b)=>{const c=cmp(a,b);if(c)return c;const tie=R.filter(r=>!cmp(r,a)).map(r=>T.G[g].indexOf(r.c)),H=add(T.G[g].map((q,i)=>tie.includes(i)?row(q):null),M),f=r=>H[T.G[g].indexOf(r.c)];return cmp(f(a),f(b))||lot(a.c)-lot(b.c)})},
  // คู่ของรอบปัจจุบัน [{a,b,gr กลุ่ม}]
  games(T){if(T.champ)return[];const k=Tour.cur(T);return Tour.group(T)?T.G.flatMap((G,g)=>TOUR_P[T.i].map(([i,j])=>({a:G[i],b:G[j],gr:g,i,j}))):T.R[T.R.length-1].t.map(t=>({a:t.a,b:t.b,t}))},
  // คู่ของเราในรอบนี้ {a,b,A เราอยู่ฝั่งแรก,o คู่แข่ง,k,fin}
  mine(T){if(!T.me)return null;const q=Tour.games(T).find(q=>q.a===T.me||q.b===T.me);return q?{...q,A:q.a===T.me,o:q.a===T.me?q.b:q.a,k:Tour.cur(T),fin:Tour.cur(T)==='f'}:null},
  out:T=>!!T.me&&!Tour.mine(T)&&T.champ!==T.me,
  // ---------- ผลการแข่ง ----------
  goals(T,c,n,C,me){const t=Tour.team(T,c,C),X={scorers:T.sc};let k=n;if(me){const g=Math.min(n,me.g);if(g)Car.score(X,byId(t,C.meId),t,g,0);k-=g}Car.assign(X,t,k,me?C.meId:null)},
  // เล่นหนึ่งรอบ mine = {gf,ga,me,goals} ของเรา คืนผลคู่ของเรา
  play(T,C,mine){
    const M=Tour.mine(T),k=Tour.cur(T),win=[];let res=null;
    for(const q of Tour.games(T)){const our=M&&q.a===M.a,x=our&&mine;let g;
      if(x)g=M.A?[x.gf,x.ga]:[x.ga,x.gf];else g=simScore(T.pw[q.a],T.pw[q.b]).slice();
      [q.a,q.b].forEach((c,i)=>{const L=x&&x.goals?x.goals.filter(o=>o.t===(M.A===(i===0)?0:1)):null;if(L){const t=Tour.team(T,c,C);for(const o of L){const p=byId(t,o.id);if(p&&o.g)Car.score({scorers:T.sc},p,t,o.g,o.a)}}else Tour.goals(T,c,g[i],C,x&&x.me&&c===T.me?x.me:null)});
      if(q.t){q.t.g=g;let d=g[0]-g[1];if(!d){q.t.p=Ucl.pens();d=q.t.p[0].reduce((a,b)=>a+b,0)-q.t.p[1].reduce((a,b)=>a+b,0)}q.t.w=d>0?q.a:q.b;win.push(q.t.w)}else T.S[q.gr].push([q.i,q.j,g[0],g[1]]);
      if(our){const p=q.t&&q.t.p?(M.A?q.t.p:[q.t.p[1],q.t.p[0]]):null;res={k,o:M.o,f:M.A?g[0]:g[1],a:M.A?g[1]:g[0],p,ps:p&&p.map(l=>l.reduce((a,b)=>a+b,0)),w:q.t?q.t.w===T.me:null,fin:k==='f'}}}
    for(const id in T.sc)if(!T.sc[id].g)delete T.sc[id];
    if(k==='f')T.champ=win[0];
    else{T.i++;if(k==='g3')Tour.draw(T);else if(k[0]!=='g')Tour.next(T,win)}
    if(res){res.champ=T.champ===T.me;res.adv=k==='g3'?!!Tour.mine(T):res.w;res.done=k==='g3'||k[0]!=='g'}return res},
  next(T,L){const t=[];for(let i=0;i<L.length;i+=2)t.push({a:L[i],b:L[i+1],g:null,p:null,w:null});T.R.push({k:Tour.cur(T),t})},
  // แชมป์กลุ่มพบรองแชมป์กลุ่มข้างเคียง สองทีมจากกลุ่มเดียวกันอยู่คนละสาย
  draw(T){const Q=T.G.map((g,i)=>Tour.table(T,i).slice(0,2).map(r=>r.c)),A=[],B=[];for(let i=0;i<Q.length;i+=2){A.push(Q[i][0],Q[i+1][1]);B.push(Q[i+1][0],Q[i][1])}Tour.next(T,A.concat(B))},
  rest(T,C){while(!T.champ)Tour.play(T,C)},
  final(T){const t=T.champ&&T.R[T.R.length-1].t[0],w=t&&t.w===t.a;return t?{ch:t.w,ru:w?t.b:t.a,g:w?t.g:[t.g[1],t.g[0]],p:t.p?(w?t.p:[t.p[1],t.p[0]]).map(l=>l.reduce((a,b)=>a+b,0)):null}:null},
  top:(T,n=10)=>Object.entries(T.sc).map(([id,s])=>({id,...s})).sort((a,b)=>b.g-a.g||b.a-a.a).slice(0,n),
  // ผลของเราแบบสั้น
  got(T){if(!T.me)return'';if(T.champ===T.me)return'แชมป์';const R=T.R.filter(r=>r.t.some(t=>t.a===T.me||t.b===T.me)).pop();return R?R.k==='f'?'รองแชมป์':TOUR_R[R.k][0]:'รอบแบ่งกลุ่ม'},
  // เก็บย่อลงประวัติ C.tours
  log(C,T){const f=Tour.final(T),s=Tour.top(T,1)[0];if(!f)return;C.tours=(C.tours||[]).filter(x=>x.y!==T.y);C.tours.push({k:T.k,y:T.y,ch:f.ch,ru:f.ru,g:f.g,p:f.p,top:s?[s.n,s.t,s.g]:null,me:Tour.inSquad(T)?Tour.got(T):''})},
  last:(C,k)=>(C.tours||[]).filter(x=>x.k===k).pop()||null,
  // ---------- โหมดอาชีพ: หลังจบฤดูกาล ก่อนเปิดฤดูกาลใหม่ ----------
  call:(C,d)=>C.m.injTo<=d&&ovr(Car.me(C))>=Math.max(70,Car.nation(C)[2]-10)&&C.m.fame>=22,
  begin(C){const k=Tour.kind(C.season);if(!k||C.stage!=='season'||C.bye===C.season)return false;const y=Cal.year(C.season)+1,N=Car.nation(C),d=Cal.of(y,6,11),T=Tour.create(k,y,{C,me:N[0],called:Tour.call(C,d)});
    C.tour=T;C.stage='tour';C.m.energy=95;C.m.ban=0;Car.goDay(C,d-7);if(T.c){Car.say(C,'ติด'+Car.natName(C)+'ไป'+Tour.name(T));News.queue(C,'nat',Car.me(C).name+' ติด'+Car.natName(C)+'ชุดลุย'+Tour.name(T),'','nat')}return true},
  // start | out | none (ไม่ได้อยู่ในทีม)
  role(C){const T=C.tour;return!Tour.inSquad(T)||!Tour.mine(T)?'none':T.ban>0||C.m.injTo>Tour.date(T)?'out':'start'},
  quit(C){const T=C.tour;if(!Tour.inSquad(T))return;T.quit=1;T.pw[T.me]=+teamPower(Tour.team(T,T.me,C)).toFixed(1);Car.fx(C,{fame:-8});Car.say(C,'ถอนตัวจาก'+Car.natName(C)+'ใน'+Tour.name(T))},
  // เดินรอบที่เราไม่ได้ลงเล่น all = จนจบรายการ
  watch(C,all){const T=C.tour;do{const d=Tour.date(T),M=Tour.inSquad(T)&&Tour.mine(T);if(M)Tour.finish(C,Car.sim(C,Tour.team(T,T.me,C),Tour.team(T,M.o,C),'out'));else{Tour.play(T,C);Car.goDay(C,d)}}while(all&&!T.champ&&!(Tour.role(C)==='start'));if(T.champ&&!T.end)Tour.over(C)},
  finish(C,r){
    const T=C.tour,M=Tour.mine(T),d=Tour.date(T),m=C.m,X=TOURS[T.k],me=Car.natName(C),o='ทีมชาติ'+natRow(M.o)[1],ban=m.ban,had=T.ban;Car.goDay(C,d);const u=r.t=Tour.play(T,C,r);(C.res=C.res||[]).push({d,o:natRow(M.o)[1],h:1,f:r.gf,a:r.ga,n:1});
    if(r.me){C.caps.ap++;C.caps.g+=r.me.g;T.st.ap++;T.st.g+=r.me.g;T.st.a+=r.me.a;Eco.earn(C,'nat',m.wage*.5)}
    Car.gain(C,r);m.ban=ban;T.ban=r.red?1:had?0:T.ban;Car.fx(C,{fame:(r.me?3:0)+(r.gf>r.ga||u.w?3:0)+(u.champ?X.fame:0),morale:u.champ?25:u.done?u.adv?8:-8:2,energy:14});if(u.done&&u.adv)Car.lvXp(C,u.champ?X.xp:15);
    if(u.champ)C.trophies.push({s:C.season,x:'แชมป์'+Tour.name(T)});
    const sc=r.gf+'-'+r.ga+(u.ps?' จุดโทษ '+u.ps.join('-'):'');Car.say(C,Tour.name(T)+' '+TOUR_R[u.k][0]+' '+me+' '+sc+' '+o);if(T.champ)Tour.over(C);return r},
  over(C){const T=C.tour,f=Tour.final(T);if(T.end)return;T.end=1;Tour.log(C,T);C.nq=[];News.queue(C,'nat',(f.ch===T.me&&Tour.inSquad(T)?Car.me(C).name+' พา':'')+'ทีมชาติ'+natRow(f.ch)[1]+' คว้าแชมป์'+Tour.name(T),'ชนะทีมชาติ'+natRow(f.ru)[1]+' '+f.g.join('-')+(f.p?' จุดโทษ '+f.p.join('-'):'')+' ในนัดชิงชนะเลิศ',f.ch===T.me?'cup':'nat')},
  close(C){if(C.stage!=='tour'||!C.tour.champ)return false;delete C.tour;Car.nextSeason(C);return true},
  // ---------- โหมดผู้จัดการ: จำลองทั้งรายการ ดูผลอย่างเดียว ----------
  auto(C){const k=Tour.kind(C.season);if(!k)return null;const T=Tour.create(k,Cal.year(C.season)+1,{C});Tour.rest(T,C);Tour.log(C,T);C.tour=T;const f=Tour.final(T),s=Tour.top(T,1)[0];
    Mgr.say(C,'ทีมชาติ'+natRow(f.ch)[1]+' คว้าแชมป์'+Tour.name(T),'ชนะทีมชาติ'+natRow(f.ru)[1]+' '+f.g.join('-')+(f.p?' จุดโทษ '+f.p.join('-'):'')+(s?' ดาวซัลโว '+s.n+' '+s.g+' ประตู':''),'nat');return T}
};
