// «النرد المتدحرج» و«أعداد المثلثات» (٥ ديسمبر): النرد يُتحقَّق منه بمحاكاةٍ ثلاثية الأبعاد مستقلّة (مصفوفات دوران)
// لا بإعادة كتابة القاعدة نفسها؛ والمثلثات بإعادة الحساب من أعداد الشكل المرسوم نفسه.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ FAIL ')+m);if(!c)fails++};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:390,height:1000}});
p.on('pageerror',e=>{console.log('  ✗ PAGEERROR '+e.message);fails++});
await p.route('**/rest/v1/**',r=>r.fulfill({status:201,contentType:'application/json',body:'[]'}));
await p.route('**/functions/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8931/index.html');await p.waitForFunction(()=>typeof fadeMakeDice==='function');
const r=await p.evaluate(()=>{
  const AR="٠١٢٣٤٥٦٧٨٩",num=x=>parseInt(String(x).replace(/[٠-٩]/g,d=>AR.indexOf(d)),10);
  // نموذج نردٍ ثلاثيّ الأبعاد: محاور x(يسار) y(أعلى) z(يمين)؛ قيمة كل وجه في ±المحور، والمتقابلان ٧
  const mk=f=>({"+y":f[0],"-y":7-f[0],"+x":f[1],"-x":7-f[1],"+z":f[2],"-z":7-f[2]});
  const view=d=>[d["+y"],d["+x"],d["+z"]];
  // تدوير ٩٠° حول المحور z: (+y→+x, +x→-y, -y→-x, -x→+y)
  const rotZ=d=>({"+x":d["+y"],"-y":d["+x"],"-x":d["-y"],"+y":d["-x"],"+z":d["+z"],"-z":d["-z"]});
  const o={dBad:0,dRev:0,dOpts:0,n:600,tBad:0,tN:600,tRules:{},exam:0,tOpt:0};
  for(let i=0;i<600;i++){
    const q=fadeMakeDice();let d=mk(q.frames[0]);
    for(let k=1;k<4;k++){d=rotZ(d);const v=view(d);if(v.join()!==q.frames[k].join())o.dBad++}
    const T=a=>`أعلى ${toAr(a[0])}، يسار ${toAr(a[1])}، يمين ${toAr(a[2])}`;
    if(q.opts[q.ai]!==T(q.frames[3])||new Set(q.opts).size!==4)o.dOpts++;
    if(q.frames[0].join()==="2,3,1")o.exam++;
    if(!/<svg/.test(q.svg)||!q.steps.length||!q.ruleTxt)o.dRev++;
  }
  for(let i=0;i<600;i++){
    const q=fadeMakeNumTri(),sv=q.svg;
    // نقرأ أعداد المثلثات من الرسم نفسه: ٣ مثلثات × (٣ دوائر + وسط)
    const txt=[...sv.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
    // الترتيب في الرسم: لكل مثلث: رأس، يسار، يمين، وسط
    const tri=k=>({t:num(txt[4*k]),l:num(txt[4*k+1]),r:num(txt[4*k+2]),m:txt[4*k+3]});
    const a=tri(0),bb=tri(1),c=tri(2);   // الأول (يمين) والثاني ثم المجهول
    const rs=[(x)=>(x.l+x.r)/x.t,(x)=>x.l+x.r-x.t,(x)=>x.l*x.r/x.t];
    const fit=rs.filter(f=>f(a)===num(a.m)&&f(bb)===num(bb.m));
    o.tRules[fit.length]=(o.tRules[fit.length]|0)+1;
    if(fit.length!==1||fit[0](c)!==q.ans||c.m!=="؟")o.tBad++;
    const all=[q.ans].concat(q.distractors);if(new Set(all).size!==4||all.some(x=>!(x>0)||!Number.isInteger(x)))o.tOpt++;
    if(a.t===4&&a.l===10&&a.r===10)o.exam++;
  }
  return o});
console.log('\n١) النرد: محاكاة ثلاثية الأبعاد مستقلّة');
ok(r.dBad===0,'٦٠٠ سؤالٍ × ٣ خطواتٍ تطابق دورانَ نموذج النرد — '+r.dBad);
ok(r.dOpts===0,'والجواب بين خيارات مختلفة الأربعة');
ok(r.dRev===0,'ولكل سؤالٍ رسمٌ وخطواتٌ وقاعدة');
console.log('\n٢) المثلثات');
ok(r.tBad===0&&JSON.stringify(r.tRules)==='{"1":600}','٦٠٠ سؤالٍ: قاعدةٌ واحدة تنطبق على المثالين وتعطي الجواب — '+r.tBad+' '+JSON.stringify(r.tRules));
ok(r.tOpt===0,'والخيارات أعدادٌ صحيحة موجبة مختلفة');
ok(r.exam===0,'لا بدايةَ اختبارٍ مكرَّرة');
console.log('\n٣) العرض والربط');
const s=await p.evaluate(()=>({m:JSON.stringify([TRIAL_FADE.t4[2],TRIAL_FADE.t4[6]]),topics:["dice","numtri"].every(k=>FADE_TOPICS.some(t=>t.key===k)&&CLIP_MAKERS[k]&&FADE_TERMS[k]),t3_25:TRIAL_FADE.t3[25]===undefined}));
ok(s.m==='["numtri","dice"]'&&s.topics,'٤-س٢ و٤-س٦ مربوطان والنوعان مسجَّلان — '+s.m);
ok(s.t3_25,'٣-س٢٥ (العجلة) غير مربوط عمداً');
for(const k of["dice","numtri"]){
  await p.evaluate(k=>startFade(k),k);await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/<svg|svg/.test(document.body.innerHTML)&&!!document.querySelector('svg')),k+': الرسم يظهر في وضع التقوية');
}
await b.close();console.log(fails?'\n✗ فشل '+fails:'\n✓ نجح');process.exit(fails?1:0)})();
