// คำสั่งของทุกปุ่ม และวงรอบเกม
let G=null,paused=false,msgT=0; // G = {m, kind, side, end}
const cv=$('cv'),gx=cv.getContext('2d');
const saveMain=()=>Save.save('main'),saveC=()=>Save.save('c'+UI.slot);
const teamE=()=>teamBy(UI.a.id);
const cyc=(v,n,d)=>(v+d+n)%n;

// ---------- การแข่ง ----------
function startMatch(o){
  const tr=o.kind==='train';G=o;o.m=new(tr?Train:Match)({mins:cfg().mins,offside:cfg().offside,diff:()=>cfg().diff,talk:!tr,on:onEv,...o.opt,...(o.venue?{wx:o.venue.wx}:{})});o.m.venue=o.venue;coachOff();TrainUI.leave();if(tr)TrainUI.begin();paused=false;Inp.reset();Draw.key='';Draw.cam.x=300;
  document.body.classList.remove('home');document.body.classList.add('playing');document.body.classList.toggle('lock',!!o.m.lock);$('hud').hidden=false;closeModal();Pad.apply();Draw.resize(cv);Snd.start();Snd.level(.05);
  const g=o,go=()=>{if(G!==g)return;$('help').style.display='';setTimeout(()=>$('help').style.display='none',14000);say(o.title||'เริ่มการแข่งขัน',2.6,o.sub||(o.venue?Venue.text(o.venue):''),!tr);Snd.whistle();hud(true)};
  if(tr)go();else playScene(o.opt.startMin?'sub':o.ucl?'ucl':'in',go)}
// ---------- คัตซีน ----------
function playScene(kind,after){
  if(kind==='sub'&&!G.m.ctrl)return after();
  const m=G.m,sc=new Scene(m,kind,{still,fin:G.ucl&&G.ucl.fin,side:G.side||0,list:kind==='swap'?G.m.swaps.splice(0):null});if(sc.done)return after();G.scene=sc;G.after=after;G.at=performance.now();G.cardK=null;Draw.cam.x=1e4;document.body.classList.add('scene');if(kind==='end'||kind==='cup')Snd.level(.25);if(kind==='ucl'){Snd.level(.12);Snd.anthem()}if(kind==='cup')Snd.goal(4);drawCard()}
// คัตซีนย้ายทีม ใช้สนามและทีมใหม่ ไม่มีการแข่งขัน เซฟไว้แล้วก่อนเริ่ม
function playMove(v,after){playCut('move',v,after)}
function playCut(kind,v,after){
  const C=C_(),m=new Match({teams:[Car.lineup(C,Car.team(C),true),clone(v.a)],mins:6,on(){}});m.venue=v.venue||Venue.plain(m.teams[0]);m.star=m.pl.find(p=>p.ref.id===C.meId);G={kind,m,side:0,mv:v};paused=false;Inp.reset();Draw.key='';Draw.cam.x=300;closeModal();
  document.body.classList.remove('home');document.body.classList.add('playing');Draw.resize(cv);Snd.start();Snd.level(.08);playScene(kind,()=>{stopMatch();after()})}
// คัตซีนอำลาสนาม เล่นครั้งเดียวหลังนัดสุดท้ายของฤดูกาลอำลา
function playBye(after){const C=C_(),f=C&&C.farew;if(!f||f.seen||C.bye!==C.season)return after();f.seen=1;saveC();const opp=Car.team(C,f.oid)||C.teams.find(t=>t.id!==C.club);
  playCut('bye',{a:opp,p:Car.me(C),t:Car.team(C),f,tot:C.tot,cups:C.trophies.length,n:C.hist.length},after)}
// ชูถ้วยเมื่อกดจำลองผลนัดชิงแล้วได้แชมป์
const playCup=(venue,b,after)=>playCut('cup',{a:b,venue},after);
function drawCard(){const sc=G.scene,k=sc.card||sc.kind+'-'+sc.step;if(k===G.cardK)return;G.cardK=k;$('scenec').innerHTML=SceneUI.html(sc,G)}
function endScene(){const g=G,f=g.after;g.scene.end();g.scene=g.after=null;Snd.hush();document.body.classList.remove('scene');$('scenec').innerHTML='';Inp.reset();g.m.shBlock=true;Draw.cam.x=1e4;accu=0;f()}
const skipScene=()=>{if(G&&G.scene&&performance.now()-G.at>350){endScene();return true}return false};
function stopMatch(){Snd.hush();coachOff();document.body.classList.remove('scene');G=null;TrainUI.leave();paused=false;document.body.classList.remove('playing','lock','tline');$('tl').hidden=true;$('hud').hidden=true;Snd.level(0,.2);Inp.reset()}
function demo(){const t=teamsAll(),a=pick(t);let b=pick(t);while(b===a)b=pick(t);const v=Venue.quick(a);G={kind:'demo',m:new Match({teams:[a,b],mins:6,hurt:false,wx:v.wx,on(){}}),side:0};G.m.venue=v;Draw.key=''}
function say(x,t=1.6,sub='',top=false){$('msg').classList.toggle('top',top);$('msg').innerHTML=esc(x)+(sub?`<small>${esc(sub)}</small>`:'');msgT=t}
// กล่องโค้ช: รูป ชื่อ คำพูด และคำสั่งที่กำลังทำ
let coT=0,coK='';function coachOff(){coT=0;coK='';$('coach').hidden=true}
function coachBox(d){if(!G||G.kind==='demo'||G.fast||G.scene)return;const c=d.c,m=G.m;G.co={img:portraitURL({id:c.id},c.id==='mgr'?null:m.kits[d.t]),n:c.name,x:d.x,k:d.k,i:(G.co?G.co.i:0)+1};coT=4.5;coachDraw();if(d.k==='order')Snd.tone(700,.1,'triangle',.05)}
function coachDraw(){const m=G.m,e=$('coach'),q=G.co,o=m.ord&&m.ctrl?m.ord:null,on=coT>0&&q,left=o?Math.max(0,Math.ceil(o.end-m.clock)):0,k=on?'s'+q.i:o?'o'+o.k+o.v+left:'';if(k===coK)return;coK=k;e.hidden=!k;if(!k)return;
  e.className=on?q.k:'mini';e.innerHTML=on?`<img src="${q.img}" alt=""><p><b>โค้ช${esc(q.n)}</b>${esc(q.x)}</p>`:`<p><b>คำสั่งโค้ช</b>${esc(m.orderText(o))}${o.n?` <b class="f">${o.v}/${o.n}</b>`:''} เหลือ ${left}'</p>`}
