// หน้าหนังสือพิมพ์: ภาพข่าวพิกเซลวาดจากหน้าตา ชุด และตราจริงในเกม ตอนเปิดอ่าน ไม่เก็บลงเซฟ
// ภาพ = 'ชนิด|ค่า|ค่า' เช่น win|รหัสทีม|รหัสคู่แข่ง, face|รหัสนักเตะ|รหัสทีม
const NPW=176,NPH=99,PINK='#1c1428',SUIT={c1:'#2b3150',c2:'#2b3150',pat:'plain',short:'#20242e',sock:'#20242e'};
const DIGIT={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001001001',8:'111101111101111',9:'111101111001111'};
const Paper={
  cache:new Map(),
  team:(C,id)=>(id&&Quest.team(C,id))||Car.team(C),
  // หน้าตานักเตะ: หาในทีมก่อน ถ้าย้ายหรือเลิกเล่นแล้วสร้างจากรหัสเดิมซึ่งได้หน้าเดิมทุกครั้ง
  who(C,id,t){const me=Car.me(C);if(!id||id===C.meId)return me;for(const x of[t,...C.teams])if(x){const p=byId(x,id);if(p)return p}return{id,pos:'CM',num:0}},
  url(C,pic,day){
    const me=Car.me(C),key=[pic||'ball',day%7,C.club,C.meId,JSON.stringify(lookOf(me)),me.pos].join('~');let u=Paper.cache.get(key);if(u)return u;
    const c=document.createElement('canvas');c.width=NPW;c.height=NPH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;Paper.draw(g,C,pic||'ball',day);u=c.toDataURL();if(Paper.cache.size>60)Paper.cache.clear();Paper.cache.set(key,u);return u},
  draw(g,C,pic,day){const[k,a,b,c]=String(pic).split('|');(PICS[k]||PICS.ball)(g,{C,a,b,c,day,R:seeded(hash(pic+day)),me:Car.me(C),t:Car.team(C)})}
};
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
// ตัวละครเต็มตัว ยืนที่ (x,y) ขยาย k เท่า f = ท่าจาก cheerFx หรือ {pose,v,y,r}
function actor(g,p,kit,x,y,f,k=2,dir=1){const img=bodySprite(lookOf(p),kit,f.v||'s',f.pose||'idle',p.pos==='GK');g.save();g.translate(x,y);g.scale(k,k);g.imageSmoothingEnabled=false;box(g,'rgba(0,0,0,.28)',-9,1,18,3);drawCheer(g,img,{v:'s',...f,x:0},0,0,dir);g.restore()}
const kitOf=(p,t)=>p.pos==='GK'?{c1:'#ffd23c',c2:'#20242e',pat:'plain',short:'#20242e',sock:'#ffd23c'}:t.kit;
const BALLP=['001111100','012222210','112222211','122212221','122111221','122111221','112222211','012122210','001111100'];
function ballAt(g,x,y,k=2){const q=k*.62;BALLP.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='0'){const X=Math.round(x+(i-4.5)*q),Y=Math.round(y+(j-4.5)*q);box(g,v==='2'?'#ffffff':PINK,X,Y,Math.ceil(q),Math.ceil(q))}}))}
function digits(g,s,x,y,k,c){for(const ch of String(s)){[...DIGIT[ch]||''].forEach((v,i)=>{if(v==='1')box(g,c,x+i%3*k,y+Math.floor(i/3)*k,k,k)});x+=4*k}}
// อัฒจันทร์และสนาม สีกองเชียร์ตามทีม
function stadium(g,o,cols,night=o.day%2){
  box(g,night?'#1d2450':'#8fdcf5',0,0,NPW,NPH);if(night){for(const x of[14,NPW-24]){box(g,'#5b6390',x+4,6,2,20);box(g,'#fff8c8',x,2,10,6)}}else{box(g,'#ffffff',20+o.R()*30,6,22,4);box(g,'#ffffff',110,10,26,4)}
  box(g,'#3a2a5c',0,20,NPW,38);for(let y=22;y<56;y+=5)for(let x=(y%2)*2;x<NPW;x+=5){const q=o.R();if(q<.12)continue;box(g,at(cols,Math.floor(q*97)),x,y+1,4,4);box(g,SKIN[Math.floor(q*53)%8],x+1,y-1,2,2)}
  box(g,'#f4f0e0',0,57,NPW,6);for(let x=0;x<NPW;x+=22)box(g,cols[(x/22)%cols.length|0],x+2,58,16,4);
  for(let i=0;i<6;i++)box(g,i%2?'#2f9150':'#2a8449',0,63+i*6,NPW,6)}
