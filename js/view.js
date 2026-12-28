// ขนาดและทิศของจอ: มือถือที่ถือแนวตั้งจะหมุนทั้งเกม 90 องศาตามเข็ม ที่เหลือใช้ค่าจอปกติ
// ทุกที่ที่ต้องรู้ขนาดจอหรือตำแหน่งนิ้วให้ถาม View เท่านั้น
const View={
  rot:false,w:800,h:450,W:800,typing:null,
  set(W,H,coarse){this.tab=!!coarse&&Math.min(W,H)>=600;this.rot=!!coarse&&H>W;this.W=W;this.w=this.rot?H:W;this.h=this.rot?W:H},
  // จุดบนจอจริง -> จุดในเกม
  pt(x,y){return this.rot?[y,this.W-x]:[x,y]},
  xy(e){const[x,y]=this.pt(e.clientX,e.clientY);return{x,y}},
  // กรอบบนจอจริง -> กรอบในเกม
  box(r){if(!this.rot)return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};const[l,t]=this.pt(r.right,r.top),[a,b]=this.pt(r.left,r.bottom);return{left:l,top:t,right:a,bottom:b,width:a-l,height:b-t}},
  rect(e){return this.box(e.getBoundingClientRect())},
  apply(){
    const c=document.documentElement.classList,s=document.documentElement.style,t=(k,v)=>c.toggle(k,v);
    s.setProperty('--W',this.W+'px');s.setProperty('--w',this.w+'px');s.setProperty('--h',this.h+'px');
    t('rot',this.rot);t('tab',!!this.tab);t('short',this.h<=480);t('narrow',this.w<=760);t('slim',this.w<600);t('wide',this.w>=1000&&this.h>=500);t('port',this.h>this.w)},
  // เปิดจากไอคอนบนหน้าโฮมของ iPhone: innerHeight ไม่นับแถบสถานะทั้งที่หน้าเกมวาดได้เต็มจอ จึงเหลือแถบดำ ใช้ขนาดจอจริงแทน
  full(w,h,sw,sh,app){if(!app)return h;const a=Math.min(sw,sh),b=Math.max(sw,sh),[X,Y]=h>w?[a,b]:[b,a];return X===w&&Y>h&&Y-h<=110?Y:h},
  real(){return this.full(innerWidth,innerHeight,screen.width,screen.height,navigator.standalone===true)},
  init(){
    const q=matchMedia('(pointer:coarse)'),up=()=>{
      const a=document.activeElement,txt=a&&a.matches('input[type=text],input[type=number]');
      if((this.typing||txt)&&q.matches&&innerWidth===this.W)return; // แป้นพิมพ์ขึ้น ไม่ใช่จอเปลี่ยนขนาด
      this.set(innerWidth,this.real(),q.matches);this.apply()};
    up();addEventListener('resize',up);q.addEventListener&&q.addEventListener('change',up);addEventListener('focusout',()=>setTimeout(()=>{if(innerWidth!==this.W||(this.rot?this.w:this.h)!==this.real()){up();dispatchEvent(new Event('resize'))}},350));
    this.sliders();this.sheet();this.noZoom()},
  // ไม่ให้เบราว์เซอร์ซูมหน้าเกม (iPhone ไม่ทำตาม viewport จึงต้องดักเอง) เหลือ Ctrl+0 ไว้คืนขนาดปกติ
  noZoom(){const o={passive:false},no=e=>{if(e.cancelable)e.preventDefault()};
    for(const t of['gesturestart','gesturechange'])document.addEventListener(t,no,o);
    document.addEventListener('touchmove',e=>{if(e.touches.length>1)no(e)},o);
    addEventListener('wheel',e=>{if(e.ctrlKey)no(e)},o);
    addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code))no(e)})},
  // แถบเลื่อนตอนหมุนจอ: อ่านนิ้วเอง เพราะเบราว์เซอร์คิดว่าเป็นการเลื่อนหน้า
  sliders(){let el=null,id=0;
    const mv=e=>{const r=this.rect(el),lo=+el.min,hi=+el.max,st=+el.step||1,k=Math.max(0,Math.min(1,(this.xy(e).x-r.left-12)/Math.max(1,r.width-24))),v=String(Math.round((lo+k*(hi-lo))/st)*st);if(el.value!==v){el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}};
    addEventListener('pointerdown',e=>{if(!this.rot||!e.target.matches||!e.target.matches('input[type=range]'))return;e.preventDefault();el=e.target;id=e.pointerId;try{el.setPointerCapture(id)}catch{}mv(e)},true);
    addEventListener('pointermove',e=>{if(el&&e.pointerId===id)mv(e)},true);
    for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(el&&e.pointerId===id){const x=el;el=null;x.dispatchEvent(new Event('change',{bubbles:true}))}},true)},
  // พิมพ์ตอนหมุนจอ: ช่องพิมพ์ตั้งตรงตามเครื่อง ไม่ให้แป้นพิมพ์บัง
  sheet(){
    const d=document.createElement('div');d.id='type';d.hidden=true;d.innerHTML='<label><span></span><input></label><button class="go">ตกลง</button>';document.documentElement.appendChild(d);
    const i=d.querySelector('input'),n=d.querySelector('span'),done=()=>{if(!this.typing)return;const o=document.getElementById(this.typing);this.typing=null;d.hidden=true;i.blur();if(o){o.value=i.value;o.dispatchEvent(new Event('input',{bubbles:true}))}};
    addEventListener('focusin',e=>{const o=e.target;if(!this.rot||this.typing||!o.id||!o.matches('input[type=text],input[type=number]'))return;
      this.typing=o.id;n.textContent=(o.closest('label')||o).textContent;i.type=o.type;i.maxLength=o.maxLength>0?o.maxLength:99;i.min=o.min;i.max=o.max;i.value=o.value;d.hidden=false;i.focus()});
    d.querySelector('button').addEventListener('click',done);i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')done()})}
};
if(typeof innerWidth==='number')View.init();
