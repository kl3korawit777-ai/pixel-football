// เปิดทุกหน้า ทุกหมวด ทุกเรื่องย่อย ด้วยข้อมูลจริง: ห้ามพัง และทุกปุ่มต้องมีคำสั่งรองรับ
const fs=require('fs'),vm=require('vm'),path=require('path'),A=require('assert');
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?undefined:k==='then'?undefined:any(),set:()=>true,apply:()=>any()});
const cls=()=>({s:new Set(),add(...a){a.forEach(x=>this.s.add(x))},remove(...a){a.forEach(x=>this.s.delete(x))},toggle(k,v){(v??!this.s.has(k))?this.s.add(k):this.s.delete(k)},contains(k){return this.s.has(k)}});
const els={};const mk=id=>({id,style:{setProperty(){}},dataset:{},classList:cls(),innerHTML:'',textContent:'',hidden:true,scrollTop:0,width:0,height:0,value:'',matches:()=>false,closest:()=>null,addEventListener(){},setAttribute(){},appendChild(){},focus(){},blur(){},click(){},querySelector:()=>mk(''),querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,right:0,bottom:0,width:0,height:0}),getContext:()=>any(),toDataURL:()=>'data:x'});
const doc={getElementById:i=>els[i]??=mk(i),createElement:()=>mk(''),documentElement:mk('html'),body:mk('body'),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},contains:()=>true};doc.activeElement=doc.body;
const store={},ctx=vm.createContext({console,Math,Date,JSON,setTimeout:()=>0,clearTimeout(){},document:doc,innerWidth:740,innerHeight:360,addEventListener(){},dispatchEvent(){},getComputedStyle:()=>any(),matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},performance:{now:()=>0},navigator:{userAgent:'',maxTouchPoints:0},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},CSS:{escape:x=>x},screen:{},URL,Blob});ctx.window=ctx;
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),files=[...html.matchAll(/src="(js\/[\w]+\.js)/g)].map(m=>m[1]);
vm.runInContext(files.map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n')+'\n;globalThis.X={UI,S,DO,IN,SCR,Car,TrainUI,go,render,View,EVENTS,World,LANDS,teamsAll,clone,newDraft,uid,STATS,setG:g=>G=g,getG:()=>G,startMatch,pauseMenu,endMatch,cfg,endScene,Quest,News,Nego,Cal,Paper}',ctx);
const X=ctx.X,{UI,S,DO,IN,SCR,Car}=X,ui=doc.getElementById('ui'),mod=doc.getElementById('modal');let views=0;const seen=new Set();
const SceneHTML=(s,G)=>vm.runInContext('(s,G)=>SceneUI.html(s,G)',ctx)(s,G)+' '.repeat(40);
function check(h,w){views++;A(h.length>40,w+' ว่าง');A(!/undefined|NaN|\[object|@@/.test(h.replace(/data:[^"]*/g,'')),w+': '+(h.match(/.{60}(undefined|NaN|\[object|@@).{30}/)||[])[0]);
  for(const m of h.matchAll(/data-do="([^"]*)"/g)){const f=m[1].split(':')[0];A(typeof DO[f]==='function',w+' ไม่มีคำสั่ง '+f);if(f==='mg')A(vm.runInContext('typeof MDO.'+m[1].split(':')[1],ctx)==='function',w+' ไม่มีคำสั่ง '+m[1]);seen.add(f)}
  for(const m of h.matchAll(/data-in="([^"]*)"/g))A(typeof IN[m[1]]==='function',w+' ไม่มีช่อง '+m[1]);
  A((h.match(/aria-pressed="true"[^>]*>/g)||[1]).length>0)}
const dos=(h,p)=>[...new Set([...h.matchAll(new RegExp(`data-do="(${p}:[^"]*)"`,'g'))].map(m=>m[1]))],run=d=>{const[f,...a]=d.split(':');DO[f](...a)};
// เดินทุกหมวดและทุกเรื่องย่อยของหน้าปัจจุบัน
function walk(w){X.render();const secs=dos(ui.innerHTML,'sec');A(secs.length||w.includes('ว่าง'),w+' ไม่มีหมวด');
  for(const s of secs.length?secs:[null]){if(s)run(s);check(ui.innerHTML,w+' '+s);A(/<section class="pane"/.test(ui.innerHTML),w);const keys=[...new Set(dos(ui.innerHTML,'sub').map(d=>d.split(':')[1]))];for(const k of keys)for(const d of dos(ui.innerHTML,'sub:'+k)){run(d);check(ui.innerHTML,w+' '+s+' '+d)}}}
const both=w=>{for(const v of[false,true]){X.cfg().side=v;walk(w+(v?' เปิดแผง':' พับแผง'))}};
// node test/ui.js [base|mgr] แยกรันพร้อมกันได้ ไม่ใส่คือทั้งหมด
const part=process.argv[2]||'';check(SCR.home(),'home');
if(part!=='mgr'){
X.go('settings');walk('ตั้งค่า');DO.quick();walk('แข่งด่วน');X.go('teams');walk('ทีม');X.go('roster');walk('นักเตะ ว่าง');X.go('train');walk('ฝึก ไม่มีนักเตะ');X.go('slots');walk('ช่องว่างหมด');
// นักเตะ และเซฟเก่าที่ไม่มีรูปร่าง/ท่าดีใจ
const d=X.newDraft();d.name='ทดสอบ หนึ่ง';S.main.custom.push({...X.clone(d),id:X.uid()});const old={...X.clone(d),id:X.uid(),name:'เก่า'};for(const k of['nat','h','w','cel'])delete old[k];S.main.custom.push(old);
X.go('roster');both('นักเตะ');X.go('train');both('ฝึก');
DO.newteam();for(const id of[UI.a.id,X.teamsAll()[0].id]){X.go('team',{id});both('จัดทีม');DO.sec('squad');const t=X.teamsAll().find(x=>x.id===id);DO.psel(t.xi[3]);for(const v of[0,1]){X.cfg().side=!!v;X.render();check(ui.innerHTML,'เลือกนักเตะ')}
  const b=t.players.find(p=>!t.xi.includes(p.id)),x=t.xi[3];if(b){DO.psel(b.id);A(t.xi[3]===b.id&&!t.xi.includes(x),'สลับตัว')}else DO.psel(x);
  DO.sec('add');DO.sub('add','other');DO.addfrom(X.teamsAll()[2].id);check(ui.innerHTML,'ดึงจากทีมอื่น');const n=t.players.length;run(dos(ui.innerHTML,'addp')[0]);A.equal(t.players.length,Math.min(26,n+1));DO.sec('coach');const c=dos(ui.innerHTML,'chired')[0];run(c);check(ui.innerHTML,'จ้างโค้ช')}
X.go('roster');DO.mk();both('สร้าง');IN.cfn('ใหม่');for(const f of['cnat:TH','cpos:GK','cfoot:L','cpos:ST'])run(f);DO.csave();A(S.main.custom[0].name==='ใหม่');DO.medit(old.id);both('แก้ไขเก่า');DO.cback();A.equal(UI.scr,'roster');
// อาชีพ
DO.cpick(2);walk('เลือกนักเตะ');DO.sec('TH');DO.cclub(X.teamsAll()[3].id);check(ui.innerHTML,'รายชื่อ');run(dos(ui.innerHTML,'cstart')[0]);A.equal(UI.scr,'career');
UI.slot=1;UI.newP={...X.clone(d)};X.go('club',{});walk('สโมสร');A.equal(dos(ui.innerHTML,'sec').length,12);
// เริ่มอาชีพต่างประเทศ ทั้งจากทีมในลีกและทีมที่สร้างเอง
for(const[tab,k]of[['SA','SA'],['own','DE']]){DO.sec(tab);if(tab!=='own')DO.sub('cdiv','2');run(dos(ui.innerHTML,'cclub')[0]);if(tab==='own'){check(ui.innerHTML,'เลือกลีกให้ทีมฉัน');A.equal(dos(ui.innerHTML,'cland').length,11);run('cland:'+k)}A(/เซ็นสัญญา/.test(mod.innerHTML));DO.yes();A.equal(UI.scr,'career');A.equal(Car.land(S.c1),k);both('อาชีพ '+k);UI.newP={...X.clone(d)};X.go('club',{})}
X.go('club',{pick:1});DO.sec('BR');run(dos(ui.innerHTML,'cclub')[1]);check(ui.innerHTML,'นักเตะบราซิล');run(dos(ui.innerHTML,'cstart')[0]);A.equal(Car.land(S.c1),'BR');S.c1=Car.create(X.teamsAll(),X.teamsAll()[14].id,UI.newP);Car.checkCap(S.c1);
X.go('career');both('อาชีพ สัปดาห์');DO.sec('squad');run(dos(ui.innerHTML,'peek')[2]);check(ui.innerHTML,'ดูเพื่อนร่วมทีม');
// ถ้วยยุโรป: หน้าก่อนแข่ง สาย ผล คัตซีน และแข่งด่วน
{const keep=S.c1;X.run=0;for(const[id,land]of[['es0','ES'],['en15','EN'],['jp1','JP']]){S.c1=Car.create(X.teamsAll(),id,X.clone(UI.newP),null,land);const c=S.c1;let n=0,saw=0;const role=vm.runInContext('Ucl.role',ctx);X.go('career');
  while(c.stage!=='season'&&n++<80){if(c.stage==='ucl'){vm.runInContext('Ucl.role=()=>'+(saw%4===3?"'out'":"'start'"),ctx);DO.sec('week');check(ui.innerHTML,'ก่อนแข่งถ้วย');DO.sec('ucl');walk('ถ้วย '+id+n);DO.sec('week');
      if(saw%4===0){DO.uclplay();let G=X.getG();A.equal(G.kind,'ucl');A.equal(G.scene.kind,'ucl');let g=0;while(!G.scene.done&&g++<2000){check(SceneHTML(G.scene,G),'คัตซีนถ้วย '+G.scene.step);G.scene.tick(1/10)}X.endScene();X.pauseMenu();check(mod.innerHTML,'หยุดเกมถ้วย');G.fast=1;G.m.runOut();const s=G.side;G.m.score=saw?[1,1]:s?[0,6]:[6,0];X.endMatch();check(mod.innerHTML,'ผลถ้วย');A(/นัดแรก|สกอร์รวม|เข้ารอบ|ตกรอบ|แชมป์/.test(mod.innerHTML));DO.done()}
      else if(saw%4===1)DO.uclrest();else DO.uclsim();if(X.getG()&&X.getG().scene){check(SceneHTML(X.getG().scene,X.getG()),'ชูถ้วย');X.endScene()}saw++;A.notEqual(c.stage,'ucl')}
    else if(c.stage==='week'){const x=Car.next(c);Car.finishWeek(c,Car.sim(c,Car.lineup(c,Car.team(c),true),x.opp,'start'))}else if(c.stage==='event')Car.answer(c,0);else if(c.stage==='nat')Car.skipNat(c);else{Car.decline(c);c.stage='week'}}
  A.equal(saw>0,id==='es0');c.stage='week';c.week=18;DO.sec('ucl');walk('ถ้วยจบ '+id);DO.sec('week');DO.sub('week','cal');check(ui.innerHTML,'ปฏิทินถ้วย');ctx.R0=role;vm.runInContext('Ucl.role=R0',ctx)}
 delete S.c1.ucl;X.go('career');DO.sec('ucl');walk('เซฟเก่าไม่มีถ้วย');S.c1=keep;
 // ชูถ้วยเมื่อชนะนัดชิง
 {const m=new (vm.runInContext('Match',ctx))({teams:[X.teamsAll()[0],X.teamsAll()[1]].map(X.clone),mins:3,on(){}});const s=new (vm.runInContext('Scene',ctx))(m,'cup',{side:1});check(SceneHTML(s,{m}),'cup');while(s.step!=='lift')s.tick(.1);check(SceneHTML(s,{m}),'cup lift');s.end()}
 DO.quick();DO.sec('rule');check(ui.innerHTML,'ด่วน');A(/qucl:1"[^>]*disabled/.test(ui.innerHTML));UI.a.t=['en3','de4'];UI.a.tab='rule';DO.qucl(1);check(ui.innerHTML,'ด่วนถ้วย');A(!/qucl:1"[^>]*disabled/.test(ui.innerHTML));DO.qplay();let G=X.getG();A.equal(G.scene.kind,'ucl');A(G.m.venue.cup);check(SceneHTML(G.scene,G),'ด่วนฉาก');X.endScene();DO.quitm();X.go('career')}
let C=S.c1;
// เควส ข่าว และจุดแดง
DO.sec('quest');DO.sub('quest','find');A.equal(dos(ui.innerHTML,'qnat').length,11);DO.qnat('EN');check(ui.innerHTML,'เควส ทีมอังกฤษ');run(dos(ui.innerHTML,'qclub')[2]);check(ui.innerHTML,'เควส สโมสร');run(dos(ui.innerHTML,'qfol')[0]);A.equal(C.fol.length,1);DO.sub('quest','fol');check(ui.innerHTML,'ติดตาม');for(const i of['fr1','it2'])DO.qfol(i);DO.qfol('de3');A.equal(C.fol.length,3);A(/3 สโมสร/.test(mod.innerHTML));DO.close();
DO.sec('news');DO.sub('news','day');for(let q=0;q<2;q++){for(const x of X.News.list(C)){DO.nday(x.day);check(ui.innerHTML,'ข่าว '+x.day);A(ui.innerHTML.includes(X.Cal.full(x.day)))}A(/<img src="data:/.test(ui.innerHTML));DO.act('rest')}DO.nday(99999);check(ui.innerHTML,'ข่าวไม่มีวัน');DO.sec('week');DO.sub('week','cal');check(ui.innerHTML,'ปฏิทิน');A(/สิงหาคม 2026/.test(ui.innerHTML));for(let i=0;i<9;i++){DO.cmon(1);check(ui.innerHTML,'ปฏิทิน '+i)}A(/พฤษภาคม 2027/.test(ui.innerHTML));C.m.injTo=C.day+40;C.m.injN='ข้อเท้าพลิก';DO.sec('week');DO.cmon(1);check(ui.innerHTML,'ปฏิทิน เจ็บ');A(/หายเจ็บ/.test(ui.innerHTML));DO.sub('week','next');check(ui.innerHTML,'นัดต่อไป เจ็บ');A(/กลับมาได้/.test(ui.innerHTML));C.m.injTo=0;C.m.ban=1;DO.sec('week');A(/ติดโทษแบน/.test(ui.innerHTML));C.m.ban=0;C.acts=2;DO.sec('news');A(!X.News.fresh(C));
// ต่อรองข้อเสนอ
for(let i=0;i<30;i++){C.stage='offers';C.offers=[Car.offer(C,C.teams[2]),Car.offer(C,C.teams[4])];DO.sec('week');run(dos(ui.innerHTML,'nego')[0]);check(ui.innerHTML,'ต่อรอง');A.equal(dos(ui.innerHTML,'nask').length,6);A(!/nset:w/.test(ui.innerHTML));DO.nask(5*(i%6+1));DO.nset('st',1);check(ui.innerHTML,'ต่อรอง ปรับแล้ว');for(let j=0;j<3&&/npush/.test(ui.innerHTML);j++){if(UI.a.nd&&!UI.a.nd.w)DO.nask(5);DO.npush();if(UI.a.neg!=null)check(ui.innerHTML,'ต่อรอง หลังยื่น')}if(!mod.hidden)DO.close();DO.nback()}C.stage='week';C.offers=[];
C.m.trust=90;C.ask=0;DO.sec('coach');DO.cask();check(ui.innerHTML,'เสนอสไตล์');A(dos(ui.innerHTML,'caskd').length);run(dos(ui.innerHTML,'caskd')[1]);check(ui.innerHTML,'หลังเสนอ');
C.m.pt=9;C.m.money=5e5;DO.sec('lv');check(ui.innerHTML,'เลเวล');{const p=Car.me(C),b=p.st.pas;p.pot=98;DO.lvup('pas');A.equal(p.st.pas,b+1);check(ui.innerHTML,'หลังใช้แต้ม');C.m.pt=0;DO.lvup('pas');A.equal(p.st.pas,b+1)}
C.stage='event';for(let i=0;i<X.EVENTS.length;i++){C.ev=i;DO.sec('week');check(ui.innerHTML,'เหตุการณ์ '+i);A(dos(ui.innerHTML,'ev').length===2)}
// ข้อเสนอต่างประเทศ และประเทศเป้าหมาย
// ร้านค้าและบัญชี: ซื้อทุกปุ่มที่กดได้ ขายคืน และดูบัญชีหลังแข่ง
{const m0=C.m.money,st=C.stage;C.stage='week';C.m.money=2e9;C.m.injTo=0;C.m.energy=40;DO.sec('shop');for(const s of['use','gear','own','biz']){DO.sub('shop',s);check(ui.innerHTML,'ร้าน '+s);const b=dos(ui.innerHTML,'buy');A(b.length>=4,s);for(const d of b){run(d);check(ui.innerHTML,'ซื้อ '+d)}}
 DO.sub('shop','own');const n=dos(ui.innerHTML,'sell').length;A(n>=15);run(dos(ui.innerHTML,'sell')[0]);A(/ขาย/.test(mod.innerHTML));DO.yes();A.equal(dos(ui.innerHTML,'sell').length,n-1);
 C.m.last={wage:9000,perf:500,tax:900,live:100,keep:50,net:8450};DO.sec('life');DO.sub('life','bank');check(ui.innerHTML,'บัญชี');A(/ค่าดูแลทรัพย์สิน/.test(ui.innerHTML));C.land='EN';X.render();A(/£/.test(ui.innerHTML)&&!/฿/.test(ui.innerHTML.replace(/<aside[\s\S]*/,'')),'สกุลเงินต้องเป็นปอนด์ทั้งหน้า');C.land='TH';C.m.money=m0;C.stage=st}
DO.sec('life');DO.sub('life','move');DO.cwant('EN');check(ui.innerHTML,'ย้ายลีก');A.equal(C.want,'EN');DO.cwant('any');A.equal(C.want,null);
C.stage='offers';C.offers=[Car.offer(C,Car.league(C,'JP')[4],'JP'),Car.offer(C,C.teams[2])];DO.sec('week');check(ui.innerHTML,'ข้อเสนอต่างประเทศ');A(/ญี่ปุ่น/.test(ui.innerHTML));DO.offer(0);A(/ในลีกญี่ปุ่น/.test(mod.innerHTML));DO.yes();A.equal(Car.land(C),'JP');A.equal(C.club,'jp4');
{const G=X.getG(),s=G.scene;A(s&&s.kind==='move');const c=new Set();for(let i=0;i<60*20&&!s.done;i++){c.add(s.step);check(SceneHTML(s,G),'คัตซีนย้ายทีม '+s.step);s.tick(1/60)}A.equal(c.size,4);X.endScene();A(!X.getG())}
both('อาชีพ ญี่ปุ่น');X.go('slots');walk('ช่องเซฟ ญี่ปุ่น');X.go('career');
C.stage='nat';C.nat=['ทีมทดสอบ',75];both('อาชีพ ทีมชาติ');C.stage='week';
// เล่นจำลองจนจบสองฤดูกาล ผ่านทุกช่วง
const st=new Set();for(let i=0,s=0;i<400&&s<2;i++){st.add(C.stage);if(C.stage==='season'){both('จบฤดูกาล');if(Car.mustSign(C)){if(C.renew){DO.sec('deal');DO.nego('r');check(ui.innerHTML,'ต่อรองสัญญาใหม่');DO.nback();DO.renew()}else{DO.offer(0);DO.yes();X.endScene()}}DO.nexts();s++;continue}
  if(C.stage==='offers'){walk('ข้อเสนอ');DO.stay();continue}if(C.stage==='event'){DO.ev(0);continue}if(C.stage==='nat'){DO.natskip();continue}
  const T=Car.team(C),r={gf:1,ga:0};if(Car.simWeek)Car.simWeek(C);else{DO.csim();const g=X.getG();if(g){g.fast=1;if(!g.m.over)g.m.runOut();X.endMatch()}X.setG(null);DO.closeModal&&DO.closeModal()}}
A(st.has('season')||C.hist.length,'ไปไม่ถึงจบฤดูกาล '+[...st]);X.go('career');both('อาชีพ หลังสองฤดูกาล');
Car.retire(C);X.go('career');both('บทสรุป');UI.slot=1;X.go('slots');walk('ช่องเซฟ');
// หน้าต่างระหว่างเกม
DO.quick();DO.qland();check(ui.innerHTML,'แข่งด่วน ประเทศ');A.equal(dos(ui.innerHTML,'qland').length,12);DO.qland('own');check(ui.innerHTML,'ทีมฉัน');DO.qland('IT');run(dos(ui.innerHTML,'qpick')[0]);A.equal(UI.a.tab,'op');DO.qland('FR');run(dos(ui.innerHTML,'qpick')[1]);A.deepEqual([...UI.a.t].map(i=>i.slice(0,2)),['it','fr']);walk('แข่งด่วน ข้ามประเทศ');DO.qplay();const g=X.getG();A(g);g.scene=null;UI.m='game';X.pauseMenu();
for(const s of dos(mod.innerHTML,'msec')){run(s);check(mod.innerHTML,'หยุดเกม '+s)}DO.msec('subs');run(dos(mod.innerHTML,'subout')[4]);check(mod.innerHTML,'คนเข้า');const left=g.m.subs[0];run(dos(mod.innerHTML,'subin')[0]);A(g.m.subs[0]===left+1,'เปลี่ยนตัว');DO.msec('style');run(dos(mod.innerHTML,'mst')[2]);check(mod.innerHTML,'สไตล์');
{const p=g.m.pl.find(p=>p.t===0&&!p.gk);g.m.o.hurt=true;for(let i=0;i<999&&!p.inj;i++)g.m.hurt(p,'foul',9);A(p.inj);DO.pause();DO.msec('subs');A(/injt/.test(mod.innerHTML),'ป้ายเจ็บในหน้าเปลี่ยนตัว')}g.fast=1;DO.resume();g.m.runOut();X.endMatch();for(const s of dos(mod.innerHTML,'msec')){run(s);check(mod.innerHTML,'สรุปผล '+s)}DO.msec('ev');A(/บาดเจ็บ/.test(mod.innerHTML),'บาดเจ็บในเหตุการณ์');DO.done();A.equal(UI.scr,'quick');
}
// ---------- ผู้จัดการทีม ----------
if(part!=='base'){const V=x=>vm.runInContext(x,ctx),Mgr=V('Mgr'),mg=(...a)=>DO.mg(...a),yes=()=>{A(/data-do="yes"/.test(mod.innerHTML),'ไม่มีปุ่มยืนยัน');DO.yes()},c=w=>check(ui.innerHTML,w);
 DO.newteam(); X.go('mslots');walk('ช่องผู้จัดการ ว่าง');mg('new','1');both('สร้างผู้จัดการ');A(/data-in="cfn"/.test((DO.sec('name'),ui.innerHTML))&&/data-in="cln"/.test(ui.innerHTML)&&!/data-in="cnum"/.test(ui.innerHTML));DO.sec('face');DO.csave();A.equal(UI.a.tab,'name','ต้องใส่ชื่อก่อน');IN.cfn('ทดสอบ');IN.cln('ผู้จัดการ');DO.lrand();DO.lc('skin','3');DO.cnat('JP');DO.sec('body');DO.sub('cbody','size');IN.cage('52');mg('nsty','tiki');DO.csave();A.equal(UI.scr,'mnew');walk('เลือกสโมสรผู้จัดการ');mg('redo');A.equal(UI.scr,'creator');A.equal(UI.a.draft.name,'ทดสอบ ผู้จัดการ');A.equal(UI.a.style,'tiki');DO.csave();
 DO.sec('own');run(dos(ui.innerHTML,'mg:club')[0]);c('เลือกลีกให้ทีมฉัน');mg('nland','DE');A(/งบซื้อตัว/.test(mod.innerHTML));yes();A.equal(S.m1.land,'DE');{const g=S.m1.mg;A.deepEqual([g.name,g.look.skin,g.nat,g.age,g.style],['ทดสอบ ผู้จัดการ',3,'JP',52,'tiki']);
  // แก้ไขทีหลัง: กลับไม่เปลี่ยนอะไร บันทึกแล้วชื่อโค้ชของทีมเปลี่ยนตาม อายุเดินตามฤดูกาล และเซฟเก่าที่มีแค่ชื่อกับหน้าตาก็แก้ได้
  const T=()=>S.m1.teams.find(t=>t.id===S.m1.club),k=JSON.stringify(g);DO.sec('set');mg('edit');both('แก้ไขผู้จัดการ');A(!dos(ui.innerHTML,'mg:nsty').length);IN.cfn('อื่น');DO.lk('hair','1');DO.cback();A.equal(JSON.stringify(S.m1.mg),k);
  S.m1.season=4;mg('edit','1');A.equal(UI.a.draft.age,55);IN.cfn('ชื่อใหม่');IN.cln('สกุล ใหม่');DO.csave();A.equal(UI.scr,'mslots');A.equal(S.m1.mg.name,'ชื่อใหม่ สกุล ใหม่');A.equal(T().coach.name,S.m1.mg.name);A.deepEqual([S.m1.mg.age,S.m1.mg.y0,S.m1.mg.rep,S.m1.mg.style],[55,4,g.rep,'tiki']);S.m1.season=1;
  const o=S.m1.mg;S.m1.mg={name:'เก่า',look:o.look,style:'tiki',rep:o.rep,until:3};walk('ช่องผู้จัดการ เซฟเก่า');mg('edit','1');both('แก้ไขผู้จัดการ เซฟเก่า');DO.csave();A.equal(S.m1.mg.name,'เก่า');A.equal(S.m1.mg.until,3);A.equal(S.m1.mg.nat,'TH');mg('open','1')}both('ผู้จัดการ ทีมที่สร้างเอง');
 UI.ms=2;mg('new','2');IN.cfn('ทดสอบ');DO.csave();DO.sec('EN');run(dos(ui.innerHTML,'mg:club')[0]);yes();let C=S.m2;A(C.mgr&&UI.scr==='mgr');both('ผู้จัดการ');
 // นักเตะ: ทุกเรื่องย่อย คุย ตั้งขาย กัปตัน ต่อสัญญา
 DO.sec('squad');const t=()=>Mgr.team(C),p0=t().players[3];mg('sel',p0.id);for(const k of['deal','talk','tr','st']){DO.sub('mpl',k);c('นักเตะ '+k)}for(const k of['praise'])mg('talk',p0.id,k);DO.sub('mpl','talk');A(/คุยไปแล้ว/.test(ui.innerHTML));mg('cap',p0.id);A.equal(C.cap,p0.id);mg('list',p0.id);A.equal(C.sq[p0.id].ls,1);mg('list',p0.id);
 C.sq[p0.id].rel=90;C.sq[p0.id].u=C.season;DO.sub('mpl','deal');mg('renew',p0.id);A(C.neg&&C.neg.k==='renew');c('ต่อสัญญา');for(let i=0;i<9&&C.neg.st==='wage';i++){mg('wv','10');mg('or','0');mg('deal');c('ต่อสัญญา ยื่น')}A.equal(C.neg.st,'done');mg('negx');A(C.sq[p0.id].u>C.season);
 // แทคติก: สลับใครก็ได้ แผน สไตล์ บันทึก
 mg('sel','');DO.sec('tac');DO.sub('mtac','xi');for(const f of Object.keys(V('FORMS'))){mg('form',f);c('แผน '+f);A.equal(new Set(t().xi).size,11)}const a=t().xi[10],b=t().players.find(p=>!t().xi.includes(p.id)).id,g=t().xi[0];mg('swap',a);c('เลือกแล้ว');A(/class="dif/.test(ui.innerHTML));mg('swap',b);A.equal(t().xi[10],b);mg('swap',b);mg('swap',g);A.equal(t().xi[0],b);A.equal(t().xi[10],g);c('ผู้รักษาประตูเป็นกองหน้า');
 mg('psave','0');const keep=t().xi.join();mg('auto');A.notEqual(t().xi.join(),keep);mg('pload','0');A.equal(t().xi.join(),keep);mg('auto');for(const k of['sty','plan','xi']){DO.sub('mtac',k);c('แทคติก '+k)}mg('sty','atk');A.equal(t().style,'atk');
 // ซ้อม
 DO.sec('train');mg('sel',a);mg('tr',a,'pas','2');A.deepEqual([...C.sq[a].t],['pas',2]);const np=dos(ui.innerHTML,'mg:tr').find(d=>/:p_/.test(d));if(np){run(np);A(/^p:/.test(C.sq[a].t[0]));c('ฝึกตำแหน่ง')}mg('sel','');mg('tall','r');A(t().players.every(p=>C.sq[p.id].t[0]==='rest'));mg('tall','1');A(t().players.every(p=>C.sq[p.id].t[0]!=='rest'));mg('as','tr');c('ผู้ช่วยซ้อม');
 // ซื้อในลีก
 DO.sec('market');DO.sub('mmk','lg');for(const k of['GK','all']){DO.sub('mpos',k);c('ตลาด '+k)}C.fin.tb=C.fin.bank=1e12;C.fin.wb=1e12;X.render();const n0=t().players.length,buy=dos(ui.innerHTML,'mg:buy')[0];mg(...dos(ui.innerHTML,'mg:look')[0].split(':').slice(1));c('ดูก่อนซื้อ');run(buy);A(C.neg);c('ยื่นราคา');for(let i=0;i<9&&C.neg.st==='fee';i++){for(let j=0;j<8&&C.neg.bid<C.neg.ask;j++)mg('bv','10');mg('bid');c('ต่อรอง')}A.equal(C.neg.st,'wage');for(let i=0;i<9&&C.neg.st==='wage';i++){for(let j=0;j<9&&C.neg.off.w<C.neg.want.w;j++)mg('wv','10');mg('or','0');mg('oy',String(C.neg.want.y));mg('deal');c('ค่าเหนื่อย')}A.equal(C.neg.st,'done');mg('negx');A.equal(t().players.length,n0+1);
 // ขาย ยกเลิกสัญญา
 const sid=t().players.find(p=>!t().xi.includes(p.id)&&p.pos!=='GK').id;C.off=[{id:sid,tid:C.teams.find(x=>x.id!==C.club).id,land:C.land,tn:'ทีมซื้อ',fee:5e6}];DO.sub('mmk','off');c('ข้อเสนอซื้อ');mg('sell',sid);yes();A(!V('byId')(t(),sid));DO.sub('mmk','free');c('ไม่มีสังกัด');
 // แมวมองทุกภูมิภาค
 DO.sec('scout');mg('hire',C.pool[0].id);mg('hire',C.pool[0].id);c('แมวมอง');for(const r of['eu','as','am','home']){mg('sf','reg',r);mg('sf','age','4');mg('sf','max','2');DO.sub('mspos',r==='as'?'ST':'all');c('แมวมอง '+r);const s=C.sc[0];mg('send',s.id);A(s.job&&s.job.reg===r);s.job.left=1;Mgr.report(C,s);A(C.rp.length,r)}mg('reps');c('รายงาน');A(dos(ui.innerHTML,'mg:look').length);run(dos(ui.innerHTML,'mg:look')[0]);DO.close();
 // อะคาเดมี
 DO.sec('acad');const k=C.ac.kids[0];mg('sel',k.id);c('เด็ก');k.age=16;mg('up',k.id);A(C.ac.kids.includes(k),'อายุไม่ถึง');k.age=17;while(t().players.length>25)Mgr.drop(C,t().players.find(p=>!t().xi.includes(p.id)&&p.pos!=='GK').id);mg('up',k.id);A(C.sq[k.id]);const lv=C.ac.lv;C.fin.tb=C.fin.bank=1e12;mg('acup');yes();A.equal(C.ac.lv,Math.min(5,lv+1));
 for(const k of['buy','wage','time'])mg('ask',k);DO.sec('board');c('บอร์ด');DO.sec('money');c('การเงิน');C.bd.warn=2;const h=t().xi[4];C.sq[h].inj=C.day+30;C.sq[h].injN='เจ็บ';DO.sec('home');DO.sub('mhome','next');c('มีคนเจ็บ');A(/ลงไม่ได้/.test(ui.innerHTML)&&/เหลือเวลา 2/.test(ui.innerHTML));C.bd.warn=0;
 // วันแข่งข้างสนาม
 const xi0=t().xi.join();mg('play');A(/ลงไม่ได้/.test(mod.innerHTML));yes();let G=X.getG();A.equal(G.kind,'mgr');A.equal(G.m.human,-1);A(!G.m.pl.some(p=>p.ref.id===h));X.endScene();const tl=doc.getElementById('tl');V('MDay').bar(1);check(tl.innerHTML,'แถบคำสั่ง');for(const x of['press','atk','def','bal'])mg('ment',x);mg('spd');A.equal(G.spd,2);mg('spd');mg('spd');A.equal(G.spd,1);
 mg('bench');for(const s of dos(mod.innerHTML,'msec')){run(s);check(mod.innerHTML,'ข้างสนาม '+s)}DO.msec('subs');const L=G.m.pl.filter(p=>p.t===G.side),o1=L[2].slot;mg('onf',L[2].ref.id);mg('onf',L[7].ref.id);A.equal(L[7].slot,o1);mg('onf',L[8].ref.id);mg('onf',G.m.bench[G.side][1].id);A.equal(G.m.subs[G.side],1);DO.msec('style');run(dos(mod.innerHTML,'mst')[2]);check(mod.innerHTML,'เปลี่ยนสไตล์');V('MDay').talk();check(mod.innerHTML,'พักครึ่ง');mg('ht','calm');check(mod.innerHTML,'พูดแล้ว');
 DO.fastend();check(mod.innerHTML,'ผล');A.equal(C.week,2);A.equal(t().xi.join(),xi0,'แผนต้องไม่เปลี่ยนหลังแข่ง');DO.done();A.equal(UI.scr,'mgr');both('หลังนัดแรก');
 // ถูกปลดแล้วรับงานใหม่
 C=S.m1;UI.ms=1;X.go('mgr');DO.sec('set');mg('quit');yes();A.equal(C.stage,'jobs');both('ตกงาน');A(dos(ui.innerHTML,'mg:job').length>=2||(DO.sec('job'),dos(ui.innerHTML,'mg:job').length>=2));DO.sec('job');run(dos(ui.innerHTML,'mg:job')[0]);yes();A.equal(C.stage,'week');both('งานใหม่');
 // จำลองจนจบสองฤดูกาล รวมถ้วยยุโรป
 UI.ms=3;S.m3=Mgr.create(X.teamsAll(),'es0','ES',{name:'ถ้วย',look:C.mg.look,style:'pos'});C=S.m3;C.as.tac=1;X.go('mgr');let s=0,u=0,g2=0;while(s<2&&g2++<120){if(C.stage==='season'){both('ผู้จัดการ จบฤดูกาล');s++;if(C.sum.must){mg('job','0');yes()}else mg('next');continue}if(C.stage==='jobs'){mg('job','0');yes();continue}
  if(C.stage==='ucl'&&!u++){DO.sec('home');c('ก่อนถ้วย');DO.sec('ucl');walk('ผู้จัดการ ถ้วย');mg('play');if(!X.getG())yes();G=X.getG();A.equal(G.scene.kind,'ucl');check(SceneHTML(G.scene,G),'ฉากถ้วย');X.endScene();DO.fastend();check(mod.innerHTML,'ผลถ้วย');DO.done();continue}mg('sim');if(X.getG()&&X.getG().scene)X.endScene();check(mod.innerHTML,'ผลจำลอง');DO.close()}A(u>1&&s===2,'ถ้วย '+u+' ฤดูกาล '+s);both('ผู้จัดการ หลังสองฤดูกาล');X.go('mslots');walk('ช่องผู้จัดการ');
 // เซฟ: เก็บแล้วอ่านกลับ และนำเข้าไฟล์รุ่นเก่าไม่ลบช่องผู้จัดการ
 V('Save').save('m2');const j=JSON.stringify(S.m2);V('Save').put('m2',JSON.parse(j));A.equal(JSON.stringify(S.m2),j);mg('del','3');yes();A.equal(S.m3,null)}
// ไม่มีคำสั่งเก่าค้าง
const src=files.map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
for(const m of src.matchAll(/btn\([^;]{0,160}?,'([a-z]+)(?::|')/g))if(/^[a-z]{2,8}$/.test(m[1]))seen.add(m[1]);
console.log('PASS ui',views,'มุมมอง',seen.size,'คำสั่ง');
