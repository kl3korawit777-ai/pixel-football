// ข่าวประจำวัน: สร้างเจ็ดวันต่อสัปดาห์จากเหตุการณ์จริงในเกม เก็บย้อนหลัง 4 สัปดาห์
const DAYS=['จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์','อาทิตย์'],DAYS_S=['จ.','อ.','พ.','พฤ.','ศ.','ส.','อา.'];
const NEWS_T={match:'ผลการแข่ง',lg:'ลีก',top:'ดาวซัลโว',quest:'เควส',club:'สโมสร',body:'สภาพร่างกาย',move:'ย้ายทีม',pre:'ก่อนเกม',nat:'ทีมชาติ',world:'ลีกต่างประเทศ',fan:'แฟนบอล',prize:'รางวัล'};
const News={
  KEEP:4,
  cur:C=>(C.daily||[])[0],
  // เซฟเก่ายังไม่มีข่าว สร้างฉบับของสัปดาห์นี้ให้
  all(C){if(!News.cur(C))News.week(C);return C.daily},
  key:e=>e.s*100+e.w,
  fresh:C=>!!News.cur(C)&&C.nr!==News.key(C.daily[0]),
  read(C){const e=News.cur(C);if(e)C.nr=News.key(e)},
  // ข่าวด่วนระหว่างสัปดาห์ แทรกไว้บนสุดของวันนั้น
  add(C,d,t,x){const e=News.cur(C);if(!e)return;e.d[d].unshift([t,x]);if(C.nr===News.key(e))C.nr=0},
  // info = {r ผลนัดล่าสุด, opp, home} ไม่มีเมื่อเปิดฤดูกาล
  week(C,info){
    const e={s:C.season,w:C.week,d:DAYS.map(()=>[])};News.fill(C,e.d,info);C.daily=[e,...(C.daily||[])].slice(0,News.KEEP);return e},
  fill(C,D,info){
    const t=Car.team(C),p=Car.me(C),m=C.m,land=landName(Car.land(C)),put=(d,k,x)=>D[d].push([k,x]),T=Car.table(C,t.div),rank=T.findIndex(r=>r.t.id===C.club)+1,nm=id=>Car.team(C,id).name,started=T[0].p>0;
    // จันทร์: ผลนัดของเรา หรือเปิดฤดูกาล
    if(info){const{r}=info,o=nm(info.opp),R=r.me;
      put(0,'match',t.name+(r.gf>r.ga?' ชนะ ':r.gf<r.ga?' แพ้ ':' เสมอ ')+o+' '+r.gf+'-'+r.ga+(info.home?' ในบ้าน':' นอกบ้าน'));
      if(R)put(0,'match',p.name+(R.g>=3?' ทำแฮตทริก ยิงไป '+R.g+' ประตู':R.g?' ยิง '+R.g+' ประตู'+(R.a?' และแอสซิสต์ '+R.a:''):R.a?' แอสซิสต์ '+R.a+' ครั้ง':R.sv>=4?' เซฟไป '+R.sv+' ครั้ง':R.rate>=7.5?' เล่นได้โดดเด่น':R.rate<5.8?' ฟอร์มไม่เข้าตา':' ลงเล่น '+R.mins+' นาที')+' ได้คะแนน '+R.rate.toFixed(1));
      else put(0,'match',p.name+' ไม่ได้ลงสนามในนัดล่าสุด')}
    else if(C.week===1){const h=C.hist[C.hist.length-1];put(0,'club',!h||h.club!==t.name?p.name+' เตรียมลงเล่นฤดูกาลแรกกับ '+t.name:t.name+' เปิดฤดูกาลใหม่ในดิวิชัน '+t.div);
      if(C.prev&&C.prev.land===Car.land(C)&&h)put(0,'prize','แชมป์ลีก'+land+'ฤดูกาลก่อนคือ '+C.prev.champ)}
    else put(0,'lg',t.name+' อยู่อันดับ '+rank+' ของดิวิชัน '+t.div);
    // อังคาร: ผลคู่อื่นในดิวิชัน และจ่าฝูง
    const L=(info&&C.last||[]).filter(g=>C.tbl[g[0]]&&Car.team(C,g[0]).div===t.div&&g[0]!==C.club&&g[1]!==C.club).sort((a,b)=>Math.abs(b[2]-b[3])-Math.abs(a[2]-a[3])||b[2]+b[3]-a[2]-a[3]);
    for(const g of L.slice(0,2))put(1,'lg',nm(g[0])+' '+g[2]+'-'+g[3]+' '+nm(g[1]));
    if(started)put(1,'lg',T[0].t.name+' นำดิวิชัน '+t.div+' มี '+T[0].pts+' แต้ม'+(rank>1?' '+t.name+' อยู่อันดับ '+rank+' มี '+T[rank-1].pts+' แต้ม':''));
    else{const b=Car.mates(C,t.div).slice().sort((a,c)=>teamOvr(c)-teamOvr(a))[0];put(1,'lg','ทีมที่แกร่งที่สุดในดิวิชัน '+t.div+' ก่อนเปิดฤดูกาลคือ '+b.name+' OVR '+teamOvr(b))}
    // พุธ: ดาวซัลโว
    const S=Object.entries(C.scorers).filter(([id,s])=>s.g&&Car.mates(C,t.div).some(x=>byId(x,id))).sort((a,b)=>b[1].g-a[1].g),mine=C.scorers[C.meId];
    if(S.length){put(2,'top',S[0][1].n+' ('+S[0][1].t+') นำดาวซัลโวดิวิชัน '+t.div+' ที่ '+S[0][1].g+' ประตู');if(mine&&mine.g&&S[0][0]!==C.meId)put(2,'top',p.name+' ตามผู้นำอยู่ '+(S[0][1].g-mine.g)+' ประตู')}
    else put(2,'top','ศึกดาวซัลโวดิวิชัน '+t.div+(started?' ยังไม่มีใครยิงประตูได้':' ยังไม่เริ่ม'));
    // พฤหัสบดี: เป้าหมายในสัญญา ร่างกาย โค้ช
    if(Quest.active(C)){const q=Quest.state(C,C.club),n=q.filter(x=>x.ok).length,x=q.find(x=>!x.ok);put(3,'quest',n===3?p.name+' ทำเป้าหมายในสัญญาครบแล้ว':'เป้าหมายที่ '+t.name+' ตั้งให้ '+p.name+': '+x.txt+(started?' ตอนนี้ '+x.now:''))}
    else put(3,'quest','เป้าหมายในสัญญากับ '+t.name+' จะเริ่มนับฤดูกาลหน้า');
    if(m.inj>0)put(3,'body',p.name+' '+Car.injName(C)+' ต้องพักอีก '+injLong(m.inj));else if(m.energy<35)put(3,'body','ทีมแพทย์เตือนว่า '+p.name+' เหนื่อยล้า ควรพัก');
    // ศุกร์: สโมสรที่ติดตาม หรือลีกต่างประเทศ
    for(const id of C.fol||[]){const f=Quest.team(C,id);if(!f||id===C.club)continue;const n=Quest.done(C,id);put(4,'move',f.name+(n===3?' พร้อมยื่นข้อเสนอให้ '+p.name:n?' จับตา '+p.name+' ที่ทำเควสได้ '+n+'/3 ข้อ':' กำลังดูฟอร์มของ '+p.name))}
    if(!D[4].length){const k=LANDS.filter(k=>k!==Car.land(C))[(C.season*7+C.week)%(LANDS.length-1)],l=C.world&&C.world[k]?C.world[k].teams:Quest.base(k),b=l.filter(x=>x.div===1).sort((a,c)=>teamOvr(c)-teamOvr(a))[0],s=b.players.slice().sort((a,c)=>ovr(c)-ovr(a))[0];put(4,'world','จับตาลีก'+landName(k)+': '+b.name+' มี '+s.name+' OVR '+ovr(s)+' เป็นตัวชูโรง')}
    // เสาร์: ก่อนเกม
    const n=Car.next(C),oR=T.findIndex(r=>r.t.id===n.opp.id)+1,oc=coachOf(n.opp);put(5,'pre','นัดต่อไป '+t.name+(n.home?' เปิดบ้านรับ ':' บุกไปเยือน ')+n.opp.name+(started?' อันดับ '+oR:'')+' OVR '+teamOvr(n.opp));put(5,'pre','โค้ช'+oc.name+' ของคู่แข่งใช้สไตล์'+STYLES[styleOf(n.opp)].n);
    // อาทิตย์: แฟนบอล และบรรยากาศทีม
    const F=m.fame>=60?['แฟนบอลต่อแถวขอลายเซ็น '+p.name+' หน้าสนามซ้อม','เสื้อเบอร์ '+p.num+' ของ '+p.name+' เป็นที่ต้องการของแฟนบอล']:m.fame>=25?['แฟนบอล '+t.name+' เริ่มร้องชื่อ '+p.name+' บนอัฒจันทร์','เด็ก ๆ ในเมืองเริ่มพูดถึง '+p.name]:['แฟนบอล '+t.name+' อยากรู้จัก '+p.name+' มากขึ้น',p.name+' ซ้อมพิเศษต่อหลังเพื่อนกลับบ้าน'];
    F.push(m.trust>=70?'โค้ช'+coachOf(t).name+' ชม '+p.name+' ว่าไว้ใจได้':m.trust<30?p.name+' ยังต้องพิสูจน์ตัวเองให้โค้ช'+coachOf(t).name+' เห็น':'โค้ช'+coachOf(t).name+' ให้ทีมซ้อมแบบ'+STYLES[styleOf(t)].n+'ทั้งสัปดาห์',m.morale>=65?'บรรยากาศในห้องแต่งตัว '+t.name+' เต็มไปด้วยรอยยิ้ม':t.name+' เปิดสนามซ้อมให้แฟนบอลเข้าชม');put(6,'fan',F[(C.season*5+C.week)%F.length])}
};
