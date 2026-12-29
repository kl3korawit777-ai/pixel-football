// หน้าจอฟุตบอลโลกและยูโร ใช้ทั้งโหมดอาชีพ (C.tour) เมนูทัวร์นาเมนต์ (S.main.tour) และผลในโหมดผู้จัดการ
const nn=c=>natRow(c)[1],nf=c=>`${flagImg(c)} ${nn(c)}`;
// โลโก้ทำเอง: ตราวงกลมหรือตราเพชรกับถ้วยของรายการ
function tourLogo(k,s=2){const L=CUPS[k],V=TOUR_LOOK[k],R=[];const at=(x,y,c)=>R.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`);
  for(let y=0;y<18;y++)for(let x=0;x<17;x++){const dx=Math.abs(x-8),dy=Math.abs(y-8.5),d=k==='wc'?Math.hypot(dx,dy):dx*.9+dy*.62;if(d<=8.4)at(x,y,d>7.2?V.line:V.base)}
  L.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=='.')at(x+4,y+4,v==='2'?'#ffffff':k==='wc'?'#ffd23c':'#e6ecf7')}));
  return`<svg class="ulg" width="${17*s*2}" height="${18*s*2}" viewBox="0 0 17 18" shape-rendering="crispEdges" aria-hidden="true">${R.join('')}</svg>`}
const TUI={
  tie(T,t,tag=''){const row=(c,i)=>`<div class="${t.w===c?'win':t.w?'los':''}"><span>${nf(c)}</span>${t.g?`<b>${+t.g[i]}${t.p?` (${t.p[i].reduce((a,b)=>a+b,0)})`:''}</b>`:''}</div>`;return`<div class="tie ${T.me===t.a||T.me===t.b?'on':''}">${tag}${row(t.a,0)}${row(t.b,1)}</div>`},
  groups(T){return`<div class="grps">${T.G.map((G,g)=>`<div class="grp ${G.includes(T.me)?'on':''}"><h3>กลุ่ม ${'ABCDEFGH'[g]}</h3><table><tr><th>ทีม</th><th>แข่ง</th><th>+/-</th><th>แต้ม</th></tr>${Tour.table(T,g).map((r,i)=>`<tr class="${r.c===T.me?'on ':''}${i<2?'adv':''}"><td>${nf(r.c)}</td><td>${r.p}</td><td>${r.f-r.a>0?'+':''}${r.f-r.a}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table>${T.S[g].map(([i,j,x,y])=>`<p class="mut">${nn(G[i])} ${+x}-${+y} ${nn(G[j])}</p>`).join('')}</div>`).join('')}</div><p class="mut">สองอันดับแรกของแต่ละกลุ่มเข้ารอบ แต้มเท่ากันดูผลต่างประตู ประตูได้ แล้วผลที่เจอกัน</p>`},
  ko(T,key){if(!T.R.length)return'<p>สายการแข่งจะออกเมื่อจบรอบแบ่งกลุ่ม</p>';const[k,seg]=subOf(key+T.R.length,T.R.map(r=>[r.k,TOUR_R[r.k][0]]),T.R[T.R.length-1].k),r=T.R.find(r=>r.k===k);return`${seg}<p class="mut">${Cal.long(Tour.date(T,k))} แข่งนัดเดียว เสมอกันตัดสินด้วยจุดโทษ</p><div class="ties">${r.t.map(t=>TUI.tie(T,t)).join('')}</div>`},
  top(T){const L=Tour.top(T);return L.length?`<table><tr><th>#</th><th>นักเตะ</th><th>ทีม</th><th>ประตู</th></tr>${L.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.n)}</td><td>${flagImg(NATS.some(n=>n[0]===s.t)?s.t:'TH')}</td><td><b>${+s.g}</b></td></tr>`).join('')}</table>`:'<p>ยังไม่มีใครยิงประตู</p>'},
  champ(T){const f=Tour.final(T),s=Tour.top(T,1)[0];return f?`<div class="uh win t-${T.k}">${tourLogo(T.k)}<div><span>แชมป์${Tour.name(T)}</span><h2>${nf(f.ch)}</h2><span>ชนะ ${nn(f.ru)} ${f.g.join('-')}${f.p?' จุดโทษ '+f.p.join('-'):''}</span></div></div>${s?`<p>ดาวซัลโว <b>${esc(s.n)}</b> ${flagImg(NATS.some(n=>n[0]===s.t)?s.t:'TH')} ${+s.g} ประตู</p>`:''}`:''},
  past(C){const L=(C.tours||[]).slice().reverse();return L.length?`<div class="log">${L.map(x=>`<p><b>${TOURS[x.k]?TOURS[x.k].n:''} ${+x.y}</b><br>แชมป์ ${nf(x.ch)} ชนะ ${nn(x.ru)} ${x.g.map(Number).join('-')}${x.p?' จุดโทษ '+x.p.map(Number).join('-'):''}${x.top?`<br>ดาวซัลโว ${esc(x.top[0])} ${+x.top[2]} ประตู`:''}${x.me?`<br>ผลงานของคุณ: ${esc(x.me)}`:''}</p>`).join('')}</div>`:'<p>ยังไม่มีรายการที่จบแล้ว ยูโรครั้งแรกแข่งปี 2028 ฟุตบอลโลกปี 2030</p>'},
  res(T,u){return`<div class="note"><b>${u.ps?'จุดโทษ '+u.ps.join('-')+' ':''}${u.champ?'แชมป์'+Tour.name(T)+'!':!u.done?TOUR_R[u.k][0]:u.adv?'ผ่านเข้ารอบต่อไป':u.fin?'ได้รองแชมป์':'ตกรอบ'}</b>${u.p?penRow(nn(T.me),u.p[0])+penRow(nn(u.o),u.p[1]):''}</div>`},
  // หน้ารวมของรายการ C = null เมื่อเล่นจากเมนูทัวร์นาเมนต์
  view(T,C,back,top=''){
    const I=[['now',T.champ?'แชมป์':'นัดต่อไป'],['grp','กลุ่ม'],['ko','สายการแข่ง'],['top','ดาวซัลโว'],...(C?[['past','แชมป์ที่ผ่านมา']]:[])],cur=secOf(I),M=Tour.mine(T),ro=C?Tour.role(C):M?'start':'none',B=(n,k,c='')=>btn(n,'tour:'+k,c);let foot;
    if(T.champ)foot=C?B('เริ่มฤดูกาลใหม่','end','go'):B('เริ่มรายการใหม่','new','go');
    else if(ro==='start')foot=(C?B('ถอนตัว','quit'):'')+B('จำลองผล','sim')+B('ลงแข่ง','play','go');
    else foot=(ro==='out'?'':B('จำลองจนจบ','all'))+B(ro==='out'?'ดูผลการแข่ง':'เล่นรอบนี้ให้จบ','next','go');
    const now=()=>{if(T.champ)return TUI.champ(T)+(T.me?`<p>${C&&!Tour.inSquad(T)?nn(T.me):'ทีมของคุณ'}: <b>${Tour.got(T)}</b></p>`:'')+(T.st.ap?kv([[+T.st.ap,'นัด'],[+T.st.g,'ประตู'],[+T.st.a,'แอสซิสต์']]):'');
      const why=!C?T.me&&Tour.out(T)?'ทีมของคุณตกรอบแล้ว ดูผลที่เหลือต่อได้':'':!T.me?`${Car.natName(C)}ไม่ได้อยู่ทวีปยุโรป จึงไม่มีสิทธิ์แข่งยูโร ดูผลการแข่งได้`:T.quit?'คุณถอนตัวจากทีมชาติแล้ว':!T.c?`คุณไม่ได้ติดทีมชุดนี้ ต้องมี OVR อย่างน้อย ${Math.max(70,Car.nation(C)[2]-10)} ชื่อเสียง 22 และไม่บาดเจ็บ`:Tour.out(T)?'ทีมของคุณตกรอบแล้ว':ro==='out'?T.ban>0?'คุณติดโทษแบน 1 นัด':'คุณบาดเจ็บ ลงนัดนี้ไม่ได้':'',k=Tour.cur(T),old=C&&Tour.last(C,T.k);
      return`${why?`<p class="note">${why}</p>`:''}<div class="ucl t-${T.k}"><div class="uh">${tourLogo(T.k)}<div><b>${Tour.name(T)}</b><h2>${TOUR_R[k][0]}</h2><span>${Cal.full(Tour.date(T))}</span></div></div>${M?`<div class="vs">${[M.a,M.b].map((c,i)=>`${i?'<span class="big">VS</span>':''}<div><img class="nfl" src="${flagURL(c)}" alt=""><b>${nn(c)}</b>${ovrTag(Math.round(T.pw[c]))}</div>`).join('')}</div>`:''}</div>${old?`<p>แชมป์เก่า ${nf(old.ch)} ปี ${+old.y}</p>`:''}<h2>คู่ในรอบนี้</h2><div class="ties">${Tour.games(T).map(q=>TUI.tie(T,q)).join('')}</div>`};
    const V={now,grp:()=>TUI.groups(T),ko:()=>TUI.ko(T,'tko'),top:()=>TUI.top(T),past:()=>TUI.past(C)};
    return shell({title:Tour.name(T),back,items:I,cur,x:top,body:V[cur](),foot:`<span class="g"></span>${foot}`,...(C&&T.c?{side:{p:Car.me(C),kit:{c1:Car.nation(C)[3],c2:Car.nation(C)[4],pat:'sleeves',short:Car.nation(C)[4],sock:Car.nation(C)[3]}}}:{})})},
  // แท็บสรุปในโหมดผู้จัดการ
  brief(C){const T=C.tour;if(!T||!T.champ)return TUI.past(C);const[s,seg]=subOf('mtour',[['ch','แชมป์'],['ko','สายการแข่ง'],['grp','กลุ่ม'],['top','ดาวซัลโว'],['past','ที่ผ่านมา']]);return seg+(s==='ko'?TUI.ko(T,'mko'):s==='grp'?TUI.groups(T):s==='top'?TUI.top(T):s==='past'?TUI.past(C):TUI.champ(T))}
};
SCR.tour=C=>TUI.view(C.tour,C,'go:slots');
SCR.tours=()=>{
  const T=S.main.tour;if(T&&TOURS[T.k]&&Array.isArray(T.G)&&!UI.a.fresh)return TUI.view(T,null,'home',btn('เริ่มใหม่','tour:new','sm'));
  const I=[['wc','ฟุตบอลโลก'],['eu','ยูโร']],k=secOf(I),X=TOURS[k],L=NATS.filter(n=>Tour.can(k,n[0])).sort((a,b)=>b[2]-a[2]);
  return shell({title:'ทัวร์นาเมนต์',items:I,cur:k,body:`<div class="uh win t-${k}">${tourLogo(k)}<div><h2>${X.n}</h2><span>${X.size} ทีม แบ่งกลุ่มแล้วน็อกเอาต์ บังคับทั้งทีม</span></div></div><h2>เลือกทีมชาติของคุณ</h2><div class="opts">${L.map(n=>btn(`${nf(n[0])}<small>ระดับ ${n[2]}</small>`,'tour:pick:'+n[0])).join('')}</div>`,foot:T&&UI.a.fresh?`<span class="g"></span>${btn('กลับไปรายการเดิม','tour:keep')}`:''})};
// คัตซีนชูถ้วยเมื่อจำลองผลแล้วได้แชมป์
function cupCut(a,b,venue,star,after){const m=new Match({teams:[a,b],mins:6,on(){}});m.venue=venue;m.star=star&&m.pl.find(p=>p.ref.id===star)||m.cap[0];G={kind:'cup',m,side:0};paused=false;Inp.reset();Draw.key='';closeModal();document.body.classList.remove('home');document.body.classList.add('playing');Draw.resize(cv);Snd.start();playScene('cup',()=>{stopMatch();after()})}
function tourMatch(play){
  const C=UI.scr==='tours'?null:C_(),T=C?C.tour:S.main.tour,M=Tour.mine(T),a=clone(Tour.team(T,T.me,C)),b=clone(Tour.team(T,M.o,C)),venue=Venue.tour(T),R=TOUR_R[M.k][0];UI.msg='';
  if(play){const s=M.A?0:1;return startMatch({kind:'tour',free:!C,side:s,venue,T,title:Tour.name(T),ucl:{tk:T.k,n:Tour.name(T),rn:R,fin:M.fin,sub:M.fin?'นัดเดียวหาแชมป์':Tour.group(T)?'เก็บแต้มเข้ารอบ':'แพ้คัดออก'},opt:{teams:s?[b,a]:[a,b],human:s,...(C?{lock:C.meId,hurtK:Car.hurtK(C),trust:C.m.trust}:{})}})}
  let gf,ga,u,x='';if(C){const r=Car.sim(C,a,b,'start');Tour.finish(C,r);saveC();({gf,ga}=r);u=r.t;x=`<br>ฟอร์มของคุณ ${r.me.rate.toFixed(1)}, ${r.me.g} ประตู ${r.me.a} แอสซิสต์${r.hurtText?'<br>'+r.hurtText:''}${fresh()}`}else{[gf,ga]=simScore(T.pw[T.me],T.pw[M.o]);u=Tour.play(T,null,{gf,ga});saveMain()}
  const f=()=>{render();toast(`<b class="big">${gf}-${ga}</b><br>${esc(a.name)} พบ ${esc(b.name)}${x}${TUI.res(T,u)}`)};u.champ?cupCut(a,b,venue,C&&C.meId,f):f()}
// จบนัดที่เล่นเองจากเมนูทัวร์นาเมนต์
function tourEnd(g){const m=g.m,s=g.side,T=g.T,u=Tour.play(T,null,{gf:m.score[s],ga:m.score[1-s],goals:m.all.filter(p=>p.s.g||p.s.a).map(p=>({id:p.ref.id,t:p.t===s?0:1,g:p.s.g,a:p.s.a}))});saveMain();return{champ:u.champ,html:TUI.res(T,u)}}
DO.tour=(k,v)=>{
  const C=UI.scr==='tours'?null:C_(),T=C?C.tour:S.main.tour,sv=()=>{C?saveC():saveMain();rr()};
  if(!C){if(k==='pick'){const w=UI.a.tab==='eu'?'eu':'wc';if(!Tour.can(w,v))return;S.main.tour=Tour.create(w,w==='wc'?2030:2028,{me:v,called:1});UI.a={};return sv()}
    if(k==='keep'){UI.a={};return rr()}if(k==='new'){const f=()=>{UI.a={fresh:1};rr()};return T&&!T.champ?ask('เลือกรายการใหม่? รายการเดิมจะหายเมื่อเลือกทีมชาติ','เลือกใหม่',f):f()}}
  if(!T)return;const M=!T.champ&&Tour.mine(T);
  if(k==='play'||k==='sim')return M&&(!C||Tour.role(C)==='start')?tourMatch(k==='play'):undefined;
  if(k==='end'&&C){if(Tour.close(C)){UI.msg='';UI.a={};saveC();rr()}return}
  if(k==='quit'&&C)return ask('ถอนตัวจากทีมชาติ? ชื่อเสียง -8 และกลับเข้าทีมในรายการนี้ไม่ได้','ถอนตัว',()=>{Tour.quit(C);sv()});
  if(k==='next'||k==='all'){if(T.champ||(C?Tour.role(C)==='start':M))return;if(C)Tour.watch(C,k==='all');else if(k==='all')Tour.rest(T,null);else Tour.play(T,null);sv()}};
