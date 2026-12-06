// أسماء الأخطاء في سجلّ التقوية: كل مموّهٍ في fracadd/lcm/onemin له اسم، والصواب بلا اسم
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:8931/index.html');
const r=await p.evaluate(()=>{const out={};
 for(const t of ["fracadd","lcm","onemin"]){let n=0,unnamed=0,namedRight=0;
  for(let i=0;i<400;i++){fadeTopic=t;const c=fadeMakeQuestion();fadeCur=c;fadeStage=2;fadePrep();
   c.opts.forEach((o,j)=>{const nm=c.bugNames[String(o)];if(j===c.ai){if(nm)namedRight++}else{n++;if(!nm)unnamed++}})}
  out[t]={n,unnamed,namedRight}}
 return out});
console.log(JSON.stringify(r));let ok=true;
for(const t in r){if(r[t].unnamed||r[t].namedRight||!r[t].n){ok=false}}
console.log(ok?'ok':'not ok');await b.close();process.exit(ok?0:1)})();
