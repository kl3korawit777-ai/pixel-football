// โหลดไฟล์เกมแบบไม่มีเบราว์เซอร์
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=(files,exp)=>{const ctx=vm.createContext({console,Math,Date,JSON,setTimeout,document:{}});vm.runInContext(files.flatMap(f=>f==='data.js'?[f,'cal.js','world.js']:f==='career.js'?[f,'ucl.js','eco.js','quest.js','news.js','paper.js','mgr.js']:[f]).map(f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8')).join('\n')+`\n;globalThis.X={${exp}}`,ctx);return ctx.X};
