// โหลดไฟล์เกมแบบไม่มีเบราว์เซอร์
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=(files,exp)=>{files=files.filter(f=>f!=='sprites.js');const ctx=vm.createContext({console,Math,Date,JSON,setTimeout,document:{}});vm.runInContext(files.flatMap(f=>f==='data.js'?[f,'cal.js','world.js','sprites.js','stars.js']:f==='career.js'?[f,'ucl.js','tour.js','eco.js','quest.js','news.js','paper.js','mgr.js']:[f]).map(f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8')).join('\n')+`\n;globalThis.X={${exp}}`,ctx);return ctx.X};
