/* شبكة ثلاثية الأبعاد في الخلفية */
(function(){
  const cv=document.getElementById('net3d'),ctx=cv.getContext('2d');
  let W,H,mx=0;
  function size(){W=cv.width=cv.offsetWidth*devicePixelRatio;H=cv.height=cv.offsetHeight*devicePixelRatio;}
  size();addEventListener('resize',size);
  const layers=[5,8,8,6,4],nodes=[];
  layers.forEach((n,li)=>{for(let i=0;i<n;i++)nodes.push({l:li,i,n});});
  let t=0;addEventListener('mousemove',e=>{mx=(e.clientX/innerWidth-.5);});
  function frame(){
    t+=0.006;ctx.clearRect(0,0,W,H);
    const cx=W/2,cy=H/2,sp=Math.min(W,H)*0.34;
    const pos=nodes.map(n=>{
      const x0=(n.l/(layers.length-1)-.5)*2, y0=(n.i/(n.n-1)-.5)*1.4, z0=Math.sin(t*1.4+n.l*1.7+n.i)*0.55;
      const ry=t+mx*0.9;
      let x=x0*Math.cos(ry)-z0*Math.sin(ry), z=x0*Math.sin(ry)+z0*Math.cos(ry);
      const s=1/(1+z*0.28);
      return {x:cx+x*sp*s,y:cy+y0*sp*s,s,l:n.l};
    });
    ctx.lineWidth=devicePixelRatio*0.7;
    for(let a=0;a<pos.length;a++)for(let b=0;b<pos.length;b++)
      if(pos[b].l===pos[a].l+1){ctx.strokeStyle='rgba(139,92,246,0.13)';ctx.beginPath();ctx.moveTo(pos[a].x,pos[a].y);ctx.lineTo(pos[b].x,pos[b].y);ctx.stroke();}
    const cols=['#22d3ee','#8b5cf6','#f472b6','#34d399','#fbbf24'];
    pos.forEach(p=>{const r=(5+3*p.s)*devicePixelRatio;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=cols[p.l];ctx.shadowColor=cols[p.l];ctx.shadowBlur=13*devicePixelRatio;ctx.fill();ctx.shadowBlur=0;});
    requestAnimationFrame(frame);
  } frame();
})();

