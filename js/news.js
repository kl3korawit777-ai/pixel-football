// ข่าวประจำวัน: ออกหนึ่งฉบับทุกวันตามปฏิทิน เขียนจากข้อมูลจริงในเกม ณ วันนั้น เก็บย้อนหลัง 4 ช่วงนัด
const NEWS_T={match:'ผลการแข่ง',lg:'ลีก',top:'ดาวซัลโว',quest:'เควส',club:'สโมสร',body:'สภาพร่างกาย',move:'ย้ายทีม',rumor:'ข่าวลือ',pre:'ก่อนเกม',nat:'ทีมชาติ',ucl:'ถ้วยยุโรป',world:'ลีกต่างประเทศ',fan:'แฟนบอล',prize:'รางวัล',mate:'เพื่อนร่วมทีม',coach:'โค้ช',train:'ซ้อม',stat:'สถิติ',skill:'ทักษะ'};
// C.daily = [{s,w,f วันแรก,i ผลนัดล่าสุด,d:[ข่าวของแต่ละวัน]}] ใหม่สุดอยู่หน้า ข่าวหนึ่งชิ้น = [ชนิด,พาดหัว,เนื้อข่าว,ภาพ] ชิ้นแรกคือข่าวใหญ่
const News={
  KEEP:4,
  // ปิดฤดูกาลแล้ว ยังไม่มีนัดถัดไปให้เขียนข่าว
  off:C=>['season','tour','retired'].includes(C.stage),
  cur:C=>(C.daily||[])[0],
  // ฉบับที่อ่านได้ เรียงเก่าไปใหม่ [{day,l}] ไม่มีฉบับของวันอนาคต
  list(C){if(!News.cur(C))News.sync(C);return(C.daily||[]).slice().reverse().flatMap(e=>e.d.map((l,i)=>({day:e.f+i,l}))).filter(x=>x.l&&x.l.length&&x.day<=C.day)},
  last(C){const e=News.cur(C);return e?e.f+e.d.length-1:0},
  fresh:C=>!!News.cur(C)&&C.nr!==News.last(C),
  read(C){if(News.cur(C))C.nr=News.last(C)},
  // ข่าวด่วน: ขึ้นเป็นข่าวใหญ่ของวันนี้
  add(C,t,h,b,pic){const e=News.cur(C);if(!e)return;const i=C.day-e.f;if(i<0)return;while(e.d.length<=i)e.d.push([]);e.d[i].unshift([t,h,b,pic]);if(C.nr===C.day)C.nr=0},
  // ข่าวที่จะลงฉบับเช้าวันถัดไป low = เป็นข่าวรอง
  queue(C,t,h,b,pic,low){C.nq=(C.nq||[]).filter(q=>q[1]!==h).slice(-2);C.nq.push([t,h,b,pic,low?1:0])},
  // info = {r ผลนัดล่าสุด, opp, home} ไม่มีเมื่อเปิดฤดูกาล
  week(C,info){
    const e={s:C.season,w:C.week,f:Cal.from(C.season,C.week),i:null,d:[]},R=info&&info.r.me;
    if(info)e.i={c:C.club,o:info.opp,h:info.home?1:0,f:info.r.gf,a:info.r.ga,me:R?{g:R.g,a:R.a,sv:R.sv||0,ag:R.ag||0,m:R.mins,r:+R.rate.toFixed(1)}:null};
    C.daily=[e,...(C.daily||[])].slice(0,News.KEEP);News.sync(C);return e},
  // ออกฉบับของทุกวันที่ยังขาดจนถึงวันนี้
  sync(C){
    if(News.off(C))return;let e=News.cur(C);if(!e||e.s!==C.season||e.w!==C.week)return void News.week(C);
    if(e.f+e.d.length>C.day)return;const X=News.ctx(C,e);
    while(e.f+e.d.length<=C.day){const k=e.d.length,L=News.issue(X,k),q=C.nq||[];C.nq=[];for(const n of q){const it=n.slice(0,4);if(n[4])L.splice(Math.min(3,L.length),0,it);else L.splice(k===0&&e.i?1:0,0,it)}e.d.push(L.slice(0,4))}},
  ctx(C,e){
    const t=Car.team(C),T=Car.table(C,t.div);
    return{C,e,t,p:Car.me(C),m:C.m,T,rank:T.findIndex(r=>r.t.id===C.club)+1,started:T[0].p>0,n:Car.next(C),M:Cal.match(C.season,C.week)-e.f,tag:'ดิวิชัน '+t.div,land:landName(Car.land(C)),
      S:Object.entries(C.scorers).filter(([id])=>Car.mates(C,t.div).some(x=>byId(x,id))).map(([id,s])=>({id,...s}))}},
  // ผังข่าวของวันที่ k ในช่วงนัด M = วันแข่ง
  issue(X,k){
    const{M,e}=X,day=e.f+k,L=[],used=new Set(e.d.flat().map(x=>x[1])),put=(f,again=1)=>{const x=STORY[f](X,day);if(x&&!L.some(y=>y[1]===x[1])&&(again||!used.has(x[1])))L.push(x)};
    const plan=k===M?['today','rival']:k===M-1?['pre','plan']:k===M-2?['rival','xi']:(e.i?[['result','mine','table'],['round','table'],['top','assist'],['quest','body'],['mate','stat'],['follow','rumor'],['world','other']]:[['open','champ','grow','strong'],['gone','strong','mate'],['quest','coach'],['champ','train'],['mate','rumor'],['follow','top'],['world','other']])[k]||[];
    plan.forEach(f=>put(f));
    // วันที่เหลือหมุนเรื่องไปเรื่อย ๆ โดยเลี่ยงพาดหัวที่ลงไปแล้วในช่วงนัดนี้
    for(const again of[0,1])for(let i=0;L.length<2&&i<POOL.length;i++)put(POOL[(day*2+i)%POOL.length],again);
    return L},
  // เซฟเก่า: ข่าว 7 วันต่อสัปดาห์แบบ [ชนิด,ข้อความ] ย้ายไปอยู่บนวันที่จริง แล้วสร้างฉบับปัจจุบันใหม่
  upgrade(C){
    const old=(C.daily||[]).filter(e=>e&&Array.isArray(e.d)&&e.f===undefined);if(!old.length){C.daily=[];News.sync(C);return}
    C.daily=old.map(e=>{const f=Cal.from(e.s,e.w),o=(7-Cal.at(f).w)%7;return{s:e.s,w:e.w,f,i:null,d:Array(o).fill(null).map(()=>[]).concat(e.d)}});
    const c=C.daily[0];if(c.s===C.season&&c.w===C.week&&!News.off(C)){C.daily.shift();News.week(C);const e=News.cur(C);c.d.forEach((l,i)=>{const k=Math.min(i,e.d.length-1),q=l.filter(x=>['match','move','nat','ucl'].includes(x[0]));if(q.length)e.d[k]=q.concat(e.d[k]).slice(0,4)})}}
};
const POOL=['table','mate','coach','fan','world','rumor','stat','other','young','train','assist','veteran','strong','top'];
const at=(l,n)=>l[((n%l.length)+l.length)%l.length],topBy=(l,f)=>l.slice().sort((a,b)=>f(b)-f(a))[0],posN=q=>POS[q.pos];
// แต่ละเรื่องคืน [ชนิด,พาดหัว,เนื้อข่าว,ภาพ] หรือ null ถ้าไม่มีข้อมูลจริงรองรับ
const STORY={
  result({C,e,p,T,rank,tag}){
    const i=e.i;if(!i)return null;const t=Quest.team(C,i.c),o=Quest.team(C,i.o),R=i.me,d=i.f-i.a,sc=i.f+'-'+i.a,at=i.h?'ในบ้าน':'นอกบ้าน',tn=t.name,on=o?o.name:'คู่แข่ง';
    const w=d>=3?' ถล่ม ':d===1?' เฉือน ':d>0?' ชนะ ':d<=-3?' พ่ายขาด ':d<0?' แพ้ ':' เสมอ ',hero=R&&(R.g>=3||(R.g&&d>=0)||(R.sv>=5&&d>=0));
    const h=!hero?tn+w+on+' '+sc:R.g>=3?p.name+' แฮตทริก! '+tn+w+on+' '+sc:R.g?p.name+' ยิง '+R.g+' ประตู '+tn+w+on+' '+sc:p.name+' เซฟ '+R.sv+' ครั้ง '+tn+w+on+' '+sc;
    const b='เกม'+at+'เมื่อวันเสาร์ที่ '+Cal.dm(e.f-1)+(C.club===i.c?' ทำให้ '+tn+' อยู่อันดับ '+rank+' ของ'+tag+' มี '+T[rank-1].pts+' แต้ม':'');
    return['match',h,b,hero?(R.g?(R.ag?'air':'goal'):'save'):(d>0?'win|':d<0?'lose|':'draw|')+i.c+'|'+i.o]},
  mine({e,p}){const R=e.i&&e.i.me;if(!e.i)return null;if(!R)return['match',p.name+' ไม่ได้ลงสนามในนัดล่าสุด','แฟนบอลรอลุ้นว่าจะกลับมามีชื่อในนัดต่อไปหรือไม่','bench'];
    const h=R.g>=3?' ทำแฮตทริก':R.g?' ยิง '+R.g+' ประตู'+(R.a?' แอสซิสต์ '+R.a:''):R.a?' แอสซิสต์ '+R.a+' ครั้ง':R.sv>=4?' เซฟไป '+R.sv+' ครั้ง':R.r>=7.5?' เล่นได้โดดเด่น':R.r<5.8?' ฟอร์มไม่เข้าตา':' ลงเล่น '+R.m+' นาที';
    return['match',p.name+h+' ได้คะแนน '+R.r,'ลงสนาม '+R.m+' นาที'+(R.ag?' มีประตูจากลูกกลางอากาศ '+R.ag+' ลูก':'')+(R.sv?' เซฟ '+R.sv+' ครั้ง':''),R.g?'goal':R.sv>=4?'save':R.r<5.8?'lose|'+e.i.c+'|'+e.i.o:'kick']},
  round({C,t,T,tag}){
    const L=(C.last||[]).filter(g=>C.tbl[g[0]]&&Car.team(C,g[0]).div===t.div&&g[0]!==C.club&&g[1]!==C.club).sort((a,b)=>Math.abs(b[2]-b[3])-Math.abs(a[2]-a[3])||b[2]+b[3]-a[2]-a[3]),nm=g=>Car.team(C,g[0]).name+' '+g[2]+'-'+g[3]+' '+Car.team(C,g[1]).name;if(!L.length)return null;
    const g=L[0],win=g[2]>=g[3]?g[0]:g[1],los=win===g[0]?g[1]:g[0];return['lg',nm(g),'ผลคู่อื่นใน'+tag+': '+L.slice(1,3).map(nm).join(', ')+' ส่วนจ่าฝูงคือ '+T[0].t.name+' มี '+T[0].pts+' แต้ม',(g[2]===g[3]?'draw|':'win|')+win+'|'+los]},
  table({C,t,T,rank,started,tag}){
    if(!started)return null;const r=T[rank-1],up=T[0].pts-r.pts,cut=T.length-2,safe=T[cut-1],n=T.length;let h,b;
    if(rank===1){const g=T[0].pts-T[1].pts;h=t.name+(g?' นำจ่าฝูง ทิ้งห่าง '+g+' แต้ม':' นำจ่าฝูงด้วยประตูได้เสีย');b='อันดับ 2 คือ '+T[1].t.name+' มี '+T[1].pts+' แต้ม'}
    else if(t.div===1&&rank>cut){h=t.name+' อยู่ในโซนตกชั้น ตามพื้นที่ปลอดภัย '+(safe.pts-r.pts)+' แต้ม';b='สองทีมสุดท้ายของดิวิชัน 1 จะตกชั้น ตอนนี้ '+t.name+' อยู่อันดับ '+rank+' จาก '+n}
    else if(t.div===2&&rank===2){h=t.name+' รั้งพื้นที่เลื่อนชั้น';b='มี '+r.pts+' แต้ม ตาม '+T[0].t.name+' อยู่ '+up+' แต้ม สองทีมแรกจะได้เลื่อนชั้น'}
    else{h=t.name+' อยู่อันดับ '+rank+' ตามจ่าฝูง '+up+' แต้ม';b=T[0].t.name+' นำ'+tag+' มี '+T[0].pts+' แต้ม ส่วน '+t.name+' มี '+r.pts+' แต้ม ชนะ '+r.w+' เสมอ '+r.d+' แพ้ '+r.l}
    return['lg',h,b,'table|'+T.slice(0,3).map(x=>x.t.id).join('|')]},
  top({C,p,S,started,tag}){
    const L=S.filter(s=>s.g).sort((a,b)=>b.g-a.g),me=S.find(s=>s.id===C.meId);if(!L.length)return started?['top','ศึกดาวซัลโว'+tag+' ยังไม่มีใครยิงประตูได้','ทุกทีมยังรอประตูแรกของฤดูกาล','ball']:null;
    const a=L[0],mine=a.id===C.meId;return['top',(mine?p.name:a.n+' ('+a.t+')')+(L[1]&&L[1].g===a.g?' ครองดาวซัลโวร่วม ':' นำดาวซัลโว ')+a.g+' ประตู',L[1]?(L[1].g===a.g?'ยิงเท่ากับ ':'อันดับ 2 คือ ')+L[1].n+' ('+L[1].t+') '+L[1].g+' ประตู'+(!mine&&me&&me.g&&L[1].id!==C.meId?' ส่วน '+p.name+' ยิงแล้ว '+me.g+' ประตู':''):'ยังไม่มีใครไล่ตามได้','top|'+a.id+'|'+a.g]},
  assist({C,S,tag}){const a=topBy(S.filter(s=>s.a),s=>s.a);return a?['top',a.n+' ('+a.t+') นำแอสซิสต์ '+a.a+' ครั้ง','เป็นคนจ่ายบอลให้เพื่อนยิงมากที่สุดใน'+tag+' ตอนนี้','top|'+a.id+'|'+a.a]:null},
  other({C,t}){const d=3-t.div,T=Car.table(C,d);return T[0].p?['lg',T[0].t.name+' นำดิวิชัน '+d+' มี '+T[0].pts+' แต้ม','ตามมาด้วย '+T[1].t.name+' '+T[1].pts+' แต้ม และ '+T[2].t.name+' '+T[2].pts+' แต้ม','table|'+T.slice(0,3).map(x=>x.t.id).join('|')]:null},
  quest({C,t,p,started}){
    if(!Quest.active(C))return['quest','เป้าหมายในสัญญากับ '+t.name+' เริ่มนับฤดูกาลหน้า',p.name+' เพิ่งย้ายมา จึงมีเวลาปรับตัวก่อน','coach|'+t.id];
    const q=Quest.state(C,C.club),n=q.filter(x=>x.ok).length,x=q.find(x=>!x.ok);return n===3?['quest',p.name+' ทำเป้าหมายในสัญญาครบแล้ว','ทำได้ครบ 3 ข้อ รอรับค่าเหนื่อยและโบนัสเพิ่มตอนจบฤดูกาล','goal']:['quest',t.name+' ตั้งเป้าให้ '+p.name+': '+x.txt,(started?'ตอนนี้ '+x.now+' ':'')+'ทำสำเร็จแล้ว '+n+'/3 ข้อ','coach|'+t.id]},
  body({C,p,m}){
    if(Car.hurt(C))return['body',p.name+' ยังพักรักษา'+Car.injName(C),'ทีมแพทย์คาดว่าจะ'+Car.backText(C),'inj'];if(m.ban)return['body',p.name+' ติดโทษแบนนัดหน้า','ได้ใบแดงจากนัดก่อน จึงลงเล่นไม่ได้ 1 นัด','bench'];
    return m.energy<35?['body','ทีมแพทย์เตือน '+p.name+' เหนื่อยล้า','พลังงานเหลือ '+Math.round(m.energy)+'% ควรพักก่อนนัดต่อไป','bench']:null},
  follow({C,p},day){const L=(C.fol||[]).filter(id=>id!==C.club&&Quest.team(C,id));if(!L.length)return null;const id=at(L,day),f=Quest.team(C,id),n=Quest.done(C,id);
    return['move',f.name+(n===3?' พร้อมยื่นข้อเสนอให้ ':n?' จับตา ':' กำลังดูฟอร์มของ ')+p.name,p.name+' ทำเควสของสโมสรนี้ได้ '+n+'/3 ข้อ','coach|'+id]},
  rumor({C,t,p,S},day){
    const far=C.teams.filter(x=>x.id!==C.club&&Car.fit(C,x));if(C.m.fame>=25&&far.length&&day%2){const b=at(far,day*7);return['rumor','ข่าวลือ: '+b.name+' อาจสนใจ '+p.name,b.name+' อยู่ดิวิชัน '+b.div+' OVR '+teamOvr(b)+' ยังไม่มีสโมสรใดยืนยันข่าวนี้','coach|'+b.id]}
    const L=S.filter(s=>s.g&&s.id!==C.meId).sort((a,b)=>b.g-a.g).slice(0,5),s=L.length&&at(L,day);if(!s)return null;const b=at(C.teams.filter(x=>x.div===1&&x.short!==s.t),day*3);
    return b?['rumor','ข่าวลือ: '+b.name+' เล็ง '+s.n,'กองเชียร์พูดถึงผู้เล่นของ '+s.t+' ที่ยิงไปแล้ว '+s.g+' ประตู ยังไม่มีสโมสรใดยืนยันข่าวนี้','face|'+s.id]:null},
  world({C},day){
    const k=at(LANDS.filter(k=>k!==Car.land(C)),day),l=C.world&&C.world[k]?C.world[k].teams:Quest.base(k),b=at(l.filter(x=>x.div===1).sort((a,c)=>teamOvr(c)-teamOvr(a)).slice(0,5),day*3),s=topBy(b.players,ovr);
    return['world','จับตาลีก'+landName(k)+': '+s.name+' ตัวชูโรงของ '+b.name,posN(s)+' อายุ '+s.age+' ปี OVR '+ovr(s)+' ในทีมที่มี OVR รวม '+teamOvr(b),'world|'+k+'|'+s.id+'|'+b.id]},
  fan({C,t,p,m},day){
    return['fan',...at(m.fame>=60?[['แฟนบอลต่อแถวขอลายเซ็น '+p.name,'กองเชียร์รอหน้าสนามซ้อมของ '+t.name+' ตั้งแต่เช้า'],['เสื้อเบอร์ '+p.num+' ของ '+p.name+' เป็นที่ต้องการ','แฟนบอล '+t.name+' ใส่เสื้อเบอร์ '+p.num+' กันทั่วเมือง']]:m.fame>=25?[['แฟนบอล '+t.name+' เริ่มร้องชื่อ '+p.name,'เสียงเชียร์บนอัฒจันทร์ดังขึ้นทุกครั้งที่ได้บอล'],['เด็ก ๆ ในเมืองเริ่มพูดถึง '+p.name,'หลายคนอยากเล่นตำแหน่ง'+posN(p)+'ตามอย่าง']]:[['แฟนบอล '+t.name+' อยากรู้จัก '+p.name+' มากขึ้น',posN(p)+'วัย '+p.age+' ปียังเป็นหน้าใหม่สำหรับกองเชียร์หลายคน'],[t.name+' เปิดสนามซ้อมให้แฟนบอลเข้าชม','กองเชียร์ได้ดูการซ้อมของ '+p.name+' และเพื่อนร่วมทีม']],day),'fan|'+t.id]},
  mate({C,t},day){const q=at(t.players.filter(q=>q.id!==C.meId),day),s=C.scorers[q.id],[k,n]=topBy(STATS.filter(([k])=>(k==='gk')===(q.pos==='GK')),([k])=>q.st[k]);
    return['mate','รู้จัก '+q.name+' เบอร์ '+q.num+' ของ '+t.name,posN(q)+' อายุ '+q.age+' ปี OVR '+ovr(q)+' จุดเด่นคือ'+n+' '+q.st[k]+(s&&(s.g||s.a)?' ฤดูกาลนี้ '+s.g+' ประตู '+s.a+' แอสซิสต์':''),'face|'+q.id+'|'+t.id]},
  young({C,t,tag},day){const a=at(Car.mates(C,t.div).flatMap(x=>x.players.map(q=>({q,x}))).filter(o=>o.q.age<=21&&o.q.id!==C.meId).sort((a,b)=>ovr(b.q)-ovr(a.q)).slice(0,6),day);return a&&['lg','ดาวรุ่งน่าจับตา: '+a.q.name+' วัย '+a.q.age+' ปี',posN(a.q)+'ของ '+a.x.name+' มี OVR '+ovr(a.q)+' อยู่ในกลุ่มดาวรุ่งแถวหน้าของ'+tag,'face|'+a.q.id+'|'+a.x.id]},
  veteran({C,t},day){const q=topBy(t.players.filter(q=>q.id!==C.meId),q=>q.age);return q.age>=30?['mate',q.name+' รุ่นใหญ่วัย '+q.age+' ปีของ '+t.name,posN(q)+'ที่อายุมากที่สุดในทีม OVR '+ovr(q),'face|'+q.id+'|'+t.id]:null},
  stat({C,p,t}){const s=C.stat;if(!s.ap)return null;const v=p.pos==='GK'?['เซฟ '+(s.sv||0)+' ครั้ง','ไม่เสียประตู '+s.cs+' นัด']:['ยิง '+s.g+' ประตู','แอสซิสต์ '+s.a+' ครั้ง'];
    return['stat',p.name+' ลงเล่น '+s.ap+' นัด '+v[0],'ฤดูกาลนี้กับ '+t.name+' '+v[1]+(s.rn?' คะแนนเฉลี่ย '+(s.rs/s.rn).toFixed(2):'')+' รวมตลอดอาชีพ '+C.tot.ap+' นัด '+C.tot.g+' ประตู','face|'+C.meId+'|'+C.club]},
  coach({C,t,p,m}){const c=coachOf(t),n=STYLES[styleOf(t)].n;return m.trust>=70?['coach','โค้ช'+c.name+' ชม '+p.name+' ว่าไว้ใจได้','ความเชื่อใจอยู่ที่ '+Math.round(m.trust)+'% และทีมยังใช้สไตล์'+n,'coach|'+t.id]:m.trust<30?['coach',p.name+' ยังต้องพิสูจน์ตัวเองให้โค้ช'+c.name+' เห็น','ความเชื่อใจอยู่ที่ '+Math.round(m.trust)+'% โอกาสลงตัวจริงจึงยังน้อย','coach|'+t.id]:['coach','โค้ช'+c.name+' ย้ำแผน'+n,STYLES[styleOf(t)].d,'coach|'+t.id]},
  train({t,m}){return['train',t.name+' ซ้อมแบบ'+STYLES[styleOf(t)].n+(m.morale>=65?' บรรยากาศคึกคัก':'เตรียมนัดต่อไป'),'ทีมที่มี OVR '+teamOvr(t)+' ใช้แผน '+t.form+' เป็นหลัก','train']},
  strong({C,t,tag,started}){const L=Car.mates(C,t.div).slice().sort((a,c)=>teamOvr(c)-teamOvr(a)),s=topBy(L[0].players,ovr);return['lg',L[0].name+' แกร่งที่สุดใน'+tag+' OVR '+teamOvr(L[0]),'นำโดย '+s.name+' OVR '+ovr(s)+' รองลงมาคือ '+L[1].name+' OVR '+teamOvr(L[1]),(started?'face|'+s.id+'|'+L[0].id:'table|'+L.slice(0,3).map(x=>x.id).join('|'))]},
  // เปิดฤดูกาล
  open({C,t,p}){const h=C.hist[C.hist.length-1],W=C.prev&&(C.prev.tr||[]).length;
    if(W)return['prize',p.name+' คว้า'+C.prev.tr[0]+'ฤดูกาลก่อน',(C.prev.tr.length>1?'ได้อีกรางวัลคือ '+C.prev.tr.slice(1).join(', ')+' ':'')+'และพร้อมเปิดฤดูกาล '+Cal.sName(C.season),'cup'];
    return!h||h.club!==t.name?['club',p.name+' เตรียมลงเล่นฤดูกาลแรกกับ '+t.name,'ฤดูกาล '+Cal.sName(C.season)+' เปิดสนามวันที่ '+Cal.long(Cal.match(C.season,1)),'sign|'+t.id]:['club',t.name+' เปิดฤดูกาล '+Cal.sName(C.season)+' ในดิวิชัน '+t.div,'นัดแรกแข่งวันที่ '+Cal.long(Cal.match(C.season,1)),'fan|'+t.id]},
  grow({C,land}){const g=C.prev&&C.prev.land===Car.land(C)&&C.prev.lg;return g&&g[1]>g[0]?['lg','ลีก'+land+'แกร่งขึ้น OVR เฉลี่ยขยับจาก '+g[0].toFixed(1)+' เป็น '+g[1].toFixed(1),'คู่แข่งทั้งสองดิวิชันยกระดับทีมช่วงปิดฤดูกาล','trophy']:null},
  gone({C}){const L=C.prev&&C.prev.gone||[];if(!L.length)return null;const x=L.slice().sort((a,b)=>b.o-a.o)[0];return['club',x.n+' แขวนสตั๊ดในวัย '+x.age+' ปี',POS[x.pos]+'ของ '+x.t+' OVR '+x.o+(L.length>1?' ปิดฉากพร้อม '+L.filter(y=>y!==x).slice(0,2).map(y=>y.n).join(' และ '):''),'fan|'+x.tid]},
  champ({C,land}){return C.prev&&C.prev.land===Car.land(C)&&C.hist.length?['prize','แชมป์ลีก'+land+'ฤดูกาลก่อนคือ '+C.prev.champ,'ทีมที่เลื่อนชั้นขึ้นมาคือ '+(C.prev.up||[]).join(' และ '),'trophy']:null},
  // ก่อนเกม
  xi({C,p,t}){const r=Car.role(C);return['pre',r==='start'?p.name+' มีลุ้นเป็นตัวจริงนัดหน้า':r==='sub'?p.name+' อาจเริ่มที่ม้านั่งสำรอง':p.name+' หมดสิทธิ์ลงเล่นนัดหน้า',r==='out'?(Car.hurt(C)?Car.injName(C)+' '+Car.backText(C):'ติดโทษแบน'):'โค้ช'+coachOf(t).name+' จะตัดสินใจก่อนเกม',r==='start'?'kick':r==='out'&&Car.hurt(C)?'inj':'bench']},
  rival({C,n}){const s=topBy(n.opp.players,ovr),g=C.scorers[s.id];return['pre','ระวัง '+s.name+' ตัวอันตรายของ '+n.opp.name,posN(s)+' OVR '+ovr(s)+(g&&g.g?' ยิงแล้ว '+g.g+' ประตูในฤดูกาลนี้':''),'face|'+s.id+'|'+n.opp.id]},
  plan({C,n}){const c=coachOf(n.opp);return['pre','โค้ช'+c.name+' ของ '+n.opp.name+' ใช้สไตล์'+STYLES[styleOf(n.opp)].n,STYLES[styleOf(n.opp)].d,'coach|'+n.opp.id]},
  pre({C,t,n,T,rank,started}){const o=T.findIndex(r=>r.t.id===n.opp.id)+1;return['pre',t.name+(n.home?' เปิดบ้านรับ ':' บุกเยือน ')+n.opp.name+' พรุ่งนี้',(started?'อันดับ '+rank+' พบอันดับ '+o+' ':'')+'OVR '+teamOvr(t)+' ต่อ '+teamOvr(n.opp),'vs|'+t.id+'|'+n.opp.id]},
  today({C,t,n}){return['pre','วันนี้แข่ง! '+t.name+' พบ '+n.opp.name,'นัดที่ '+C.week+' จาก '+WEEKS+' ของฤดูกาล '+Cal.sName(C.season)+(n.home?' เล่นในบ้าน':' เล่นนอกบ้าน'),'vs|'+t.id+'|'+n.opp.id]}
};
