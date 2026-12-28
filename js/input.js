// คีย์บอร์ด + จอสัมผัส และเสียง
const Inp={mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,sw:false,ball:false,skip:false,passH:false,thruH:false,keys:{},joy:null,touch:false,
  poll(){const k=this.keys,on=(...a)=>a.some(c=>k[c]);let x=(on('KeyD','ArrowRight')?1:0)-(on('KeyA','ArrowLeft')?1:0),y=(on('KeyS','ArrowDown')?1:0)-(on('KeyW','ArrowUp')?1:0);if(x&&y){x*=.707;y*=.707}if(this.joy){x=this.joy.x;y=this.joy.y}this.mx=x;this.my=y;this.sprint=on('ShiftLeft','ShiftRight')||!!k.tSprint||(!!this.joy&&Math.hypot(x,y)>.97&&false);this.shoot=on('KeyK')||!!k.tShoot;this.passH=on('KeyJ','pass');this.thruH=on('KeyL','thru');return this},
  clear(){this.pass=this.thru=this.sw=this.ball=this.skip=false},reset(){this.keys={};this.joy=null;this.clear();const n=document.getElementById('nub');if(n)n.style.transform=''},
  init(onEsc){
    const game=()=>document.body.classList.contains('playing'),map={KeyJ:'pass',KeyL:'thru',KeyQ:'sw',KeyR:'ball'};
    addEventListener('keydown',e=>{if(!game())return;if(e.code==='Escape'||e.code==='KeyP'){onEsc();e.preventDefault();return}if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;this.keys[e.code]=1;if(map[e.code])this[map[e.code]]=true});
    addEventListener('keyup',e=>{delete this.keys[e.code]});addEventListener('blur',()=>this.reset());
    addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!this.touch){this.touch=true;document.body.classList.add('touch')}},true);
    if(matchMedia('(pointer:coarse)').matches){this.touch=true;document.body.classList.add('touch')}
    const st=document.getElementById('stick'),nub=document.getElementById('nub');let id=null,o=null,R=56;
    const mv=e=>{const q=View.xy(e);let x=(q.x-o.x)/(R*.78),y=(q.y-o.y)/(R*.78);const L=Math.hypot(x,y);if(L>1){x/=L;y/=L}this.joy={x,y};nub.style.transform=`translate(${x*R*.68}px,${y*R*.68}px)`};
    st.addEventListener('pointerdown',e=>{id=e.pointerId;try{st.setPointerCapture(id)}catch{}const r=View.rect(document.getElementById('ring'));o={x:r.left+r.width/2,y:r.top+r.height/2};R=r.width/2;mv(e);e.preventDefault()});
    st.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const t of['pointerup','pointercancel'])st.addEventListener(t,e=>{if(e.pointerId===id){id=null;this.joy=null;nub.style.transform=''}});
    document.querySelectorAll('[data-pad]').forEach(b=>{const k=b.dataset.pad;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('on');this.keys[k]=1;if(k in this)this[k]=true});for(const t of['pointerup','pointercancel'])b.addEventListener(t,()=>{b.classList.remove('on');delete this.keys[k]});if(k==='ball'||k==='skip')b.addEventListener('click',e=>{if(!e.detail)this[k]=true})});
    document.addEventListener('contextmenu',e=>{if(game())e.preventDefault()});
  }};
const Snd={ac:null,crowd:null,
  start(){if(this.ac||!S.main.settings.sound)return;try{const a=this.ac=new(window.AudioContext||webkitAudioContext)();const n=a.sampleRate*3,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.noise=b;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=this.crowd=a.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.6;g.gain.value=0;s.connect(f).connect(g).connect(a.destination);s.start()}catch{this.ac=null}},
  on(){return this.ac&&S.main.settings.sound},
  level(v,t=.5){if(this.crowd)this.crowd.gain.setTargetAtTime(S.main.settings.sound?v:0,this.ac.currentTime,t)},
  tone(f,t,type='square',v=.06,at=0,f2){if(!this.on())return;const a=this.ac,o=a.createOscillator(),g=a.createGain(),n=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(a.destination);o.start(n);o.stop(n+t)},
  // เพลงเปิดตัวถ้วยยุโรป แต่งเอง: คอร์ดยาวใต้ทำนองแตร หยุดได้เมื่อข้ามฉาก
  anthem(){if(!this.on())return;this.hush();const a=this.ac,G=this.mus=a.createGain(),t0=a.currentTime+.15,b=.46;G.gain.value=1;G.connect(a.destination);
    const n=(f,at,len,v,type)=>{const o=a.createOscillator(),g=a.createGain(),s=t0+at*b,e=s+len*b;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.05);g.gain.setValueAtTime(v,Math.max(s+.06,e-.12));g.gain.linearRampToValueAtTime(.0001,e);o.connect(g).connect(G);o.start(s);o.stop(e+.02)},N=k=>220*2**(k/12);
    [[-2,2,5],[-5,2,7],[-7,0,5],[-5,-1,2],[-2,2,5],[3,7,10],[0,3,7],[-2,2,5]].forEach((c,i)=>c.forEach(k=>n(N(k),i*4,4,.022,'triangle')));
    [[5,0,3],[10,3,1],[9,4,2],[7,6,2],[5,8,3],[3,11,1],[2,12,4],[5,16,3],[10,19,1],[15,20,3],[14,23,1],[12,24,2],[9,26,2],[10,28,4]].forEach(([k,at,l])=>n(N(k+12),at,l*.95,.028,'square'))},
  hush(){const G=this.mus;this.mus=null;if(G){try{G.gain.setTargetAtTime(0,this.ac.currentTime,.08);setTimeout(()=>G.disconnect(),600)}catch(e){}}},
  kick(v){this.tone(150+v*3,.09,'triangle',.16,0,55)},whistle(n=1){for(let i=0;i<n;i++){this.tone(2100,.22,'square',.03,i*.3);this.tone(2240,.22,'square',.03,i*.3)}},
  goal(s=2.6){this.level(.3,.08);setTimeout(()=>this.level(.05,1.2),s*1e3);[523,659,784,1047].forEach((f,i)=>this.tone(f,.2,'square',.05,i*.11))},click(){this.tone(620,.05,'square',.03)},up(){[660,880].forEach((f,i)=>this.tone(f,.1,'square',.04,i*.08))}};
