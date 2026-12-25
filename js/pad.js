// ปุ่มสัมผัส: ตำแหน่ง ขนาด และหน้าจัดปุ่ม
const PAD_IDS=['ring','b-sw','b-th','b-sh','b-ps','b-sp'];
const Pad={
  on:false,d:null,grab:null,
  fix(o){o=o&&typeof o==='object'?o:{};const n=(v,d,a,b)=>clamp(isFinite(+v)&&v!=null?+v:d,a,b),pos=q=>{const r={};for(const id of PAD_IDS){const v=q&&q[id];if(v&&isFinite(+v.x)&&isFinite(+v.y))r[id]={x:clamp(+v.x,0,1),y:clamp(+v.y,0,1)}}return r};
    return{size:n(o.size,1,.7,1.6),op:n(o.op,.86,.3,1),land:pos(o.land),port:pos(o.port)}},
  cur(){return this.on?this.d:this.fix(S.main.settings.pad)},
  mode:()=>innerWidth>=innerHeight?'land':'port',
  safe(){const c=getComputedStyle(document.documentElement),v=k=>parseFloat(c.getPropertyValue(k))||0;return{l:v('--sl'),r:v('--sr'),t:v('--st'),b:v('--sb')}},
  // จุดกึ่งกลางและขนาดของแต่ละปุ่ม หน่วยพิกเซล
  layout(){
    const d=this.cur(),W=innerWidth,H=innerHeight,e=this.safe(),land=this.mode()==='land',s=Math.round(76*d.size),r=Math.round(132*d.size),g=8,x1=W-e.r-10-s/2,y1=H-e.b-14-s/2,k=s+g,o={};
    const def={ring:[e.l+20+r/2,H-e.b-20-r/2],'b-sp':[x1,y1],'b-ps':[x1-k,y1],'b-sh':[x1,y1-k],'b-th':[x1-k,y1-k],'b-sw':land?[x1-2*k,y1-k]:[x1,y1-2*k]};
    for(const id of PAD_IDS){const z=id==='ring'?r:s,c=d[this.mode()][id];let[x,y]=c?[c.x*W,c.y*H]:def[id];
      o[id]={z,x:clamp(x,e.l+z/2+2,Math.max(e.l+z/2+2,W-e.r-z/2-2)),y:clamp(y,e.t+z/2+2,Math.max(e.t+z/2+2,H-e.b-z/2-2))}}
    return o},
  apply(){
    const L=this.layout(),op=this.cur().op;
    for(const id of PAD_IDS){const q=L[id],st=$(id).style;if(id==='ring'){const z=q.z*1.9,k=$('stick').style;k.width=k.height=z+'px';k.left=q.x-z/2+'px';k.top=q.y-z/2+'px';st.width=st.height=q.z+'px';$('nub').style.width=$('nub').style.height=Math.round(q.z*.45)+'px'}
      else{st.width=st.height=q.z+'px';st.left=q.x-q.z/2+'px';st.top=q.y-q.z/2+'px';st.fontSize=Math.max(11,Math.round(q.z*.2))+'px'}}
    $('pad').style.setProperty('--op',op);
    if(this.on){const w=this.overlap(L);$('padwarn').textContent=w?'มีปุ่มทับกัน ลองลากแยกหรือลดขนาด':'ลากปุ่มหรือจอยไปวางตรงที่ถนัด'}},
  overlap(L=this.layout()){const a=PAD_IDS.map(i=>L[i]);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(Math.hypot(a[i].x-a[j].x,a[i].y-a[j].y)<(a[i].z+a[j].z)/2-4)return true;return false},
  open(){this.d=this.fix(S.main.settings.pad);this.on=true;closeModal();document.body.classList.add('padedit');const b=$('padbar');b.hidden=false;
    b.innerHTML=`<p id="padwarn" role="status"></p><label>ขนาด <input type="range" min="70" max="160" step="5" data-in="psize" value="${Math.round(this.d.size*100)}"><output id="psv">${Math.round(this.d.size*100)}%</output></label><label>ความชัด <input type="range" min="30" max="100" step="5" data-in="pop" value="${Math.round(this.d.op*100)}"><output id="pov">${Math.round(this.d.op*100)}%</output></label><div class="row">${btn('บันทึก','padsave','go sm')}${btn('คืนค่าเดิม','padreset','sm')}${btn('ยกเลิก','padcancel','sm')}</div>`;this.apply()},
  close(save){if(save){S.main.settings.pad=this.d;saveMain()}this.on=false;this.d=this.grab=null;document.body.classList.remove('padedit');$('padbar').hidden=true;this.apply();if(G&&G.kind!=='demo')pauseMenu();else render()},
  init(){
    const el=$('pad');addEventListener('resize',()=>this.apply());
    el.addEventListener('pointerdown',e=>{if(!this.on)return;e.preventDefault();e.stopPropagation();const L=this.layout();let id=null,m=1e9;for(const i of PAD_IDS){const D=Math.hypot(L[i].x-e.clientX,L[i].y-e.clientY)-L[i].z/2;if(D<8&&D<m){m=D;id=i}}if(id)this.grab={id,p:e.pointerId,dx:L[id].x-e.clientX,dy:L[id].y-e.clientY}},true);
    addEventListener('pointermove',e=>{const q=this.grab;if(!this.on||!q||q.p!==e.pointerId)return;this.d[this.mode()][q.id]={x:clamp((e.clientX+q.dx)/innerWidth,0,1),y:clamp((e.clientY+q.dy)/innerHeight,0,1)};this.apply()});
    for(const t of['pointerup','pointercancel'])addEventListener(t,()=>this.grab=null);
    this.apply()}
};