const fresh=()=>{const f=Car.takeFresh();if(f.length)Snd.up();return f.length?`<p class="note">${f.join('<br>')}</p>`:''};
const AIRN={header:'โหม่ง',volley:'วอลเลย์',bicycle:'จักรยานอากาศ',curl:'ปั่นโค้ง',triv:'ไซด์ก้อย'};
function onEv(k,d){
  if(!G||!G.m)return;if(G.grab&&(k==='style'||k==='advise')){if(k==='advise'){G.adv=d.k;G.notes.push('แนะนำให้ใช้สไตล์'+STYLES[d.k].n+' เปลี่ยนได้ในเมนูหยุดเกม')}else G.notes.push(G.m.teams[d.t].short+' เปลี่ยนเป็น'+STYLES[d.k].n);return}
  if(G.kind==='train'&&TrainUI.ev(k,d))return;
  if(k==='kick')Snd.kick(d.v);else if(k==='burst'){Snd.tone(300,.25,'sawtooth',.03,0,900)}else if(k==='msg')say(d);else if(k==='aerial'){if(d.p===G.m.ctrl||(d.s==='bicycle'&&G.kind!=='demo'))say(AIRN[d.s]+'!',1)}else if(k==='whistle')Snd.whistle(d.end===2?3:d.end?2:1);
  else if(k==='goal'){Snd.goal(FEST-.5);say(d.own?'เข้าประตูตัวเอง!':d.bend?TRAITS[d.bend].n+' ประตู!!!':'ประตู!!!',FEST-.5,d.p.ref.name+(d.a?' (ส่งโดย '+d.a.ref.name+')':'')+(G.sur?' '+G.sur:''));G.sur=''}
  else if(k==='save')say(d.sup?'ซุปเปอร์เซฟ!':'เซฟ!',d.sup?1.5:.9,d.sup?d.p.ref.name:'');else if(k==='trait'){if(d.p===G.m.ctrl)say(TRAITS[d.k].n+'!',.9)}else if(k==='post'){say('ชนเสา!',1);Snd.tone(320,.3,'triangle',.12)}
  else if(k==='style'){coachBox({...d,k:'say',x:G.m.teams[d.t].short+' เปลี่ยนไปเล่นแบบ'+STYLES[d.k].n})}else if(k==='coach')coachBox(d);else if(k==='advise'){G.adv=d.k;if(G.kind==='mgr')say('ผู้ช่วยแนะนำสไตล์'+STYLES[d.k].n,2,'',true);else coachBox({...d,k:'say',x:'ลองใช้สไตล์'+STYLES[d.k].n+' เปลี่ยนได้ในเมนูหยุดเกม'})}
  else if(k==='half'){const go=()=>{say('ครึ่งหลัง สลับแดน',1.8);Snd.whistle()};if(G.kind==='demo'||G.fast)return;G.notes=[];G.talk='';G.grab=1;G.m.coachReview();G.grab=0;playScene('half',G.kind==='mgr'?()=>{go();G.hf=1;G.tk='';UI.m='subs';MDay.pause()}:go)}else if(k==='hurt'){if(G.kind!=='demo'){Snd.tone(220,.25,'triangle',.08);say(d.msg||'บาดเจ็บ!',2.4,d.p.ref.name+' '+d.h.n+(d.h.h?' ต้องเปลี่ยนตัวออก':' เล่นต่อได้'));hud(true)}}else if(k==='call')Snd.tone(880,.08);else if(k==='second')Snd.tone(520,.08);
  else if(k==='sentoff'){const g=G;const run=()=>{if(G===g&&!g.done){if(g.scene||!paused&&(g.m.swaps||[]).length)return void setTimeout(run,300);closeModal();paused=false;g.fast=1;g.m.runOut();endMatch()}};setTimeout(run,d&&d.sub?4200:d&&d.hurt?2600:1600)}
  else if(k==='surge'){if(G.kind!=='demo'&&!G.fast)G.sur=d.p&&d.p===G.m.ctrl?'คู่แข่งส่งคนตามประกบคุณ':'คู่แข่งถอยตั้งรับแน่นขึ้น'}
  else if(k==='set'&&d.type==='corner'&&G.kind!=='demo'&&!G.fast&&!G.scene)say(d.t===G.side?'แผนเตะมุม':'คู่แข่งเตะมุม',1.8,SETP[G.m.style[d.t]].n,true)
  else if(k==='set'&&G.m.ctrl===d.p&&d.type==='pen')say('จุดโทษของคุณ',1.8,'เล็งขึ้นหรือลง แล้วกดยิงค้าง')}
let hudT=0;function hud(force){
  const m=G.m;if(G.mode==='tut'&&TrainUI.pos)TrainUI.dock();if(!force&&(hudT-=1)>0)return;hudT=8;const tr=G.kind==='train';if(tr)TrainUI.hud();const c=Math.floor(m.clock),lim=m.half===1?45:90,T=c>lim?lim+'+'+(c-lim):c+"'",k=m.kits;
  if(!tr)$('score').innerHTML=`<i style="background:${esc(k[0].c1)}"></i><span>${esc(m.teams[0].short)}</span><span class="n">${m.score[0]}-${m.score[1]}</span><span>${esc(m.teams[1].short)}</span><i style="background:${esc(k[1].c1)}"></i><span class="t">${T}</span>`;
  const p=m.ctrl,id=p?p.ref.id+(p.cap?'c':'')+(p.inj?'i':''):'';if($('me').dataset.id!==id){$('me').dataset.id=id;$('me').innerHTML=p?`<img src="${portraitURL(p.ref,Draw.kitOf(m,p))}" alt=""><div><span>${esc(p.ref.name)}${capTag(p.cap)}${injTag(p)}</span><i><b></b></i><small></small></div><span id="sks">${capTag(p.cap)}${injTag(p)}${p.tt.map(k=>`<em class="sk own" data-tr="${k}">${TRAITS[k].s}</em>`).join('')}${skillsOf(p.ref).map(([k,l])=>`<em class="sk t${l}" data-k="${k}">${SKILLS[k][1]}</em>`).join('')}</span>`:''}
  $('me').hidden=!p;if(p){if(p.tt.length){const v=m.human>=0?m.preview():null,q=v&&v.bend;$('me').querySelectorAll('[data-tr]').forEach(e=>e.classList.toggle('on',!!q&&e.dataset.tr===(q.k||'triv')))}const e=$('me').querySelector('[data-k=pac]');if(e){e.classList.toggle('on',p.burst>0);e.textContent=p.burst>0?SKILLS.pac[1]+' '+Math.ceil(p.burst):SKILLS.pac[1]}$('me').querySelector('i b').style.width=p.sta*100+'%';$('me').querySelector('small').textContent=m.lock&&!tr?'ฟอร์ม '+p.s.rate.toFixed(1):p.slot[0]+' '+ovrAt(p.ref,p.slot[0])}}
