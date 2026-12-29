// กระดานจัดทีมแบบลากวาง ใช้ทั้งหน้าแทคติก พักครึ่ง และเปลี่ยนตัวระหว่างแข่ง   node test/board.js
Object.assign(Match.prototype,{
  // เปลี่ยนแผนกลางนัด คนเดิมย้ายไปยืนช่องเดิมของแผนใหม่
  setForm(t,f){const F=FORMS[f];if(!F||this.teams[t].form===f)return false;this.teams[t]={...this.teams[t],form:f};for(const p of this.pl)if(p.t===t)p.slot=p.gk?F[0]:F[p.i];this.predT=0;return true}
});
// ร่างการจัดทีมระหว่างแข่ง ยังไม่แตะนัดจริงจนกว่าจะ commit
// D = {m, t, form, on:[{p ตัวในสนาม, r คนที่จะยืนช่องนั้น}], bench ตัวสำรองที่เหลือ}
const Lineup={
  make:(m,t)=>({m,t,form:m.teams[t].form,on:m.pl.filter(p=>p.t===t).map(p=>({p,r:p.ref})),bench:m.bench[t].slice()}),
  slot:(D,s)=>s.p.gk?FORMS[D.form][0]:FORMS[D.form][s.p.i],
  ins:D=>D.on.filter(s=>!D.on.some(o=>o.p.ref===s.r)).map(s=>s.r),
  outs:D=>D.on.filter(s=>!D.on.some(o=>o.r===s.p.ref)).map(s=>s.p),
  left:D=>5-D.m.subs[D.t]-Lineup.ins(D).length,
  // คนนอกสนามในร่าง: คนที่กำลังจะออก (ลากกลับได้) แล้วตามด้วยตัวสำรอง
  rest:D=>{const I=Lineup.ins(D);return Lineup.outs(D).map(p=>p.ref).concat(D.bench.filter(r=>!I.includes(r)))},
  dirty:D=>D.form!==D.m.teams[D.t].form||D.on.some(s=>s.r!==s.p.ref),
  // สลับ a กับ b คืนข้อความเมื่อทำไม่ได้
  why(D,a,b){const A=D.on.find(s=>s.r.id===a),B=D.on.find(s=>s.r.id===b),R=Lineup.rest(D),x=R.find(r=>r.id===a),y=R.find(r=>r.id===b);if(a===b||!(A||x)||!(B||y)||!A&&!B)return'-';if(A&&B)return'';
    const s=A||B,r=x||y,old=s.r;s.r=r;const bad=Lineup.left(D)<0;s.r=old;return bad?'เปลี่ยนตัวครบ 5 คนแล้ว':''},
  drop(D,a,b){const w=Lineup.why(D,a,b);if(w)return w;const A=D.on.find(s=>s.r.id===a),B=D.on.find(s=>s.r.id===b);if(A&&B)[A.r,B.r]=[B.r,A.r];else{const s=A||B,id=A?b:a;s.r=Lineup.rest(D).find(r=>r.id===id)}return''},
  // เปลี่ยนแผน: คนเดิมทั้งชุดย้ายไปช่องที่เหมาะที่สุด ผู้รักษาประตูอยู่ที่เดิม
  form(D,f){if(!FORMS[f]||f===D.form)return;D.form=f;const L=D.on.filter(s=>!s.p.gk),R=L.map(s=>s.r),at=(r,s)=>ovrAt(r,Lineup.slot(D,s)[0]);for(const s of L){R.sort((a,b)=>at(b,s)-at(a,s));s.r=R.shift()}
    for(let n=0;n<3;n++)for(const a of L)for(const b of L)if(at(a.r,b)+at(b.r,a)>at(a.r,a)+at(b.r,b))[a.r,b.r]=[b.r,a.r]},
  // ใช้ร่างกับนัดจริง คืนจำนวนคนที่เปลี่ยน
  commit(D){const{m,t}=D,I=Lineup.ins(D),want=D.on.map(s=>[s.p.i,s.r]);let O=Lineup.outs(D),n=0;const sub=(o,r)=>{if(m.sub(t,o,r)){n++;I.splice(I.indexOf(r),1);O=O.filter(x=>x!==o)}};
    for(const o of O.slice()){const s=D.on.find(s=>s.p===o);if(I.includes(s.r))sub(o,s.r)}for(const o of O.slice())if(I.length)sub(o,I[0]);
    for(const[i,r]of want){const a=m.pl.find(p=>p.t===t&&p.i===i),b=m.pl.find(p=>p.t===t&&p.ref===r);if(a&&b&&a!==b)m.swapPos(a,b)}m.setForm(t,D.form);return n}
};
// หน้ากระดาน o = {on:[{s ช่อง, p นักเตะ, en พลังงาน 0-100, hurt, x}], off:[{p, en, x, cls}], kit, sel, cap, at(p,ตำแหน่ง), cmd, head, keep, h1, h2, tags}
const boardHTML=o=>{
  const I=new Map(o.on.map(e=>[e.p.id,e.s[0]])),all=o.on.concat(o.off),P=id=>(all.find(e=>e.p.id===id)||{}).p;
  // ค่าพลังรวมที่เปลี่ยนไปเมื่อสลับ a กับ b
  const dif=(a,b)=>{const p=P(a),q=P(b),x=I.get(a),y=I.get(b);if(!p||!q||a===b||!x&&!y)return null;return(y?o.at(p,y):0)-(x?o.at(p,x):0)+(x?o.at(q,x):0)-(y?o.at(q,y):0)};
  Board.cur={dif,why:o.why||(()=>''),drop:o.drop};
  const tag=id=>{const v=o.sel?dif(o.sel,id):null;return v===null?'':`<em class="dif ${v>0?'up':v<0?'dn':''}">${v>0?'+':v<0?'−':''}${Math.abs(v)}</em>`},bar=en=>`<u><i style="width:${Math.round(en)}%;background:${en<35?'var(--red)':en<60?'var(--sun)':'#5ddc6a'}"></i></u>`;
  const row=e=>{const s=I.get(e.p.id);return btn(`<img data-bh src="${portraitURL(e.p,o.kit)}" alt=""><i>${s||e.p.pos}</i>${ovrTag(s?o.at(e.p,s):ovr(e.p))}<span class="g"><b>${o.pre?o.pre(e):''}${esc(e.p.name)}${starTag(e.p)}${o.tags?o.tags(e):''}</b><span class="mut">${POS[e.p.pos]}, แรง ${Math.round(e.en)}${e.x||''}</span></span>${tag(e.p.id)}`,o.cmd+e.p.id,'pl sm2 '+(o.sel===e.p.id?'on ':'')+(e.cls||''),`data-bd="${e.p.id}"`)};
  return`<div class="sq bd"><div><div class="tacb">${o.head}</div><div class="pitch">${o.on.map(({s,p,en,hurt})=>`<button class="${o.sel===p.id?'on':''}${hurt?' hurt':''}" style="left:${7+s[1]*92}%;top:${8+s[2]*84}%" data-bd="${p.id}" data-bh data-do="${o.cmd}${p.id}" aria-label="${esc(p.name)} ${POS[s[0]]}"><img src="${portraitURL(p,o.kit)}" alt="">${bar(en)}<em${o.at(p,s[0])<ovr(p)-2?' class="bad"':''}>${s[0]} ${o.at(p,s[0])}${p.id===o.cap?' C':''}</em><span>${esc(tagName(p))}</span></button>`).join('')}</div></div>
   <div class="list" data-keep="${o.keep}"><h3>${o.h2}</h3>${o.off.map(row).join('')||'<p>ไม่มีตัวสำรองเหลือ</p>'}<h3>${o.h1}</h3>${o.on.map(row).join('')}</div></div>`};
