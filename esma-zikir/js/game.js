/* Esma Bahçesi: 99 ismi ve anlamlarını ezberletme oyunu.
   99 isim 9'arlı 11 bahçede. 5 kutulu Leitner tekrarı (1, 2, 4, 8, 16 gün); 5. kutu "ezberlendi".
   Günlük tur 10 soru: tekrar zamanı gelenler + en fazla 3 yeni isim. Tamamlanan tur günlük seriye sayılır.
   Can, süre ve sıralama yok; yanlışta kırmızı yok, doğru cevap nazikçe gösterilir ve tur sonunda yeniden sorulur.
   Veriler yalnızca cihazda: pz_learn = { [isimNo]: {b: kutu 1-5, d: sonraki tekrar, w: yanlış sayısı} } */
'use strict';
const GINT=[1,2,4,8,16],GLEN=10,GNEW=3,GSIZE=9,GCOUNT=Math.ceil(NAMES.length/GSIZE);
const gVis=i=>img(i)?`<img class="gimg${imgCls(i)}" src="${img(i)}" alt="">`:medal(i);
const GNAMES=['rahmet','hukumranlik','yaratilis','rizik','ilim','kudret','hikmet','celal','cemal','hayat','kemal'];
const G={q:[],k:0,ok:0,first:{},lock:false,cur:null};
const learn=()=>LS.get('learn',{});
const gardenOf=i=>Math.floor(i/GSIZE);
const gardenItems=g=>Array.from({length:GSIZE},(_,j)=>g*GSIZE+j).filter(i=>i<NAMES.length);
const gardenDone=(g,L=learn())=>gardenItems(g).every(i=>L[i]&&L[i].b>=2);
const unlockedGardens=(L=learn())=>{let n=1;while(n<GCOUNT&&gardenDone(n-1,L))n++;return n};
const memorized=(L=learn())=>Object.values(L).filter(x=>x.b>=5).length;

/* Anlamı birbirine yakın isim grupları: yanlış şıklar bilerek zor seçilir. Arapça yazılışın harekesiz hâliyle eşlenir. */
const SIMILAR=[['الرحمن','الرحيم','الرءوف','الودود','اللطيف','البر'],['الغفار','الغفور','التواب','العفو'],['القادر','المقتدر','القوي','المتين','العزيز','الجبار','القهار'],
 ['الخالق','البارئ','المصور','المبدئ','البديع','المعيد'],['العليم','الخبير','الحكيم','البصير','السميع','الشهيد','الرقيب'],['الملك','مالك الملك','الوالي','المهيمن'],
 ['القابض','الباسط'],['الخافض','الرافع','المعز','المذل'],['الأول','الآخر','الباقي','الوارث'],['الظاهر','الباطن'],['الحي','القيوم'],['المحيي','المميت'],['المقدم','المؤخر'],
 ['الرزاق','الوهاب','الكريم','الغني','المغني'],['الحفيظ','المؤمن','السلام','الحسيب','الوكيل'],['الحليم','الصبور'],['الحميد','المجيد','الماجد','الشكور']];
const keyAr=a=>bare(a).replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const SIMIDX=(()=>{const m={};NAMES.forEach((n,i)=>m[keyAr(n.ar)]=i);const out={};SIMILAR.forEach(gr=>{const ids=gr.map(x=>m[keyAr(x)]).filter(x=>x!=null);ids.forEach(i=>out[i]=ids.filter(j=>j!==i))});return out})();
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function gOptions(i){const pool=[...(SIMIDX[i]||[]),...shuffle(gardenItems(gardenOf(i)).filter(j=>j!==i))];const o=[i];
  for(const j of pool){if(o.length>=4)break;if(!o.includes(j))o.push(j)}
  while(o.length<4){const r=Math.floor(Math.random()*NAMES.length);if(!o.includes(r))o.push(r)}return shuffle(o)}

function gBuild(){const L=learn(),td=dkey(),open=unlockedGardens(L),avail=[];for(let g=0;g<open;g++)avail.push(...gardenItems(g));
  const due=avail.filter(i=>L[i]&&L[i].d<=td).sort((a,b)=>L[a].b-L[b].b);
  const fresh=avail.filter(i=>!L[i]).slice(0,GNEW);
  let ids=[...due.slice(0,GLEN-Math.min(GNEW,fresh.length)),...fresh];
  const seen=avail.filter(i=>L[i]&&!ids.includes(i)).sort((a,b)=>(L[a].b-L[b].b)||((L[b].w||0)-(L[a].w||0)));
  ids=[...ids,...seen.slice(0,GLEN-ids.length)];
  const q=shuffle(ids).map(i=>({i,mode:Math.random()<.5?'m':'n'}));
  let k=0;while(q.length<GLEN&&ids.length){const i=ids[k%ids.length];q.push({i,mode:q.find(x=>x.i===i&&x.mode==='m')?'n':'m'});k++}
  return q.slice(0,GLEN)}

