// قسم «اختبار موهبة تجريبي» — الاختبار الرابع (٢٥ سؤالاً من كتاب، المفتاح من صفحة حلوله) — ٢٨ نوفمبر.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ FAIL ')+m);if(!c)fails++};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:390,height:900}});const rows=[];
p.on('pageerror',e=>{console.log('  ✗ PAGEERROR '+e.message);fails++});
await p.route('**/rest/v1/**',r=>{try{const d=r.request().postData();if(d)rows.push(JSON.parse(d))}catch(e){};r.fulfill({status:201,contentType:'application/json',body:'[]'})});
await p.route('**/functions/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8931/index.html');await p.waitForFunction(()=>typeof startTrial==='function');
await p.evaluate(()=>localStorage.clear());
console.log('\n١) البنية والمفتاح');
const s=await p.evaluate(()=>{const ex=TRIAL_EXAMS.filter(e=>e.id==='t4')[0],it=ex.items,AR="٠١٢٣٤٥٦٧٨٩",num=t=>parseFloat(trialPlain(t).replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace("٫","."));
  const k=i=>it[i-1].c[it[i-1].a],G=TR4_GRAPH,yi=y=>G.years.indexOf(y);
  const r={has:!!ex,n:it.length,four:it.every(x=>x.c.length===4),figs:it.map((x,i)=>x.fig?i+1:0).filter(Boolean),key:it.map(x=>x.a),unsure:it.filter(x=>x.unsure).length};
  // أسئلة أُعيد حسابها من نصّها
  r.q1=num(k(1))===270/(6*(100/(4*5)));
  r.q2=num(k(2))===(7+7)/7&&(10+10)/4===5&&(6+6)/1===12;
  r.q3=Math.abs(0.3+0.4+0.1-0.8)<1e-9&&trialPlain(k(3))==="٨٠٪";
  r.q4=num(k(4))===Math.floor(12/3)*Math.floor(8/3)*Math.floor(6/3);
  r.q5=num(k(5))===100*0.9*0.8;
  // س٧: ٥ صفوف من ١٠ مكعبات في خطٍّ (عرضٌ واحد): ٣ أوجه فقط = أعلى الصفّ الأعلى بلا الطرفين (٨) + طرفا الصفوف الأربعة الأولى (٨)
  r.q7=num(k(7))===8+4*2;
  r.q9=trialPlain(k(9))==="وزن زينة أكبر من وزن فلة.";
  r.q10=(()=>{for(let x=1;x<18;x++)if(x+(x+1)+(x+2)===18)return num(k(10))===x})();
  const diff=y=>G.non[yi(y)]-G.users[yi(y)];
  r.q11=num(k(11))===[1422,1423,1424,1425].sort((a,b)=>diff(b)-diff(a))[0];
  r.q12=num(k(12))===(G.non[2]+G.non[3])/2-(G.users[2]+G.users[3])/2;
  r.q13=num(k(13))===G.years[G.users.indexOf(G.users[0]*2)];
  r.q14=num(k(14))===3*(3+4+Math.hypot(3,4));
  r.q19=num(k(19))===64&&[11,13,15,17].every((v,i)=>v===11+2*i)&&[8,16,32,64].every((v,i)=>v===8*Math.pow(2,i));
  r.q21=TR4_PIE_OPTS[it[20].a].n===8*75/100;
  r.q6=(()=>{const q=TR4_DICE.q,nl=q[2][0],nt=7-q[2][1],exp=[nt,nl,1],o=TR4_DICE.opts[it[5].a];
    // قاعدة الكتاب المشتقّة: اليسار الجديد = أعلى السابق، والأعلى الجديد = مقابل يسار السابق (٧−ي)
    const ruleOK=q.slice(1).every((d,i)=>d[1]===q[i][0]&&d[0]===7-q[i][1]);return ruleOK&&o[0]===exp[0]&&o[1]===exp[1]&&o[2]===1})();
  r.q8=TR4_WATER.A<TR4_WATER.B&&TR4_WATER.B<TR4_WATER.C&&trialPlain(k(8))==="A";
  return r});
ok(s.has&&s.n===25&&s.four,'الاختبار الرابع: ٢٥ سؤالاً بأربعة خيارات');
ok(JSON.stringify(s.key)==='[2,0,3,2,1,1,0,0,0,2,3,1,2,3,0,2,1,3,0,2,3,0,1,2,3]','المفتاح مطابقٌ لصفحة حلول الكتاب — '+s.key);
ok(JSON.stringify(s.figs)==='[2,6,8,11,12,13,14,15,20,21,22,23,24]','الأشكال في ٢ و٦ و٨ و١١–١٥ و٢٠–٢٤ — '+s.figs);
ok(s.unsure===0,'بلا «اجتهاد»');
const keys=['q1','q2','q3','q4','q5','q6','q7','q8','q9','q10','q11','q12','q13','q14','q19','q21'];
ok(keys.every(k=>s[k]),'مفتاح ١٦ سؤالاً مؤكَّد بإعادة الحساب (ومنها س٧ بتفسير «صفوف في خطّ» وس٦ بقاعدة النرد) — '+keys.filter(k=>!s[k]));
console.log('\n٢) التدفّق والتسجيل');
rows.length=0;
const f=await p.evaluate(async()=>{startTrial('t4');const ex=trialEx;let bad=[];
  for(let i=0;i<25;i++){const L=[...document.querySelectorAll('.choice .letter')].map(e=>e.textContent.trim()).join("");if(L!=="أبجد")bad.push(i+1);
   trialPick(ex.items[i].a);trialNext(false)}
  return{done:trialDone,got:trialRes.length,bad,res:/الدرجة/.test(app.innerHTML),leak:/✅|❌|الصواب:/.test(app.innerHTML)}});
await p.waitForTimeout(300);
ok(f.done&&f.res&&f.got===25&&f.bad.length===0&&!f.leak,'ينتهي بالدرجة وحدها، والخيارات أ ب ج د بلا خلط');
const mine=rows.filter(r=>r.domain==='trial');
ok(mine.length===25&&mine.every(r=>/^t4_q\d\d$/.test(r.item_id)&&r.qtype==='t4'&&r.is_correct===true),'٢٥ سطراً بمعرّف t4_q٠١…٢٥');
ok(mine.every(r=>/الخيارات:/.test(r.q_text)&&/الصواب موضع/.test(r.response)),'نصّ السؤال بخياراته وموضع الصواب');
ok(/\[رسم\]/.test(mine.find(r=>r.item_id==='t4_q06').q_text),'والرسم يُسجَّل [رسم]');
await b.close();console.log(fails?'=== '+fails+' فشل ===':'=== كل الاختبارات نجحت ===');process.exit(fails?1:0);
})();