/* ===== العرض خطوة بخطوة ===== */
const $=id=>document.getElementById(id);
function wgridHTML(n){let h='';for(let i=0;i<n;i++)h+='<div class="wcell"></div>';return h;}
function paintCells(container,progress,bad){
  container.querySelectorAll('.wcell').forEach((c,i)=>{
    const seed=Math.abs(Math.sin(i*12.9898)*43758.5453)%1;
    const hue=bad?350:258+Math.sin(i*0.7+progress*3)*30;
    const li=18+seed*progress*(bad?26:45);
    c.style.background=`hsl(${hue},${bad?45:75}%,${li}%)`;
    c.style.transform=`scale(${0.82+progress*0.18})`;
  });
}
const STEPS=[
 {term:'Pre-trained Model',title:'الخطوة الأولى: نموذج جاهز عام',
  text:'نموذج جاهز يعرف الكثير، لكنه لا يتقن مهمتنا بعد.',
  stage:`<div class="cap">يجرب الإجابة</div>
         <div class="qa"><span class="lbl">السؤال</span>زبون: اشتريت سماعة قبل أسبوع وتوقفت عن العمل، ما الحل؟</div>
         <div class="ans-messy">إجابته الآن: طويلة وعامة ومترددة، بلا خطوة واحدة واضحة.</div>
         <p class="mini" style="margin-top:12px">المشكلة: غير متخصص.</p>`},
 {term:'Training Data',title:'الخطوة الثانية: نجهّز أمثلة التدريب',
  text:'أمثلة قليلة متقنة: سؤال، وجوابه المثالي.',
  stage:`<div class="cap">من ملف التدريب</div>
         <div class="qa"><span class="lbl">مثال أول</span><b>السؤال:</b> سماعتي توقفت عن العمل<br><b>الجواب المثالي:</b> الاستبدال مجاني ضمن الضمان — أرسل رقم الطلب واختر استبدالاً أو استرداداً.</div>
         <div class="qa"><span class="lbl">مثال ثانٍ</span><b>السؤال:</b> متى يصل طلبي؟<br><b>الجواب المثالي:</b> طلبك في الطريق ويصلك خلال يومين — تتبّعه من الرابط المرسل إليك.</div>
         <div class="qa"><span class="lbl">مثال ثالث</span><b>السؤال:</b> أريد إلغاء اشتراكي<br><b>الجواب المثالي:</b> تم — ألغي الاشتراك من حسابك وسيصلك تأكيد فوري، بلا أي رسوم.</div>`},
 {term:'Training — Epoch 1',title:'الخطوة الثالثة: يبدأ التدريب',
  text:'يجيب، نقارن بالجواب المثالي، نحسب الخطأ، ونعدّل أوزانه قليلاً.',
  stage:`<div class="cap">الأوزان تتعدّل الآن</div>
         <div class="wgrid" data-wg>WG</div>
         <div class="big-num" data-loss>2.40</div>
         <p class="mini">قيمة الخطأ — هدفنا أن تنخفض</p>`},
 {term:'Epoch 2 — Epoch 3',title:'الخطوة الرابعة: نكرر الجولات',
  text:'كل مرور كامل على الأمثلة اسمه جولة. والخطأ ينخفض أكثر مع كل جولة.',
  stage:`<div class="cap">الجولة الثالثة</div>
         <div class="wgrid" data-wg>WG</div>
         <div class="big-num" data-loss>2.40</div>
         <p class="mini">قيمة الخطأ — قارنها بالخطوة السابقة</p>`},
 {term:'Specialized Model',title:'الخطوة الخامسة: النموذج الجديد المتخصص',
  text:'انتهى التدريب. نفس السؤال الأول — وإجابة جديدة.',
  stage:`<div class="cap">السؤال نفسه بعد الضبط</div>
         <div class="qa"><span class="lbl">السؤال</span>زبون: اشتريت سماعة قبل أسبوع وتوقفت عن العمل، ما الحل؟</div>
         <div class="ans-good">إجابته الآن: الاستبدال مجاني ضمن الضمان. خطوتان: أرسل رقم الطلب، واختر استبدالاً أو استرداداً.</div>
         <p class="mini" style="margin-top:12px">نفس النموذج — سلوك جديد.</p>`},
 {term:'Result',title:'الخطوة السادسة: النتيجة بالأرقام',
  text:'انتهى. لم نبنِ نموذجاً جديداً — عدّلنا أرقامه فقط. قارن الرقمين.',
  stage:`<div class="cap">الدقة قبل وبعد</div>
         <div class="meter"><div class="ml"><span>قبل الضبط</span><span>31%</span></div><div class="mb"><i data-bar="31" style="background:linear-gradient(90deg,var(--rd),var(--am))"></i></div></div>
         <div class="meter"><div class="ml"><span>بعد الضبط</span><span>94%</span></div><div class="mb"><i data-bar="94" style="background:linear-gradient(90deg,var(--gr),var(--cy))"></i></div></div>
         <p class="mini" style="margin-top:14px">الآن دورك — المختبر بالأسفل.</p>`}
];
let cur=0,autoTimer=null,stepAnim=null;
const dotsBox=$('dots');
STEPS.forEach((s,i)=>{const d=document.createElement('i');d.onclick=()=>showStep(i);dotsBox.appendChild(d);});
function showStep(i){
  cur=Math.max(0,Math.min(STEPS.length-1,i));
  const s=STEPS[cur];
  $('stepTerm').textContent=s.term;$('stepTitle').textContent=s.title;$('stepText').textContent=s.text;
  $('stage').innerHTML=s.stage.replace('WG',wgridHTML(48));
  $('prog').style.width=((cur+1)/STEPS.length*100)+'%';
  dotsBox.querySelectorAll('i').forEach((d,j)=>d.classList.toggle('on',j===cur));
  $('btnPrev').disabled=cur===0;$('btnNext').textContent=cur===STEPS.length-1?'انتهى العرض ✓':'التالي';
  clearInterval(stepAnim);
  const wg=$('stage').querySelector('[data-wg]'),lossEl=$('stage').querySelector('[data-loss]');
  if(wg){
    const target=cur===2?0.45:1, from=cur===2?2.40:1.10, to=cur===2?1.55:0.32;
    let p=0.06;paintCells(wg,p,false);
    stepAnim=setInterval(()=>{p+=0.045;if(p>=target){p=target;clearInterval(stepAnim);}
      paintCells(wg,p,false);
      if(lossEl)lossEl.textContent=(from+(to-from)*(p/target)).toFixed(2);
    },90);
  }
  $('stage').querySelectorAll('[data-bar]').forEach(b=>{b.style.width='0';setTimeout(()=>b.style.width=b.dataset.bar+'%',80);});
}
$('btnNext').onclick=()=>{stopAuto();showStep(cur+1);};
$('btnPrev').onclick=()=>{stopAuto();showStep(cur-1);};
function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;$('btnAuto').textContent='تشغيل تلقائي';}}
$('btnAuto').onclick=()=>{if(autoTimer){stopAuto();return;}$('btnAuto').textContent='إيقاف التشغيل';
  autoTimer=setInterval(()=>{if(cur>=STEPS.length-1){stopAuto();return;}showStep(cur+1);},6000);};
showStep(0);

/* ===== المختبر ===== */
const labGrid=$('labGrid');labGrid.innerHTML=wgridHTML(48);
function setLab(loss,acc){$('labLoss').style.width=(loss*100)+'%';$('labLossV').textContent=Math.round(loss*100)+'%';
  $('labAcc').style.width=acc+'%';$('labAccV').textContent=Math.round(acc)+'%';}
