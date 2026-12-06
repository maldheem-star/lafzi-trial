// «ما تركتِه» في شاشة نتيجة الاختبار التجريبي: بأسماء الأنواع فقط، وزرّ تقوية، وتسجيل الطلب — ٥ ديسمبر.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ FAIL ')+m);if(!c)fails++};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const rows=[];
const p=await b.newPage({viewport:{width:390,height:900}});
p.on('pageerror',e=>{console.log('  ✗ PAGEERROR '+e.message);fails++});
await p.route('**/rest/v1/**',r=>{try{const d=r.request().postData();if(d)rows.push(JSON.parse(d))}catch(e){};r.fulfill({status:201,contentType:'application/json',body:'[]'})});
await p.route('**/functions/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8931/index.html');await p.waitForFunction(()=>typeof startTrial==='function');
await p.evaluate(()=>localStorage.clear());

console.log('\n١) سلامة جدول الربط (من المصدر الحيّ)');
const v=await p.evaluate(()=>{const o={bad:[],n:0,total:0};
  TRIAL_EXAMS.forEach(e=>{o.total+=e.items.length;const m=TRIAL_FADE[e.id]||{};
    Object.keys(m).forEach(k=>{o.n++;if(!(+k>=1&&+k<=e.items.length)||!FADE_TOPICS.some(t=>t.key===m[k]))o.bad.push(e.id+':'+k+':'+m[k])})});
  o.grids=TRIAL_EXAMS.every(e=>e.items.every((it,i)=>!(it.fig&&/tr-grid/.test(it.fig)&&!it.q)||(TRIAL_FADE[e.id]||{})[i+1]==='analogy'));
  return o});
ok(v.bad.length===0,'كل مفتاحٍ رقمُ سؤالٍ صالح ونوعُه موجودٌ في FADE_TOPICS — '+v.bad);
ok(v.n>=30&&v.total===100,'المربوط من ١٠٠ (يُشتقّ من TRIAL_FADE) — '+v.n+'/'+v.total);
ok(v.grids,'كل سؤال شبكة (بلا نصّ) مربوطٌ بالتشبيه');

console.log('\n٢) تركُ أسئلةٍ مربوطة وغير مربوطة');
await p.evaluate(()=>{startTrial('t3')});
// ٣-س٤ (نسبة) ثم ٣-س١٥ (تشبيه) ثم ٣-س١٦ (تشبيه) تُترَك، وس٣ تُترَك (غير مربوط)، والباقي يُجاب بالموضع ١
const UN=await p.evaluate(()=>{const m=TRIAL_FADE.t3;for(let i=1;i<=25;i++)if(!m[i])return i});
await p.evaluate((UN)=>{for(let i=1;i<=25;i++){if([UN,4,15,16].indexOf(i)>=0)trialNext(true);else{trialPick(0);trialNext(false)}}},UN);
const html=await p.evaluate(()=>document.querySelector('.tr-skip')?document.querySelector('.tr-skip').innerText:'');
ok(/تركتِ ٤ أسئلة/.test(html),'تركتِ ٤ أسئلة — '+html.replace(/\s+/g,' ').slice(0,80));
ok(/النسبة بين الأجزاء/.test(html)&&/التشبيه اللفظي/.test(html),'يظهر اسما النوعين');
ok(/١ منها ليس لها تدريبٌ جاهز/.test(html),'والسؤال غير المربوط يُعدّ فقط');
const leak=await p.evaluate(()=>document.querySelector('.tr-skip').innerText);
ok(!/ذنب|منجم|٤٢ طالب|الصواب|✓|✗|صحيح|خطأ/.test(leak),'لا نصَّ سؤالٍ ولا إشارة صوابٍ في القائمة');
ok(await p.evaluate(()=>!/(صحيح|خاطئ|✅|❌)/.test(document.querySelector('#app,body').innerText.replace(/تدرّبي/g,''))),'وشاشة النتيجة بلا أيّ علامة صواب');

console.log('\n٣) الزرّ يبدأ التقوية ويُسجَّل');
await p.evaluate(()=>trialFadeGo('analogy'));
const st=await p.evaluate(()=>({mode:mode,topic:fadeTopic}));
ok(st.mode==='fade'&&st.topic==='analogy','فُتحت تقوية التشبيه — '+JSON.stringify(st));
await p.waitForTimeout(600);
const r=rows.flat().filter(x=>x&&x.qtype==='t3_skipfade');
ok(r.length===1&&r[0].domain==='trial'&&r[0].is_correct===null&&/analogy/.test(r[0].response)&&/١٥،١٦/.test(r[0].response),'صفٌّ واحد بالنوع والأسئلة — '+JSON.stringify(r[0]&&r[0].response));

console.log('\n٤) بلا ترك ⇒ لا قسم');
await p.evaluate(()=>{startTrial('t1');for(let i=1;i<=25;i++){trialPick(0);trialNext(false)}});
ok(await p.evaluate(()=>!document.querySelector('.tr-skip')),'لا مربّع إن لم تُترك أسئلة');

console.log('\n٥) ترك غير مربوطٍ فقط ⇒ عدٌّ بلا زرّ');
const UN1=await p.evaluate(()=>{for(let i=1;i<=25;i++)if(!TRIAL_FADE.t1[i])return i});
await p.evaluate((UN1)=>{startTrial('t1');for(let i=1;i<=25;i++){if(i===UN1)trialNext(true);else{trialPick(0);trialNext(false)}}},UN1);
const h2=await p.evaluate(()=>document.querySelector('.tr-skip').innerText);
ok(/تركتِ ١ سؤالاً/.test(h2)&&/ليس لها تدريب/.test(h2)&&!await p.evaluate(()=>!!document.querySelector('.tr-skip button')),'سؤالٌ واحد بلا زرّ — '+h2.replace(/\s+/g,' '));
await p.screenshot({path:process.env.SHOT||'/tmp/claude-0/s/671195324832/scratchpad/skip2.png'});
await b.close();console.log(fails?'\n✗ فشل '+fails:'\n✓ نجح');process.exit(fails?1:0)})();
