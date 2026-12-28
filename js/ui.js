// หน้าจอและเมนูทั้งหมด
const $=i=>document.getElementById(i);
const UI={scr:'home',a:{},st:{}};
const cfg=()=>S.main.settings,teamsAll=()=>S.main.teams,teamBy=id=>S.main.teams.find(t=>t.id===id)||World.team(id);
const ovrTag=(o,big)=>`<span class="ovr ${o>=80?'a':o>=70?'b':''} ${big?'big':''}">${+o}</span>`;
const btn=(t,d,c='',x='')=>`<button class="${c}" data-do="${d}" ${x}>${t}</button>`;
const diffSeg=()=>`<div class="seg" role="group" aria-label="ระดับความยาก">${DIFF.map((d,i)=>btn(d.name,'diff:'+i,'',`aria-pressed="${cfg().diff===i}"`)).join('')}</div>`;
const statBars=p=>`<div class="st">${STATS.filter(([k])=>k!=='gk'||p.pos==='GK').map(([k,n])=>`<div><span>${k==='gk'?'รักษาประตู':n}</span><i><b style="width:${+p.st[k]}%;${p.st[k]>=80?'background:#c4281d':p.st[k]>=70?'background:#1f5fd0':''}"></b></i><span>${+p.st[k]}</span></div>`).join('')}</div>`;
const skTag=(k,l,t)=>`<em class="sk t${l}">${t||SKILLS[k][0]+' '+TIER[l]}</em>`;
// ทักษะประจำตัว สีเดียว ไม่มีระดับ
const trTag=(k,short)=>`<em class="sk own">${short?TRAITS[k].s:TRAITS[k].n}</em>`;
const trBox=p=>{const l=traitsOf(p);return`<div class="skl"><b>ทักษะประจำตัว</b>${l.length?l.map(k=>`<p>${trTag(k)}<span>${TRAITS[k].d}</span></p>`).join(''):'<span class="mut">ไม่มี</span>'}</div>`};
// ทักษะที่มี และเป้าหมายถัดไปที่ใกล้ที่สุด
function skillBox(p,next=2){const has=skillsOf(p),up=STATS.map(([k,n])=>[k,n,skillLv(p,k)]).filter(([k,,l])=>l<2&&(k!=='gk'||p.pos==='GK')).sort((a,b)=>(SKILL_AT[a[2]]-p.st[a[0]])-(SKILL_AT[b[2]]-p.st[b[0]])).slice(0,next);
  return`<div class="skl"><b>ทักษะพิเศษ</b>${has.length?has.map(([k,l])=>`<p>${skTag(k,l)}<span>${SKILLS[k][1+l]}</span></p>`).join(''):'<span class="mut">ยังไม่มี ค่าพลังถึง 75 จะได้ทักษะสีเงิน</span>'}${up.map(([k,n,l])=>`<span class="mut">${n} ถึง ${SKILL_AT[l]} ได้ ${SKILLS[k][0]} สี${TIER[l+1]} (ขาดอีก ${SKILL_AT[l]-p.st[k]})</span>`).join('')}</div>`}
const flag=p=>{const n=natRow(bodyOf(p).nat);return`<img class="flag" src="${flagURL(n[0])}" alt="${n[1]}" title="${n[1]}">`};
const capTag=on=>on?'<em class="cap" title="กัปตันทีม">C</em>':'';
const bodyLine=p=>{const b=bodyOf(p);return`${flag(p)} ${natRow(b.nat)[1]}, ${b.h} ซม. ${b.w} กก.`};
// การ์ดโค้ช
const coachLv=c=>`<span class="stars" role="img" aria-label="ระดับ ${+c.lv} จาก 5">${[1,2,3,4,5].map(i=>`<i class="${c.lv>=i?'on':''}">★</i>`).join('')}</span>`;
const coachRow=(c,kit,x='')=>`<div class="pl"><img src="${portraitURL({id:c.id},kit)}" alt=""><span class="g"><b>โค้ช${esc(c.name)}</b>${coachLv(c)} <span class="mut" style="display:inline">${COACH_LV[clamp(+c.lv||1,1,5)]}, ถนัด${STYLES[c.style].n}</span></span>${x}</div>`;
const styleGrid=(cur,d,fit,x='')=>`<div class="acts">${STYLE_KEYS.map(k=>btn(`${STYLES[k].n}${fit===k?' ★':''}<small>${STYLES[k].d}</small>`,d+':'+k,'',`aria-pressed="${cur===k}" ${x}`)).join('')}</div>`;
const fitText=t=>coachFit(t)?'โค้ชได้ใช้สไตล์ที่ถนัด ทีมคิดเร็วและแม่นขึ้น':'ไม่ใช่สไตล์ที่โค้ชถนัด จึงไม่ได้โบนัส';
const injTag=p=>p.inj?`<em class="injt${p.inj>1?' hv':''}">เจ็บ</em>`:'';
const plRow=(p,kit,x='',d='',on='',cap=false)=>`<${d?'button':'div'} class="pl ${on}" ${d?`data-do="${d}"`:''}><img src="${portraitURL(p,kit)}" alt="">${ovrTag(ovr(p))}<span class="g"><b>${esc(p.name)}${capTag(cap)}</b><span class="mut">${flag(p)} ${POS[p.pos]}, อายุ ${+p.age}</span>${skillsOf(p).length||traitsOf(p).length?`<br>${traitsOf(p).map(k=>trTag(k,1)).join('')}${skillsOf(p).map(([k,l])=>skTag(k,l,SKILLS[k][1])).join('')}`:''}</span>${x}</${d?'button':'div'}>`;
const teamBtn=(t,d,on)=>btn(`<img src="${badgeURL(t)}" alt=""><span class="g">${esc(t.name)}<br><span class="mut">${t.div?'ดิวิชัน '+ +t.div:'ทีมของฉัน'}</span></span>${ovrTag(teamOvr(t))}`,d,'team',on===undefined?'':`aria-pressed="${on}"`);
function modal(h,wide){const m=$('modal'),K={};m.querySelectorAll('[data-keep]').forEach(e=>K[e.dataset.keep]=e.scrollTop);m.className=wide==='dl'?'dl':wide?'wide':'';m.innerHTML=`<div class="box" role="dialog" aria-modal="true">${h}</div>`;m.hidden=false;m.querySelectorAll('[data-keep]').forEach(e=>e.scrollTop=K[e.dataset.keep]||0);const b=m.querySelector('footer .go')||m.querySelector('button');if(b)b.focus()}
const closeModal=()=>{$('modal').hidden=true;$('modal').innerHTML=''};
let askFn=null;function ask(h,yes,fn){askFn=fn;modal(`<h2>${h}</h2><div class="row">${btn(yes,'yes','go')}${btn('ยกเลิก','close')}</div>`)}
const toast=t=>modal(`<p>${t}</p>${btn('ตกลง','close','go')}`);
function go(s,a={}){UI.scr=s;UI.a=a;closeModal();render();$('ui').scrollTop=0}
function render(){const y=$('ui').scrollTop,K={};document.querySelectorAll('#ui [data-keep]').forEach(e=>K[e.dataset.keep]=e.scrollTop);document.body.classList.toggle('home',UI.scr==='home');$('ui').innerHTML=SCR[UI.scr]();$('ui').scrollTop=y;document.querySelectorAll('#ui [data-keep]').forEach(e=>e.scrollTop=K[e.dataset.keep]||0);const c=document.querySelector('#who');if(c)c.scrollIntoView({block:'nearest'})}
// ร่างนักเตะใหม่ (fresh) รูปร่างและอายุยังเปลี่ยนรูปแบบค่าพลังได้ ส่วนนักเตะเดิมแก้แล้วค่าพลังไม่เปลี่ยนเอง
const newDraft=()=>{const d={name:'',num:10,pos:'ST',foot:'R',age:17,nat:'TH',h:178,w:72,look:randLook(),cel:randCel(),tr:[],fresh:true};d.st=buildSt(d,OVR_NEW);return d};
// ร่างที่ค้างในเซฟเก่าใช้ระบบแต้ม แปลงเป็นค่าพลังตรง ๆ
function fixDraft(d){if(!d)return newDraft();if(!d.st){const st={};STATS.forEach(([k])=>st[k]=(k==='gk'?(d.pos==='GK'?40:8):40)+((d.add||{})[k]||0));d.fresh=true;d.st=fitOvr(st,d.pos,clamp(ovrAt({st},d.pos),OVR_MIN,OVR_MAX));delete d.add;delete d.lv}if(!okCel(d.cel))d.cel=randCel();d.tr=fixTraits(d.tr||[],d.pos);return d}
const fxText=d=>{const f=shapeFx(d),r=STATS.map(([k,n])=>[k==='gk'?'รักษาประตู':n,f[k]]).filter(x=>x[1]);return(r.length?r.map(x=>`${x[0]} ${x[1]>0?'+':'−'}${Math.abs(x[1])}`).join(', '):'รูปร่างกลาง ๆ ไม่บวกไม่ลบ')+' โดย OVR คงเดิม'};
const DR=()=>UI.a.draft;
// ค่าพลังก่อนและหลังเปลี่ยนรูปร่างในโหมดอาชีพ
const shapeDiff=(o,d)=>`<h2>ค่าพลัง</h2><div class="kv">${STATS.filter(([k])=>k!=='gk'||d.pos==='GK').map(([k,n])=>{const v=d.st[k]-o.st[k];return`<div><b>${+d.st[k]}${v?`<em class="dif ${v>0?'up':'dn'}">${v>0?'+':'−'}${Math.abs(v)}</em>`:''}</b><span>${k==='gk'?'รักษาประตู':n}</span></div>`}).join('')}</div><p class="mut">OVR คงเดิมที่ ${ovr(d)} มีผลเมื่อกดบันทึก</p>`;
const rng=(k,n,u,lo,hi,v)=>`<label class="rng"><span>${n}</span><input type="range" id="${k}" min="${lo}" max="${hi}" value="${v}" data-in="${k}"><output id="${k}o">${v} ${u}</output></label>`;
const stepper=(label,key,val)=>`<div class="pick"><span>${label}</span>${btn('‹','lk:'+key+':-1','',`aria-label="${label} ก่อนหน้า"`)}<output>${val}</output>${btn('›','lk:'+key+':1','',`aria-label="${label} ถัดไป"`)}</div>`;
const swatches=(list,cur,d)=>`<div class="sw">${list.map((c,i)=>`<button style="background:${esc(c)}" data-do="${d}:${i}" aria-label="สี ${i+1}" aria-pressed="${typeof cur==='number'?cur===i:cur===c}"></button>`).join('')}</div>`;
const meters=m=>`<div class="gauge">${[['energy','พลังงาน','#3aa655'],['morale','กำลังใจ','#ffb52e'],['trust','โค้ชเชื่อใจ','#1f5fd0'],['fame','ชื่อเสียง','#ff4b3e']].map(([k,n,c])=>`<div><span>${n}</span><i><b style="width:${+m[k]}%;background:${c}"></b></i><span>${Math.round(m[k])}</span></div>`).join('')}</div>`;
const C_=()=>S['c'+UI.slot];
const fsBtn=(c='')=>Scr.app()?'':btn(Scr.label(),'fs',c);
// ---------- โครงเมนู: หมวดซ้าย เรื่องเดียวทางขวา ปุ่มหลักตรึงล่าง ----------
const kv=l=>`<div class="kv">${l.map(([v,n])=>`<div><b>${v}</b><span>${n}</span></div>`).join('')}</div>`;
const pressed=v=>`aria-pressed="${!!v}"`;
// หมวดที่เปิดอยู่ ถ้าหมวดเดิมไม่มีในหน้านี้ใช้หมวดแรก
const secOf=(items,def)=>items.some(i=>i[0]===UI.a.tab)?UI.a.tab:def||items[0][0];
// เรื่องย่อยในหมวด: คืน [เรื่องที่เปิด, แถบเลือก]
function subOf(key,list,def){const s=UI.st[key],cur=list.some(l=>l[0]===s)?s:def||list[0][0];return[cur,`<div class="seg subs">${list.map(([k,n])=>btn(n,`sub:${key}:${k}`,'',pressed(k===cur))).join('')}</div>`]}
const sideOn=()=>cfg().side===undefined?View.w>=1000:!!cfg().side;
const navHTML=(items,cur,d)=>`<nav data-keep="nav">${items.map(([k,n,dot])=>btn(n+(dot?'<em class="dot" title="มีเรื่องต้องตัดสินใจ"></em>':''),d+':'+k,'',pressed(k===cur))).join('')}</nav>`;
function shell({title,back='home',items,cur,body,foot='',side=null,x='',cls=''}){
  const on=side&&sideOn();
  return`<div class="sh ${cls} ${on?'on':''}"><header>${btn('กลับ',back,'sm')}<h1>${title}</h1>${x}${side?btn(`<img src="${portraitURL(side.p,side.kit)}" alt="">${ovrTag(ovr(side.p))}<span>${on?'พับเก็บ':'นักเตะ'}</span>`,'side','sm chip',`aria-expanded="${!!on}"`):''}</header>
  ${navHTML(items,cur,'sec')}<section class="pane" data-keep="p-${UI.scr}-${cur}">${body}</section>${foot?`<footer>${foot}</footer>`:''}${on?`<aside data-keep="side">${playerCard(side)}</aside>`:''}</div>`}
