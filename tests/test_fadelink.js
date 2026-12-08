// ?fade=<مفتاح> يفتح التقوية على الموضوع؛ مفتاحٌ مجهول يترك الرئيسية؛ ومع ?p= لا تعارض
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let fails=0;
const chk=(n,c)=>{console.log((c?'ok':'not ok')+' - '+n);if(!c)fails++};
async function open(q){const p=await b.newPage();await p.goto('http://127.0.0.1:8931/index.html'+q);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>({mode,fadeTopic,stage:fadeStage,keys:FADE_TOPICS.map(t=>t.key)}));await p.close();return r}
const a=await open('?fade=fracadd');chk('fracadd يفتح fade',a.mode==='fade'&&a.fadeTopic==='fracadd'&&a.stage===1);
for(const k of ['lcm','onemin','analogy']){const r=await open('?fade='+k);chk(k,r.mode==='fade'&&r.fadeTopic===k)}
const u=await open('?fade=nonsense');chk('مفتاح مجهول يُتجاهل',u.mode!=='fade');
const n=await open('');chk('بلا معامل: لا fade',n.mode!=='fade');
const m=await open('?p=mohammed&fade=fracadd');chk('مع ?p=',m.mode==='fade'&&m.fadeTopic==='fracadd');
await b.close();process.exit(fails?1:0)})();