// ป้ายปุ่มสัมผัสตามการครองบอล
let padKey='';function pad(){const m=G.m,p=m.ctrl,own=m.hasBall(p),call=m.canCall(p),foe=!!(p&&!own&&m.b.owner&&m.b.owner.t!==p.t),k=own?'own':call?'call':m.airReady(p)?'air':m.canSecond(p)?'sec':'def';if(k+foe===padKey)return;padKey=k+foe;$('btns').className=own?'':'def';$('b-ps').classList.toggle('no',!own&&!call);$('b-sp').innerHTML=foe?'วิ่ง+<br>แย่ง':'วิ่งเร็ว';$('b-th').textContent=own?'ทะลุ':'สไลด์';$('b-sh').innerHTML=own?'ยิง':k==='air'?'ลูกกลาง<br>อากาศ':k==='call'?'ขอบอล':'แนวรับ<br>ที่ 2';$('b-sh').classList.toggle('air',k==='air');$('b-sh').classList.toggle('no',k==='def');$('b-sh').setAttribute('aria-disabled',k==='def')}
function pauseMenu(){if(!G||G.scene||G.kind==='demo'||G.m.over)return;paused=true;Snd.level(0,.1);if(G.kind==='train')return TrainUI.pause();if(G.kind==='mgr')return MDay.pause();const car=G.kind!=='quick'&&!G.free,m=G.m,t=m.human;UI.mf=pauseMenu;
  const I=[['game','เกม'],...(m.ctrl?[['me','นักเตะ']]:[]),['diff','ความยาก'],...(car?[]:[['style','สไตล์ทีม',!!G.adv],['subs','จัดทีม']]),['opt','ปุ่มและเสียง']],cur=I.some(i=>i[0]===UI.m)?UI.m:'game';
  const V={game:()=>`<div class="mid"><b class="big">${m.score[0]}-${m.score[1]}</b><p>${esc(m.teams[0].name)} พบ ${esc(m.teams[1].name)} นาทีที่ ${Math.floor(m.clock)}</p></div>${G.kind==='career'&&C_().mis?`<p class="note">ภารกิจ: ${Mission.text(C_().mis.k,m.mins,m.o.startMin>0)}</p>`:''}`,
   me:()=>{const p=m.ctrl;return`<div class="row">${ovrTag(ovr(p.ref))}<b class="f">${esc(p.ref.name)}</b><span class="mut">แรง ${Math.round(p.sta*100)}% ฟอร์ม ${p.s.rate.toFixed(1)}</span></div>${trBox(p.ref)+skillBox(p.ref)}`},
   diff:()=>`<h2>ระดับความยาก</h2>${diffSeg()}<p class="mut">มีผลทันที</p>`,
   style:()=>`${G.adv?`<p class="note">โค้ชแนะนำ: ${STYLES[G.adv].n}</p>`:''}${styleGrid(m.style[G.side],'mst',coachOf(m.teams[G.side]).style)}`,
   subs:()=>matchBoard(),
   opt:()=>`<h2>ปุ่มและเสียง</h2><div class="row">${btn('จัดปุ่ม','padedit')}${tog('เสียง','sound')}${fsBtn()}</div>${namesSeg()}`};
  modal(dlg({title:'หยุดเกม',items:I,cur,cls:cur==='subs'?'ov':'',body:V[cur](),foot:`<span class="g">${car?btn('จำลองจนจบนัด','fastend'):btn('ออกจากการแข่ง','quitm')}</span>${btn('เล่นต่อ','resume','go')}`}),'dl')}
function endMatch(){
  if(G&&G.kind==='train')return TrainUI.end();const g=G,m=g.m,s=g.side;if(!g||g.done)return;g.done=1;const st=m.stat,ps=m.poss[0]/(m.poss[0]+m.poss[1])*100,best=bestOf(m);let mine='',champ=false;
  if(g.kind==='mgr'){const e=MDay.end(g);mine=e.html;champ=e.champ}else if(g.free){const e=tourEnd(g);mine=e.html;champ=e.champ}else if(g.kind!=='quick'){const r=Car.fromMatch(C_(),m,s);if(g.pre){r.gf+=0}if(r.me)mine=`<p class="note">ฟอร์มของคุณ ${r.me.rate.toFixed(1)}, ${r.me.g} ประตู ${r.me.a} แอสซิสต์ ใน ${r.me.mins} นาที</p>`;const hurtNote=()=>r.hurtText?`<p class="note">${r.hurtText}</p>`:'';const C=C_();if(g.kind==='nat')Car.finishNat(C,r);else if(g.kind==='ucl'){Ucl.finish(C,r);champ=r.u.champ;mine=uclRes(C,r)+mine}else if(g.kind==='tour'){Tour.finish(C,r);champ=r.t.champ;mine=TUI.res(g.T,r.t)+mine}else Car.finishWeek(C,r);if(r.misText&&g.kind==='career')mine+=`<p class="note">${r.misText}</p>`;if(r.ordText)mine+=`<p class="note">${r.ordText}</p>`;mine+=hurtNote()+fresh();UI.msg='';saveC()}
  const row=(a,n,b)=>`<tr><td style="text-align:left"><b>${a}</b></td><td style="text-align:center">${n}</td><td><b>${b}</b></td></tr>`;
  const ev=m.log.filter(l=>l.k!=='sub').map(l=>`<p>${l.m}' ${esc(m.teams[l.t].short)} ${({goal:'ประตู',own:'ประตู (เข้าประตูตัวเอง)',yel:'ใบเหลือง',red:'ใบแดง',inj:'บาดเจ็บ'})[l.k]} <b>${esc(l.n)}</b>${l.i?' '+l.i+(l.h2?' ออกจากสนาม':''):''}${l.h?' ('+AIRN[l.h]+')':''}${l.a?' ส่งโดย '+esc(l.a):''}</p>`).join('');
  const V={res:()=>`<div class="vs"><div><img src="${badgeURL(m.teams[0])}" alt=""><b>${esc(m.teams[0].name)}</b></div><span class="big">${m.score[0]}-${m.score[1]}</span><div><img src="${badgeURL(m.teams[1])}" alt=""><b>${esc(m.teams[1].name)}</b></div></div>${mine}<p class="mid">ยอดเยี่ยมประจำนัด: <b>${esc(best.ref.name)}</b> ${best.s.rate.toFixed(1)}</p>`,
   ev:()=>`<div class="log">${ev||'<p>ไม่มีเหตุการณ์สำคัญ</p>'}</div>`,
   stat:()=>`<table>${row(ps.toFixed(0)+'%','ครองบอล',(100-ps).toFixed(0)+'%')}${row(st[0].sh,'ยิง',st[1].sh)}${row(st[0].on,'เข้ากรอบ',st[1].on)}${row(st[0].co,'เตะมุม',st[1].co)}${row(st[0].fo,'ฟาวล์',st[1].fo)}</table>`};
  UI.m='res';const show=UI.mf=()=>modal(dlg({title:'จบการแข่งขัน',items:[['res','ผลการแข่ง'],['ev','เหตุการณ์'],['stat','สถิติ']],cur:UI.m,body:V[UI.m](),foot:`<span class="g"></span>${btn('ไปต่อ','done','go')}`}),'dl');
  if(g.fast)show();else{if(champ)m.star=g.kind==='mgr'||g.free?m.cap[s]:m.pl.find(p=>p.ref.id===C_().meId)||null;playScene(champ?'cup':'end',show)}}
function careerMatch(play){
  const C=C_(),t=Car.team(C),n=Car.next(C),role=Car.role(C),a=Car.lineup(C,t,role!=='out'),b=clone(n.opp);UI.msg='';
  if(!play||role==='out'){const r=Car.sim(C,a,b,role);Car.finishWeek(C,r);saveC();playBye(()=>{render();toast(`<b class="big">${r.gf}-${r.ga}</b><br>${esc(t.name)} พบ ${esc(b.name)}${r.me?`<br>ฟอร์มของคุณ ${r.me.rate.toFixed(1)}, ${r.me.g} ประตู ${r.me.a} แอสซิสต์${r.hurtText?'<br>'+r.hurtText:''}`:'<br>คุณไม่ได้ลงสนาม'}${fresh()}`)});return}
  const side=n.home?0:1,late=role==='sub',[x,y]=late?simScore(teamPower(a),teamPower(b),.62):[0,0];
  startMatch({kind:'career',side,venue:Venue.career(C),title:late?'ลงสนามนาทีที่ 60!':Cal.long(Cal.match(C.season,C.week)),opt:{teams:side?[b,a]:[a,b],human:side,lock:C.meId,hurtK:Car.hurtK(C),trust:C.m.trust,startMin:late?60:0,score:side?[y,x]:[x,y]}})}