// รายละเอียดนักเตะ ดูทีละเรื่อง ใช้ทั้งในแผงพับและหน้านักเตะของฉัน
function playerCard({p,kit,team='',more='',num=true}){
  const L=lookOf(p),k=kit||L.shirt,[s,seg]=subOf('card',[['info','ข้อมูล'],['st','ค่าพลัง'],['sk','ทักษะ']]);
  return seg+(s==='info'?`<div class="stage"><img class="h" src="${portraitURL(p,k)}" alt="ใบหน้า"><img class="f" src="${bodyURL(L,k)}" alt="เต็มตัว"></div><div class="row">${ovrTag(ovr(p))}<b class="f">${esc(p.name)||'ยังไม่มีชื่อ'}</b></div><p class="mut">${num?'#'+ +p.num+' ':''}${POS[p.pos]}, อายุ ${+p.age}<br>${bodyLine(p)}${team?'<br>'+team:''}</p>${more}`:s==='st'?statBars(p):trBox(p)+skillBox(p))}
// กล่องระหว่างเกม ใช้โครงเดียวกันแบบย่อ
function dlg({title,items,cur,body,foot}){return`<div class="dlg"><h2>${title}</h2>${navHTML(items,cur,'msec')}<section class="pane" data-keep="m-${cur}">${body}</section><footer>${foot}</footer></div>`}
// ข้อเสนอจากต่างลีกแสดงสกุลของลีกนั้น พร้อมยอดเทียบเป็นสกุลที่ใช้อยู่
const wageTx=(C,w,k)=>money(w,k)+(CUR[k][0]!==CUR[C.land||'TH'][0]?` (ราว ${cash(C,w)})`:'');
const bizRows=C=>C.m.bizr.map(([k,v])=>`${BIZ.find(b=>b[0]===k)[1]} ${k==='found'?'ช่วยเด็กได้อีกหลายคน':(v<0?'ขาดทุน ':'กำไร ')+cash(C,Math.abs(v))}`).join('<br>');
const evFx=f=>Object.entries({energy:'พลังงาน',morale:'กำลังใจ',trust:'โค้ชเชื่อใจ',fame:'ชื่อเสียง'}).filter(([k])=>f[k]).map(([k,n])=>n+' '+(f[k]>0?'+':'')+f[k]).join(' ');
const DIVS=[[1,'ดิวิชัน 1'],[2,'ดิวิชัน 2'],[0,'ทีมของฉัน']],inDiv=d=>teamsAll().filter(t=>(+t.div||0)===+d).sort((a,b)=>teamOvr(b)-teamOvr(a));
const inLand=(k,d)=>k==='TH'?inDiv(d):World.base(k).filter(t=>t.div===+d).sort((a,b)=>teamOvr(b)-teamOvr(a)),DIV2=[['1','ดิวิชัน 1'],['2','ดิวิชัน 2']];
const flagImg=k=>`<img class="flag" src="${flagURL(k)}" alt="">`,landTag=k=>`${flagImg(k)} ${landName(k)}`,lvText=k=>`OVR ${LEAGUES[k].lv[3]}-${LEAGUES[k].lv[0]}`;
// ปุ่มเลือกประเทศ พร้อมช่วง OVR ของทีมในลีก
const landGrid=(d,cur,x='',f=lvText)=>`<div class="opts">${x}${LANDS.map(k=>btn(`${landTag(k)}<small>${f(k)}</small>`,d+':'+k,'',pressed(k===cur))).join('')}</div>`;
const teamGrid=(l,d,on)=>l.length?`<div class="teams">${l.map(t=>teamBtn(t,d+':'+t.id,on===undefined?undefined:on===t.id)).join('')}</div>`:'<p>ยังไม่มีทีมที่สร้างเอง สร้างได้ที่หน้าจัดทีม</p>';
const minsSeg=()=>`<div class="seg">${[3,6,10,14].map(n=>btn(n+' นาที','mins:'+n,'',pressed(cfg().mins===n))).join('')}</div>`;
const tog=(n,k)=>btn(n+': '+(cfg()[k]?'เปิด':'ปิด'),'tog:'+k,'',pressed(cfg()[k]));
const note=()=>UI.msg?`<p class="note">${UI.msg}</p>`:'';
const SCR={
home(){const L=S.main.custom[0]?lookOf(S.main.custom[0]):randLook(seeded(5));return`<div class="hero">${fsBtn('fs')}<div><div class="logo"><img src="${bodyURL(L,teamsAll()[8].kit,'f','cheer')}" alt=""><h1>แข้งพิกเซล</h1></div>
  <div class="menu">${btn('เส้นทางอาชีพ','go:slots','go')}${btn('แข่งด่วน','quick')}${btn('ฝึกซ้อม','go:train')}${btn('จัดทีม','go:teams')}${btn('สร้างนักเตะ','go:roster')}${btn('ตั้งค่า','go:settings')}</div>${S.main.tut?'':`<div class="invite">${btn('เพิ่งเริ่มเล่น? ลองบทสอนปุ่ม','tut','sm')}${btn('×','tutno','sm','aria-label="ไม่ต้องชวนเล่นบทสอน"')}</div>`}${diffSeg()}<div class="ver"><span>เวอร์ชัน ${VERSION}</span>${btn(Upd.label(),'upd','sm'+(Upd.has?' go':''),Upd.busy?'disabled':'')}</div></div></div>`},
settings(){
  const I=[['game','การแข่ง'],['screen','เสียงและหน้าจอ'],['keys','ปุ่มควบคุม'],['skill','ทักษะพิเศษ'],['save','เซฟเกม']],cur=secOf(I),K=()=>{const[s,seg]=subOf('keys',[['pad','มือถือ'],['kb','คีย์บอร์ด']],Inp.touch?'pad':'kb');
    return seg+(s==='pad'?`<div class="log"><p><b>จอยซ้าย</b> วิ่งและเล็งทิศ</p><p><b>ส่ง / ทะลุ / ยิง</b> แตะสั้น ๆ หรือกดค้างเพื่อดูเส้นเล็งและเพิ่มแรง แล้วปล่อย</p><p><b>แย่ง / สไลด์</b> ปุ่มเปลี่ยนให้เองเมื่อไม่มีบอล</p><p><b>ขอบอล</b> ตอนเพื่อนครองบอล ปุ่มเดียวกันกลายเป็น <b>แนวรับที่ 2</b> ตอนคู่แข่งครองบอล และ <b>ลูกกลางอากาศ</b> ตอนบอลลอยมา เกมเลือกโหม่ง วอลเลย์ หรือจักรยานอากาศให้เอง</p><p><b>วิ่งเร็ว</b> กดค้าง</p></div>${btn('ย้ายและปรับขนาดปุ่ม','padedit','go')}`
    :`<div class="log"><p><b>WASD / ลูกศร</b> วิ่งและเล็งทิศ</p><p><b>J</b> ส่ง หรือแย่งเมื่อไม่มีบอล</p><p><b>L</b> จ่ายทะลุช่อง หรือสไลด์เมื่อไม่มีบอล</p><p><b>K</b> ยิง, ขอบอล, กดค้างเรียกแนวรับที่ 2, ลูกกลางอากาศเมื่อบอลลอยมา</p><p>กด J L K ค้างเพื่อดูเส้นเล็งและเพิ่มแรง ปล่อยแล้วเตะ</p><p><b>Shift</b> วิ่งเร็ว, <b>Q</b> สลับตัว, <b>Esc</b> หยุด, <b>R</b> เอาบอลมา (สนามอิสระ)</p></div>`)};
  const B={game:()=>`<h2>ระดับความยาก</h2>${diffSeg()}<h2>เวลาแข่งจริงต่อนัด</h2>${minsSeg()}<h2>กติกา</h2><div class="row">${tog('ล้ำหน้า','offside')}</div>`,
   screen:()=>`<h2>เสียงและหน้าจอ</h2><div class="row">${tog('เสียง','sound')}${fsBtn()}</div><p class="mut">บนมือถือเกมเป็นแนวนอนเสมอ ถือแนวตั้งอยู่ภาพจะหมุนให้เอง</p>`,
   keys:K,
   skill:()=>{const[s,seg]=subOf('skill',[['own','ประจำตัว'],...STATS.map(([k,n])=>[k,n])]),k=SKILLS[s];if(s==='own')return`${seg}<div class="skl">${TRAIT_K.map(k=>`<p>${trTag(k)}<span>${TRAITS[k].d}</span></p>`).join('')}</div><p class="mut">ไม่ขึ้นกับค่าพลังและไม่มีระดับ มีได้คนละไม่เกิน ${TRAIT_MAX} อย่าง เลือกตอนสร้างนักเตะ และปลดเพิ่มในโหมดอาชีพ</p>`;return`${seg}<h2>${k[0]}</h2><p>${skTag(s,1,'เงิน 75')} ${k[2]}</p><p>${skTag(s,2,'ทอง 85')} ${k[3]}</p><p class="mut">ได้เองเมื่อค่าพลังถึงเกณฑ์ ทำงานเองในสนาม ใช้กับทุกคนรวมถึงคู่แข่ง</p>`},
   save:()=>`<h2>เซฟเกม</h2><p class="mut">${Save.status}</p>${btn('ส่งออกไฟล์เซฟ','export')}<label>นำเข้าไฟล์เซฟ (แทนที่ของเดิม)<input type="file" id="imp" accept=".json,application/json"></label>`};
  return shell({title:'ตั้งค่า',items:I,cur,body:B[cur]()})},
quick(){
  const a=UI.a,t=[teamBy(a.t[0])||teamsAll()[0],teamBy(a.t[1])||teamsAll()[1]],I=[['me','1. ทีมของคุณ'],['op','2. คู่แข่ง'],['rule','3. กติกา']],cur=secOf(I),i=cur==='op'?1:0;
  const own=x=>x.div?World.landOf(x.id)||'TH':'own',P=()=>{const k=UI.st['ql'+i]||own(t[i]);if(a.lp)return`<h2>เลือกประเทศ</h2>${landGrid('qland',k,btn('ทีมของฉัน<small>ทีมที่สร้างเอง</small>','qland:own','',pressed(k==='own')))}`;
    const head=`<div class="row">${btn(k==='own'?'ทีมของฉัน':landTag(k),'qland','sm')}<span class="mut">แตะเพื่อเปลี่ยนประเทศ</span></div>`;if(k==='own')return head+teamGrid(inDiv(0),'qpick',t[i].id);
    const[d,seg]=subOf('qdiv'+i,DIV2,String(+t[i].div||1));return head+seg+teamGrid(inLand(k,d),'qpick',t[i].id)};
  return shell({title:'แข่งด่วน',items:I,cur,body:cur==='rule'?`<h2>ระดับความยาก</h2>${diffSeg()}<h2>เวลาแข่งจริงต่อนัด</h2>${minsSeg()}`:P(),
   foot:`<span class="mini"><img src="${badgeURL(t[0])}" alt=""><b>${esc(t[0].name)}</b>${ovrTag(teamOvr(t[0]))}<i>VS</i>${ovrTag(teamOvr(t[1]))}<b>${esc(t[1].name)}</b><img src="${badgeURL(t[1])}" alt=""></span>${btn('เริ่มแข่ง','qplay','go',t[0]===t[1]?'disabled':'')}`})},
teams(){const I=DIVS.map(([k,n])=>['d'+k,n]),cur=secOf(I);return shell({title:'จัดทีม',items:I,cur,x:btn('สร้างทีมใหม่','newteam','sm go'),body:teamGrid(inDiv(cur[1]),'team')})},
team(){
  const t=teamBy(UI.a.id),I=[['name','1. ชื่อและตรา'],['kit','2. ชุดแข่ง'],['squad','3. แผนและนักเตะ'],['add','4. เพิ่มนักเตะ'],['coach','5. โค้ช'],['style','6. สไตล์']],tab=secOf(I),sel=UI.a.sel,xi=t.xi.map(i=>byId(t,i)),F=FORMS[t.form],rest=t.players.filter(p=>!t.xi.includes(p.id)).sort((a,b)=>ovr(b)-ovr(a)),sp=sel&&byId(t,sel),si=sel?t.xi.indexOf(sel):-1,c=coachOf(t),cap=captainOf(t);
  // OVR ที่จะเปลี่ยนไปถ้าสลับกับคนที่เลือกไว้
  const dif=(p,i)=>{if(!sp||p===sp||(si<0&&i<0))return'';const v=si>=0?ovrAt(p,F[si][0])-ovrAt(sp,F[si][0]):ovrAt(sp,F[i][0])-ovrAt(p,F[i][0]);return`<em class="dif ${v>0?'up':v<0?'dn':''}" title="${F[si>=0?si:i][0]} เปลี่ยนไป">${v>0?'+':v<0?'−':''}${Math.abs(v)}</em>`};
  const row=(p,i)=>btn(`<img src="${portraitURL(p,t.kit)}" alt=""><i>${i>=0?F[i][0]:p.pos}</i>${ovrTag(i>=0?ovrAt(p,F[i][0]):ovr(p))}<span class="g"><b>${esc(p.name)}${capTag(p===cap)}</b><span class="mut">${flag(p)} ${POS[p.pos]}, ${+p.age} ปี</span></span>${dif(p,i)}`,'psel:'+p.id,'pl sm2 '+(sel===p.id?'on':''));
  const add=()=>{const[s,seg]=subOf('add',[['new','สร้างใหม่'],['mine','ที่ฉันสร้างไว้'],['other','จากทีมอื่น']]),n=`<p class="mut">ในทีมมี ${t.players.length} คน จากไม่เกิน 26 คน</p>`;
    if(s==='new')return`${seg}${n}<p>สร้างนักเตะใหม่แล้วเข้าทีมนี้ทันที และเก็บไว้ในนักเตะของฉันด้วย</p>${btn('สร้างนักเตะใหม่','pnew','go')}`;
    if(s==='mine')return seg+n+(S.main.custom.length?S.main.custom.map(p=>plRow(p,t.kit,'<b>เพิ่ม</b>','addp:m:'+p.id)).join(''):'<p>ยังไม่มีนักเตะที่สร้างไว้</p>');
    const o=UI.a.from&&teamBy(UI.a.from);return seg+(o?`<div class="row">${btn('เลือกทีมอื่น','addfrom','sm')}<h2>${esc(o.name)}</h2></div>${o.players.map(p=>plRow(p,o.kit,'<b>เพิ่ม</b>','addp:'+o.id+':'+p.id)).join('')}`:n+`<div class="teams">${teamsAll().filter(x=>x!==t).map(x=>teamBtn(x,'addfrom:'+x.id)).join('')}</div>`)};
  const T={
   name:()=>`<div class="two"><div class="g1"><label>ชื่อทีม<input type="text" id="tname" maxlength="28" value="${esc(t.name)}" data-in="tname"></label><label>ตัวย่อ 3 ตัว<input type="text" id="tshort" maxlength="3" value="${esc(t.short)}" data-in="tshort"></label></div><div class="g1"><div class="stage"><img class="h" src="${badgeURL(t)}" alt="ตราทีม"></div><div class="pick p3">${btn('‹','badge:-1','','aria-label="ตราก่อนหน้า"')}<output>ตราแบบ ${(t.badge||0)+1}</output>${btn('›','badge:1','','aria-label="ตราถัดไป"')}</div></div></div>`,
   kit:()=>{const[s,seg]=subOf('kit',[['kit','ชุดเหย้า'],['away','ชุดเยือน']]),k=t[s];return`${seg}<div class="two k"><div class="stage"><img class="f" src="${bodyURL(lookOf(xi[9]),k)}" alt=""><img class="f" src="${bodyURL(lookOf(xi[8]),k,'b')}" alt=""></div><div class="g1"><div class="pick"><span>ลายเสื้อ</span>${btn('‹','kpat:-1')}<output>${PATN[k.pat]}</output>${btn('›','kpat:1')}</div>${[['c1','สีหลัก'],['c2','สีรอง'],['short','กางเกง'],['sock','ถุงเท้า']].map(([c,n])=>`<div><span>${n}</span>${swatches(SWATCH,k[c],'kc:'+c)}</div>`).join('')}</div></div>`},
   squad:()=>`<div class="sq"><div><div class="seg">${Object.keys(FORMS).map(f=>btn(f,'form:'+f,'',pressed(t.form===f))).join('')}</div>
    <div class="pitch">${F.map((s,i)=>{const p=xi[i];return`<button class="${sel===p.id?'on':''}" style="left:${7+s[1]*92}%;top:${8+s[2]*84}%" data-do="psel:${p.id}"><img src="${portraitURL(p,t.kit)}" alt=""><em>${s[0]} ${ovrAt(p,s[0])}${p===cap?' C':''}</em><span>${esc(p.name.split(' ')[0])}</span></button>`}).join('')}</div></div>
    <div class="list" data-keep="sq"><h3>ตัวจริง 11 คน</h3>${xi.map((p,i)=>row(p,i)).join('')}<h3>ตัวสำรอง ${rest.length} คน</h3>${rest.map(p=>row(p,-1)).join('')}</div></div>`,
   add,
   coach:()=>`<h2>โค้ชคนปัจจุบัน</h2>${coachRow(c,t.kit)}<h2>เปลี่ยนโค้ช</h2>${COACH_POOL.map((x,i)=>x.id===c.id?'':coachRow(x,t.kit,btn('จ้าง','chired:'+i,'sm'))).join('')}`,
   style:()=>`${styleGrid(styleOf(t),'sty',c.style)}<p class="mut">★ คือสไตล์ที่โค้ชถนัด ${fitText(t)}</p>`};
  const nx=I[I.findIndex(i=>i[0]===tab)+1],next=nx?btn('ต่อไป: '+nx[1].slice(3),'sec:'+nx[0],'go'):btn('เสร็จแล้ว','go:teams','go');
  const foot=tab!=='squad'?`<span class="g">${tab==='name'?(t.div?btn('คืนค่าทีมเดิม','treset'):btn('ลบทีมนี้','tdel')):''}</span>${next}`:sp?`<span class="g"><b>${esc(sp.name)}</b> แตะอีกคนเพื่อสลับ</span>${btn('ดู','side','sm',pressed(sideOn()))}${btn('แก้ไข','pedit:'+sp.id,'sm')}${btn('เอาออก','pdel:'+sp.id,'sm',t.players.length<=14?'disabled':'')}${btn('ยกเลิก','psel:'+sp.id,'sm')}`:`<span class="g">แตะสองคนเพื่อสลับกัน</span>${btn('จัดตัวจริงให้','autoxi','sm')}${next}`;
  return shell({title:esc(t.name),back:'go:teams',items:I,cur:tab,x:ovrTag(teamOvr(t)),body:T[tab](),foot,side:tab==='squad'&&sp?{p:sp,kit:t.kit}:null,cls:'team-'+tab+' ov'})},
roster(){const c=S.main.custom,I=c.map(p=>[p.id,`${ovrTag(ovr(p))}<span>${esc(p.name)}</span>`]),cur=c.length?secOf(I):'',p=c.find(q=>q.id===cur);
  return shell({title:'นักเตะของฉัน',items:I,cur,x:btn('สร้างนักเตะ','mk','sm go'),cls:'ros',body:p?playerCard({p,kit:null}):'<h2>ยังไม่มีนักเตะที่สร้างเอง</h2><p>สร้างคนแรก แล้วพาไปอยู่ทีมไหนก็ได้ หรือเริ่มเส้นทางอาชีพกับเขา</p>',foot:p?`<span class="g"></span>${btn('ลบ','mdel:'+p.id)}${btn('แก้ไข','medit:'+p.id,'go')}`:''})},
creator(){
  const a=UI.a,d=a.draft,L=d.look,free=a.mode!=='look',p=d,O=ovr(d),kit=a.kit||L.shirt,b=bodyOf(d),I=[['name','ชื่อและเบอร์'],['face','ใบหน้า'],['hair','ผมและของแต่ง'],['kit','ชุด'],...(free?[['body','สัญชาติ รูปร่าง'],['pos','ตำแหน่ง'],['pow','ค่าพลัง'],['tr','ทักษะประจำตัว']]:[['shape','รูปร่าง']]),['cel','ท่าดีใจ']],tab=secOf(I);
  const foots=`<h2>เท้าถนัด</h2><div class="seg">${[['L','ซ้าย'],['R','ขวา']].map(([k,n])=>btn(n,'cfoot:'+k,'',pressed(d.foot===k))).join('')}</div>`,sw=(n,h)=>`<div><span>${n}</span>${h}</div>`;
  const T={
   name:()=>`<label>ชื่อนักเตะ<input type="text" id="cname" maxlength="24" placeholder="ชื่อ นามสกุล" value="${esc(d.name)}" data-in="cname"></label><label style="max-width:140px">เบอร์เสื้อ<input type="number" id="cnum" min="1" max="99" value="${+d.num}" data-in="cnum"></label>${free?'':foots}`,
   face:()=>sw('สีผิว',swatches(SKIN,L.skin,'lc:skin'))+stepper('ตา','eyes',LOOKS.eyes[L.eyes])+sw('สีตา',swatches(EYEC,L.eyeC,'lc:eyeC'))+stepper('คิ้ว','brow',LOOKS.brow[L.brow])+stepper('ปาก','mouth',LOOKS.mouth[L.mouth])+stepper('หนวดเครา','beard',LOOKS.beard[L.beard]),
   hair:()=>stepper('ทรงผม','hair',LOOKS.hair[L.hair])+sw('สีผม',swatches(HAIRC,L.hairC,'lc:hairC'))+stepper('ของแต่ง','acc',LOOKS.acc[L.acc]),
   kit:()=>{const[s,seg]=subOf('ckit',[['play','ของในสนาม'],['own','ชุดส่วนตัว']]);return seg+(s==='play'?`<p class="mut">ใช้ในทุกนัด ส่วนเสื้อและกางเกงเป็นสีของทีม</p>${stepper('แขนเสื้อ','sleeve',LOOKS.sleeve[L.sleeve])}${stepper('ถุงเท้า','sock',LOOKS.sock[L.sock])}${sw('สีรองเท้า',swatches(SWATCH,L.boot,'ls:boot'))}`:`<p class="mut">ใช้ตอนยังไม่มีทีม</p>${stepper('ลายเสื้อ','pat',PATN[L.shirt.pat])}${sw('สีเสื้อ',swatches(SWATCH,L.shirt.c1,'ls:c1'))}${sw('สีรอง',swatches(SWATCH,L.shirt.c2,'ls:c2'))}${sw('สีกางเกง',swatches(SWATCH,L.shirt.short,'ls:short'))}`)},
   body:()=>{const[s,seg]=subOf('cbody',[['nat','สัญชาติ'],['size','รูปร่างและอายุ']]);return seg+(s==='nat'?`<div class="opts">${NATS.map(n=>btn(`<img class="flag" src="${flagURL(n[0])}" alt=""> ${n[1]}`,'cnat:'+n[0],'',pressed(b.nat===n[0]))).join('')}</div>`:`${[['cht','ส่วนสูง','ซม.',155,205,b.h],['cwt','น้ำหนัก','กก.',50,110,b.w],['cage','อายุ','ปี',16,35,+d.age||17]].map(x=>rng(...x)).join('')}${d.fresh?`<p class="note" id="cfx">${fxText(d)}</p>`:''}`)},
   shape:()=>rng('cht','ส่วนสูง','ซม.',155,205,b.h)+rng('cwt','น้ำหนัก','กก.',50,110,b.w)+`<div class="g1" id="cdiff">${shapeDiff(a.base,d)}</div>`,
   pos:()=>`<h2>ตำแหน่ง</h2><div class="opts">${Object.entries(POS).map(([k,n])=>btn(`<b>${k}</b> ${n}`,'cpos:'+k,'',pressed(d.pos===k))).join('')}</div>${foots}`,
   pow:()=>`<label class="rng ov"><span>OVR</span><input type="range" id="covr" min="${OVR_MIN}" max="${capOf(a)}" value="${O}" data-in="covr"><output id="covro">${O}</output></label><p class="mut">${a.mode==='career'?'เริ่มอาชีพได้ไม่เกิน '+OVR_CAR+' แล้วพัฒนาต่อด้วยการซ้อมและแต้มเลเวล':'ตั้งได้ถึง '+OVR_MAX+' ทุกตำแหน่ง แล้วปรับรายค่าได้'} กดปุ่ม + หรือ − ค้างได้</p><div class="row">${btn('รีเซ็ตค่าพลัง','streset','sm',sameSt(d.st,resetSt(d,a.base))?'disabled':'')}<span class="mut">${d.fresh?'กลับเป็นค่าเริ่มต้นของ'+POS[d.pos]+' OVR '+OVR_NEW:'กลับเป็นค่าก่อนแก้ไข'}</span></div>
    <div class="st ed">${STATS.filter(([k])=>k!=='gk'||d.pos==='GK').map(([k,n])=>`<div><span>${k==='gk'?'รักษาประตู':n}</span>${btn('−','pt:'+k+':-1','',`aria-label="ลด${n}"`)}<i><b style="width:${+d.st[k]}%"></b></i><span>${+d.st[k]}</span>${btn('+','pt:'+k+':1','',`aria-label="เพิ่ม${n}"`)}</div>`).join('')}</div>`,
   tr:()=>{const n=a.mode==='career'?1:TRAIT_MAX;return`<p>${n>1?'เลือกได้ไม่เกิน '+n+' อย่าง':'เลือกทักษะแรก 1 อย่าง แล้วปลดเพิ่มจากผลงานในอาชีพ'} <b>เลือกแล้ว ${d.tr.length}/${n}</b></p><div class="trs">${TRAIT_K.filter(k=>traitOk(k,d.pos)).map(k=>btn(`<b>${TRAITS[k].n}</b><small>${TRAITS[k].d}</small>`,'ctr:'+k,'',pressed(d.tr.includes(k)))).join('')}</div><p class="mut">ตัวเลือกเปลี่ยนตามตำแหน่ง${POS[d.pos]} ไม่ขึ้นกับค่าพลัง</p>`},
   cel:()=>`<p>เลือก 3 ท่า ยิงเข้าแล้วเกมสุ่มหนึ่งท่า <b>เลือกแล้ว ${d.cel.length}/3</b></p><div class="cels">${CHEERS.map((n,i)=>btn(`<canvas width="64" height="66" data-cel="${i}"></canvas>${n}`,'cel:'+i,'',pressed(d.cel.includes(i)))).join('')}</div>`};
  // ตอนพับแผง ให้เห็นตัวนักเตะข้างตัวเลือกหน้าตา
  const see=h=>['face','hair','kit'].includes(tab)&&!(sideOn()&&(UI.st.card||'info')==='info')?`<div class="two look"><div class="stage">${tab==='kit'?'':`<img class="h" src="${portraitURL(p,kit)}" alt="">`}<img class="f" src="${bodyURL(L,tab==='kit'&&UI.st.ckit==='own'?L.shirt:kit)}" alt=""></div><div class="g1">${h}</div></div>`:h;
  return shell({title:a.title||'สร้างนักเตะ',back:'cback',items:I,cur:tab,body:see(T[tab]()),side:{p,kit},foot:`<span class="g">${['face','hair','kit'].includes(tab)?btn('สุ่มหน้าตา','lrand'):''}</span>${btn(a.ok||'บันทึก','csave','go')}`})},
slots(){const I=[1,2,3].map(i=>{const C=S['c'+i];return['s'+i,'ช่อง '+i+(C?'<small>'+esc(Car.me(C).name)+'</small>':'<small>ว่าง</small>')]}),cur=secOf(I,'s'+(UI.slot||1)),i=+cur[1],C=S['c'+i];
  if(!C)return shell({title:'เส้นทางอาชีพ',items:I,cur,body:`<h2>ช่อง ${i} ยังว่าง</h2><p>สร้างนักเตะของตัวเอง หรือใช้ชีวิตเป็นนักเตะที่มีอยู่แล้วในเกม</p>`,foot:`<span class="g"></span>${btn('เลือกนักเตะที่มีอยู่','cpick:'+i)}${btn('สร้างนักเตะใหม่','cnew:'+i,'go')}`});
  const p=Car.me(C),t=Car.team(C);return shell({title:'เส้นทางอาชีพ',items:I,cur,body:`<div class="two"><div class="stage"><img class="h" src="${portraitURL(p,t.kit)}" alt=""></div><div class="g1"><div class="row">${ovrTag(ovr(p))}<h2 class="f">${esc(p.name)}</h2></div><p>${esc(t.name)}<br>${landTag(Car.land(C))} ดิวิชัน ${+t.div}<br>อายุ ${+p.age}, ฤดูกาล ${Cal.sName(C.season)}${C.day?'<br>'+Cal.full(C.day):''}</p></div></div>`,foot:`<span class="g">${btn('ลบช่องนี้','cdel:'+i)}</span>${btn(C.stage==='retired'?'ดูบทสรุป':'เล่นต่อ','copen:'+i,'go')}`})},
club(){const a=UI.a,I=LANDS.map(k=>[k,landTag(k)]).concat([['own','ทีมของฉัน']]),cur=secOf(I),own=cur==='own',t=a.club&&teamBy(a.club);
  // ทีมที่สร้างเอง: เลือกทีมแล้วเลือกลีกที่จะเข้าร่วม
  if(own&&t&&!a.land)return shell({title:'เลือกลีก',cls:'lands',back:'go:slots',items:I,cur,body:`<div class="row">${btn('เลือกทีมอื่น','cclub','sm')}<h2>${esc(t.name)}</h2></div><p class="mut">ทีมของคุณจะเข้าร่วมดิวิชัน 2 ของประเทศไหน</p>${landGrid('cland')}`});
  const L=()=>{const[d,seg]=subOf('cdiv',DIV2,'2'),[hi,m1,m2,lo]=LEAGUES[cur].lv;return`${seg}<p class="mut">ทีมมี OVR ราว ${d==='1'?m1+'-'+hi:lo+'-'+m2} ${a.pick?'เลือกทีมก่อน แล้วเลือกนักเตะ':d==='2'?'ทีมเล็กให้โอกาสลงสนามเร็วกว่า':'ทีมใหญ่ต้องแย่งตำแหน่งหนักกว่า'}</p>${teamGrid(inLand(cur,d),'cclub')}`};
  return shell({title:a.pick?'เลือกนักเตะที่จะเป็น':'เลือกสโมสรแรก',cls:'lands',back:'go:slots',items:I,cur,body:a.pick&&t?`<div class="row">${btn('เลือกทีมอื่น','cclub','sm')}<h2>${esc(t.name)}</h2></div>${t.players.map(p=>plRow(p,t.kit,'','cstart:'+p.id)).join('')}`:own?`<p class="mut">เลือกทีม แล้วเลือกลีกที่จะเข้าร่วม</p>${teamGrid(inDiv(0),'cclub')}`:L()})},
career(){
  const C=C_(),p=Car.me(C),t=Car.team(C),m=C.m;if(C.stage==='retired')return SCR.retired();if(C.stage==='season')return SCR.season();if(UI.a.tab==='news'&&News.fresh(C)){News.read(C);saveC()}if(UI.a.tab==='quest'&&questNew(C)){C.qr={s:C.season,n:questSum(C)};saveC()}
  const I=[['week','นัดต่อไป',C.stage!=='week'],['coach','โค้ชและภารกิจ'],['quest','เควส',questNew(C)],['act','กิจกรรม'],['lv','เลเวล',m.pt>0],['trait','ทักษะประจำตัว',!!C.tf],['news','ข่าว',News.fresh(C)],['table','ลีก'],['squad','เพื่อนร่วมทีม'],['shop','ร้านค้า'],['life','เงิน'],['hist','ประวัติ'],['set','ตั้งค่า']],tab=secOf(I),role=Car.role(C),n=Car.next(C);let foot='';
  const V={
   week:()=>{const R={start:'ตัวจริง',sub:'สำรอง ลงนาทีที่ 60',out:m.injTo>Cal.match(C.season,C.week)?Car.injName(C)+' '+Car.backText(C):'ติดโทษแบน 1 นัด'};
    if(C.stage==='nat'){foot=`<span class="g"></span>${btn('ขอถอนตัว','natskip')}${btn('จำลองผล','natsim')}${btn('ลงเล่นเอง','natplay','go')}`;return`<h2>เรียกติด${Car.natName(C)}</h2><p><b>${Cal.full(Math.max(C.day,Cal.nat(C.season,C.week)))}</b></p><p>เกมอุ่นเครื่องกับ${C.nat[0]} (OVR ${+C.nat[1]})</p>`}
    if(C.stage==='offers'){if(UI.a.neg){const v=SCR.nego(C);if(v){foot=v.foot;return v.body}}foot=`<span class="g"></span>${btn('อยู่กับทีมเดิม','stay')}`;return SCR.offers(C,'ตลาดซื้อขายกลางฤดูกาล')}
    if(C.stage==='event'){const e=EVENTS[C.ev];const c=[1,2].map(i=>Car.evCost(C,e[i][1])),B=i=>btn(e[i][0]+(c[i-1]?`<small>เสีย ${cash(C,c[i-1])}${e[i][1].back?', อาจได้คืนบางส่วน':''}</small>`:c[2-i]?`<small>ไม่เสียเงิน ${evFx(e[i][1])}</small>`:''),'ev:'+(i-1),'g');foot=B(1)+B(2);return`${note()}<h2>${e[0]}</h2>${c[0]||c[1]?`<p>เงินในบัญชี <b>${cash(C,m.money)}</b></p>`:''}<p class="mut">${c[0]&&c[1]?'เรื่องนี้เลี่ยงไม่ได้ เลือกว่าจะรับมืออย่างไร':'เลือกหนึ่งอย่างเพื่อไปต่อ'}</p>`}
    const[w,seg]=subOf('week',[['next','นัดต่อไป'],['cal','ปฏิทิน']]),M=Cal.match(C.season,C.week),left=M-C.day;if(w==='cal')return seg+SCR.cal(C);
    foot=`<span class="g"></span>${btn('จำลองผล','csim')}${role!=='out'?btn('ลงแข่ง','cplay','go'):''}`;
    return`${seg}${note()}<p class="mid when"><b>${Cal.full(M)}</b> <br><span class="mut">${left>1?'อีก '+left+' วัน':left===1?'พรุ่งนี้':'วันนี้'}, นัดที่ ${+C.week}/${WEEKS}</span></p><div class="vs">${[n.home?t:n.opp,n.home?n.opp:t].map((x,i)=>`${i?'<span class="big">VS</span>':''}<div><img src="${badgeURL(x)}" alt=""><b>${esc(x.name)}</b>${ovrTag(teamOvr(x))}</div>`).join('')}</div><p class="mid">สถานะ: <b>${R[role]}</b>${role!=='out'&&Car.hurt(C)?'<br>'+esc(Car.injName(C))+' '+Car.backText(C):''}</p>`},
   coach:()=>{const c=coachOf(t),sk=styleOf(t);if(UI.a.ask&&Car.canAsk(C))return`<div class="row">${btn('ยกเลิก','cask','sm')}<h2>เสนอสไตล์ให้โค้ช</h2></div><p class="mut">${m.trust>=80?'โค้ชเชื่อใจคุณมาก จะตกลงแน่นอน':'มีโอกาสราวครึ่งหนึ่ง ถ้าโค้ชไม่ตกลงความเชื่อใจลด 2'}</p>${styleGrid(sk,'caskd',c.style)}`;
    const[s,seg]=subOf('coach',[['mis','ภารกิจ'],['who','โค้ชและสไตล์']]);
    if(s==='mis')return`${seg}${note()}${C.stage==='week'&&role!=='out'?`<h2>ภารกิจนัดนี้</h2><p class="note">${Mission.text(Car.mission(C),cfg().mins,role==='sub')}</p><p class="mut">สำเร็จได้ความเชื่อใจ +4 และ XP ต้องลงเล่นเอง</p>`:'<p>ตอนนี้ยังไม่มีภารกิจ</p>'}`;
    return`${seg}${coachRow(c,t.kit)}<p>สไตล์ทีม: <b>${STYLES[sk].n}</b><br><span class="mut">${STYLES[sk].d}</span></p>${btn('เสนอเปลี่ยนสไตล์','cask','',Car.canAsk(C)?'':'disabled')}<span class="mut">${C.ask===C.season*100+C.week?'เสนอไปแล้วก่อนนัดนี้':m.trust<Car.askNeed(C)?'ต้องมีความเชื่อใจ '+Car.askNeed(C)+' ขึ้นไป':'เสนอได้นัดละครั้ง'}</span>`},
   trait:()=>`${UI.a.tm?`<p class="note" role="status">${UI.a.tm}</p>`:''}<p>${C.tf?'เลือกทักษะแรกได้ฟรี 1 อย่าง':`ใช้อยู่ <b>${p.tr.length}/${TRAIT_MAX}</b> สลับได้ระหว่างนัด`}</p>${TRAIT_K.filter(k=>traitOk(k,p.pos)).map(k=>{const T=TRAITS[k],u=C.tu.includes(k),on=p.tr.includes(k),v=Math.min(T.u[1],Car.traitVal(C,k));
     return`<div class="pl trr"><span class="g">${trTag(k)}<span class="mut">${T.d}</span>${u?'':`<span class="trp"><i><b style="width:${v/T.u[1]*100}%"></b></i>${T.u[2]} ${v}/${T.u[1]}${k==='lead'?', โค้ชเชื่อใจ '+Math.round(m.trust)+'/70':''}</span>`}</span>${u?btn(on?'ถอด':'ใช้','ctu:'+k,on?'sm':'sm go'):C.tf?btn('เลือก','ctu:'+k,'sm go'):'<b class="mut">ยังไม่ปลด</b>'}</div>`}).join('')}`,
   quest:()=>SCR.quest(C),news:()=>SCR.news(C),
   act:()=>{const[s,seg]=subOf('act',[['train','ซ้อม'],['live','ใช้ชีวิต'],['body','สภาพ']]),off=C.stage==='week'&&C.acts?'':'disabled',h=`<p>เหลือ <b>${+C.acts}</b> ครั้งก่อนนัดหน้า พลังงาน <b>${Math.round(m.energy)}</b></p>`;
    return seg+(s==='body'?meters(m):h+note()+(s==='train'?`<div class="acts">${STATS.filter(([k])=>k!=='gk'||p.pos==='GK').map(([k,x])=>{const v=p.st[k];return btn(`${x} ${+v}<small>XP ${Math.floor(m.xp[k]||0)}/${Math.ceil(Car.need(v,k))}</small>`,'tpick:'+k,'',off)}).join('')}</div>`:`<div class="acts">${ACTS.map(([k,x,s])=>btn(`${x}<small>${s}</small>`,'act:'+k,'',off)).join('')}</div>`))},
   table:()=>{const[s,seg]=subOf('table',[['1','ดิวิชัน 1'],['2','ดิวิชัน 2'],['top','ดาวซัลโว']],String(t.div)),d=+s;return`<p>ลีก ${landTag(Car.land(C))}</p>`+seg+(s==='top'?SCR.scorers(C,t.div):`<table><tr><th>#</th><th>ทีม</th><th>แข่ง</th><th>ช</th><th>ส</th><th>พ</th><th>+/-</th><th>แต้ม</th></tr>${Car.table(C,d).map((r,i)=>`<tr class="${r.t.id===C.club?'on':''} ${d===2&&i<2?'up':d===1&&i>7?'dn':''}"><td>${i+1}</td><td>${esc(r.t.name)}</td><td>${+r.p}</td><td>${+r.w}</td><td>${+r.d}</td><td>${+r.l}</td><td>${r.gf-r.ga}</td><td><b>${+r.pts}</b></td></tr>`).join('')}</table>`)},
   squad:()=>`<p class="mut">แตะเพื่อดูรายละเอียดในแผงนักเตะ</p>${t.players.slice().sort((a,b)=>ovr(b)-ovr(a)).map(q=>plRow(q,t.kit,`<b>#${+q.num}</b>`,'peek:'+q.id,q.id===(UI.a.peek||p.id)?'on':'',q===captainOf(t))).join('')}`,
   shop:()=>SCR.shop(C),lv:()=>SCR.level(C),
   life:()=>{const[s,seg]=subOf('life',[['bank','บัญชี'],['deal','สัญญา'],['move','ย้ายลีก']]);return seg+(s==='move'?SCR.want(C):s==='bank'?SCR.bank(C):'<div class="kvw">'+kv([[cash(C,m.wage),'ค่าเหนื่อยต่อนัด'],[Cal.end(m.until),'หมดสัญญา'],[STATUS[m.st??1],'สถานะในทีม'],['ค่าเหนื่อย '+(m.bonus||6)+' นัด','โบนัสเป้าหมาย']])+`</div><p class="mut">สถานะสูงได้ลงตัวจริงง่ายขึ้น ทำเป้าหมายในสัญญาครบ 3 ข้อได้โบนัส ค่าเหนื่อย และสถานะเพิ่ม</p>`)},
   hist:()=>{const[s,seg]=subOf('hist',[['tot','สถิติรวม'],['yr','รายฤดูกาล']]);return seg+(s==='tot'?SCR.totals(C):SCR.hist(C))},
   set:()=>`<h2>ระดับความยาก</h2>${diffSeg()}<h2>นักเตะของคุณ</h2><div class="row">${btn('หน้าตา ชื่อ รูปร่าง และท่าดีใจ','clook')}${p.age>=30?btn('แขวนสตั๊ด','retire'):''}</div>`};
  const q=tab==='squad'&&UI.a.peek&&byId(t,UI.a.peek)||p,me=q===p,st=C.stat,body=V[tab]();
  return shell({title:'เส้นทางอาชีพ',x:`<b class="date">${Cal.short(C.day)}</b>`,back:'go:slots',items:I,cur:tab,body,foot,side:{p:q,kit:t.kit,team:esc(t.name)+(me&&Car.isCap(C)?' '+capTag(1)+' กัปตัน':''),more:me?kv([[+st.ap,'นัด'],[+st.g,'ประตู'],[+st.a,'แอสซิสต์'],[st.rn?(st.rs/st.rn).toFixed(1):'-','ฟอร์ม']]):''}})},
scorers(C,d){const l=Object.entries(C.scorers).filter(([id])=>Car.mates(C,d).some(t=>byId(t,id))).sort((a,b)=>b[1].g-a[1].g).slice(0,8);return l.length?`<table><tr><th>#</th><th>นักเตะ</th><th>ทีม</th><th>ประตู</th><th>แอสซิสต์</th></tr>${l.map(([id,s],i)=>`<tr class="${id===C.meId?'on':''}"><td>${i+1}</td><td>${esc(s.n)}</td><td>${esc(s.t)}</td><td><b>${+s.g}</b></td><td>${+s.a}</td></tr>`).join('')}</table>`:'<p>ยังไม่มีใครยิงประตู</p>'},
// ---------- เควส ----------
quest(C){
  const a=UI.a,[s,seg]=subOf('quest',[['own','ในสัญญา'],['fol','ที่ติดตาม'],['find','ค้นหาสโมสร']]);
  if(s==='own')return seg+(Quest.active(C)?questCard(C,C.club)+'<p class="mut">ต้องทำให้เสร็จภายในฤดูกาลนี้ ครบ 3 ข้อได้ค่าเหนื่อย +15% โบนัส และสถานะในทีมขึ้น 1 ขั้น ไม่ได้เลยสถานะลง 1 ขั้น</p>':'<p>คุณเพิ่งย้ายมา เป้าหมายในสัญญาจะเริ่มนับฤดูกาลหน้า</p>');
  if(s==='fol'){const l=(C.fol||[]).filter(id=>Quest.team(C,id));return seg+(l.length?l.map(id=>questCard(C,id)).join(''):`<p>ยังไม่ได้ติดตามสโมสรไหน ติดตามได้ ${FOLLOW_MAX} สโมสร ทำเควสครบ 3 ข้อในฤดูกาลเดียวแล้วสโมสรนั้นจะยื่นข้อเสนอแน่นอน</p>${btn('ค้นหาสโมสร','sub:quest:find','go')}`)}
  if(a.qc&&Quest.team(C,a.qc))return`${seg}<div class="row">${btn('เลือกสโมสรอื่น','qclub','sm')}</div>${questCard(C,a.qc)}`;
  if(!a.ql)return`${seg}<p class="mut">เลือกประเทศ แล้วเลือกสโมสรที่อยากไปอยู่</p>${landGrid('qnat',null)}`;
  const[d,s2]=subOf('qdiv',DIV2,'1'),T=a.ql===Car.land(C)?C.teams:C.world&&C.world[a.ql]?C.world[a.ql].teams:Quest.base(a.ql);
  return`${seg}<div class="row">${btn('เลือกประเทศอื่น','qnat','sm')}<b>${landTag(a.ql)}</b></div>${s2}${teamGrid(T.filter(t=>t.div===+d).sort((x,y)=>teamOvr(y)-teamOvr(x)),'qclub')}`},
// ---------- ข่าว ----------
news(C){
  const[s,seg]=subOf('news',[['day','ข่าวรายวัน'],['log','บันทึกของฉัน']]);
  if(s==='log')return seg+`<div class="log">${C.news.map(n=>`<p><span class="mut">${n.d?Cal.short(n.d):'ฤดูกาล '+Cal.sName(n.s)+' นัดที่ '+ +n.w}</span> ${esc(n.x)}</p>`).join('')||'<p>ยังไม่มีบันทึก</p>'}</div>`;
  const L=News.list(C);if(!L.length)return seg+'<p>ฉบับแรกจะออกเมื่อเปิดฤดูกาล</p>';
  let i=L.findIndex(x=>x.day===UI.a.nday);if(i<0)i=L.length-1;const {day,l}=L[i],mon=day-Cal.at(day).w,[top,...rest]=l,has=d=>L.some(x=>x.day===d);
  return`${seg}<div class="ndays">${btn('‹','nday:'+(L[i-1]||L[i]).day,'','aria-label="ฉบับก่อนหน้า" '+(i?'':'disabled'))}<div class="seg days">${DAYS_S.map((n,k)=>btn(n+'<small>'+Cal.at(mon+k).d+'</small>','nday:'+(mon+k),'',pressed(mon+k===day)+(has(mon+k)?'':' disabled')+` aria-label="${Cal.full(mon+k)}"`)).join('')}</div>${btn('›','nday:'+(L[i+1]||L[i]).day,'','aria-label="ฉบับถัดไป" '+(i<L.length-1?'':'disabled'))}</div>
  <article class="np"><header><b>พิกเซลสปอร์ต</b><span>${Cal.full(day)}</span></header>
  <div class="npl"><div><em class="tag">${NEWS_T[top[0]]||'ข่าว'}</em><h2>${esc(top[1])}</h2></div><img src="${Paper.url(C,top[3],day)}" alt="ภาพข่าว"><p>${esc(top[2]||'')}</p></div>
  ${rest.length?`<div class="nps">${rest.map(([k,h,b])=>`<section><em class="tag">${NEWS_T[k]||'ข่าว'}</em><h3>${esc(h)}</h3>${b?`<p>${esc(b)}</p>`:''}</section>`).join('')}</div>`:''}</article>`},
// ---------- ปฏิทิน ----------
cal(C){
  const t=Car.team(C),s=C.season,now=Cal.at(C.day),k=now.y*12+now.m-1+(+UI.a.cm||0),y=Math.floor(k/12),mo=k%12+1,G=Cal.grid(y,mo),E={},m=C.m,put=(d,o)=>(E[d]=E[d]||[]).push(o),lo=Cal.year(s)*12+6,hi=lo+10;
  for(let w=1;w<=WEEKS;w++){const d=Cal.match(s,w),r=(C.res||[]).find(r=>r.d===d);if(r){put(d,{c:r.f>r.a?'w':r.f<r.a?'l':'d',x:r.f+'-'+r.a,n:(r.h?'เหย้า ':'เยือน ')+r.o,b:C.teams.find(x=>x.name===r.o)});continue}
    if(w<C.week){put(d,{c:'d',x:'แข่งแล้ว',n:'นัดที่ '+w});continue}const g=C.fix[t.div][w-1].find(g=>g.includes(C.club)),h=g[0]===C.club,o=Car.team(C,h?g[1]:g[0]);put(d,{c:'m',x:h?'เหย้า':'เยือน',n:(h?'เหย้า ':'เยือน ')+o.name,b:o})}
  (C.res||[]).filter(r=>r.n).forEach(r=>put(r.d,{c:r.f>r.a?'w':r.f<r.a?'l':'d',x:r.f+'-'+r.a,n:'ทีมชาติ พบ '+r.o}));
  const span=(a,b,c,n)=>{for(let d=a;d<=b;d++)put(d,{bg:c,n:d===a||Cal.at(d).d===1?n+' ถึง '+Cal.dm(b):''})};
  for(const w of NATW)span(Cal.match(s,w)+1,Cal.match(s,w+1)-8,'nt','พักทีมชาติ');span(Cal.of(Cal.year(s)+1,1,1),Cal.match(s,10)-1,'tr','ตลาดซื้อขาย');if(Car.hurt(C))put(m.injTo,{c:'h',x:'หายเจ็บ',n:'กลับมาจากอาการ'+Car.injName(C)});
  const ev=G.filter(d=>d!==null).flatMap(d=>(E[d]||[]).filter(o=>o.n).map(o=>({d,...o})));
  return`${note()}<div class="pick p3">${btn('‹','cmon:-1','','aria-label="เดือนก่อนหน้า" '+(k<=lo?'disabled':''))}<output>${MONTHS[mo-1]} ${y}</output>${btn('›','cmon:1','','aria-label="เดือนถัดไป" '+(k>=hi?'disabled':''))}</div>
  <div class="calw"><div class="cal">${DAYS_S.map(n=>`<b>${n}</b>`).join('')}${G.map(d=>{if(d===null)return'<i></i>';const L=E[d]||[],o=L.find(o=>o.c),q=L.find(o=>o.bg);return`<div class="${o?o.c:''} ${q?q.bg:''} ${d===C.day?'now':''}"><span>${Cal.at(d).d}</span>${o?(o.b?`<img src="${badgeURL(o.b)}" alt="">`:'')+`<small>${o.x}</small>`:''}</div>`}).join('')}</div>
  <div class="cev"><p><b>วันนี้ ${Cal.short(C.day)}</b></p>${ev.map(o=>`<p class="${o.c||o.bg}"><span class="mut">${Cal.dm(o.d)}</span> ${esc(o.n)}${o.c&&'wld'.includes(o.c)?' <b>'+o.x+'</b>':''}</p>`).join('')||'<p class="mut">เดือนนี้ไม่มีนัดแข่ง</p>'}</div></div>`},
// ---------- ร้านค้าและบัญชี ----------
shop(C){
  const m=C.m,[s,seg]=subOf('shop',[['use','ของใช้'],['gear','อัปเกรด'],['own','ทรัพย์สิน'],['biz','ธุรกิจ']]),L=l=>`<span class="lvs" role="img" aria-label="ระดับ ${l} จาก ${TOP}">${Array.from({length:TOP},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>`;
  const row=(n,x,b,l='')=>`<div class="pl shp"><span class="g"><b>${n}</b>${l}<span class="mut">${x}</span></span>${b}</div>`,buy=(c,d,cls='sm')=>btn(cash(C,c),d,cls,m.money<c?'disabled':'');
  const own=()=>{const O=ASSETS.filter(a=>m.own[a[0]]).map(a=>[a[0],a[1]]).concat(m.cols.map(c=>[c.id,c.n])),tr=k=>{if(C.season<2)return'';const d=Math.round((Eco.idx(C,k)/Eco.idx(C,k,C.season-1)-1)*100);return d?`ราคา${d>0?'ขึ้น':'ลง'} ${Math.abs(d)}% จากฤดูกาลก่อน`:'ราคาทรงตัว'},shelf=(m.shelf||[]).filter(c=>!c.sold);
    return`${O.length?`<h2>ของคุณ</h2>${O.map(([k,n])=>row(esc(n),k[0]==='c'&&/^c\d/.test(k)?'ของสะสม':tr(k),btn('ขาย '+cash(C,Eco.sellPrice(C,k)),'sell:'+k,'sm'))).join('')}`:''}
    <h2>ของสะสมรุ่นจำกัดฤดูกาลนี้</h2>${shelf.map(c=>row(esc(c.n),'กำลังใจ +4 ชื่อเสียง +1',buy(Eco.shelfPrice(C,c),'buy:col:'+c.id))).join('')||'<p class="mut">ซื้อครบแล้ว ฤดูกาลหน้ามีของชุดใหม่</p>'}
    <h2>ทรัพย์สิน</h2>${ASSETS.filter(a=>!m.own[a[0]]).map(([k,n,,f,mo])=>row(n,[m.got[k]?'':`ชื่อเสียง +${f} กำลังใจ +${mo}`,k.startsWith('home')?'กำลังใจไม่ตกหลังแข่ง':'',tr(k)].filter(Boolean).join(', '),buy(Eco.price(C,k),'buy:own:'+k))).join('')||'<p class="mut">คุณมีครบทุกอย่างแล้ว</p>'}<p class="mut">ขายคืนได้ ${SELL*100}% ของราคาตลาด มีค่าดูแลเล็กน้อยทุกนัด</p>`};
  const V={use:()=>`<p>ใช้ได้อีก <b>${USE_MAX-Eco.usedN(C)}</b> ชิ้นก่อนนัดหน้า พลังงาน <b>${Math.round(m.energy)}</b> กำลังใจ <b>${Math.round(m.morale)}</b></p>${USE.map(([k,n,,x])=>{const e=Eco.useErr(C,k);return row(n,x+(e&&e!=='เงินไม่พอ'&&!e.startsWith('ใช้ครบ')?'<br>'+e:''),btn(cash(C,Eco.usePrice(C,k)),'buy:use:'+k,'sm',e?'disabled':''))}).join('')}`,
   gear:()=>GEAR.map(([k,n])=>{const l=Eco.lv(C,k),c=Eco.gearPrice(C,k);return row(n,Eco.gearText(k,l)+(c?`<br>ระดับ ${l+1}: ${Eco.gearText(k,l+1)}`:''),c?buy(c,'buy:gear:'+k):'<b>สูงสุดแล้ว</b>',L(l))}).join(''),
   own,
   biz:()=>`${m.bizr&&m.bizr.length?`<p class="note">ผลประกอบการฤดูกาลก่อน<br>${bizRows(C)}</p>`:''}${BIZ.map(([k,n,,lo,hi,f])=>{const l=Eco.bizLv(C,k),c=Eco.bizPrice(C,k),i=Eco.bizIn(C,k);return row(n,(hi?`กำไร ${Math.round(lo*100)}% ถึง +${Math.round(hi*100)}% ต่อฤดูกาล`:`ชื่อเสียง +${f} ต่อระดับทุกฤดูกาล ไม่มีรายได้`)+(i?'<br>ลงทุนไปแล้ว '+cash(C,i):''),c?buy(c,'buy:biz:'+k):'<b>ใหญ่สุดแล้ว</b>',L(l))}).join('')}
    ${row('บริจาคให้โรงพยาบาลเด็ก','ชื่อเสียง +2 กำลังใจ +6 ได้นัดละครั้ง',btn(cash(C,Eco.givePrice(C)),'buy:give:1','sm',Eco.giveErr(C)?'disabled':''))}`};
  return`${seg}<p class="wal">เงินในบัญชี <b>${cash(C,m.money)}</b></p>${note()}${V[s]()}`},
bank(C){
  const m=C.m,l=m.last,L=Object.entries(m.led||{}).filter(([k,v])=>LED[k]&&v),sum=L.reduce((s,x)=>s+x[1],0),k=Eco.keep(C),r=(n,v)=>`<tr><td>${n}</td><td class="${v<0?'neg':''}"><b>${v>0?'+':''}${cash(C,v)}</b></td></tr>`;
  return`${kv([[cash(C,m.money),'เงินในบัญชี'],[cash(C,Eco.worth(C)),'มูลค่าทรัพย์สิน'],[CUR[C.land||'TH'][0].trim(),'สกุลเงินของลีก']])}
  ${l?`<h2>นัดล่าสุด</h2><table class="led">${[['wage',l.wage],['perf',l.perf],['tax',-l.tax],['live',-l.live],['keep',-l.keep]].filter(x=>x[1]).map(([a,v])=>r(LED[a],v)).join('')}${r('คงเหลือ',l.net)}</table>`:''}
  <h2>ฤดูกาลนี้</h2>${L.length?`<table class="led">${L.sort((a,b)=>b[1]-a[1]).map(([a,v])=>r(LED[a],v)).join('')}${r('รวม',sum)}</table>`:'<p class="mut">ยังไม่มีรายการ เริ่มบันทึกหลังนัดแรก</p>'}
  <p class="mut">ภาษี 10-30% ตามรายได้ ย้ายลีกแล้วเงินจะเปลี่ยนเป็นสกุลของลีกนั้นโดยมูลค่าเท่าเดิม${k?' ค่าดูแลทรัพย์สินนัดละ '+cash(C,k):''}</p>`},
// ---------- เลเวลและแต้มค่าพลัง ----------
level(C){
  const m=Car.fixLv(C).m,p=Car.me(C),n=Car.lvNeed(m.lv),cap=p.pot||92,o=ovr(p);
  return`<div class="lvh"><b class="big">เลเวล ${m.lv}</b><span class="trp"><i><b style="width:${Math.min(100,m.lx/n*100)}%"></b></i>XP ${Math.floor(m.lx)}/${n}</span><span>แต้มคงเหลือ <b>${m.pt}</b></span></div>
  ${UI.a.lm?`<p class="note" role="status">${UI.a.lm}</p>`:''}<p class="mut">ขึ้นหนึ่งเลเวลได้ ${LV_PT} แต้ม จากการซ้อม ลงแข่ง และภารกิจ OVR ตอนนี้ ${o} เพดาน ${cap}</p>
  <div class="st ed lvst">${STATS.filter(([k])=>k!=='gk'||p.pos==='GK').map(([k,x])=>{const v=p.st[k],e=Car.ptErr(C,k),c=Car.ptCost(v,k);return`<div><span>${k==='gk'?'รักษาประตู':x}</span><small>${e&&e!=='แต้มไม่พอ'?e:'ใช้ '+c+' แต้ม'}</small><i><b style="width:${+v}%"></b></i><span>${+v}</span>${btn('+','lvup:'+k,e?'':'go',`aria-label="เพิ่ม${x}" ${e?'disabled':''}`)}</div>`}).join('')}</div>`},
// ---------- ต่อรองสัญญา ----------
nego(C){
  const k=UI.a.neg,r=k==='r',o=r?C.renew:C.offers[+k];if(!o)return null;const t=r?Car.team(C):Car.offTeam(C,o),N=Nego.begin(o),d=UI.a.nd=UI.a.nd||Nego.draft(o),pr=Nego.chance(C,o,t,d),ch=Nego.label(pr),same=Nego.cost(o,d)===0&&d.w===0,w=Nego.ask(o,d.w),ag=Agent.of(C),cl=o.land||C.land||'TH';
  const row=(n,key,v,lo,hi)=>`<div class="pick"><span>${n}</span>${btn('−','nset:'+key+':-1','',`aria-label="ลด${n}" ${lo||N.end?'disabled':''}`)}<output>${v}</output>${btn('+','nset:'+key+':1','',`aria-label="เพิ่ม${n}" ${hi||N.end?'disabled':''}`)}</div>`;
  return{body:`<div class="row"><img src="${badgeURL(t)}" alt="" class="bdg"><h2 class="f">${r?'ต่อสัญญากับ':'ต่อรองกับ'} ${esc(t.name)}</h2></div>${UI.a.nm?`<p class="note" role="status">${UI.a.nm}</p>`:''}
   <div class="agt"><img src="${portraitURL({id:ag.id},{c1:'#2b2440',c2:'#ffffff',pat:'plain',short:'#2b2440',sock:'#2b2440'})}" alt=""><span><b>${ag.name}</b> <small>เอเยนต์ระดับ ${ag.lv}/${TOP}</small><br>“${UI.a.nq||Agent.plan(d.w,pr)}”</span></div>
   ${N.end?'':`<div class="seg" role="group" aria-label="ให้เอเยนต์ขอค่าเหนื่อยเพิ่ม">${ASK.map(v=>btn('+'+v+'%','nask:'+v,'',pressed(d.w===v)+(Nego.canAsk(o,v)?'':' disabled'))).join('')}</div>`}
   <p class="ngs"><span>ค่าเหนื่อยต่อนัด <b>${money(o.wage,cl)}</b>${d.w?` ขอเป็น <b>${money(w,cl)}</b>`:''}</span>${N.end?'':`<span>โอกาสตกลง <b>${same?'-':ch}</b></span><span>ความอดทน <b>${+N.p}%</b></span><span>เหลือ <b>${+N.r}</b> รอบ</span>`}</p>
   <div class="ng">${row('จำนวนปี','years',d.years+' ปี',d.years<=1,d.years>=5)}${row('สถานะ','st',STATUS[d.st],d.st<=0,d.st>=3)}${row('โบนัส','bonus',d.bonus+' นัด',d.bonus<=4,d.bonus>=12)}</div><p class="mut">โบนัสจ่ายเมื่อทำเป้าหมายในสัญญาครบ 3 ข้อ ขอเพิ่มรวมทุกรอบได้ไม่เกิน 30% ของข้อเสนอแรก เอเยนต์ระดับสูงคุยสำเร็จบ่อยกว่า อัปเกรดได้ที่ร้านค้า</p>`,
   foot:`${btn('กลับ','nback')}<span class="g"></span>${N.end?'':btn('ให้เอเยนต์ไปคุย','npush','',same?'disabled':'')}${btn(r?'ต่อสัญญา':'ย้ายทีม',r?'renew':'offer:'+k,'go')}`}},
// ประเทศเป้าหมายที่อยากย้ายไป
want(C){const here=Car.land(C),o=ovr(Car.me(C)),f=k=>{const[a,b]=Car.reach(C,k);return k===here?'ลีกปัจจุบัน':o<a?'ต้องมี OVR ราว '+a:o>b?'คุณเก่งเกินลีกนี้แล้ว':'พร้อมไป '+lvText(k)};
  return`<p>อยากไปเล่นลีกไหน? <span class="mut">ข้อเสนอจากลีกเป้าหมายจะมาบ่อยขึ้นช่วงกลางและจบฤดูกาล</span></p><div class="opts">${btn('ไม่เจาะจง<small>รับข้อเสนอจากทุกลีก</small>','cwant:any','',pressed(!C.want))}${LANDS.map(k=>btn(`${landTag(k)}<small>${f(k)}</small>`,'cwant:'+k,'',pressed(C.want===k)+(k===here?' disabled':''))).join('')}</div>`},
offers(C,h){return`<h2>${h}</h2>${C.offers.map((o,i)=>{const t=Car.offTeam(C,o),k=o.land||Car.land(C);return`<div class="pl"><img src="${badgeURL(t)}" alt="" style="background:none">${ovrTag(teamOvr(t))}<span class="g"><b>${esc(t.name)}</b><span class="mut">${landTag(k)} ดิวิชัน ${+t.div}<br>${wageTx(C,o.wage,k)} ต่อนัด, ${+o.years} ปี, ${STATUS[o.st??1]}${o.q===3?'<br><b>ทำเควสครบแล้ว</b>':''}</span></span>${o.neg&&o.neg.end?'':btn('ต่อรอง','nego:'+i,'sm')}${btn('ย้ายทีม','offer:'+i,'sm go')}</div>`}).join('')}`},
totals:C=>`<div class="kv">${[[C.tot.ap,'นัด'],[C.tot.g,'ประตู'],[C.tot.a,'แอสซิสต์'],[C.caps.ap,'ทีมชาติ'],[C.trophies.length,'รางวัล']].map(([v,n])=>`<div><b>${+v}</b><span>${n}</span></div>`).join('')}</div>${C.trophies.length?`<p>${C.trophies.map(x=>esc(x.x)+' ('+Cal.sName(x.s)+')').join(', ')}</p>`:''}`,
hist:C=>C.hist.length?`<table><tr><th>ฤดูกาล</th><th>อายุ</th><th>ทีม</th><th>อันดับ</th><th>นัด</th><th>ประตู</th><th>ฟอร์ม</th><th>OVR</th></tr>${C.hist.map(h=>`<tr><td>${Cal.sName(h.s)}</td><td>${+h.age}</td><td>${flagImg(LEAGUES[h.land]?h.land:'TH')} ${esc(h.club)}</td><td>${+h.div}/${+h.rank}</td><td>${+h.ap}</td><td>${+h.g}</td><td>${+h.avg}</td><td><b>${+h.ovr}</b></td></tr>`).join('')}</table>`:'<p class="mut">จบฤดูกาลแรกแล้วประวัติจะขึ้นตรงนี้</p>',
season(){
  const C=C_(),s=C.sum,p=Car.me(C),t=Car.team(C),must=Car.mustSign(C),I=[['me','ผลงานของคุณ'],['goal','เป้าหมายสัญญา'],['lg','สรุปลีก'],['bank','การเงิน'],['deal','สัญญาและข้อเสนอ',must||C.renew||C.offers.length]],cur=secOf(I),old=p.age>=40,ng=cur==='deal'&&UI.a.neg?SCR.nego(C):null;
  const V={me:()=>`<h2>จบอันดับ ${+s.rank} ดิวิชัน ${+s.div}${s.moved<0?' และเลื่อนชั้น!':s.moved>0?' และตกชั้น':''}</h2>${s.tr.length?`<p class="note">${s.tr.map(esc).join('<br>')}</p>`:''}${kv([[+s.stat.ap,'นัด'],[+s.stat.g,'ประตู'],[+s.stat.a,'แอสซิสต์'],[(+s.avg).toFixed(2),'ฟอร์มเฉลี่ย']])}<p>อายุครบ ${+p.age} ปี OVR ${+s.before} → ${+s.after}</p>`,
   goal:()=>{const q=s.quest;return q?`<h2>ทำได้ ${+q.n}/3 ข้อ</h2>${C.qf&&C.qf.s===C.season?questRows(Quest.state(C,C.qf.club)):''}<p class="note">${q.wage>q.wage0?'ค่าเหนื่อยเพิ่มเป็น '+cash(C,q.wage):'ค่าเหนื่อยเท่าเดิม'}${q.cash?'<br>ได้โบนัส '+cash(C,q.cash):''}<br>สถานะในทีม: ${STATUS[q.st]}${q.st>q.st0?' (ขึ้น 1 ขั้น)':q.st<q.st0?' (ลง 1 ขั้น)':''}</p>`:'<p>คุณย้ายมากลางฤดูกาล เป้าหมายในสัญญาจะเริ่มนับฤดูกาลหน้า</p>'},
   bank:()=>(s.biz&&s.biz.length?`<p class="note">ผลประกอบการธุรกิจ<br>${bizRows(C)}</p>`:'')+SCR.bank(C),
   lg:()=>`<div class="log"><p>ลีก ${landTag(LEAGUES[s.land]?s.land:'TH')}</p><p><b>แชมป์ดิวิชัน 1</b><br>${esc(s.champ)}</p><p><b>เลื่อนชั้น</b><br>${s.up.map(esc).join(', ')}</p><p><b>ตกชั้น</b><br>${s.down.map(esc).join(', ')}</p></div>`,
   deal:()=>`${must?'<p class="note">สัญญาหมดแล้ว ต้องเลือกว่าจะไปต่อกับทีมไหน</p>':''}${C.renew?`<h2>${esc(t.name)} เสนอต่อสัญญา</h2><div class="row"><p class="f">${cash(C,C.renew.wage)} ต่อนัด ${+C.renew.years} ปี, ${STATUS[C.renew.st??1]}</p>${C.renew.neg&&C.renew.neg.end?'':btn('ต่อรอง','nego:r','sm')}${btn('ต่อสัญญา','renew','sm go')}</div>`:''}${C.offers.length?SCR.offers(C,'ข้อเสนอจากทีมอื่น'):''}${must||C.renew||C.offers.length?'':'<p>ไม่มีข้อเสนอใหม่ สัญญาเดิมยังอยู่</p>'}`};
  return shell({title:'จบฤดูกาล '+Cal.sName(C.season),back:'go:slots',items:I,cur,body:ng?ng.body:V[cur](),side:{p,kit:t.kit,team:esc(t.name)},foot:ng?ng.foot:`<span class="g">${must?'ต้องเลือกสัญญาก่อน':''}</span>${p.age>=30?btn('แขวนสตั๊ด','retire'):''}${must&&cur!=='deal'?btn('ไปเลือกสัญญา','sec:deal','go'):btn('เริ่มฤดูกาลใหม่','nexts','go',must||old?'disabled':'')}`})},
retired(){const C=C_(),p=Car.me(C),t=Car.team(C),I=[['sum','บทสรุป'],['tot','สถิติ'],['yr','รายฤดูกาล']],cur=secOf(I);
  return shell({title:'บทสรุปอาชีพ',back:'go:slots',items:I,cur,side:{p,kit:t.kit},body:cur==='tot'?SCR.totals(C):cur==='yr'?SCR.hist(C):`<div class="two"><div class="stage"><img class="h" src="${portraitURL(p,t.kit)}" alt=""><img class="f" src="${bodyURL(lookOf(p),t.kit,'f','cheer')}" alt=""></div><div class="g1"><h2>${esc(p.name)}</h2><p>แขวนสตั๊ดเมื่ออายุ ${+C.retired.age} ปี</p><p class="note">${Car.verdict(C)}</p></div></div>`})}
};

