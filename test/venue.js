// สนามและสภาพอากาศ   node test/venue.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','venue.js','career.js'],'Match,Venue,LOOKV,WXK,WXN,TIMES,CLIM,WXFX,LANDS,Car,Cal,World,baseTeams,genPlayer,clone');
const T=X.baseTeams(),{Venue}=X;
// สนามคงที่ต่อทีม และหลากหลาย
const all=T.concat(...X.LANDS.filter(k=>k!=='TH').map(k=>X.World.base(k))),kinds=new Set();for(const t of all){const a=Venue.team(t);A.deepEqual({...a},{...Venue.team(X.clone(t))});A(a.pat<5&&a.tone<11&&a.stand<4&&a.fill>0&&a.fill<1);kinds.add([a.pat,a.tone,a.stand,a.track].join())}A(kinds.size>60,'สนาม '+kinds.size+' แบบ');
// แต่ละประเทศมีลาย โทนหญ้า และป้ายของตัวเอง และถ้วยยุโรปแข่งกลางคืนบนหญ้าเดิม
{const G=X.LANDS.map(k=>{const L=X.LOOKV[k];A(L&&L.p.length===2&&L.ad.length===4&&L.tx.length===4&&L.st.length===2&&L.p.every(p=>p<5),k);for(const c of[...L.ad,...L.st])A(/^#[0-9a-f]{6}$/.test(c));return L});A.equal(new Set(G.map(L=>L.g)).size,11);A.equal(new Set(G.map(L=>L.ad.join())).size,11);
 for(const k of X.LANDS)for(const t of k==='TH'?T:X.World.base(k)){const v=Venue.team(t);A(X.LOOKV[k].p.includes(v.pat)&&v.tone===X.LOOKV[k].g&&v.land===k);for(let m=1;m<13;m++){const u=Venue.cup(t,k,m,'q'+m);A(u.cup&&u.time==='night'&&!u.track&&u.tone===v.tone&&u.pat===v.pat&&u.wx!=='hot')}}}
// อากาศคงที่ต่อนัด และตรงประเทศกับเดือน
const cnt=(k,m)=>{const c={};for(let i=0;i<3000;i++){const s=Venue.sky(k,m,'x'+i);A(X.WXN[s.wx]&&X.TIMES[s.time]);c[s.wx]=(c[s.wx]||0)+1/3000}return c};
A.deepEqual({...Venue.sky('EN',1,'a')},{...Venue.sky('EN',1,'a')});for(const k of X.LANDS)A(X.CLIM[k]&&X.CLIM[k].length===4&&X.CLIM[k].every(w=>w.length===6),k);
for(let m=1;m<=12;m++)for(const k of['TH','SA','BR'])A(!cnt(k,m).snow,k+' หิมะ');for(const k of X.LANDS)A(!cnt(k,7).snow);
A(cnt('DE',1).snow>.25);A(cnt('TH',9).rain>.4&&cnt('TH',1).rain<.15);A(cnt('SA',7).hot>.7);A(cnt('EN',11).rain>.25);
// นัดในอาชีพ: ใช้สนามทีมเหย้า และไม่เปลี่ยนเมื่อเปิดดูซ้ำ
{const me=X.genPlayer('ST',62);me.age=17;me.num=9;const C=X.Car.create(X.baseTeams(),'t14',me);for(let w=1;w<=18;w++){C.week=w;const n=X.Car.next(C),h=n.home?X.Car.team(C):n.opp,v=Venue.career(C);A.deepEqual({...v},{...Venue.career(C)});A.equal(v.pat,Venue.team(h).pat);A(Venue.text(v).length>8)}A(Venue.text(Venue.nat(C)));A(Venue.text(Venue.quick(T[0])))}
// ผลกับการเล่น: บอลไหล ความคลาด ความเหนื่อย เท่ากันทั้งสองทีม
const mk=wx=>new X.Match({teams:X.clone([T[4],T[5]]),mins:6,hurt:false,wx}),roll=wx=>{const m=mk(wx),b={x:0,y:0,z:0,vx:15,vy:0,vz:0,kid:0,curl:null};for(let i=0;i<120;i++)m.phys(b,1/60);return b.x},base=roll();
A.equal(roll('fog'),base);A(roll('rain')/base>1.05&&roll('rain')/base<1.2);A(roll('snow')/base<.95&&roll('snow')/base>.8);console.log('บอลไหลใน 2 วิ',base.toFixed(1),'ฝน',roll('rain').toFixed(1),'หิมะ',roll('snow').toFixed(1));
A.equal(X.WXFX.hot.tire,1.1);for(const k of X.WXK){const m=mk(k);A(m.wx.roll&&m.wx.err&&m.wx.tire)}
// แข่งจบทุกอากาศโดยไม่พัง
for(const k of X.WXK){const m=mk(k);let n=0;while(!m.over&&n++<60*900)m.step(1/30,null);A(m.over&&isFinite(m.b.x),k)}
console.log('PASS venue',kinds.size,'แบบ');
