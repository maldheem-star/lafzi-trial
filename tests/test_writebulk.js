// الكتابة: `insertText` العادي بدفعةٍ فوق حدّ الكلمة لا يُحتسب — ٢٨ نوفمبر.
// الحالة الحيّة (هيا ٢٨ نوفمبر): خمس إجاباتٍ بـ`insertText` وحده ودفعاتٌ ٧٣ و٥٠ و٣٦ و٧٩ و٥٤، لصق:٠ وإملاء:٠،
// وأقصى ما كتبته قبلها بالمفاتيح ١٢ محرفاً. والحدّ `WRITE_REPLACE_MAX` (٢٥) قائمٌ أصلاً — لا حدّ جديد.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ FAIL ')+m);if(!c)fails++};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const rows=[];
const ctx=await b.newContext({viewport:{width:420,height:900}});const p=await ctx.newPage();
p.on('pageerror',e=>{console.log('  ✗ PAGEERROR '+e.message);fails++});
await p.route('**/rest/v1/**',r=>{const d=r.request().postData()||'';if(r.request().method()==='POST'&&d)rows.push(d);r.fulfill({status:200,contentType:'application/json',body:'[]'})});
await p.route('**/functions/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"ok":false}'}));
await p.goto('http://127.0.0.1:8931/index.html');
await p.waitForFunction(()=>typeof writeLive==='function'&&typeof writeSubmit==='function');await p.waitForTimeout(250);
const one=async(text,steps)=>p.evaluate(async a=>{
  startWrite();await new Promise(r=>setTimeout(r,120));
  const free=(writeBankFor(profileOf().level)||[]).filter(x=>x.type!=="combine");
  writeItems=[free[0]];writeIdx=0;writeSubmitted=false;writeFix=[];writeFixFail="";writeTyped="";writeCount=0;writeCopy=false;writeBurstReset("");render();
  await new Promise(r=>setTimeout(r,80));
  const el=document.getElementById('writeIn');
  if(a.steps){let cur="";for(const ch of a.t){cur+=ch;el.value=cur;writeLive({inputType:'insertText'})}}   // حرفاً بحرف
  else{el.value=a.t;writeLive({inputType:'insertText'})}                                                    // دفعةً واحدة
  const bulk=writeBulk,burst=writeMaxBurst;
  await writeSubmit();
  return{bulk,burst,screen:document.getElementById('app').textContent};
},{t:text,steps});
const S='Haya scored a goal in Riyadh and Hasan missed the penalty at the end of the game';
console.log('\n١) نصٌّ كامل بحدثٍ واحد (٧٣+ محرفاً)');
rows.length=0;
const a=await one(S,false);
ok(a.bulk&&a.burst>25,`رُفعت علامة الدفعة الكبيرة (${a.burst} محرفاً)`);
await p.waitForTimeout(300);
const rw=rows.filter(x=>/"domain":"write"/.test(x)&&!/"qtype":"fix"/.test(x))[0]||'';
ok(/"is_correct":false/.test(rw),'ولم يُحتسب صواباً');
ok(/دفعةكبيرة:1/.test(rw)&&/لصق:0/.test(rw)&&/إملاء:0/.test(rw),'والسطر يقول «دفعةكبيرة:1» ولا يدّعي لصقاً ولا إملاء');
ok(/دخل دفعةً واحدة/.test(a.screen),'والشاشة تقول السبب');
ok(rows.some(x=>/write_dictated/.test(x)&&/إدخال دفعةً واحدة/.test(x)),'وسُجّل سببُ الإسقاط في `gen` ولم تدخل تصحيحاتُه بنك الأخطاء');
console.log('\n٢) الكتابة بالأصابع حرفاً بحرف لا تُمسّ');
rows.length=0;
const c=await one(S,true);
ok(!c.bulk&&c.burst===1,`دفعةٌ ${c.burst} — لا علامة`);
await p.waitForTimeout(300);
const rc=rows.filter(x=>/"domain":"write"/.test(x)&&!/"qtype":"fix"/.test(x))[0]||'';
ok(/"is_correct":true/.test(rc)&&/دفعةكبيرة:0/.test(rc),'والدرجة كما كانت — الطول يكفي للكتابة الحرّة');
console.log('\n٣) الحدّ هو حدّ الكلمة القائم');
const lim=await p.evaluate(()=>{
  const el=document.getElementById('writeIn');const t=(n)=>{if(el)el.value='';writeBurstReset('');if(el)el.value='x'.repeat(n);writeLive({inputType:'insertText'});return writeBulk};
  return{atMax:t(WRITE_REPLACE_MAX),over:t(WRITE_REPLACE_MAX+1),word:t(10),max:WRITE_REPLACE_MAX}});
ok(lim.max===25&&!lim.atMax&&lim.over&&!lim.word,`٢٥ محرفاً لا، ٢٦ نعم، وكلمةٌ بعشرة لا (الحدّ ${lim.max})`);
await b.close();console.log(fails?'=== '+fails+' فشل ===':'=== كل الاختبارات نجحت ===');process.exit(fails?1:0);
})();