// นัดถ้วยยุโรป rest = ขอพัก
function uclMatch(play,rest){
  const C=C_(),M=Ucl.mine(C),t=Car.team(C),role=rest?'out':Ucl.role(C),a=Car.lineup(C,t,role!=='out'),b=Ucl.opp(C,M.o.id),venue=Venue.ucl(C),R=UCLR[M.k];UI.msg='';
  if(!play||role==='out'){const r=Car.sim(C,a,b,role);Ucl.finish(C,r,rest);saveC();const f=()=>{render();toast(`<b class="big">${r.gf}-${r.ga}</b><br>${esc(t.name)} พบ ${esc(b.name)}${r.me?`<br>ฟอร์มของคุณ ${r.me.rate.toFixed(1)}, ${r.me.g} ประตู ${r.me.a} แอสซิสต์${r.hurtText?'<br>'+r.hurtText:''}`:'<br>คุณไม่ได้ลงสนาม'}${uclRes(C,r)}${fresh()}`)};return r.u.champ?playCup(venue,b,f):f()}
  const side=M.home?0:1,late=role==='sub',[x,y]=late?simScore(teamPower(a),teamPower(b),.62):[0,0];
  startMatch({kind:'ucl',side,venue,ucl:{rn:R.n,fin:M.fin,sub:SCR.uclLeg(M)},title:late?'ลงสนามนาทีที่ 60!':UCLN+' '+R.n,opt:{teams:side?[b,a]:[a,b],human:side,lock:C.meId,hurtK:Car.hurtK(C),trust:C.m.trust,startMin:late?60:0,score:side?[y,x]:[x,y]}})}
function natMatch(play){const C=C_(),a=Car.natTeam(C),b=Car.natOpp(C.nat,C);if(!play){const r=Car.sim(C,a,b,'start');const o=C.nat[0];Car.finishNat(C,r);saveC();render();toast(`${Car.natName(C)} ${r.gf}-${r.ga} ${o}<br>ฟอร์มของคุณ ${r.me.rate.toFixed(1)}${r.hurtText?'<br>'+r.hurtText:''}${fresh()}`);return}
  startMatch({kind:'nat',side:0,venue:Venue.nat(C),title:Car.natName(C),opt:{teams:[a,b],human:0,lock:C.meId,hurtK:Car.hurtK(C),trust:C.m.trust}})}