// ลากจากรูปนักเตะ (data-bh) ไปวางบนอีกคน (data-bd) ส่วนที่เหลือของแถวใช้เลื่อนรายชื่อตามปกติ
const Board={
  cur:null,d:null,ate:0,
  // คนที่อยู่ใต้นิ้ว บนสนามเลือกคนที่ใกล้นิ้วที่สุดเพื่อให้วางง่าย
  under(e){const el=document.elementFromPoint(e.clientX,e.clientY);if(!el)return null;const b=el.closest('[data-bd]');if(b)return b;const f=el.closest('.sq.bd .pitch');if(!f)return null;const q=View.xy(e);let best=null,bd=70;for(const x of f.querySelectorAll('[data-bd]')){const r=View.rect(x),d=Math.hypot(q.x-(r.left+r.right)/2,q.y-(r.top+r.bottom)/2);if(d<bd&&x.dataset.bd!==this.d.id){bd=d;best=x}}return best},
  start(e){const h=e.target.closest('[data-bh]'),b=h&&h.closest('[data-bd]');if(!b||!this.cur||e.button||this.d)return;const q=View.xy(e);this.d={id:b.dataset.bd,el:b,pid:e.pointerId,x:q.x,y:q.y,g:null,to:null}},
  move(e){const d=this.d;if(!d||e.pointerId!==d.pid)return;const q=View.xy(e);if(!d.g){if(Math.hypot(q.x-d.x,q.y-d.y)<7)return;if(!document.contains(d.el))return this.stop();const g=d.g=document.createElement('div');g.id='ghost';g.innerHTML=`<img src="${d.el.querySelector('img').src}" alt=""><b></b>`;document.body.appendChild(g);d.el.classList.add('drag');document.body.classList.add('dragging')}
    e.preventDefault();d.g.style.left=q.x+'px';d.g.style.top=q.y+'px';d.last=e;const u=this.under(e),t=u&&u.dataset.bd!==d.id?u:null,b=d.g.querySelector('b');
    if(t!==d.to){if(d.to)d.to.classList.remove('drop','nodrop');d.to=t}
    const v=t?this.cur.dif(d.id,t.dataset.bd):null,w=t&&v!==null?this.cur.why(d.id,t.dataset.bd):'-';if(t){t.classList.toggle('drop',!w);t.classList.toggle('nodrop',!!w)}
    b.className=!t||w?'':v>0?'up':v<0?'dn':'';b.textContent=!t||v===null?'':w||(v>0?'+':v<0?'−':'±')+Math.abs(v);b.hidden=!b.textContent;this.roll(q)},
  // ลากใกล้ขอบรายชื่อให้เลื่อนเอง
  roll(q){clearTimeout(this.rt);const l=document.querySelector('.sq.bd .list');if(!this.d||!this.d.g||!l)return;const r=View.rect(l);if(q.x<r.left||q.x>r.right)return;const v=q.y<r.top+34?-9:q.y>r.bottom-34?9:0;if(!v)return;l.scrollTop+=v;this.rt=setTimeout(()=>this.roll(q),16)},
  end(e,ok){const d=this.d;if(!d||e&&e.pointerId!==d.pid)return;const to=d.to&&d.to.dataset.bd,on=!!d.g;this.stop();if(!on)return;this.ate=Date.now();if(!ok||!to||!this.cur)return;const w=this.cur.dif(d.id,to)===null?'-':this.cur.why(d.id,to);if(w){if(w!=='-')toastMini(w);return}Snd.click();this.cur.drop(d.id,to)},
  stop(){clearTimeout(this.rt);const d=this.d;this.d=null;if(!d)return;if(d.g)d.g.remove();d.el.classList.remove('drag');if(d.to)d.to.classList.remove('drop','nodrop');document.body.classList.remove('dragging')},
  init(){document.addEventListener('pointerdown',e=>this.start(e));document.addEventListener('pointermove',e=>this.move(e),{passive:false});document.addEventListener('pointerup',e=>this.end(e,true));document.addEventListener('pointercancel',e=>this.end(e,false));addEventListener('blur',()=>this.stop());
    document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('[data-bd]'))e.preventDefault()});
    // คลิกที่ตามมาหลังปล่อยนิ้วจากการลาก ไม่นับเป็นการแตะเลือก
    document.addEventListener('click',e=>{if(Date.now()-this.ate<350&&e.target.closest('.sq.bd')){e.stopImmediatePropagation();e.preventDefault()}},true)}
};
const toastMini=x=>{let e=$('mini');if(!e){e=document.createElement('div');e.id='mini';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=x;e.hidden=false;clearTimeout(toastMini.t);toastMini.t=setTimeout(()=>e.hidden=true,1800)};
// ---------- กระดานระหว่างแข่ง ----------
const draft=()=>G.dr||(G.dr=Lineup.make(G.m,G.side));
const useDraft=()=>{if(!G)return;if(G.dr&&!G.m.over)Lineup.commit(G.dr);G.dr=G.bs=null};
function matchBoard(){
  const D=draft(),m=G.m,t=D.t,cur=p=>m.pl.find(q=>q.t===t&&q.ref===p),info=p=>{const q=cur(p);return{p,en:q?q.sta*100:100,hurt:q&&q.inj,x:q?', ฟอร์ม '+q.s.rate.toFixed(1):'',q}},I=Lineup.ins(D),O=Lineup.outs(D).map(p=>p.ref),n=Lineup.left(D);
  return boardHTML({on:D.on.slice().sort((a,b)=>a.p.i-b.p.i).map(s=>({...info(s.r),s:Lineup.slot(D,s),cls:I.includes(s.r)?'in':''})),off:Lineup.rest(D).map(r=>({...info(r),cls:O.includes(r)?'out':''})),kit:m.kits[t],sel:G.bs,cap:(m.cap[t]||{ref:{}}).ref.id,at:(p,k)=>Math.round(ovrAt(p,k)),cmd:'bd:',keep:'mbd',h1:'ในสนาม',h2:'ตัวสำรอง',tags:e=>e.q?injTag(e.q):'',pre:e=>(e.cls==='in'?'<em class="mk in">เข้า</em>':e.cls==='out'?'<em class="mk out">ออก</em>':''),why:(a,b)=>Lineup.why(D,a,b),drop:(a,b)=>{Lineup.drop(D,a,b);G.bs=null;UI.mf()},
    head:`<div class="seg">${Object.keys(FORMS).map(f=>btn(f,'bdf:'+f,'',pressed(D.form===f))).join('')}</div><p class="bdn"><b>เปลี่ยนตัวได้อีก ${n} คน</b> ${Lineup.dirty(D)?btn('คืนค่าเดิม','bdx','sm'):'<span class="mut">ลากรูปไปวาง หรือแตะสองคน</span>'}</p>`})}
