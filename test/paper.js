// ภาพข่าว: วาดได้ทุกแบบกับทุกตำแหน่ง ทรงผม ชุด และข้อมูลที่หายไป ห้ามพังและห้ามว่าง   node test/paper.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Paper,PICS,Quest,LOOKS,POS,randLook,baseTeams,genPlayer,ctx:()=>0,setDoc:f=>document.createElement=f');
let ops=0,bad=0;const num=(...a)=>{ops++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))bad++};
const G=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='drawImage'?(im,...a)=>{A(im&&im.width>0,'ไม่มีภาพ');num(...a)}:num,set:(o,k,v)=>{if(k==='fillStyle')A(/^(#[0-9a-f]{6}|rgba\()/i.test(v),'สี '+v);o[k]=v;return true}});
X.setDoc(()=>({width:0,height:0,getContext:G,toDataURL:()=>'data:'+Math.random()}));
const pos=Object.keys(X.POS),T=X.baseTeams();let n=0;
for(let i=0;i<42;i++){const look={...X.randLook(),hair:i%14};look.shirt.pat=X.LOOKS.pat[i%6];const C=X.Car.create(T,T[i%20].id,{...X.genPlayer(pos[i%pos.length],66),look,num:i%99+1,age:18,name:'ทดสอบ',nat:['TH','JP','BR','KR'][i%4]});const t=C.teams,o=t[3].players[i%11];
  for(const k of Object.keys(X.PICS))for(const arg of[k==='face'||k==='top'?[o.id,k==='top'?i:t[3].id]:k==='world'?['EN',X.Quest.base('EN')[2].players[3].id,'en3']:[t[1].id,t[2].id,t[5].id],k==='world'?['EN','x','y']:k==='top'?['x',9]:['ไม่มี','ไม่มี','ไม่มี'],[]]){if(k==='world'&&!arg.length)continue;const a=ops;const u=X.Paper.url(C,[k,...arg].join('|'),20000+i);A(u.startsWith('data:'));A(ops>a+(k==='world'?3:20),k+' ว่าง');A.equal(X.Paper.url(C,[k,...arg].join('|'),20000+i),u,'แคช');n++}
  X.Paper.url(C,undefined,1)}
A.equal(bad,0);A(X.Paper.cache.size<=62);console.log('PASS paper',n,'ภาพ',Object.keys(X.PICS).length,'แบบ');
