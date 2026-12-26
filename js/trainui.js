// โหมดฝึกซ้อม: หน้าเลือก ป้ายในสนาม บทสอน เมนูหยุด และผลคะแนน (ระบบฝึกอยู่ใน train.js)
const starsHTML=n=>`<span class="stars" role="img" aria-label="${+n} จาก 3 ดาว">${[1,2,3].map(i=>`<i class="${n>=i?'on':''}">★</i>`).join('')}</span>`;
const SETN={pen:'จุดโทษ',fk:'ฟรีคิก',corner:'เตะมุม'},SIDEN={'-1':'ฝั่งบน',0:'ตรงกลาง',1:'ฝั่งล่าง'};
// บทสอน: [หัวข้อ, ข้อความคีย์บอร์ด, ข้อความจอสัมผัส, ปุ่มที่กะพริบ]
const TUTS={
 move:['วิ่ง','กด WASD หรือลูกศร วิ่งไปที่เขตสีเหลือง','ลากจอยด้านซ้าย วิ่งไปที่เขตสีเหลือง',['ring']],
 sprint:['วิ่งเร็ว','กด Shift ค้างพร้อมวิ่งไปที่เขตสีเหลือง','กด "วิ่งเร็ว" ค้างพร้อมลากจอยไปที่เขตสีเหลือง',['ring','b-sp']],
 'pass.tap':['ส่งบอล','หันหาเพื่อน แล้วแตะ J สั้น ๆ แรงจะพอดีเอง','หันหาเพื่อน แล้วแตะ "ส่ง" สั้น ๆ แรงจะพอดีเอง',['b-ps']],
 'pass.hold':['ส่งแบบกำหนดแรง','กด J ค้างเพื่อเพิ่มแรง ปล่อยเมื่อหลอดถึงขีดขาว','กด "ส่ง" ค้างเพื่อเพิ่มแรง ปล่อยเมื่อหลอดถึงขีดขาว',['b-ps']],
 thru:['จ่ายทะลุช่อง','หันไปทางเพื่อน แล้วกด L ส่งบอลไปข้างหน้าเขา','หันไปทางเพื่อน แล้วกด "ทะลุ" ส่งบอลไปข้างหน้าเขา',['b-th']],
 shoot:['ยิง','กด K ค้างเพื่อเพิ่มแรง ใช้ปุ่มขึ้นลงเล็ง แล้วปล่อย','กด "ยิง" ค้างเพื่อเพิ่มแรง ลากจอยขึ้นลงเล็ง แล้วปล่อย',['b-sh']],
 'defend.tackle':['แย่งบอล','วิ่งเข้าใกล้คนครองบอล แล้วกด J','วิ่งเข้าใกล้คนครองบอล แล้วกด "แย่ง"',['b-ps']],
 'defend.slide':['สไลด์','หันหาคนครองบอล แล้วกด L','หันหาคนครองบอล แล้วกด "สไลด์"',['b-th']],
 'defend.second':['แนวรับที่ 2','กด K ค้าง เรียกเพื่อนเข้าไปบีบคนครองบอล','กด "แนวรับที่ 2" ค้าง เรียกเพื่อนเข้าไปบีบคนครองบอล',['b-sh']],
 'defend.call':['ขอบอล','ตอนเพื่อนครองบอล กด K ให้เพื่อนส่งมา','ตอนเพื่อนครองบอล กด "ขอบอล" ให้เพื่อนส่งมา',['b-sh']],
 air:['ลูกกลางอากาศ','วิ่งไปหาบอลที่ลอยมา กด K ตอนบอลใกล้ถึงตัว','วิ่งไปหาบอลที่ลอยมา กด "โหม่ง/วอลเลย์" ตอนบอลใกล้ถึงตัว',['b-sh']]};