const teamCols=t=>[t.kit.c1,t.kit.c2,t.kit.c1,'#ffffff'];
const confetti=(g,o,n=40)=>{for(let i=0;i<n;i++)box(g,at(['#ffd23c','#ff4b3e','#ffffff','#4aa3df','#9be15d'],Math.floor(o.R()*50)),o.R()*NPW,o.R()*70,2,3)};
const rays=(g,a,b,cx=NPW/2,cy=NPH)=>{box(g,a,0,0,NPW,NPH);g.fillStyle=b;for(let i=0;i<12;i+=2){const q=Math.PI+i*Math.PI/12,w=q+Math.PI/12;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(q)*240,cy+Math.sin(q)*240);g.lineTo(cx+Math.cos(w)*240,cy+Math.sin(w)*240);g.fill()}};
const badge=(g,t,x,y,k=2)=>g.drawImage(badgeCv(t),x,y,18*k,20*k);
// เพื่อนร่วมทีมคนที่ i ที่ไม่ใช่ตัวเรา
const palOf=(o,t,i)=>at(t.players.filter(p=>p.id!==o.C.meId&&p.pos!=='GK'),o.day+i*3);
const goalNet=(g,x,y,w,h)=>{for(let i=0;i<=w;i+=5)box(g,'rgba(255,255,255,.35)',x+i,y,1,h);for(let i=0;i<=h;i+=5)box(g,'rgba(255,255,255,.35)',x,y+i,w,1);box(g,'#ffffff',x,y-3,w,3);box(g,'#ffffff',x,y-3,3,h+3);box(g,'#ffffff',x+w-3,y-3,3,h+3)};
// ถ้วยของฟุตบอลโลกและยูโร ออกแบบเอง
const CUPS={wc:['....1....','..11111..','...111...','.1111111.','.1111111.','..11111..','...111...','....1....','..11111..','.2222222.'],eu:['...111...','1..111..1','1.11111.1','111111111','.1111111.','..11111..','...111...','....1....','...111...','..22222..']};
function cup(g,x,y,k=2,t=''){const L=CUPS[t]||['011111110','111111111','101111101','101111101','010111010','000111000','000010000','000010000','001111100','011111110'];for(const[c,d]of[[PINK,1],[t==='eu'?'#dfe6f2':'#ffd23c',0]])L.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1'||v==='2')box(g,c,x+i*k-d*2,y+j*k-d*2,k+d*4,k+d*4)}));box(g,'#fff3b0',x+2*k,y+k,k,4*k)}
const PICS={
  goal(g,o){stadium(g,o,teamCols(o.t));for(const[i,x]of[[1,30],[2,146]])actor(g,palOf(o,o.t,i),o.t.kit,x,88,cheerFx(0,.2+i*.3),1.5,i===1?1:-1);actor(g,o.me,kitOf(o.me,o.t),88,94,cheerFx(at(celOf(o.me),o.day),.45),2);confetti(g,o,18)},
  air(g,o){stadium(g,o,teamCols(o.t));const k=o.day%3,F=[{pose:'a_nod',y:12,r:.25},{pose:'v_hit',y:3,r:-.3},{pose:'b_kick',y:11,r:-2.15}][k];goalNet(g,140,44,40,40);actor(g,o.me,kitOf(o.me,o.t),80,92,F,2);const[x,y]=[[112,26],[124,60],[98,22]][k];for(let i=1;i<4;i++)box(g,'rgba(255,255,255,.6)',x-6-i*7,y-1+(k===2?i*3:0),5,2);ballAt(g,x,y)},
  save(g,o){stadium(g,o,teamCols(o.t));goalNet(g,18,30,140,50);const img=bodySprite(lookOf(o.me),kitOf(o.me,o.t),'s','dive',true);box(g,'rgba(0,0,0,.28)',50,86,60,5);g.drawImage(img,44,36,68,48);ballAt(g,122,46);for(let i=1;i<4;i++)box(g,'rgba(255,255,255,.6)',124+i*8,42-i*5,5,2)},
  kick(g,o){stadium(g,o,teamCols(o.t));actor(g,o.me,kitOf(o.me,o.t),78,94,{pose:'kick',v:'s'},2);ballAt(g,116,84)},
  win(g,o){const t=Paper.team(o.C,o.a);stadium(g,o,teamCols(t));[[36,.1],[140,.6],[88,.35]].forEach(([x,q],i)=>actor(g,palOf(o,t,i),t.kit,x,i===2?95:90,cheerFx([4,9,0][i],q),i===2?2:1.6,x>88?-1:1));badge(g,t,4,4,1)},
  lose(g,o){const t=Paper.team(o.C,o.a),w=Paper.team(o.C,o.b);stadium(g,o,teamCols(w),1);for(const[i,x]of[[1,122],[2,152]])actor(g,palOf(o,w,i),w.kit,x,82,cheerFx(0,.2*i),1.3,-1);actor(g,palOf(o,t,0),t.kit,56,94,{pose:'c_sad',v:'f'},2);for(let i=0;i<46;i++)box(g,'rgba(200,220,255,.45)',o.R()*NPW,o.R()*NPH,1,4)},
  draw(g,o){const a=Paper.team(o.C,o.a),b=Paper.team(o.C,o.b);stadium(g,o,[a.kit.c1,b.kit.c1,a.kit.c2,b.kit.c2]);actor(g,palOf(o,a,0),a.kit,70,94,{pose:'c_shake',v:'s'},2);actor(g,palOf(o,b,1),b.kit,108,94,{pose:'c_shake',v:'s'},2,-1)},
  inj(g,o){stadium(g,o,teamCols(o.t));const img=bodySprite(lookOf(o.me),kitOf(o.me,o.t),'s','slide');box(g,'rgba(0,0,0,.28)',44,90,70,5);g.drawImage(img,44,48,68,48);actor(g,{id:'medic'+o.C.club},{c1:'#ffffff',c2:'#ff4b3e',pat:'plain',short:'#d92b2b',sock:'#ffffff'},132,92,{pose:'c_shake',v:'s'},1.8,-1);box(g,PINK,8,8,28,28);box(g,'#ffffff',10,10,24,24);box(g,'#ff4b3e',19,13,6,18);box(g,'#ff4b3e',13,19,18,6)},
  sign(g,o){const t=Paper.team(o.C,o.a),k=t.kit;box(g,dark(k.c1,.35),0,0,NPW,NPH);for(let y=0;y<76;y+=24)for(let x=(y/24%2)*16;x<NPW;x+=32)badge(g,t,x,y+2,1);box(g,'#d8c8a0',0,78,NPW,21);box(g,'#c4b088',0,78,NPW,3);actor(g,o.me,k,70,94,{pose:'c_shake',v:'s'},2);actor(g,{id:coachOf(t).id},SUIT,108,94,{pose:'c_shake',v:'s'},2,-1);badge(g,t,132,44,2)},
  coach(g,o){const t=Paper.team(o.C,o.a),k=t.kit;box(g,light(k.c1,.72),0,0,NPW,NPH);for(let y=2;y<70;y+=24)for(let x=(y/24|0)%2*18+4;x<NPW;x+=36)badge(g,t,x,y,1);g.drawImage(portrait(lookOf({id:coachOf(t).id}),SUIT),48,4,80,80);box(g,PINK,0,78,NPW,21);box(g,k.c1,0,80,NPW,19);for(const x of[60,76,100,114]){box(g,'#8d95a0',x,70,2,14);box(g,PINK,x-2,62,6,9);box(g,'#5b6390',x-1,63,2,5)}},
  train(g,o){box(g,'#8fdcf5',0,0,NPW,40);box(g,'#ffffff',26,10,26,4);box(g,'#ffffff',118,16,20,4);for(let x=0;x<NPW;x+=14)box(g,'#1f6f48',x,30-(x*7%9),14,16);for(let i=0;i<10;i++)box(g,i%2?'#2f9150':'#2a8449',0,40+i*6,NPW,6);actor(g,palOf(o,o.t,1),o.t.kit,34,72,{pose:'run0',v:'s'},1.3);actor(g,palOf(o,o.t,2),o.t.kit,150,74,{pose:'run2',v:'s'},1.3,-1);for(const x of[20,48,130,158]){box(g,PINK,x-1,84,10,10);box(g,'#ff7b1c',x+2,83,4,4);box(g,'#ff7b1c',x,88,8,5);box(g,'#ffffff',x+1,86,6,2)}actor(g,o.me,kitOf(o.me,o.t),84,94,{pose:'run1',v:'s'},2);ballAt(g,114,88)},
  fan(g,o){const t=Paper.team(o.C,o.a),k=t.kit;box(g,dark(k.c1,.5),0,0,NPW,NPH);for(let r=0;r<4;r++)for(let i=0;i<9;i++){const x=i*21+(r%2)*10-6,y=30+r*20,p={id:'fan'+r+i+(o.day%5)};actor(g,p,(i+r)%3?k:{...k,c1:k.c2,c2:k.c1},x,y+18,{pose:(i*3+r)%4?'c_up':'idle',v:'f',y:(i+r)%2*2},1.05)}box(g,PINK,38,6,100,20);box(g,k.c1,40,8,96,16);box(g,k.c2,40,8,96,3);for(let i=0;i<3;i++)badge(g,t,52+i*28,7,.9)},
  nat(g,o){const c=Car.nation(o.C)[0];stadium(g,o,['#ffffff','#ffd23c','#ff4b3e','#4aa3df']);g.drawImage(flagCv(c),46,8,84,56);g.strokeStyle=PINK;g.lineWidth=2;g.strokeRect(46,8,84,56);const N=Car.nation(o.C),k={c1:c==='TH'?'#1f3f9e':N[3],c2:c==='TH'?'#d92b2b':N[4],pat:'sleeves',short:c==='TH'?'#1f3f9e':N[3],sock:c==='TH'?'#1f3f9e':N[3]};actor(g,o.me,kitOf(o.me,{kit:k}),88,95,{pose:'c_heart',v:'f'},2)},
  // ถ้วยยุโรป a = w ชนะ, l แพ้, d เสมอ, cup = ข่าวแชมป์, ว่าง = จับสลาก
  ucl(g,o){stadium(g,o,['#1d4fd6','#4f8cff','#ffffff','#0f2a8c'],1);box(g,'rgba(10,24,90,.45)',0,0,NPW,63);for(let i=0;i<14;i++){const x=o.R()*NPW,y=o.R()*56;box(g,'#cfe3ff',x-2,y,5,1);box(g,'#cfe3ff',x,y-2,1,5)}if(o.a==='w'||o.a==='l'||o.a==='d'){actor(g,o.me,kitOf(o.me,o.t),62,95,o.a==='w'?cheerFx(at(celOf(o.me),o.day),.45):o.a==='l'?{pose:'c_sad',v:'f'}:{pose:'c_shake',v:'s'},2);cup(g,122,26,3);badge(g,o.t,4,4,1)}else cup(g,64,14,5)},
  world(g,o){const t=Paper.team(o.C,o.c),p=Paper.who(o.C,o.b,t);g.drawImage(flagCv(o.a),0,0,NPW,NPH);box(g,'rgba(28,20,40,.25)',0,0,NPW,NPH);badge(g,t,120,30,2.4);g.drawImage(portrait(lookOf(p),t.kit),16,3,96,96)},
  face(g,o){const t=o.b?Paper.team(o.C,o.b):o.C.teams.find(x=>byId(x,o.a))||o.t,p=Paper.who(o.C,o.a,t),k=t.kit;rays(g,k.c1,dark(k.c1,.18),56);badge(g,t,124,8,2);if(p.num){digits(g,p.num,126,60,6,PINK);digits(g,p.num,124,58,6,'#ffffff')}g.drawImage(portrait(lookOf(p),k),10,3,96,96)},
  top(g,o){const t=o.C.teams.find(x=>byId(x,o.a))||o.t,p=Paper.who(o.C,o.a,t);rays(g,'#ffd23c','#ffb51c',52);g.drawImage(portrait(lookOf(p),t.kit),6,3,96,96);const w=String(o.b).length*32;digits(g,o.b,138-w/2+3,17,8,PINK);digits(g,o.b,138-w/2,14,8,'#ffffff');ballAt(g,136,78,3)},
  table(g,o){box(g,'#243063',0,0,NPW,NPH);for(let i=0;i<30;i++)box(g,'#3a4a8c',o.R()*NPW,o.R()*70,2,2);[[o.a,64,46,'#ffd23c',1],[o.b,14,62,'#cfd6e0',2],[o.c,114,70,'#cf8d55',3]].forEach(([id,x,y,c,n])=>{box(g,PINK,x-2,y-2,52,NPH);box(g,c,x,y,48,NPH);digits(g,n,x+19,y+6,4,PINK);badge(g,Paper.team(o.C,id),x+6,y-42,2)})},
  vs(g,o){const a=Paper.team(o.C,o.a),b=Paper.team(o.C,o.b),bc=colorDist(a.kit.c1,b.kit.c1)<90?b.kit.c2:b.kit.c1;box(g,a.kit.c1,0,0,NPW,NPH);for(let y=0;y<NPH;y++)box(g,bc,108-y*.4,y,NPW,1);for(let y=0;y<NPH;y++)box(g,'#ffffff',106-y*.4,y,4,1);badge(g,a,8,6,2);badge(g,b,132,6,2);actor(g,captainOf(a)||a.players[1],a.kit,52,97,{pose:'c_cross',v:'f'},2);actor(g,captainOf(b)||b.players[1],b.kit,124,97,{pose:'c_cross',v:'f'},2)},
  cup(g,o){stadium(g,o,teamCols(o.t),1);confetti(g,o,70);actor(g,o.me,kitOf(o.me,o.t),88,98,{pose:'c_up',v:'f'},1.6);cup(g,79,14,2)},
  trophy(g,o){rays(g,'#5a2ca0','#6d3cb8');confetti(g,o,50);cup(g,61,20,6)},
  bench(g,o){box(g,'#8fdcf5',0,0,NPW,26);box(g,'#dfe6f0',0,18,NPW,50);box(g,'#9fb0c8',0,18,NPW,4);for(let i=0;i<4;i++){box(g,o.t.kit.c1,10+i*42,36,30,36);box(g,dark(o.t.kit.c1,.3),10+i*42,62,30,10)}box(g,'#2f9150',0,80,NPW,19);box(g,'#8d95a0',0,72,NPW,8);actor(g,palOf(o,o.t,1),o.t.kit,26,88,{pose:'c_cross',v:'f'},1.5);actor(g,o.me,kitOf(o.me,o.t),88,94,{pose:'c_sad',v:'f'},2);actor(g,palOf(o,o.t,2),o.t.kit,150,88,{pose:'idle',v:'f'},1.5)},
  ball(g,o){stadium(g,o,teamCols(o.t));box(g,'rgba(0,0,0,.28)',66,88,44,5);ballAt(g,88,68,7)}
};
