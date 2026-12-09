// «جمع الكسور وكتابتها» (٦ ديسمبر): إعادة حسابٍ مستقلّ بجدول الكلمات ⇐ كسور، من نصّ السؤال الحيّ.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ FAIL ')+m);if(!c)fails++};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:390,height:1000}});
p.on('pageerror',e=>{console.log('  ✗ PAGEERROR '+e.message);fails++});
await p.route('**/rest/v1/**',r=>r.fulfill({status:201,contentType:'application/json',body:'[]'}));
await p.route('**/functions/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8931/index.html');await p.waitForFunction(()=>typeof fadeMakeFracAdd==='function');
const r=await p.evaluate(()=>{
  const AR="٠١٢٣٤٥٦٧٨٩",num=t=>parseInt(t.replace(/[٠-٩]/g,d=>AR.indexOf(d)),10);
  const W={"نصف":2,"ثلث":3,"ربع":4,"خمس":5,"سدس":6,"ثمن":8,"عشر":10};          // جدولٌ مستقلّ عن FR_WORDS
  const g=(a,b)=>b?g(b,a%b):a;
  const o={n:700,bad:0,dup:0,bugIn:0,exam:0,steps:0,words:0};
  for(let i=0;i<700;i++){
    const q=fadeMakeFracAdd();
    const found=Object.keys(W).filter(w=>new RegExp("(^|\\s|و)"+w+"(\\s|$)").test(q.q.replace(/[،.]/g," ")));
    // الكلمتان بترتيب ورودهما
    const order=Object.keys(W).map(w=>[w,q.q.search(new RegExp("(^|\\s|و)"+w+"(\\s|$)"))]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    if(order.length!==2)o.words++;
    const d1=W[order[0]],d2=W[order[1]],L=d1*d2/g(d1,d2),S=L/d1+L/d2;
    const n=S,gg=g(n,L),exp=toAr(n/gg)+"/"+toAr(L/gg);
    if(q.opts[q.ai]!==exp)o.bad++;
    const vs=q.opts.map(t=>{const m=t.split("/").map(num);return m[0]/m[1]});
    if(new Set(vs.map(v=>v.toFixed(6))).size!==4||q.opts.length!==4)o.dup++;
    const bug=toAr(2/g(2,d1+d2))+"/"+toAr((d1+d2)/g(2,d1+d2));
    if(q.opts.indexOf(bug)>=0)o.bugIn++;
    if(/المتبقّي/.test(q.q)||d1===d2)o.exam++;
    if(!q.steps||q.steps.length<3||!q.ruleTxt||!/١\/|=/.test(q.steps[0]))o.steps++;
  }
  return o});
console.log('\n١) إعادة الحساب المستقلّ من نصّ السؤال');
ok(r.words===0,'كل سؤالٍ فيه كلمتا كسر — '+r.words);
ok(r.bad===0,'٧٠٠ سؤالٍ: الجواب = إعادة الحساب بتوحيد المقام — '+r.bad);
ok(r.dup===0,'الخيارات الأربعة مختلفة القيمة لا النصّ فقط — '+r.dup);
ok(r.bugIn===700,'«جمع البسطين والمقامين» حاضرٌ مموّهاً في كل سؤال — '+r.bugIn+'/700');
ok(r.exam===0,'جمعٌ فقط بمقامين مختلفين: لا «متبقّي» ولا مقامان متساويان — '+r.exam);
ok(r.steps===0,'خطوة تحويل الكلمة ⇐ كسر هي الأولى دائماً');
console.log('\n٢) التسجيل والربط');
const s=await p.evaluate(()=>({t:FADE_TOPICS.some(x=>x.key==='fracadd'),terms:!!FADE_TERMS.fracadd,clip:typeof CLIP_MAKERS.fracadd==='function',disp:(fadeTopic='fracadd',fadeMakeQuestion().kind),m:TRIAL_FADE.t1[1]}));
ok(s.t&&s.terms&&s.clip&&s.disp==='fracadd','مسجَّل في FADE_TOPICS وFADE_TERMS وCLIP_MAKERS ومُوزَّع');
ok(s.m==='fracadd','١-س١ مربوط به');

console.log('\n٣) المضاعف المشترك الأصغر وصفّ المضاعفات');
const l=await p.evaluate(()=>{
  const AR="٠١٢٣٤٥٦٧٨٩",nums=t=>(String(t).replace(/<[^>]+>/g," ").match(/[٠-٩]+/g)||[]).map(x=>parseInt(x.replace(/[٠-٩]/g,d=>AR.indexOf(d)),10));
  const o={bad:0,dup:0,rows:0,n:600};
  for(let i=0;i<600;i++){const q=fadeMakeLcm(),n=nums(q.q).filter(x=>x>1||/١\//.test(q.q)),[a,b]=[...nums(q.q)].filter(x=>x!==1);
    let e=0;for(let k=1;k<5000;k++)if(k%a===0&&k%b===0){e=k;break}
    if(q.ans!==e)o.bad++;const all=[q.ans].concat(q.distractors);if(new Set(all).size!==4||all.some(x=>!(x>0)))o.dup++;
    // الصفّان: كل خانةٍ مضاعفٌ حقيقي وتنتهي بالمشترك
    const rows=q.steps[0].split("<br>").slice(1).map(r=>nums(r.replace(/^[^:]*:/,"")));
    if(rows.length!==2||rows.some((r,ri)=>!r.length||r[r.length-1]!==q.ans||r.some((m,k)=>m!==r[0]*(k+1))))o.rows++}
  // مضاعفات في خطوات جمع الكسور: كل صفٍّ يبدأ بالمقام وينتهي بالمقام الموحَّد
  o.f=0;for(let i=0;i<300;i++){const q=fadeMakeFracAdd(),st=q.steps[1].split("<br>"),r1=nums(st[1].replace(/^[^:]*:/,"")),r2=nums(st[2].replace(/^[^:]*:/,""));
    if(r1[r1.length-1]!==r2[r2.length-1]||r1.some((m,k)=>m!==r1[0]*(k+1))||r2.some((m,k)=>m!==r2[0]*(k+1)))o.f++}
  return o});
ok(l.bad===0,'٦٠٠ سؤال: الجواب أصغر عددٍ يقبل القسمة عليهما (بحثٌ مباشر) — '+l.bad);
ok(l.dup===0,'والخيارات أربعةٌ مختلفة');
ok(l.rows===0,'صفّا المضاعفات صحيحان وينتهيان بالمشترك — '+l.rows);
ok(l.f===0,'وخطوة توحيد المقام في جمع الكسور تعرض صفّي مضاعفات صحيحين — '+l.f);
const s2=await p.evaluate(()=>({t:FADE_TOPICS.some(x=>x.key==='lcm'),k:(fadeTopic='lcm',fadeMakeQuestion().kind)}));
ok(s2.t&&s2.k==='lcm','موضوع lcm مسجَّل ومُوزَّع');

console.log('\n٤) الواحد ناقص كسر');
const o2=await p.evaluate(()=>{
  const AR="٠١٢٣٤٥٦٧٨٩",num=t=>parseInt(t.replace(/[٠-٩]/g,d=>AR.indexOf(d)),10),g=(a,b)=>b?g(b,a%b):a;
  const o={bad:0,dup:0,bar:0,step:0,kinds:{w:0,e:0},n:600};
  for(let i=0;i<600;i++){const q=fadeMakeOneMinus(),plain=q.q.replace(/<svg[\s\S]*?<\/svg>/g,"[bar]").replace(/<[^>]+>/g," ");
    const m=plain.match(/([٠-٩]+)\/([٠-٩]+)/),n=num(m[1]),d=num(m[2]);o.kinds[/ناتج/.test(plain)?"e":"w"]++;
    const r=d-n,gg=g(r,d),exp=toAr(r/gg)+"/"+toAr(d/gg);if(q.opts[q.ai]!==exp)o.bad++;
    const vs=q.opts.map(t=>{const x=t.split("/").map(num);return x[0]/x[1]});if(new Set(vs.map(v=>v.toFixed(6))).size!==4)o.dup++;
    const cells=(q.q.match(/<rect /g)||[]).length,shaded=(q.q.match(/fill="#C4B5FD"/g)||[]).length;
    if(cells!==d||shaded!==n)o.bar++;
    if(q.steps[0].indexOf("١ = "+toAr(d)+"/"+toAr(d))<0)o.step++}
  return o});
ok(o2.bad===0,'٦٠٠ سؤال: الجواب = (د−ن)/د مختصَراً — '+o2.bad);
ok(o2.dup===0,'والخيارات مختلفة القيمة');
ok(o2.bar===0,'الشريط: عدد الخانات = المقام والمظلّل = البسط');
ok(o2.step===0&&o2.kinds.w>100&&o2.kinds.e>100,'الخطوة الأولى «١ = د/د» دائماً والنوعان يظهران — '+JSON.stringify(o2.kinds));

// الشرح بعد الإجابة: الحلّ كاملاً (الكسران الأصليان + الناتج)، لا آخر خطوةٍ وحدها
const o4=await p.evaluate(()=>{let bad=0,n=0;for(const t of ["fracadd","onemin"])for(let i=0;i<300;i++){fadeTopic=t;const q=fadeMakeQuestion();n++;
  const txt=q.why.replace(/<[^>]+>/g," ");if(!q.why||txt.indexOf(q.opts[q.ai])<0||txt.indexOf("=")<0)bad++;
  if(t==="fracadd"&&!/١\/[٠-٩]+ \+ ١\/[٠-٩]+/.test(txt))bad++}
  // ويصل فعلاً إلى الشاشة
  fadeTopic="fracadd";mode="fade";fadeStage=2;fadeCur=fadeMakeQuestion();fadePrep();fadeLocked=true;fadePicked=fadeCur.ai;render();
  const shown=document.querySelector(".why")?document.querySelector(".why").textContent:"";
  return {bad,n,shown:/الحلّ كاملاً/.test(shown)}});
ok(o4.bad===0,'الشرح الكامل (why) يحوي الكسرين والناتج — '+JSON.stringify(o4));
ok(o4.shown,'ويظهر على الشاشة بعد الإجابة');

// المطلوب مُبرَز دائماً (متبقّي أو مجموع) — وهو أكثر خطأ مسجَّل لها
const o5=await p.evaluate(()=>{let n=0,bad=0;for(let i=0;i<300;i++){const q=fadeMakeFracAdd();n++;
  const m=q.q.match(/<b style="background:#FEF3C7[^>]*>([^<]+)<\/b>/g)||[];if(!m.length)bad++;
  if(/كعكة/.test(q.q)&&!/في اليوم كلّه<\/b>/.test(q.q))bad++}return {n,bad}});
ok(o5.bad===0,'المطلوب (في اليوم كلّه) مُبرَز في كل سؤال — '+JSON.stringify(o5));

// خطوة التحويل: «ل ÷ د = ك» ثم الضرب في البسط والمقام معاً، ولا سطرَ بلا فائدة «١/٤ = ١/٤»، والشريط حاضر
const o6=await p.evaluate(()=>{let n=0,bad=0,noop=0,svg=0;const AR="٠١٢٣٤٥٦٧٨٩",num=t=>parseInt(t.replace(/[٠-٩]/g,d=>AR.indexOf(d)),10);
  for(let i=0;i<500;i++){const q=fadeMakeFracAdd();n++;const st=q.steps[2];
    if(!/نضرب البسط والمقام في العدد نفسه/.test(st))bad++;
    if(/١\/([٠-٩]+) = ١\/\1(?![٠-٩])/.test(st.replace(/<[^>]+>/g," ")))noop++;
    // كل «نقسم ل على د فيكون ك» حسابٌ صحيح
    (st.replace(/<[^>]+>/g," ").match(/نقسم ([٠-٩]+) على ([٠-٩]+) فيكون ([٠-٩]+)/g)||[]).forEach(m=>{const x=m.match(/نقسم ([٠-٩]+) على ([٠-٩]+) فيكون ([٠-٩]+)/);if(num(x[1])!==num(x[2])*num(x[3]))bad++});
    if(/<svg/.test(st))svg++}
  return {n,bad,noop,svg}});
ok(o6.bad===0&&o6.noop===0,'خطوة التحويل مشروحة وصحيحة بلا سطرٍ زائد — '+JSON.stringify(o6));
ok(o6.svg===o6.n,'شريط المساواة حاضر في كل سؤال');

// الطريقة الثانية (الفراشة): آخر خطوة، أرقامها صحيحة ونتيجتها المختصَرة = الجواب نفسه، والطريقة المعيارية باقية قبلها
const o7=await p.evaluate(()=>{let n=0,bad=0,std=0;const AR="٠١٢٣٤٥٦٧٨٩",num=t=>parseInt(t.replace(/[٠-٩]/g,d=>AR.indexOf(d)),10),g=(a,b)=>b?g(b,a%b):a;
  for(let i=0;i<500;i++){const q=fadeMakeFracAdd();n++;const last=q.steps[q.steps.length-1];
    if(!/الفراشة/.test(last)){bad++;continue}
    if(!/نضرب البسط والمقام في العدد نفسه/.test(q.steps[2])||!/نجمع <b>البسطين فقط/.test(q.steps[3]))std++;
    const txt=last.replace(/<[^>]+>/g," "),m=txt.match(/الناتج: ([٠-٩]+)\/([٠-٩]+)/);
    // المقامان من نصّ السؤال عبر خطوة الكلمات
    const d=q.steps[0].replace(/<[^>]+>/g," ").match(/١\/([٠-٩]+)/g).map(x=>num(x.slice(2)));
    const N=d[0]+d[1],P=d[0]*d[1];if(!m||num(m[1])!==N||num(m[2])!==P)bad++;
    const gg=g(N,P),red=AR[0]&&(N/gg>9?String(N/gg).replace(/\d/g,c=>AR[c]):AR[N/gg])+"/"+String(P/gg).replace(/\d/g,c=>AR[c]);
    if(red!==q.opts[q.ai])bad++}
  return {n,bad,std}});
ok(o7.bad===0&&o7.std===0,'الفراشة: الأرقام صحيحة والناتج المختصَر = الجواب، والطريقة المعيارية سابقةٌ لها — '+JSON.stringify(o7));

await b.close();console.log(fails?'\n✗ فشل '+fails:'\n✓ نجح');process.exit(fails?1:0)})();
