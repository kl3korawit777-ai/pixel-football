const X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams,teamOvr');
const T=X.baseTeams(),run=(a,b,n)=>{const s={g:[0,0],w:[0,0,0],sh:0,on:0,fo:0,co:0,log:{},pa:0,pc:0,pos:0,rate:[0,0],stuck:0,sv:0,tk:0};const t0=Date.now();
 for(let i=0;i<n;i++){const m=new X.Match({teams:[T[a],T[b]],mins:6});const R0=m.restart;m.restart=function(t,...a){s.log['r_'+t]=(s.log['r_'+t]||0)+1/n;return R0.call(this,t,...a)};m.runOut();if(!m.over)s.stuck++;const[x,y]=m.score;s.g[0]+=x/n;s.g[1]+=y/n;s.w[x>y?0:x<y?2:1]++;for(const q of m.stat){s.sh+=q.sh/n;s.on+=q.on/n;s.fo+=q.fo/n;s.co+=q.co/n}m.log.forEach(l=>s.log[l.k]=(s.log[l.k]||0)+1/n);m.all.forEach(p=>{s.pa+=p.s.pa/n;s.pc+=p.s.pc/n;s.sv+=p.s.sv/n;s.tk+=p.s.tk/n;if(p.s.rate>s.rate[1])s.rate[1]=p.s.rate})}
 console.log(X.teamOvr(T[a]),'v',X.teamOvr(T[b]),JSON.stringify(s,(k,v)=>typeof v==='number'?+v.toFixed(2):v),((Date.now()-t0)/n)+'ms')};
const[a,b,n]=process.argv.slice(2).map(Number);run(a,b,n);