const TrainUI={
  free:{mates:3,foes:3,keepers:true},setp:{type:'fk',dist:22,side:0},pid:null,
  // นักเตะที่ใช้ได้: ที่สร้างเอง และตัวเราในโหมดอาชีพที่ยังไม่แขวนสตั๊ด (rec = ช่องเก็บสถิติ)
  own(){const a=S.main.custom.map(p=>({rec:p.id,p,kit:null,tag:'นักเตะที่สร้างเอง'}));
    for(const i of[1,2,3]){const C=S['c'+i];if(C&&C.stage!=='retired'){const p=Car.me(C),t=Car.team(C);if(p&&t)a.push({rec:'c'+i+'-'+p.id,p,kit:t.kit,team:t,slot:i,tag:'อาชีพช่อง '+i+', '+t.name})}}return a},
  who(){const a=this.own();return a.find(x=>x.rec===this.pid)||a[0]||null},
  best(rec,k){const r=(S.main.train||{})[rec];return r&&r[k]||null},
  drills:p=>Train.DRILLS.filter(d=>d.k!=='gk'||p.pos==='GK'),
  forget(f){const T=S.main.train;if(T)for(const k of Object.keys(T))if(f(k))delete T[k]},
  // ---------- หน้าเลือก ----------
  num:(n,k,v)=>`<div class="pick"><span>${n}</span>${btn('−','tnum:'+k+':-1','',`aria-label="ลดจำนวน${n}" ${v<=0?'disabled':''}`)}<output>${+v} คน</output>${btn('+','tnum:'+k+':1','',`aria-label="เพิ่มจำนวน${n}" ${v>=10?'disabled':''}`)}</div>`,
  freeForm(){const f=this.free;return this.num('เพื่อน','mates',f.mates)+this.num('คู่แข่ง','foes',f.foes)+btn('ผู้รักษาประตู: '+(f.keepers?'เปิด':'ปิด'),'tkeep')},
  setForm(){const s=this.setp,seg=(k,l,cur)=>`<div class="seg">${l.map(([v,n])=>btn(n,'tset:'+k+':'+v,'',`aria-pressed="${cur===v}"`)).join('')}</div>`;
    return seg('type',Object.entries(SETN),s.type)+(s.type==='fk'?'<span>ระยะ</span>'+seg('dist',[18,22,26,30].map(n=>[n,n+' ม.']),s.dist):'')+(s.type==='pen'?'':'<span>ฝั่ง</span>'+seg('side',(s.type==='fk'?[-1,0,1]:[-1,1]).map(n=>[n,SIDEN[n]]),s.side))},
  screen(){
    const a=this.own(),w=this.who(),tab=UI.a.tab||(w?'drill':'tut'),need=`<div class="box"><h2>ยังไม่มีนักเตะของตัวเอง</h2><p>สร้างนักเตะก่อน แล้วจะกลับมาหน้านี้เอง ส่วนบทสอนปุ่มเล่นได้เลย</p>${btn('สร้างนักเตะ','tmk','go')}</div>`,diff=`<div><span>ความยากของคู่ซ้อม</span>${diffSeg()}</div>`;
    const V={drill:()=>`<div class="box"><p>ด่านละ 60 วินาที เก็บแต้มให้ได้ 3 ดาว</p><div class="drills">${this.drills(w.p).map(d=>{const r=this.best(w.rec,d.k);return btn(`<b>${esc(d.name)}</b><span class="mut">${esc(d.desc)}</span><span class="dr"><em>${STATS.find(s=>s[0]===d.k)[1]} ${+w.p.st[d.k]}</em>${starsHTML(r?+r.stars:0)}<em>${r?'ดีที่สุด '+ +r.pts:'ยังไม่เคยเล่น'}</em></span>`,'tdrill:'+d.k,'drill')}).join('')}</div></div>`,
      free:()=>`<div class="box"><p>ไม่มีเวลา ไม่มีคะแนน เรียกบอลกลับมาที่เท้าได้ตลอด</p>${this.freeForm()}${diff}${btn('เริ่มซ้อม','tfree','go')}</div>`,
      set:()=>`<div class="box"><p>เตะซ้ำได้ไม่จำกัด นับจำนวนครั้งที่สำเร็จให้</p>${this.setForm()}${diff}${btn('เริ่มซ้อม','tsetgo','go')}</div>`,
      tut:()=>`<div class="box"><h2>บทสอนปุ่มทีละขั้น</h2><p>7 ขั้น: วิ่ง วิ่งเร็ว ส่ง ทะลุ ยิง แย่งบอล และลูกกลางอากาศ ทำได้แล้วไปขั้นต่อไปเอง ข้ามได้ทุกขั้น</p>${btn(S.main.tut?'เล่นบทสอนอีกครั้ง':'เริ่มบทสอน','tut','go')}</div>`};
    return`<div class="wrap">${top_('ฝึกซ้อม','home',btn('สร้างนักเตะ','tmk'))}<div class="tabs">${[['drill','ด่านฝึกทักษะ'],['free','สนามอิสระ'],['set','ลูกตั้งเตะ'],['tut','บทสอนปุ่ม']].map(([k,n])=>btn(n,'ttab:'+k,'',`aria-pressed="${tab===k}"`)).join('')}</div>
    <div class="cols w">${w?`<div class="box whob"><h2>นักเตะที่ใช้ซ้อม</h2><div class="whos">${a.map(x=>`<button class="pl ${x===w||x.rec===w.rec?'on':''}" data-do="twho:${x.rec}" aria-pressed="${x.rec===w.rec}"><img src="${portraitURL(x.p,x.kit)}" alt="">${ovrTag(ovr(x.p))}<span class="g"><b>${esc(x.p.name)}</b><span class="mut">${POS[x.p.pos]}<br>${esc(x.tag)}</span></span></button>`).join('')}</div></div>`:tab==='tut'?'':need}<div>${w||tab==='tut'?V[tab]():''}</div></div></div>`},
  // ---------- เริ่มและจบ ----------
  // ส่งแต่สำเนาให้ Train เสมอ ของในเซฟจึงไม่เปลี่ยน
  start(q){
    const w=q.from==='career'?this.own().find(x=>x.slot===UI.slot):this.who(),all=teamsAll(),demo=!w;
    if(!w&&q.mode!=='tut')return;
    const A=clone(!demo&&w.team||all[8]||all[0]),B=clone(all.find(t=>t.id!==A.id&&t.id!=='t8'&&colorDist(t.kit.c1,A.kit.c1)>=130)||all.find(t=>t.id!==A.id));
    let ref;if(demo)ref=byId(A,A.xi[FORMS[A.form].findIndex(s=>s[0]==='ST')]);else if(w.team)ref=byId(A,w.p.id);else{ref=clone(w.p);ref.look=clone(lookOf(w.p))}
    delete ref.inj;if(q.from!=='career')UI.scr='train';
    startMatch({...q,kind:'train',side:0,rec:demo?null:w.rec,again:q,title:q.mode==='drill'?this.name(q.drill):q.mode==='free'?'สนามอิสระ':q.mode==='set'?SETN[this.setp.type]:'บทสอนปุ่ม',
      sub:q.mode==='drill'?Train.DRILLS.find(d=>d.k===q.drill).desc:q.mode==='set'&&this.setp.type==='pen'?'เล็งขึ้นหรือลง แล้วกดยิงค้าง':'',
      opt:{teams:[A,B],ref,mode:q.mode,...(q.mode==='drill'?{drill:q.drill}:q.mode==='free'?this.free:q.mode==='set'?{setp:{...this.setp}}:{})}})},
  name:k=>(Train.DRILLS.find(d=>d.k===k)||{name:''}).name,
  exit(tab){const g=G;stopMatch();closeModal();if(g.back==='home'&&!tab)return go('home');go('train',{tab:tab||{drill:'drill',free:'free',set:'set',tut:'tut'}[g.mode]})},
  begin(){document.body.classList.add('train',G.mode);$('bring').hidden=G.mode!=='free';$('tut').hidden=G.mode!=='tut';$('score').hidden=G.mode==='tut';this.tk='';this.pos=null;if(G.mode==='tut')$('help').style.display='none'},
  leave(){document.body.classList.remove('train','drill','free','set','tut');$('bring').hidden=$('tut').hidden=true;$('score').hidden=false;this.hint([])},
  keys(inp){const m=G.m;if(inp.ball&&G.mode==='free')m.giveBall();if(inp.skip&&G.mode==='tut')m.skip()},
  // จบด่านหรือบทสอน (ไม่ผ่าน endMatch จึงไม่กระทบผลแข่ง)
  end(quit){
    const g=G,m=g.m;if(g.done)return;g.done=1;Snd.level(0,.2);
    if(g.mode==='tut'){S.main.tut=true;saveMain();return modal(`<h2>จบบทสอนแล้ว</h2><p>ลองด่านฝึกทักษะต่อ หรือลงแข่งได้เลย ปุ่มทั้งหมดดูซ้ำได้ในหน้าตั้งค่า</p><div class="row">${btn('ไปหน้าฝึกซ้อม','tquit:'+(this.who()?'drill':'tut'),'go')}${btn('หน้าแรก','thome')}</div>`)}
    const pts=quit?0:Math.round(m.pts)||0,st=quit?0:clamp(+m.stars||0,0,3),old=this.best(g.rec,g.drill),neu=pts>0&&(!old||pts>old.pts),T=Train.STARS[g.drill];
    if(!quit&&g.rec){const R=S.main.train||(S.main.train={}),r=R[g.rec]||(R[g.rec]={});r[g.drill]={pts:Math.max(pts,old?+old.pts:0),stars:Math.max(st,old?+old.stars:0)};saveMain()}
    let msg='';if(g.from==='career'){const C=C_();msg=(Car.drillEnd(C,g.tok,st)||'')+(C.m.inj>0?' แต่ได้รับบาดเจ็บ ต้องพัก '+C.m.inj+' สัปดาห์':'');UI.msg=msg;saveC();if(quit){Snd.up();return this.toCareer()}}
    if(st)Snd.up();
    const list=g.rec&&g.from!=='career'?this.drills(m.ctrl.ref):[],nx=list[(list.findIndex(d=>d.k===g.drill)+1)%(list.length||1)];
    modal(`<h2>${esc(this.name(g.drill))}</h2><div class="res"><span class="big">${pts}</span><span>แต้ม</span>${starsHTML(st)}</div>${neu?'<p class="note">สถิติใหม่!</p>':old?`<p>สถิติดีที่สุด ${+old.pts} แต้ม</p>`:''}<p class="mut">เกณฑ์ดาว: ${T.map((n,i)=>`${i+1} ดาว ${n} แต้ม`).join(', ')}</p>${msg?`<p class="note">${esc(msg)}</p>`:''}
    <div class="row">${g.from==='career'?btn('กลับไปโหมดอาชีพ','tcar','go'):btn('เล่นอีกครั้ง','tagain','go')+(nx&&nx.k!==g.drill?btn('ด่านต่อไป: '+esc(nx.name),'tdrill:'+nx.k):'')+btn('กลับ','tquit')}</div>`)},
  toCareer(){stopMatch();closeModal();UI.tab='week';go('career')},
  // ---------- เมนูหยุด ----------
  pause(){
    const g=G,car=g.from==='career',hard=g.mode==='free'||g.mode==='set'; // คู่ซ้อมในด่านเก่งเท่ากันเสมอ แต้มจึงเทียบกันได้
    modal(`<h2>หยุดซ้อม</h2>${hard?`<span>ความยากของคู่ซ้อม มีผลทันที</span>${diffSeg()}`:''}<div class="row">${btn('เล่นต่อ','resume','go')}${car?'':btn('เริ่มใหม่','tagain')}${g.mode==='free'||g.mode==='set'?btn('เปลี่ยนแบบฝึก','topt'):''}${btn('จัดปุ่ม','padedit')}${btn('เสียง: '+(cfg().sound?'เปิด':'ปิด'),'tog:sound')}${fsBtn()}${btn('ออก',car?'tleave':'tquit')}</div>`)},
  options(){modal(`<h2>${G.mode==='free'?'สนามอิสระ':'ลูกตั้งเตะ'}</h2>${G.mode==='free'?this.freeForm():this.setForm()}<div class="row">${btn('เล่นต่อ','resume','go')}${btn('กลับ','pause')}</div>`)},
  // เปลี่ยนค่าระหว่างซ้อมมีผลทันที นอกสนามแค่วาดหน้าใหม่
  changed(){if(!G||G.kind!=='train')return render();const d=document.activeElement&&document.activeElement.dataset.do;G.m.setOpt(G.mode==='free'?{...this.free}:{...this.setp});hud(true);this.options();const n=d&&$('modal').querySelector(`[data-do="${CSS.escape(d)}"]:not(:disabled)`);if(n)n.focus()},
  // ---------- ป้ายในสนาม ----------
  hud(){
    const g=G,m=g.m;let h='';
    if(g.mode==='drill'){const T=Train.STARS[g.drill],p=Math.round(m.pts)||0,s=+m.stars||0,a=s?T[s-1]:0,b=T[s],L=Math.max(0,Math.ceil(m.left));h=`<span class="t ${L<=10?'low':''}">${Math.floor(L/60)}:${String(L%60).padStart(2,'0')}</span><span class="n">${p}</span><span>${starsHTML(s)}</span><span class="t">${b===undefined?'ครบแล้ว':'อีก '+(b-p)}</span><b class="prog" style="width:${b===undefined?100:clamp((p-a)/(b-a)*100,0,100).toFixed(0)}%"></b>`}
    else if(g.mode==='set'){const t=m.tally||{n:0,ok:0},s=this.setp;h=`<span>${SETN[s.type]}${s.type==='fk'?' '+s.dist+' ม.':''}</span><span class="n">${+t.ok}/${+t.n}</span><span class="t">${t.n?Math.round(t.ok/t.n*100)+'%':'-'}</span>`}
    else if(g.mode==='free')h='<span>สนามอิสระ</span>';else return this.tut();
    if(h!==this.tk){this.tk=h;$('score').innerHTML=h}},
  tut(){
    const m=G.m,t=m.tut;if(!t||m.over)return;const d=TUTS[t.id+'.'+t.sub]||TUTS[t.id]||TUTS[t.id+'.'+({pass:'tap',defend:'tackle'})[t.id]];if(!d)return;
    const k=t.id+t.sub+Inp.touch;if(k!==this.tk){this.tk=k;$('tutx').innerHTML=`<b>${Math.min(t.n,t.i+1)}/${+t.n} ${esc(d[0])}</b><span>${esc(d[Inp.touch?2:1])}</span>`;this.hint(Inp.touch?d[3]:[]);this.pos=null}
    this.dock()},
  hint(ids){for(const id of PAD_IDS)$(id).classList.toggle('hint',ids.includes(id))},
  // วางกรอบบทสอนในช่องว่างที่ไม่บังนักเตะ บอล และปุ่ม ย้ายเฉพาะเมื่อถูกบัง
  dock(){
    const e=$('tut'),m=G.m,W=innerWidth,H=innerHeight,kx=W/Draw.W,ky=H/Draw.H,sa=Pad.safe(),X=x=>(Draw.sx(x)-Draw.cam.x)*kx,Y=y=>(Draw.sy(y)-Draw.cam.y)*ky,box=(x,y,l,t,r,b,w)=>[x-l*kx,y-t*ky,x+r*kx,y+b*ky,w],p=m.ctrl,b=m.b,R=q=>{const r=q.getBoundingClientRect();return r.width?[r.left,r.top,r.right,r.bottom,2]:null};
    const ob=[p&&box(X(p.x),Y(p.y),18,44,18,10,3),...[0,.08,.16].map(t=>box(X(b.x+b.vx*t),Y(b.y+b.vy*t)-Math.max(0,b.z+b.vz*t)*ZS*ky,7,9,7,6,3)),R($('me')),R($('pause'))];
    if(Inp.touch){const L=Pad.layout();for(const id of PAD_IDS){if(id==='b-sw')continue;const q=L[id],z=q.z/2+4;ob.push([q.x-z,q.y-z,q.x+z,q.y+z,2])}}
    const w=e.offsetWidth,h=e.offsetHeight,hit=([x,y])=>ob.reduce((s,o)=>s+(o?Math.max(0,Math.min(x+w,o[2])-Math.max(x,o[0]))*Math.max(0,Math.min(y+h,o[3])-Math.max(y,o[1]))*o[4]:0),0);
    if(this.pos&&this.pos[2]===W&&this.pos[3]===H&&!hit(this.pos))return;
    const g=msgT>0&&R($('msg'));if(g){g[4]=1;ob.push(g)} // เลี่ยงข้อความกลางจอเมื่อต้องย้ายอยู่แล้ว
    const l=10+sa.l,r=W-10-sa.r-w,c=(W-w)/2,t=10+sa.t,bt=H-10-sa.b-h,xs=[c,Math.min(r,l+220),l,r],mb=$('me').getBoundingClientRect().bottom,ys=[t,(mb<H/2?Math.max(mb,t+50):t+50)+6,bt,(H-h)/2,t+124];let best=null,bv=1e12;
    for(const y of ys)for(const x of xs){if(x<l-1||x>r+1||y>bt+1)continue;const v=hit([x,y]);if(v<bv){bv=v;best=[x,y,W,H]}}
    if(!best)best=[c,t,W,H];this.pos=best;e.style.left=Math.round(best[0])+'px';e.style.top=Math.round(best[1])+'px'},
  // เหตุการณ์ในสนาม คืน true เมื่อจัดการแล้ว ไม่ต้องใช้ข้อความของนัดจริง
  ev(k,d){
    if(k==='pt'){const v=+d.v||0;if(v>0)Snd.tone(880,.12,'square',.05,0,1320);else if(v<0)Snd.tone(220,.18,'square',.05,0,140);if(d.msg||v)say(d.msg||'',.9,v&&G.mode==='drill'?(v>0?'+':'−')+Math.abs(v)+' แต้ม':'');return true}
    if(k==='step'){Snd.up();say('เยี่ยม!',1);return true}
    if(k==='goal'){Snd.goal();if(G.mode!=='drill')say(d&&d.own?'เข้าประตูตัวเอง!':'ประตู!!!',1.2);return true}
    if(G.mode==='drill'||G.mode==='set'){if(k==='post')Snd.tone(320,.3,'triangle',.12);if(k==='post'||k==='save'||(k==='aerial'&&G.mode==='drill'))return true} // ข้อความมาจาก pt แล้ว
    return k==='set'||k==='sentoff'||k==='half'||k==='sub'||k==='full'},
  // ---------- โหมดอาชีพ ----------
  choose(k){const n=STATS.find(s=>s[0]===k)[1];modal(`<h2>ซ้อม${n}</h2><p>ใช้กิจกรรม 1 ครั้งและพลังงานเท่ากันทั้งสองแบบ</p><p><b>เล่นด่าน "${esc(this.name(k))}"</b> ได้ XP ตามดาว: 0 ดาว 60%, 1 ดาว 100%, 2 ดาว 125%, 3 ดาว 150%</p><p><b>ซ้อมอัตโนมัติ</b> ได้ XP 100%</p><div class="row">${btn('เล่นด่าน','tcplay:'+k,'go')}${btn('ซ้อมอัตโนมัติ','tauto:'+k)}${btn('ยกเลิก','close')}</div>`)},
  career(k){const r=Car.drillStart(C_(),k);if(!r)return closeModal();if(r.err){UI.msg=r.err;closeModal();return render()}UI.msg=r.msg||'';saveC();this.start({mode:'drill',drill:k,from:'career',tok:r.tok})}
};
SCR.train=()=>TrainUI.screen();
// คำสั่งของปุ่ม รวมเข้ากับ DO ใน main.js
const TDO={
 ttab:t=>{UI.a.tab=t;render()},twho:id=>{const x=document.querySelector('.whos').scrollLeft;TrainUI.pid=id;render();document.querySelector('.whos').scrollLeft=x},
 tmk:()=>openCreator({draft:S.main.draft||newDraft(),mode:'new',keep:1,back:{s:'train',a:{}},save:d=>{const p={...d,id:uid()};S.main.custom.unshift(p);S.main.draft=null;TrainUI.pid=p.id}}),
 tdrill:k=>TrainUI.start({mode:'drill',drill:k,from:'menu'}),tfree:()=>TrainUI.start({mode:'free',from:'menu'}),tsetgo:()=>TrainUI.start({mode:'set',from:'menu'}),
 tut:()=>TrainUI.start({mode:'tut',from:'menu',back:UI.scr}),tutno:()=>{S.main.tut=true;saveMain();render()},
 tnum:(k,d)=>{const f=TrainUI.free;f[k]=clamp(f[k]+ +d,0,10);TrainUI.changed()},tkeep:()=>{TrainUI.free.keepers=!TrainUI.free.keepers;TrainUI.changed()},
 tset:(k,v)=>{const s=TrainUI.setp;s[k]=k==='type'?v:+v;if(s.type==='corner'&&!s.side)s.side=1;TrainUI.changed()},
 topt:()=>TrainUI.options(),tagain:()=>TrainUI.start(G.again),tquit:t=>TrainUI.exit(t),thome:()=>{stopMatch();go('home')},
 tleave:()=>modal(`<h2>ออกจากด่านตอนนี้?</h2><p>จะได้ผลแบบ 0 ดาว คือ XP 60% และเล่นใหม่ไม่ได้</p><div class="row">${btn('ออก','tgive','go')}${btn('ซ้อมต่อ','resume')}</div>`),tgive:()=>TrainUI.end(true),tcar:()=>TrainUI.toCareer(),
 tpick:k=>TrainUI.choose(k),tcplay:k=>TrainUI.career(k),tauto:k=>{closeModal();DO.act('t_'+k)}
};
