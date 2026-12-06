// خمسة أنواع تقوية حسابية جديدة (٥ ديسمبر): إعادة حسابٍ مستقلّ لكل توليد، وتفرّد الخيارات، وحارس أرقام الاختبار،
// وربطها بأسئلة اختبار موهبة التجريبي. الأرقام تُستخرج من نصّ السؤال الحيّ لا من حقول المولِّد.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ FAIL ')+m);if(!c)fails++};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:390,height:1000}});
p.on('pageerror',e=>{console.log('  ✗ PAGEERROR '+e.message);fails++});
await p.route('**/rest/v1/**',r=>r.fulfill({status:201,contentType:'application/json',body:'[]'}));
await p.route('**/functions/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8931/index.html');await p.waitForFunction(()=>typeof fadeMakeWorkDays==='function');
const r=await p.evaluate(()=>{
  const AR="٠١٢٣٤٥٦٧٨٩",num=x=>parseFloat(x.replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace("٫","."));
  const nums=t=>(String(t).replace(/<[^>]+>/g," ").replace(/٫/g,".").match(/[٠-٩]+(?:\.[٠-٩]+)?/g)||[]).map(num);
  const o={bad:{},n:{},exam:0,kinds:{},steps:0};
  const chk=(k,f,N)=>{o.bad[k]=0;o.n[k]=N;for(let i=0;i<N;i++){const q=f(),n=nums(q.q),all=[q.ans].concat(q.distractors);
    let exp;
    if(k==="decdiv"){const[A,B]=[n[0],n[1]];exp=Math.floor(Math.round(A*100)/Math.round(B*100));if(Math.round(A*100)===225&&Math.round(B*100)===30)o.exam++}
    if(k==="consec"){ if(/ما أصغر/.test(q.q)){const S=n[0],c=/خمسة/.test(q.q)?5:3;exp=(S-c*(c-1)/2)/c}else{exp=n[0]-9;if(n[0]===324)o.exam++}}
    if(k==="altseq"){const t=nums(q.q);const ev=[t[1],t[3],t[5]],od=[t[0],t[2],t[4],t[6]];const dd=od[1]-od[0],m=ev[1]/ev[0];exp=ev[2]*m;
      if(od[1]-od[0]!==od[2]-od[1]||od[3]-od[2]!==dd||ev[2]/ev[1]!==m)o.bad[k]++}
    if(k==="cubefit"){const[a,bb,c,e]=n;exp=Math.floor(a/e)*Math.floor(bb/e)*Math.floor(c/e)}
    if(q.ans!==exp||!Number.isInteger(exp))o.bad[k]++;
    if(new Set(all).size!==4||all.some(x=>!(x>0)))o.bad[k]++;
    if(!q.steps||q.steps.length<2||!q.ruleTxt)o.steps++;
  }};
  ["decdiv","consec","altseq","cubefit"].forEach(k=>chk(k,{decdiv:fadeMakeDecDiv,consec:fadeMakeConsec,altseq:fadeMakeAltSeq,cubefit:fadeMakeCubeFit}[k],600));
  // workdays: إعادة حساب بالتناسب لكل نوع
  o.wBad=0;o.wKinds={};
  for(let i=0;i<800;i++){const q=fadeMakeWorkDays(),n=nums(q.q),all=[q.ans].concat(q.distractors);let exp,kd;
    if(/^يستطيع/.test(q.q)){kd="invW";exp=n[0]*n[1]/n[2]}
    else if(/^يُنجز/.test(q.q)){kd="invD";exp=n[0]*n[1]/n[2]}
    else if(/^يحتاج/.test(q.q)){kd="comp";const[W1,D1,P1,P2,D2]=n;exp=P2/(P1/(W1*D1))/D2}
    else{kd="compD";const[W1,P1,D1,W2,P2]=n;exp=P2/(P1/(W1*D1))/W2}
    o.wKinds[kd]=(o.wKinds[kd]|0)+1;
    if(q.ans!==exp||!Number.isInteger(exp)||new Set(all).size!==4||all.some(x=>!(x>0)))o.wBad++;
    if(kd==="invW"&&n[0]===4&&n[1]===18&&n[2]===12)o.exam++;
    if(kd==="comp"&&n[0]===4&&n[1]===5&&n[2]===100)o.exam++}
  return o});
console.log('\n١) إعادة الحساب المستقلّ');
for(const k of ["decdiv","consec","altseq","cubefit"])ok(r.bad[k]===0,k+': ٦٠٠ توليدٍ بلا خطأ — '+r.bad[k]);
ok(r.wBad===0,'workdays: ٨٠٠ توليد بلا خطأ — '+r.wBad+' '+JSON.stringify(r.wKinds));
ok(Object.keys(r.wKinds).length===4,'والأنواع الأربعة كلّها تظهر');
ok(r.exam===0,'لا يُولَّد سؤالٌ بأرقام الاختبار نفسها — '+r.exam);
ok(r.steps===0,'كل سؤالٍ بخطواتٍ وقاعدة');
console.log('\n٢) التسجيل والربط');
const s=await p.evaluate(()=>{const keys=["workdays","decdiv","consec","altseq","cubefit"];
  return {topics:keys.every(k=>FADE_TOPICS.some(t=>t.key===k)),terms:keys.every(k=>FADE_TERMS[k]&&FADE_TERMS[k].length),clips:keys.every(k=>typeof CLIP_MAKERS[k]==='function'),
   disp:keys.every(k=>{fadeTopic=k;const q=fadeMakeQuestion();return q.kind===k}),
   map:JSON.stringify([TRIAL_FADE.t1[2],TRIAL_FADE.t2[2],TRIAL_FADE.t3[3],TRIAL_FADE.t3[9],TRIAL_FADE.t4[1],TRIAL_FADE.t4[4],TRIAL_FADE.t4[10],TRIAL_FADE.t4[19]]),
   n:TRIAL_EXAMS.reduce((n,e)=>n+Object.keys(TRIAL_FADE[e.id]).length,0)}});
ok(s.topics&&s.terms&&s.clips&&s.disp,'مسجَّلة في FADE_TOPICS وFADE_TERMS وCLIP_MAKERS ومُوزَّعة');
ok(s.map==='["consec","workdays","decdiv","workdays","workdays","cubefit","consec","altseq"]','وأسئلة الاختبار ربطُها — '+s.map);
ok(s.n>=40,'مربوطٌ من الاختبار لا يقلّ عن ٤٠ (العدد يزيد بإضافة أنواع، فلا يُكتب مطابقاً) — '+s.n);
await b.close();console.log(fails?'\n✗ فشل '+fails:'\n✓ نجح');process.exit(fails?1:0)})();