// ---------- คำสั่ง ----------
// เพดาน OVR ของหน้าสร้าง: นักเตะใหม่ในอาชีพเริ่มได้ไม่เกิน 70
const capOf=a=>a.mode==='career'?OVR_CAR:OVR_MAX;
function openCreator(a){a.draft.bd=bornOf(a.draft);a.max=Math.max(capOf(a),ovr(a.draft));a.base=clone(a.draft);a.back=a.back||{s:UI.scr,a:UI.a};go('creator',a)}
const rr=()=>render(),chg=f=>{f();saveMain();render()};
const editP=(p,o)=>({draft:{...clone(p),ft:{...feetOf(p)},cel:celOf(p).slice(),tr:traitsOf(p).slice(),...bodyOf(p),look:clone(lookOf(p)),st:clone(p.st)},...o});
const DO={...TDO,
 upd:()=>Upd.run(),lvup:k=>{const C=C_();if(!Car.usePt(C,k)){Hold.stop();return}const f=Car.takeFresh();if(f.length){UI.a.lm=f.join('<br>');Snd.up()}saveC();rr()},
 ftup:k=>{const C=C_();if(!Car.useFt(C,k))return;const f=Car.takeFresh();UI.a.lm=f.join('<br>')||'เท้า'+FOOTN[k]+'ขึ้นเป็น '+Car.me(C).ft[k]+' ดาว';Snd.up();saveC();rr()},
 nask:v=>{const d=UI.a.nd;if(!d)return;v=+v;d.w=d.w===v?0:v;UI.a.nq='';rr()},
 skips:()=>skipScene(),sec:k=>{Object.assign(UI.a,{tab:k,sel:null,from:null,club:null,land:null,lp:0,peek:null,ask:0,neg:null,nd:null,nm:'',nq:'',lm:'',qc:null,ql:null,cm:0,nday:null,tm:''});rr()},
 sub:(k,v)=>{UI.st[k]=v;if(k==='add')UI.a.from=null;rr()},side:()=>{cfg().side=!sideOn();UI.a.peek=null;saveMain();rr()},peek:id=>{UI.a.peek=id;if(!sideOn()){cfg().side=true;saveMain()}rr()},
 msec:k=>{UI.m=k;UI.mf();const b=$('modal').querySelector('[data-do="msec:'+k+'"]');b&&b.focus()},mst:k=>{if(G&&G.m.setStyle(G.side,k)&&G.adv===k)G.adv=null;pauseMenu()},
 cnat:v=>{DR().nat=v;dr()},cpos:v=>IN.cpos(v),cfoot:v=>{const d=DR();if(d.foot===v||UI.a.mode==='look'&&Car.footLock(C_()))return;d.foot=v;const f=d.ft;if((f[v]-f[v==='L'?'R':'L'])<0)d.ft={L:f.R,R:f.L};dr()},cft:(k,n)=>{const d=DR();if(UI.a.mode==='career'||UI.a.mode==='look'||!FOOTN[k])return;d.ft={...d.ft,[k]:clamp(+n,1,5)};if(d.ft.L!==d.ft.R)d.foot=d.ft.L>d.ft.R?'L':'R';dr()},
 cel:i=>{const d=DR();i=+i;const j=d.cel.indexOf(i);if(j>=0)d.cel.splice(j,1);else{if(d.cel.length>2)d.cel.shift();d.cel.push(i)}dr()},
 ctr:k=>{const a=UI.a,d=DR(),n=a.mode==='career'?1:TRAIT_MAX,i=d.tr.indexOf(k);if(i>=0)d.tr.splice(i,1);else if(traitOk(k,d.pos)&&ageOk(k,d)&&(k!=='lead'||a.mode!=='career')){if(d.tr.length>=n)d.tr.shift();d.tr.push(k)}dr()},
 ctu:k=>{UI.a.tm=Car.useTrait(C_(),k);saveC();rr()},
 padedit:()=>Pad.open(),padsave:()=>Pad.close(true),padcancel:()=>Pad.close(false),padreset:()=>{Pad.d=Pad.fix(null);Pad.apply();const b=$('padbar');b.querySelector('[data-in=psize]').value=100;b.querySelector('[data-in=pop]').value=86;$('psv').textContent='100%';$('pov').textContent='86%'},
 fs:()=>Scr.toggle().then(ok=>{if(!ok)modal(Scr.help()+(G&&G.kind!=='demo'?btn('กลับ','pause','go'):btn('ตกลง','close','go')))}),
 go:s=>go(s),home:()=>go('home'),close:closeModal,yes:()=>{const f=askFn;closeModal();f&&f()},
 diff:i=>{cfg().diff=+i;saveMain();if(!$('modal').hidden&&G&&G.kind!=='demo')pauseMenu();else render()},mins:n=>chg(()=>cfg().mins=+n),
 names:i=>{cfg().names=+i;saveMain();if(paused&&UI.mf)UI.mf();else render()},
 tog:k=>{cfg()[k]=!cfg()[k];saveMain();if(k==='sound'&&cfg().sound)Snd.start();if(paused)pauseMenu();else render()},
 export:()=>Save.exportFile().catch(()=>toast('ยังไม่ได้บันทึกไฟล์')),
 quick:()=>{UI.st.ql0=UI.st.ql1=null;go('quick',{t:[teamsAll()[8].id,teamsAll()[1].id],tab:'me'})},qpick:id=>{const o=UI.a.tab==='op';UI.a.t[o?1:0]=id;UI.a.tab=o?'rule':'op';rr()},
 qland:k=>{const i=UI.a.tab==='op'?1:0;if(k){UI.st['ql'+i]=k;UI.a.lp=0}else UI.a.lp=1;rr()},
 qucl:v=>{UI.a.ucl=+v;rr()},
 qplay:()=>{UI.last=UI.a;const[a,b]=UI.a.t.map(teamBy),u=UI.a.ucl&&Ucl.quickOk(a,b);startMatch({kind:'quick',side:0,venue:u?Venue.cup(a,World.landOf(a.id),randi(1,12),Math.random()):Venue.quick(a),...(u?{title:UCLN,ucl:{rn:'นัดพิเศษ',fin:false,sub:'แข่งนัดเดียว'}}:{}),opt:{teams:UI.a.t.map(i=>clone(teamBy(i))),human:0}})},
 pause:()=>{UI.m='game';pauseMenu()},resume:()=>{useDraft();if(G)G.hf=0;UI.m=UI.sub=null;closeModal();paused=false;Snd.level(.05);Inp.reset()},
 bd:id=>{if(!G||!draft())return;const s=G.bs;if(!s||s===id)G.bs=s===id?null:id;else{const w=Lineup.drop(draft(),s,id);G.bs=w==='-'?id:null;if(w&&w!=='-')toastMini(w)}UI.mf()},bdf:f=>{Lineup.form(draft(),f);G.bs=null;UI.mf()},bdx:()=>{G.dr=G.bs=null;UI.mf()},
 quitm:()=>{const f=G&&G.free;stopMatch();f?go('tours'):go('quick',UI.last)},fastend:()=>{useDraft();G.hf=0;closeModal();paused=false;G.fast=1;G.m.auto=1;G.m.runOut();endMatch()},
 done:()=>{const q=G&&G.kind==='quick',g=G&&G.kind==='mgr',f=G&&G.free;stopMatch();closeModal();if(g)return go('mgr');if(f)return go('tours');if(q)go('quick',UI.last);else playBye(()=>go('career'))},
 // ทีม
 newteam:()=>{const t=newTeam('ทีมใหม่ของฉัน');t.badge=randi(0,5);teamsAll().push(t);saveMain();go('team',{id:t.id})},team:id=>go('team',{id}),
 form:f=>chg(()=>{teamE().form=f;autoXI(teamE())}),sty:k=>chg(()=>{if(STYLES[k])teamE().style=k}),
 chired:i=>{const t=teamE();t.coach=clone(COACH_POOL[i]);t.style=t.coach.style;saveMain();rr()},
 autoxi:()=>chg(()=>autoXI(teamE())),
 psel:id=>{const t=teamE(),s=UI.a.sel;if(!s||s===id){UI.a.sel=s===id?null:id;return rr()}const a=t.xi.indexOf(s),b=t.xi.indexOf(id);if(a<0&&b<0){UI.a.sel=id;return rr()}if(a>=0)t.xi[a]=id;if(b>=0)t.xi[b]=s;UI.a.sel=null;saveMain();rr()},
 pedit:id=>{const t=teamE(),p=byId(t,id);openCreator(editP(p,{mode:'team',title:'แก้ไขนักเตะ',kit:t.kit,back:{s:'team',a:{id:t.id,tab:'squad'}},save:d=>{Object.assign(p,d)}}))},
 pdel:id=>ask('เอานักเตะคนนี้ออกจากทีม?','เอาออก',()=>chg(()=>{const t=teamE();t.players=t.players.filter(p=>p.id!==id);UI.a.sel=null;fixXI(t)})),
 pnew:()=>{const t=teamE();openCreator({draft:newDraft(),mode:'new',title:'สร้างนักเตะเข้าทีม',kit:t.kit,back:{s:'team',a:{id:t.id,tab:'squad'}},save:d=>{const p={...d,id:uid()};S.main.custom.push(clone(p));Car.join(null,t,{...clone(p),id:uid()})}})},
 addfrom:id=>{UI.a.from=id||null;rr()},
 addp:(f,id)=>{const src=f==='m'?S.main.custom.find(p=>p.id===id):byId(teamBy(f),id),t=teamE();if(t.players.length>=26)return toast('ทีมเต็มแล้ว มีได้ไม่เกิน 26 คน');Car.join(null,t,{...clone(src),ft:{...feetOf(src)},...bodyOf(src),cel:celOf(src).slice(),tr:traitsOf(src).slice(),look:clone(lookOf(src)),id:uid()});saveMain();rr();toast(esc(src.name)+' เข้าทีมแล้ว')},
kpat:d=>chg(()=>{const k=teamE()[UI.st.kit||'kit'];k.pat=LOOKS.pat[cyc(LOOKS.pat.indexOf(k.pat),6,+d)]}),kc:(c,i)=>chg(()=>teamE()[UI.st.kit||'kit'][c]=SWATCH[i]),badge:d=>chg(()=>teamE().badge=cyc(teamE().badge||0,6,+d)),
 treset:()=>ask('คืนค่าทีมนี้เป็นแบบเริ่มต้น?','คืนค่า',()=>chg(()=>{const i=teamsAll().indexOf(teamE());teamsAll()[i]=baseTeams().find(t=>t.id===UI.a.id)})),
 tdel:()=>ask('ลบทีมนี้ถาวร?','ลบทีม',()=>{S.main.teams=teamsAll().filter(t=>t.id!==UI.a.id);saveMain();go('teams')}),
 // นักเตะของฉัน
 mk:()=>openCreator({draft:fixDraft(S.main.draft),mode:'new',keep:1,save:d=>{S.main.custom.unshift({...d,id:uid()});S.main.draft=null}}),
 medit:id=>{const p=S.main.custom.find(q=>q.id===id);openCreator(editP(p,{mode:'team',title:'แก้ไขนักเตะ',save:d=>Object.assign(p,d)}))},
 mdel:id=>ask('ลบนักเตะคนนี้?','ลบ',()=>chg(()=>{S.main.custom=S.main.custom.filter(p=>p.id!==id);TrainUI.forget(k=>k===id)})),
 // หน้าสร้างตัว
 ctab:t=>{UI.a.tab=t;rr()},lk:(k,d)=>{const L=DR().look;if(k==='pat')L.shirt.pat=LOOKS.pat[cyc(LOOKS.pat.indexOf(L.shirt.pat),6,+d)];else L[k]=cyc(L[k],LOOKS[k].length,+d);dr()},
 lc:(k,i)=>{DR().look[k]=+i;dr()},ls:(k,i)=>{const L=DR().look;if(k==='boot')L.boot=SWATCH[i];else{L.shirt[k]=SWATCH[i];if(k==='c1')L.shirt.sock=SWATCH[i]}dr()},lrand:()=>{DR().look=randLook();dr()},
 // ปรับรายค่า: เพิ่มได้ตราบใดที่ OVR ไม่เกิน 90
 pt:(k,s)=>{const d=DR(),o=ovr(d),v=d.st[k];for(const n of[2,1]){d.st[k]=clamp(v+s*n,5,99);if(s<0||ovr(d)<=capOf(UI.a)||!WEIGHT[d.pos][STATS.findIndex(x=>x[0]===k)])return dr();d.st[k]=v}Hold.stop();toast('OVR ตั้งได้ไม่เกิน '+capOf(UI.a)+(o>capOf(UI.a)?' นักเตะคนนี้เกินแล้วจากการพัฒนา จึงลดได้อย่างเดียว':''))},
 streset:()=>{const d=DR();d.st=resetSt(d,UI.a.base);UI.a.snap=null;dr()},
 cback:()=>{const b=UI.a.back;go(b.s,b.a)},
 csave:()=>{const a=UI.a,d=a.draft;if(!splitName(d.name)[0]){UI.a.tab='name';rr();return toast(a.mode==='mgr'?'ใส่ชื่อผู้จัดการก่อน':'ใส่ชื่อนักเตะก่อน')}if(a.mode==='mgr')return a.save(d);if(!okCel(d.cel)){UI.a.tab='cel';rr();return toast('เลือกท่าดีใจให้ครบ 3 ท่าก่อน')}if(ovr(d)>a.max)d.st=fitOvr(d.st,d.pos,capOf(a));const o={name:d.name.trim(),num:clamp(+d.num||1,1,99),pos:d.pos,foot:d.foot,ft:a.mode==='career'?footSet(d.foot,3,1):{...feetOf(d)},age:clamp(Math.round(+d.age)||17,16,45),bd:bornOf(d),...bodyOf(d),look:clone(d.look),st:clone(d.st),cel:d.cel.slice(),tr:fixTraits((d.tr||[]).filter(k=>a.mode==='look'||ageOk(k,d)&&(a.mode!=='career'||k!=='lead')),d.pos,a.mode==='career'?1:TRAIT_MAX)};a.save(o);saveMain();if(!a.noBack)go(a.back.s,a.back.a)},
 // อาชีพ
 cnew:i=>{UI.slot=+i;openCreator({draft:newDraft(),mode:'career',title:'สร้างนักเตะของคุณ',ok:'ไปเลือกสโมสร',noBack:1,save:d=>{UI.newP=d;go('club',{})}})},
 cpick:i=>{UI.slot=+i;go('club',{pick:1})},
 cclub:id=>{const t=id&&teamBy(id);if(UI.a.pick||!t||!t.div){UI.a.club=id||null;UI.a.land=null;return rr()}DO.csign(id,World.landOf(id)||'TH')},
 // ทีมที่สร้างเองเลือกลีกที่จะเข้าร่วม
 cland:k=>{if(UI.a.pick){UI.a.land=k;return rr()}DO.csign(UI.a.club,k)},cwant:k=>{C_().want=LEAGUES[k]?k:null;saveC();rr()},
 csign:(id,land)=>{
  const t=teamBy(id);ask('เริ่มอาชีพกับ '+esc(t.name)+' ในลีก'+landName(land)+'?','เซ็นสัญญา',()=>{const C=S['c'+UI.slot]=Car.create(teamsAll(),id,UI.newP,null,land);Car.checkCap(C);Car.takeFresh();saveC();UI.msg='';go('career')})},
 cstart:pid=>{const C=S['c'+UI.slot]=Car.create(teamsAll(),UI.a.club,null,pid,UI.a.land||World.landOf(UI.a.club)||'TH');Car.checkCap(C);Car.takeFresh();saveC();UI.msg='';go('career')},
 copen:i=>{UI.slot=+i;UI.msg='';go('career')},cdel:i=>ask('ลบเส้นทางอาชีพช่อง '+(+i)+' ถาวร?','ลบ',()=>{S['c'+i]=null;Save.save('c'+i);TrainUI.forget(k=>k.startsWith('c'+i+'-'));saveMain();render()}),
 bdlater:()=>{const C=C_();if(C.bd)C.bd.seen=1;Object.assign(UI.a,{bday:0,bh:0,bw:0});saveC();rr()},bdopen:()=>{UI.a.bday=1;rr()},
 bdok:()=>{const C=C_();if(!C.bd)return;const p=Car.me(C),h=UI.a.bh,w=UI.a.bw,b=bodyOf(p);if(h===b.h&&w===b.w)return DO.bdlater();Car.grow(C,h,w);UI.msg='รูปร่างใหม่ '+p.h+' ซม. '+p.w+' กก.';Object.assign(UI.a,{bday:0,bh:0,bw:0});Snd.up();saveC();rr()},
 act:k=>{const r=Car.act(C_(),k);if(r){UI.msg=r;Snd.up()}saveC();rr()},cask:()=>{UI.a.ask=UI.a.ask?0:1;rr()},
 caskd:k=>{const r=Car.askStyle(C_(),k);if(!r)return;UI.msg=r;UI.a.ask=0;UI.st.coach='mis';saveC();rr()},
 buy:(t,k)=>{const C=C_(),r=t==='use'?Eco.use(C,k):t==='gear'?Eco.upgradeGear(C,k)&&GEAR.find(g=>g[0]===k)[1]+' ขึ้นเป็นระดับ '+Eco.lv(C,k):t==='own'?Eco.buyAsset(C,k)&&'ซื้อ'+ASSETS.find(a=>a[0]===k)[1]+'แล้ว':t==='col'?Eco.buyColl(C,k)&&'ได้ของสะสมชิ้นใหม่':t==='biz'?Eco.invest(C,k)&&'ลงทุนใน'+BIZ.find(b=>b[0]===k)[1]+' ระดับ '+Eco.bizLv(C,k):t==='give'?Eco.give(C)&&'ขอบคุณสำหรับน้ำใจ':'';if(!r)return;UI.msg=r;Snd.up();saveC();rr()},
 sell:k=>{const C=C_(),a=ASSETS.find(x=>x[0]===k)||[0,(C.m.cols.find(c=>c.id===k)||{}).n];ask('ขาย'+esc(a[1])+' ได้เงิน '+cash(C,Eco.sellPrice(C,k))+'?','ขาย',()=>{const v=Eco.sell(C,k);if(!v)return;UI.msg='ขายแล้ว ได้เงิน '+cash(C,v);saveC();rr()})},
 cplay:()=>careerMatch(true),csim:()=>careerMatch(false),natplay:()=>natMatch(true),natsim:()=>natMatch(false),uclplay:()=>uclMatch(true),uclsim:()=>uclMatch(false),uclrest:()=>uclMatch(false,true),natskip:()=>{Car.skipNat(C_());saveC();rr()},
 ev:i=>{const e=Car.answer(C_(),+i);UI.msg=e[0]+': '+[e[2],evFx(e[1])].filter(Boolean).join(', ');saveC();rr()},
 offer:i=>{const C=C_(),o=C.offers[i],t=Car.offTeam(C,o),k=o.land||Car.land(C);ask('ย้ายไป '+esc(t.name)+(k===Car.land(C)?'':' ในลีก'+landName(k))+'?','เซ็นสัญญา',()=>{const a=Car.team(C),v={a:clone(a),la:Car.land(C),lb:k,sp:Car.spell(C)};Car.move(C,o);C.renew=null;if(C.stage==='offers')C.stage='week';UI.a.neg=null;saveC();Object.assign(v,{b:Car.team(C),p:Car.me(C),wage:C.m.wage,years:o.years,st:C.m.st});playMove(v,render)})},
 // เควส ข่าว และการต่อรอง
 qnat:k=>{UI.a.ql=LEAGUES[k]?k:null;UI.a.qc=null;rr()},qclub:id=>{UI.a.qc=id||null;rr()},
 qfol:id=>{const C=C_();if(!Quest.follow(C,id))return toast('ติดตามได้ '+FOLLOW_MAX+' สโมสร เลิกติดตามสักทีมก่อน');saveC();rr()},
 nday:d=>{UI.a.nday=+d;rr()},cmon:n=>{UI.a.cm=(UI.a.cm||0)+ +n;rr()},
 nego:k=>{Object.assign(UI.a,{neg:k,nd:null,nm:'',nq:''});rr()},nback:()=>{Object.assign(UI.a,{neg:null,nd:null,nm:'',nq:''});rr()},
 nset:(k,s)=>{const d=UI.a.nd,R={years:[1,5,1],st:[0,3,1],bonus:[4,12,2]}[k];if(!d||!R)return;d[k]=clamp(d[k]+s*R[2],R[0],R[1]);UI.a.nq='';rr()},
 npush:()=>{
  const C=C_(),k=UI.a.neg,r=k==='r',o=r?C.renew:C.offers[+k];if(!o||!UI.a.nd)return;const x=Nego.propose(C,o,r?Car.team(C):Car.offTeam(C,o),UI.a.nd,Car.mustSign(C)&&C.offers.length+(C.renew?1:0)<=1);if(!x)return;
  UI.a.nd=null;UI.a.nm=x.msg;UI.a.nq=Agent.after({...x,end:o.neg.end});if(x.ok)Snd.up();
  if(x.out){UI.a.neg=null;if(r)C.renew=null;else{C.offers.splice(+k,1);Car.prune(C)}if(C.stage==='offers'&&!C.offers.length)C.stage='week';saveC();rr();return toast(x.msg+'<br>เอเยนต์: “'+Agent.after(x)+'”')}
  saveC();rr()},
 stay:()=>{const C=C_();Car.decline(C);C.stage='week';saveC();rr()},renew:()=>{Car.renew(C_(),C_().renew);saveC();rr()},nexts:()=>{const C=C_();if(!Tour.begin(C))Car.nextSeason(C);UI.msg='';UI.a={};saveC();rr()},
 // แขวนสตั๊ด: ประกาศฤดูกาลอำลาหรือเลิกทันที
 hang:()=>{const C=C_();if(!Car.canHang(C))return;const nx=C.stage==='season',s=Cal.sName(C.season+(nx?1:0));modal(`<h2>แขวนสตั๊ด</h2><div class="acts">${C.bye>=C.season?'':btn('ประกาศฤดูกาลอำลา<small>เล่นจนจบฤดูกาล '+s+' มีข่าวและฉากอำลาหลังนัดสุดท้าย ยกเลิกได้ก่อนนัดนั้น</small>','saybye')}${btn('แขวนสตั๊ดทันที<small>ไปดูบทสรุปอาชีพเลย ย้อนกลับไม่ได้</small>','retire')}</div><div class="row">${btn('กลับ','close')}</div>`)},
 saybye:()=>{const C=C_();if(!Car.sayBye(C))return;UI.msg='ประกาศแล้ว ฤดูกาล '+Cal.sName(C.bye)+' คือฤดูกาลอำลาของคุณ';saveC();closeModal();rr()},
 unbye:()=>{const C=C_();if(!Car.unBye(C))return;UI.msg='ยกเลิกประกาศแล้ว เล่นต่อได้ตามปกติ';saveC();rr()},
 fin:()=>{const C=C_();if(C.stage!=='season'||C.bye!==C.season)return;Car.retire(C);UI.a={};saveC();render()},
 retire:()=>ask('แขวนสตั๊ดและดูบทสรุปอาชีพ? ย้อนกลับไม่ได้','แขวนสตั๊ด',()=>{Car.retire(C_());UI.a={};saveC();render()}),
 clook:()=>{const C=C_(),p=Car.me(C);openCreator(editP(p,{mode:'look',title:'แก้ไขนักเตะของคุณ',kit:Car.team(C).kit,back:{s:'career',a:{tab:'set'}},save:d=>{p.look=d.look;p.name=d.name;p.num=d.num;if(!Car.footLock(C)){p.foot=d.foot;p.ft={...d.ft}}p.cel=d.cel;saveC()}}))}
};
// ชื่อเก็บช่องเดียว คั่นชื่อกับนามสกุลด้วยช่องว่างแรก
function setName(f,l){const d=DR(),n=splitName(d.name);f=f===null?n[0]:f.replace(/\s+/g,'');l=l===null?n[1]:l.replace(/^\s+/,'');d.name=f+(l||!f?' '+l:'');if(UI.a.keep)saveMain()}
function dr(){if(UI.a.keep){S.main.draft=DR();saveMain()}render()}
// รูปร่างและอายุของนักเตะใหม่เลื่อนรูปแบบค่าพลัง แล้วดึง OVR กลับมาเท่าเดิม
function reshape(d,f){if(!d.fresh)return f();const a=shapeFx(d),o=Math.min(capOf(UI.a),ovr(d));f();const b=shapeFx(d);for(const[k]of STATS)d.st[k]=clamp(d.st[k]+b[k]-a[k],5,99);d.st=fitOvr(d.st,d.pos,o)}
const rngIn=(k,o,u)=>v=>{const d=DR();reshape(d,()=>d[k]=+v);$(o).textContent=v+' '+u;const x=$('cfx');if(x)x.textContent=fxText(d)};
const bornIn=(i,v)=>{const d=DR(),b=bornOf(d);b[i]=+v;b[0]=Math.min(b[0],monthDays(b[1]));d.bd=b;$('cbd').value=b[0];$('cbdo').textContent=b[0];$('cbmo').textContent=b[1];$('cbt').textContent=bornText(d)};
const bodyIn=(k,o,v,u)=>{UI.a[k]=+v;$(o).textContent=v+' '+u;$('bdf').innerHTML=SCR.bdiff(C_())};
const IN={cht:rngIn('h','chto','ซม.'),cwt:rngIn('w','cwto','กก.'),cage:v=>{rngIn('age','cageo','ปี')(v);const d=DR();d.tr=(d.tr||[]).filter(k=>ageOk(k,d))},cbd:v=>bornIn(0,v),cbm:v=>bornIn(1,v),bdh:v=>bodyIn('bh','bdho',v,'ซม.'),bdw:v=>bodyIn('bw','bdwo',v,'กก.'),covr:v=>{const d=DR();UI.a.snap=UI.a.snap||clone(d.st);d.st=fitOvr(UI.a.snap,d.pos,+v);$('covro').textContent=v},psize:v=>{Pad.d.size=v/100;$('psv').textContent=v+'%';Pad.apply()},pop:v=>{Pad.d.op=v/100;$('pov').textContent=v+'%';Pad.apply()},cfn:v=>setName(v,null),cln:v=>setName(null,v),cnum:v=>DR().num=clamp(parseInt(v)||1,1,99),cpos:v=>{const d=DR();const o=Math.min(capOf(UI.a),ovr(d)),g=d.pos==='GK'||v==='GK';d.pos=v;d.st=d.fresh||g?buildSt(d,o):fitOvr(d.st,v,o);const T=d.tr||[];d.tr=fixTraits(T,v);dr();const X=T.filter(k=>!d.tr.includes(k));if(X.length)toast(X.map(k=>TRAITS[k].n).join(' และ ')+' ใช้กับตำแหน่ง'+POS[v]+'ไม่ได้ จึงเอาออกให้')},tname:v=>{teamE().name=v.trim()||'ทีมไม่มีชื่อ';saveMain()},tshort:v=>{teamE().short=v.trim().toUpperCase()||'---';saveMain()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;if(Hold.eat(b))return;const[f,...a]=b.dataset.do.split(':');Snd.start();Snd.click();const d=b.dataset.do,md=!$('modal').hidden;DO[f](...a);if(!document.contains(b)){const n=(md&&!$('modal').hidden?$('modal'):$('ui')).querySelector(`[data-do="${CSS.escape(d)}"]`);if(n&&!document.activeElement.matches('input,select,#modal *'))n.focus({preventScroll:true})}});
// กดค้างปุ่ม + และ −: แตะครั้งเดียวทำงานตอนคลิกตามเดิม ค้าง 0.4 วินาทีแล้วทำซ้ำเร็วขึ้นเรื่อย ๆ
// หน้าจอวาดใหม่ทุกครั้งที่ค่าเปลี่ยน จึงจำคำสั่งของปุ่มแทนตัวปุ่ม
const Hold={
  t:0,d:'',n:0,el:null,pid:null,done:'',at:0,
  start(b,e){this.stop();this.done='';if(b.disabled)return;this.d=b.dataset.do;this.n=0;this.pid=e.pointerId;this.box=View.rect(b);for(const t of['touchend','touchcancel','pointerup'])b.addEventListener(t,()=>this.stop());this.t=setTimeout(()=>this.tick(),400)},
  tick(){const b=document.querySelector(`[data-do="${CSS.escape(this.d)}"]`);if(!b||b.disabled)return this.stop();this.n++;this.done=this.d;this.at=Date.now();const[f,...a]=this.d.split(':');this.t=setTimeout(()=>this.tick(),Math.max(45,150-this.n*9));if(this.n%2)Snd.click();DO[f](...a)},
  // นิ้วเลื่อนออกนอกปุ่มเดิมแล้วหยุด
  move(e){if(!this.t||e.pointerId!==this.pid)return;const p=View.xy(e),r=this.box;if(p.x<r.left-14||p.x>r.right+14||p.y<r.top-14||p.y>r.bottom+14)this.stop()},
  stop(){clearTimeout(this.t);this.t=0},
  // คลิกที่ตามมาหลังปล่อยนิ้วจากการกดค้าง ไม่นับซ้ำ
  eat(b){const x=this.done&&this.done===b.dataset.do&&Date.now()-this.at<600;this.done='';return x}
};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-do^="pt:"],[data-do^="lvup:"]');if(b&&e.button===0)Hold.start(b,e)});
document.addEventListener('pointermove',e=>Hold.move(e));for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>Hold.stop());
document.addEventListener('contextmenu',e=>{if(Hold.t)e.preventDefault()});
// ปุ่มอัปเดตเกม: อ่านเลขเวอร์ชันจาก index.html ตัวจริงบนเว็บโดยไม่ใช้แคช
const Upd={
  has:0,busy:0,auto:0,
  label(){return this.busy?'กำลังเช็ก...':this.has?'มีเวอร์ชันใหม่ แตะเพื่ออัปเดต':'อัปเดตเกม'},
  async latest(){const r=await fetch(location.pathname+'?u='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error(r.status);const m=/js\/main\.js\?v=([\d.]+)"/.exec(await r.text());if(!m)throw Error('v');return+m[1]},
  draw(){if(UI.scr==='home'&&$('modal').hidden)render()},
  async check(){if(this.auto)return;this.auto=1;try{this.has=await this.latest()>VERSION?1:0;if(this.has)this.draw()}catch{}},
  async run(){if(this.busy)return;this.busy=1;this.draw();try{const v=await this.latest();this.busy=0;if(v>VERSION){await fetch(location.pathname,{cache:'reload'}).catch(()=>{});return location.replace(location.pathname+'?u='+Date.now())}this.has=0;this.draw();toast('เป็นเวอร์ชันล่าสุดแล้ว (เวอร์ชัน '+VERSION+')')}catch{this.busy=0;this.draw();toast('เช็กเวอร์ชันไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่')}}
};
document.addEventListener('input',e=>{const k=e.target.dataset.in;if(k)IN[k](e.target.value)});
document.addEventListener('change',e=>{if(['cht','cwt','cage','covr'].includes(e.target.id)){UI.a.snap=null;dr();return}if(e.target.id!=='imp')return;const f=e.target.files[0];if(!f)return;f.text().then(t=>{Save.importText(t);render();toast('นำเข้าเซฟเรียบร้อย')}).catch(()=>toast('ไฟล์นี้ไม่ใช่เซฟของเกมนี้'))});

// ---------- วงรอบ ----------
// ภาพเคลื่อนไหวของท่าดีใจในหน้านักเตะ
const celImg=new Map();
function drawCels(t){const L=document.querySelectorAll('[data-cel]');if(!L.length){celImg.clear();return}const d=DR(),kit=UI.a.kit||d.look.shirt;if(celImg.look!==d.look){celImg.clear();celImg.look=d.look}
  for(const e of L){const c=cheerFx(+e.dataset.cel,still?.3:t%3),k=c.v+c.pose,g=e.getContext('2d');if(!celImg.has(k))celImg.set(k,bodySprite(d.look,kit,c.v,c.pose));g.imageSmoothingEnabled=false;g.fillStyle='#8fd3f0';g.fillRect(0,0,64,66);g.fillStyle='#3aa655';g.fillRect(0,56,64,10);drawCheer(g,celImg.get(k),c,c.fwd?22:32,60)}}
let last=0,accu=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000||0);last=now;
  if(!G&&UI.scr==='creator')drawCels(now/1000);
  if(UI.scr==='home'&&!G)demo();if(G&&G.kind==='demo'&&UI.scr!=='home')G=null;if(!G)return;
  Draw.resize(cv);const m=G.m,live=G.kind!=='demo';
  if(G.scene){const kind=G.scene.kind;if(!document.hidden)G.scene.tick(dt);if(G.scene.done)endScene();else drawCard();if(G)Draw.render(gx,G.m,dt);return}
  if(live&&!paused&&!m.over&&!m.hero&&!G.fast&&m.swaps&&m.swaps.length)return playScene('swap',()=>{});
  if(!paused&&!(still&&!live&&m.t>4)){accu=Math.min(accu+dt,.1);const mgr=G.kind==='mgr',inp=live&&!mgr?Inp.poll():null;while(accu>=1/60){if(G.kind==='train')TrainUI.keys(inp);for(let i=mgr?G.spd:1;i-->0&&!m.over&&!G.scene;)m.step(1/60,inp);if(live)Inp.clear();accu-=1/60;if(m.over||G.scene)break}
    if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';if(coT>0)coT-=dt;if(m.over){if(live){paused=true;endMatch()}else demo()}}
  if(!G)return;Draw.render(gx,G.m,dt);if(live){hud();if(G.kind==='mgr')MDay.bar();else pad();if(G.kind!=='train')coachDraw()}}
for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{const live=G&&G.kind!=='demo';if(live&&!G.m.over&&(!Scr.el()||document.querySelector('#modal [data-do=fs]')))pauseMenu();else if(!live&&UI.scr==='home')render()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.kind!=='demo'&&!paused)pauseMenu()});
Save.load();addEventListener('keydown',e=>{if(G&&G.scene&&['Space','Enter','Escape','NumpadEnter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)skipScene()}},true);
$('scene').addEventListener('pointerdown',e=>{if(!e.target.closest('button'))skipScene()});
Inp.init(()=>{if(Pad.on)Pad.close(false);else if(paused&&G&&!G.m.over)DO.resume();else pauseMenu()});Pad.init();Board.init();render();requestAnimationFrame(frame);Upd.check();
Save.connect(ch=>{if(UI.scr==='settings'||(ch&&(UI.scr==='home'||UI.scr==='slots')))render()});