const questSum=C=>[Quest.active(C)?C.club:null,...(C.fol||[])].reduce((n,id)=>n+(id&&Quest.team(C,id)?Quest.done(C,id):0),0);
const questNew=C=>questSum(C)>(C.qr&&C.qr.s===C.season?C.qr.n:0);
const questRows=l=>`<div class="qs">${l.map(q=>`<div class="${q.ok?'ok':''}"><b>${q.ok?'✓ ':''}${q.txt}</b><i><b style="width:${Math.round(q.pct)}%"></b></i><span>${q.ok?'สำเร็จ':q.now}</span></div>`).join('')}</div>`;
function questCard(C,id){const t=Quest.team(C,id),S=Quest.state(C,id),n=S.filter(q=>q.ok).length,me=id===C.club,on=(C.fol||[]).includes(id);
  return`<div class="qc"><div class="row"><img src="${badgeURL(t)}" alt="" class="bdg"><span class="f"><b>${esc(t.name)}</b><br><span class="mut">${landTag(Quest.landOf(C,id))} ดิวิชัน ${+t.div}, สำเร็จ ${n}/3</span></span>${ovrTag(teamOvr(t))}${me?'':btn(on?'เลิกติดตาม':'ติดตาม','qfol:'+id,'sm'+(on?'':' go'))}</div>${questRows(S)}</div>`}
