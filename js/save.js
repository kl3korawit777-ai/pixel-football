// เซฟ: localStorage เป็นหลัก และสำรองขึ้นบัญชีของผู้เล่นเมื่อเปิดผ่านเว็บ
const S={main:{settings:{diff:1,mins:6,offside:true,sound:true,names:0},teams:null,custom:[],draft:null},c1:null,c2:null,c3:null,m1:null,m2:null,m3:null};
const Save={
  t:{},status:'บันทึกในเครื่องนี้',db:null,uid:null,q:{},busy:{},
  read(k){try{return JSON.parse(localStorage.getItem('pxfb.'+k))}catch{return null}},
  load(){for(const k of Object.keys(S)){const r=this.read(k);if(r&&'d'in r){this.put(k,r.d);this.t[k]=r.t}}if(!S.main.teams)S.main.teams=baseTeams();Stars.rename(S.main.teams)},
  put(k,d){if(k==='main')Object.assign(S.main,d,{settings:{...S.main.settings,...(d.settings||{})}}),Stars.rename(S.main.teams);else S[k]=k[0]==='m'?Mgr.upgrade(d):Car.upgrade(d)},
  save(k){const t=this.t[k]=Date.now();try{localStorage.setItem('pxfb.'+k,JSON.stringify({t,d:S[k]}))}catch{this.status='เครื่องนี้ไม่ให้บันทึก กรุณาส่งออกไฟล์เซฟ'}this.cloud(k)},
  cloud(k){if(!this.db)return;clearTimeout(this.q[k]);this.q[k]=setTimeout(()=>this.push(k),2500)},
  async push(k){if(this.busy[k])return this.cloud(k);this.busy[k]=1;try{await this.db.doc('data/users/'+this.uid+'/'+k).set({t:this.t[k]||0,json:JSON.stringify(S[k])});this.status='บันทึกในเครื่องและในบัญชีแล้ว'}catch{this.status='บันทึกในเครื่องนี้ แต่สำรองขึ้นบัญชีไม่สำเร็จ'}this.busy[k]=0},
  async connect(done){
    try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;this.uid=id;let changed=false;
      for(const k of Object.keys(S)){const s=await db.doc('data/users/'+id+'/'+k).get();if(s.exists){const r=s.data();if(r.t>(this.t[k]||0)){const d=clean(JSON.parse(r.json));this.put(k,d);this.t[k]=r.t;try{localStorage.setItem('pxfb.'+k,JSON.stringify({t:r.t,d}))}catch{}changed=true}else if(r.t<(this.t[k]||0))this.q[k]=1}else if(!(s.metadata&&s.metadata.fromCache)&&this.t[k])this.q[k]=1}
      this.db=db;this.status='เชื่อมกับบัญชีแล้ว';for(const k of Object.keys(S))if(this.q[k])this.cloud(k);done(changed)}catch{this.status='บันทึกในเครื่องนี้'}},
  async exportFile(){const data=JSON.stringify({game:'pixel-football',v:1,S}),filename='pixel-football-save.json';
    const dl=window.claude&&claude.use?await claude.use('downloads'):null;if(dl){await dl.save({filename,data});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
  importText(x){const o=JSON.parse(x);if(o.game!=='pixel-football'||!o.S||!o.S.main||!Array.isArray(o.S.main.teams))throw Error('bad');const d=clean(o.S);for(const k of Object.keys(S)){if(/^m\d/.test(k)&&!(k in d))continue;this.put(k,d[k]??null);this.save(k)}/* ไฟล์รุ่นเก่าไม่มีช่องผู้จัดการ จึงไม่แตะของเดิม */}
};
// ข้อมูลจากไฟล์หรือคลาวด์: ตัดอักขระที่อาจกลายเป็นโค้ดหน้าเว็บ
function clean(v){if(typeof v==='string')return v.replace(/[<>&"'`]/g,'').slice(0,200);if(Array.isArray(v))return v.map(clean);if(v&&typeof v==='object'){const o={};for(const k in v)if(/^[\w-]{1,60}$/.test(k)&&k!=='__proto__')o[k]=clean(v[k]);return o}return v}