function gRenderHome(){const L=learn(),n=memorized(L),open=unlockedGardens(L);
  $('#g-prog').textContent=t('gLearned',{n:num(n)});$('#g-bar').style.width=(n/NAMES.length*100)+'%';
  $('#g-cta').textContent=t(Object.keys(L).length?'gContinue':'gStart');
  $('#g-gardens').innerHTML=Array.from({length:GCOUNT},(_,g)=>{const done=gardenDone(g,L),lock=g>=open,m=gardenItems(g).filter(i=>L[i]&&L[i].b>=5).length;
    return `<div class="gd ${done?'gdone':''} ${lock?'lock':''}" title="${num(g+1)}"><img src="img/bahce-${GNAMES[g]}-${done||m?'acik':'kapali'}.webp" alt=""><i>${num(m)}/${num(GSIZE)}</i></div>`}).join('');
  const conf=Object.entries(L).filter(([,x])=>(x.w||0)>=2).sort((a,b)=>b[1].w-a[1].w).slice(0,3).map(([i])=>nm(+i));
  $('#g-conf').textContent=conf.length?t('gConfused',{l:conf.join(', ')}):''}

function gStart(){G.q=gBuild();G.k=0;G.ok=0;G.first={};$('#game').classList.add('on');$('#g-end').style.display='none';$('#g-play').style.display='';gNext()}
function gNext(){if(G.k>=G.q.length)return gEnd();G.lock=false;const {i,mode}=G.q[G.k];G.cur=G.q[G.k];const opts=gOptions(i);
  $('#g-count').textContent=num(Math.min(G.k+1,G.q.length))+' / '+num(G.q.length);$('#g-pbar').style.width=(G.k/G.q.length*100)+'%';
  $('#g-ask').textContent=t(mode==='m'?'gAskMeaning':'gAskName');
  const fc=$('#g-flip');fc.classList.remove('flipped','shake','glow');
  $('#g-front').innerHTML=mode==='m'?`<div class="g-medal${imgCls(i)}">${gVis(i)}<span class="glare"></span></div><div class="g-name">${esc(nm(i))}</div>`:`<div class="g-mean">${esc(mn(i))}</div>`;
  $('#g-back').innerHTML=`<div class="g-medal${imgCls(i)}">${gVis(i)}<span class="glare"></span></div><div class="g-name">${esc(nm(i))}</div><div class="g-backmean">${esc(mn(i))}</div>`;
  $('#g-opts').innerHTML=opts.map(o=>`<button class="g-opt ${mode==='n'?'g-opt-n':''}" data-o="${o}">${mode==='m'?esc(mn(o)):`<span class="ar">${NAMES[o].ar}</span><span>${esc(nm(o))}</span>`}</button>`).join('');
  $$('#g-opts .g-opt').forEach(b=>b.onclick=()=>gAnswer(+b.dataset.o,b));$('#g-next').style.display='none'}
function gAnswer(o,btn){if(G.lock)return;G.lock=true;const i=G.cur.i,ok=o===i,L=learn(),x=L[i]||{b:0,d:dkey(),w:0};
  if(!G.first[i]){G.first[i]=1;if(ok){x.b=Math.min(5,Math.max(1,x.b+1));x.d=addDays(dkey(),GINT[x.b-1])}else{x.b=1;x.d=addDays(dkey(),1);x.w=(x.w||0)+1}L[i]=x;LS.set('learn',L)}
  if(ok)G.ok++;else if(G.q.length<GLEN*2)G.q.push({i,mode:G.cur.mode==='m'?'n':'m'});
  $$('#g-opts .g-opt').forEach(b=>{b.disabled=true;if(+b.dataset.o===i)b.classList.add('right');else if(b===btn)b.classList.add('chosen')});
  const fc=$('#g-flip');if(ok)fc.classList.add('glow');else fc.classList.add('shake');setTimeout(()=>fc.classList.add('flipped'),ok?250:450);
  if(vib&&navigator.vibrate)navigator.vibrate(ok?15:[20,50,20]);
  $('#g-fb').textContent=ok?t('gRight'):t('gWrong',{n:nm(i),m:mn(i)});
  if(ok)setTimeout(()=>{$('#g-fb').textContent='';G.k++;gNext()},1500);else{$('#g-next').style.display=''}}
$('#g-next').onclick=()=>{$('#g-fb').textContent='';G.k++;gNext()};
function gEnd(){$('#g-play').style.display='none';$('#g-end').style.display='';
  $('#g-score').textContent=num(G.ok)+' / '+num(G.q.length);$('#g-end-l').textContent=t('gLearned',{n:num(memorized())});
  const r=LS.get('rounds',{});r[dkey()]=1;LS.set('rounds',r);checkMilestone();scheduleNotifs();gRenderHome()}
$('#g-cta').onclick=gStart;$('#g-again').onclick=gStart;
$('#g-close').onclick=$('#g-done').onclick=()=>{$('#game').classList.remove('on');gRenderHome();if(VIEW==='today')renderToday()};

/* Telefon eğildikçe madalyon parlaması kayar; "Hareketi azalt" açıksa kapalı. */
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  window.addEventListener('deviceorientation',e=>{if(!$('#game').classList.contains('on')||e.gamma==null)return;
    const x=Math.max(-30,Math.min(30,e.gamma)),y=Math.max(-30,Math.min(30,(e.beta||0)-40));
    $('#game').style.setProperty('--gx',(50+x*1.4)+'%');$('#game').style.setProperty('--gy',(50+y*1.4)+'%');
    $('#game').style.setProperty('--rx',(-y/6)+'deg');$('#game').style.setProperty('--ry',(x/6)+'deg')},{passive:true})})();
gRenderHome();