setLab(0.92,31);
let doneCount=0;const doneSet=new Set();
function runMission(n,good){
  const cells=labGrid;let p=0.05,loss=0.92;paintCells(cells,p,!good);
  const iv=setInterval(()=>{p+=0.06;
    loss=good?Math.max(0.30,0.92-p*0.65):Math.max(0.64,0.92-p*0.30);
    const acc=good?Math.min(94,31+p*66):Math.min(52,31+p*22);
    paintCells(cells,Math.min(p,1),!good);setLab(loss,acc);
    if(p>=1){clearInterval(iv);
      $('r'+n).style.display='block';
      $('r'+n).textContent = n===1 ? 'الخطأ صار 30% والدقة 94% — أمثلة متقنة قليلة تكفي.'
        : n===2 ? 'الدقة توقفت عند 52% — بيانات سيئة تعطي نموذجاً سيئاً.'
        : 'الكامل: كل الأرقام وملف ضخم. الخفيف: أقل من 1% وملف صغير — ونتيجة قريبة.';
      $('st'+n).textContent='أُنجزت ✓';
      $('m'+n).classList.add('done');
      if(!doneSet.has(n)){doneSet.add(n);doneCount++;
        fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({mission:n,loss:Math.round(loss*100),accuracy:Math.round(good?94:52)})}).catch(()=>{});}
      $('scoreLine').textContent = doneCount===3 ? 'أنجزت المهام الثلاث كلها' : `أنجزت ${doneCount} من 3 مهام`;
    }
  },110);
}
$('btnResetLab').onclick=()=>{
  doneCount=0;doneSet.clear();
  [1,2,3].forEach(n=>{$('m'+n).classList.remove('done');$('st'+n).textContent='لم تُنفَّذ بعد';$('r'+n).style.display='none';});
  paintCells(labGrid,0.05,false);setLab(0.92,31);
  $('scoreLine').textContent='أنجزت 0 من 3 مهام';
};
document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>runMission(+b.dataset.run, b.dataset.run!=='2'));

/* ===== قبل وبعد ===== */
const SCEN=[
 {q:'زبون: اشتريت سماعة قبل أسبوع وتوقفت عن العمل، ما الحل؟',
  b:'أهلاً بك. يؤسفنا سماع ذلك. تختلف سياسات الاستبدال من شركة لأخرى، وننصحك بمراجعة شروط الضمان والتواصل مع خدمة العملاء في أوقات العمل لمزيد من التفاصيل حول الإجراءات المتبعة...',
  a:'أهلاً بك في دعمنا. سماعتك ضمن الضمان، والاستبدال مجاني. خطوتان: أرسل رقم الطلب، واختر استبدالاً أو استرداداً.'},
 {q:'لخّص هذه القضية القانونية الطويلة في سطرين',
  b:'تتحدث الوثيقة عن نزاع تعاقدي بين طرفين حول التزامات معينة، وتتضمن مراسلات واتفاقات سابقة وآراء مختلفة حول تفسير بنود العقد ومسؤوليات كل طرف...',
  a:'الخلاصة: نزاع تعاقدي — المدعي يطالب بفسخ العقد لعدم التسليم في الموعد.'},
 {q:'عميل يسأل: هل يتوفر الحذاء الرياضي مقاس 42 باللون الأسود؟',
  b:'شكراً لتواصلك. لدينا تشكيلة واسعة بمقاسات وألوان متعددة، ويمكنك تصفح الموقع للاطلاع على المنتجات المتاحة حالياً...',
  a:'أهلاً بك. نعم، المقاس 42 الأسود متوفر — بقيت ثلاث قطع. السعر 240 والتوصيل مجاني فوق 200.'}
];
let curS=0,curM='before';
function segWire(id,attr,fn){document.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#'+id+' button').forEach(x=>x.classList.remove('on'));b.classList.add('on');fn(b.dataset[attr]);});}
function showChat(){
  const s=SCEN[curS],ans=curM==='before'?s.b:s.a;
  $('chatBox').innerHTML=`<div class="msg q"><span class="who">السؤال</span>${s.q}</div><div class="msg a"><span class="who">${curM==='before'?'النموذج قبل الضبط':'النموذج بعد الضبط'}</span><span id="typed"></span></div>`;
  const el=$('typed');let i=0;const iv=setInterval(()=>{el.textContent=ans.slice(0,++i);if(i>=ans.length)clearInterval(iv);},9);
}
segWire('segScen','s',v=>{curS=+v;showChat();});
segWire('segMode','m',v=>{curM=v;showChat();});
showChat();

/* ظهور الأقسام */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('vis')}),{threshold:0.06});
document.querySelectorAll('.reveal').forEach(s=>io.observe(s));

/* ===== اسأل القاعدة ===== */
$('btnAsk').onclick=async()=>{
  const q=$('askInput').value.trim(); if(!q) return;
  const box=$('askBox'); box.style.display='block'; box.textContent='جارٍ البحث في قاعدة البيانات...';
  try{
    const r=await fetch('api.php?q='+encodeURIComponent(q));
    const d=await r.json();
    box.textContent=d.answer||'لم أجد جواباً.';
  }catch(e){ box.textContent='القاعدة غير متصلة الآن. شغّل الموقع على خادم PHP مع SQL Server.'; }
};
$('askInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('btnAsk').click();});