// ภาพพาหนะตอนย้ายทีม: เครื่องบินเมื่อข้ามประเทศ รถบัสเมื่ออยู่ในประเทศ
const rideSVG=(fly,c)=>{const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;return`<svg class="ride" viewBox="0 0 32 16" shape-rendering="crispEdges" aria-hidden="true">${fly?R(3,2,3,5,c)+R(4,6,23,5,'#ffffff')+R(27,7,3,3,'#ffffff')+R(4,9,24,1,c)+R(25,7,3,1,'#1f5fd0')+[8,11,14,17,20].map(x=>R(x,7,1,1,'#1c1428')).join('')+R(12,11,7,2,'#c8ccd6')+R(10,13,5,1,'#c8ccd6'):R(2,3,28,9,c)+R(4,5,20,3,'#8fd3f0')+R(26,5,4,4,'#8fd3f0')+R(2,10,28,1,'#ffffff')+R(6,11,4,4,'#1c1428')+R(22,11,4,4,'#1c1428')}</svg>`};
// ---------- แผ่นข้อมูลในคัตซีน ----------
const SceneUI={
  // คัตซีนย้ายทีม v = {a,b ทีมเก่า/ใหม่, la,lb ประเทศ, p, sp สถิติกับทีมเก่า, m สัญญาใหม่}
  move(sc,v){const k=sc.card,bd=t=>`<img src="${badgeURL(t)}" alt="">`;
    if(k==='bye')return`<div class="card"><div class="hd">${bd(v.a)}<div class="g"><h2>อำลา ${esc(v.a.name)}</h2><span>${esc(v.p.name)}</span></div></div>${kv([[+v.sp.ap,'นัด'],[+v.sp.g,'ประตู'],[+v.sp.a,'แอสซิสต์']])}</div>`;
    if(k==='trip')return`<div class="card trip"><div class="vs"><div>${bd(v.a)}<b>${landTag(v.la)}</b></div><div class="road">${rideSVG(v.la!==v.lb,v.b.kit.c1==='#ffffff'?v.b.kit.c2:v.b.kit.c1)}</div><div>${bd(v.b)}<b>${landTag(v.lb)}</b></div></div></div>`;
    if(k==='sign')return`<div class="card best"><div class="hd">${bd(v.b)}<div class="g"><h2>เซ็นสัญญากับ ${esc(v.b.name)}</h2></div></div><div class="say"><img src="${portraitURL(v.p,v.b.kit)}" alt=""><div class="g1">${kv([['#'+ +v.p.num,'เบอร์เสื้อ'],[+v.years+' ปี','สัญญา'],[STATUS[v.st],'สถานะ'],[money(v.wage,v.lb),'ต่อนัด']])}</div></div></div>`;
    return`<h2 class="ttl">${esc(v.p.name)}<small>นักเตะใหม่ของ ${esc(v.b.name)}</small></h2>`},
  html(sc,G){if(sc.kind==='move')return this.move(sc,G.mv);const m=sc.m,k=sc.card,t=k==='team0'?0:k==='team1'?1:-1;
    if(t>=0)return this.team(m,t);if(k==='half')return this.half(m,G);if(k==='best')return this.best(m);
    if(sc.kind==='half')return`<h2 class="ttl">${sc.step==='back'?'ครึ่งหลัง':'จบครึ่งแรก'}<small>${esc(m.teams[0].name)} ${m.score[0]}-${m.score[1]} ${esc(m.teams[1].name)}</small></h2>`;
    return sc.kind==='end'?`<h2 class="ttl">${esc(this.result(m))}</h2>`:`<h2 class="ttl">${esc(G.title||'เริ่มการแข่งขัน')}<small>${esc(m.teams[0].name)} พบ ${esc(m.teams[1].name)}</small></h2>`},
  result(m){const[a,b]=m.score;return a===b?'เสมอกัน '+a+'-'+b:m.teams[a>b?0:1].name+' ชนะ '+Math.max(a,b)+'-'+Math.min(a,b)},
  team(m,t){const T=m.teams[t],L=m.pl.filter(p=>p.t===t),cap=m.cap[t],star=L.filter(p=>p!==cap).sort((a,b)=>ovr(b.ref)-ovr(a.ref))[0]||cap;
    return`<div class="card"><div class="hd"><img src="${badgeURL(T)}" alt=""><div class="g"><h2>${esc(T.name)}</h2><span>${esc(T.form)}, ${STYLES[m.style[t]].n}, โค้ช${esc(coachOf(T).name)}</span></div>${ovrTag(teamOvr(T),1)}</div>
    <div class="xi">${L.map(p=>`<span><i>${p.slot[0]}</i>${esc(p.ref.name)}${capTag(p.cap)}</span>`).join('')}</div>${cap?`<p>กัปตัน <b>${esc(cap.ref.name)}</b> ตัวเด่น <b>${esc(star.ref.name)}</b> OVR ${ovr(star.ref)}</p>`:''}</div>`},
  score(m){return`<div class="hd mid"><img src="${badgeURL(m.teams[0])}" alt=""><b class="big">${m.score[0]}-${m.score[1]}</b><img src="${badgeURL(m.teams[1])}" alt=""></div>`},
  talk(d){return pick(d>1?['ยอดเยี่ยมมาก รักษาจังหวะนี้ไว้','เล่นได้ตามแผน อย่าประมาทครึ่งหลัง']:d===1?['นำอยู่แต่ยังไม่จบ ตั้งใจให้ครบ 90 นาที','ดีมาก หาประตูที่สองให้ได้']:d===0?['ยังเปิดอยู่ ครึ่งหลังต้องกล้ากว่านี้','สูสีมาก ใครพลาดก่อนแพ้']:d===-1?['ตามแค่ลูกเดียว กลับมาได้แน่นอน','อย่าเพิ่งก้มหน้า โอกาสยังมี']:['ลืมครึ่งแรกไป สู้ให้เต็มที่','เล่นง่าย ๆ เอาคืนทีละลูก'])},
  half(m,G){const s=G.side||0,st=m.stat,q=m.poss[0]/((m.poss[0]+m.poss[1])||1)*100,row=(a,n,b)=>`<tr><td><b>${a}</b></td><td>${n}</td><td><b>${b}</b></td></tr>`,gl=m.log.filter(l=>l.k==='goal'||l.k==='own'),c=coachOf(m.teams[s]);
    return`<div class="card"><h2>พักครึ่ง</h2>${this.score(m)}${gl.length?`<p>${gl.map(l=>`${l.m}' ${esc(l.n)}${l.k==='own'?' (เข้าประตูตัวเอง)':''} (${esc(m.teams[l.t].short)})`).join(', ')}</p>`:''}
    <table>${row(q.toFixed(0)+'%','ครองบอล',(100-q).toFixed(0)+'%')}${row(st[0].sh,'ยิง',st[1].sh)}${row(st[0].on,'เข้ากรอบ',st[1].on)}</table>
    <div class="say"><img src="${portraitURL({id:c.id},m.kits[s])}" alt=""><p><b>โค้ช${esc(c.name)}</b><br>${G.talk||(G.talk=this.talk(m.score[s]-m.score[1-s]))}${(G.notes||[]).map(n=>'<br>'+esc(n)).join('')}</p></div></div>`},
  best(m){const b=bestOf(m),s=b.s,T=m.teams[b.t],x=[[s.g,'ประตู'],[s.a,'แอสซิสต์'],[s.tk,'แย่งบอล'],[s.sv,'เซฟ']].filter(v=>v[0]).slice(0,3);
    return`<div class="card best"><h2>ยอดเยี่ยมประจำนัด</h2>${this.score(m)}<div class="say"><img src="${portraitURL(b.ref,m.kits[b.t])}" alt=""><p><b class="nm">${esc(b.ref.name)}</b><br>${esc(T.name)}<br>คะแนน <b>${s.rate.toFixed(1)}</b>${x.map(v=>`, ${v[0]} ${v[1]}`).join('')}</p></div></div>`}};
const bestOf=m=>m.all.slice().sort((a,b)=>b.s.rate-a.s.rate)[0];
