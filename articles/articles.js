/* CyberXpert articles: reading progress, sticky call bar, lead form */
(function(){
  var p=document.querySelector('.progress'), bar=document.querySelector('.bar'), hero=document.querySelector('.hero'), cta=document.querySelector('.cta');
  function onScroll(){
    var h=document.documentElement, max=h.scrollHeight-h.clientHeight;
    if(p) p.style.width=(max>0? (h.scrollTop/max*100):0)+'%';
    if(bar && hero){
      var pastHero=hero.getBoundingClientRect().bottom<0;
      var r=cta?cta.getBoundingClientRect():null, atCta=r && r.top<innerHeight && r.bottom>0;
      bar.classList.toggle('show', pastHero && !atCta);
    }
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* lead form -> same Google Sheet as /start (only people who choose to leave their number; PDPL consent required) */
  var ENDPOINT='https://script.google.com/macros/s/AKfycbz-EmuPpuxazPb4-TpnFrWYVbw1BlBucBCkSIc2nSKD6Awwd_V-LYwAz1ogr74UPhc/exec';
  var f=document.getElementById('leadForm'); if(!f) return;
  var err=f.querySelector('.err'), ok=document.querySelector('.lead-ok'), btn=f.querySelector('button');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(f.website.value) return; /* honeypot */
    var name=f.name.value.trim(), phone=f.phone.value.trim();
    if(!name){err.textContent='اكتب اسمك من فضلك.';f.name.focus();return;}
    if(!/^\+?[0-9\s-]{7,20}$/.test(phone)){err.textContent='اكتب رقم هاتف صحيحاً، مثل 0501234567.';f.phone.focus();return;}
    if(!f.consent.checked){err.textContent='يلزم الموافقة على التواصل معك.';f.consent.focus();return;}
    err.textContent='';
    var params=new URLSearchParams(location.search);
    var L={date:new Date().toISOString(),name:name,phone:phone,emirate:'',
      source:'مقالات الموقع [WEB-BLOG] '+(params.get('utm_source')||''),
      service:f.dataset.service||'',status:'مهتم جديد',company:'',
      details:['المقال: '+document.title.split('|')[0].trim(), f.sector.value?'النشاط: '+f.sector.value:'', 'يفضّل: اتصال هاتفي'].filter(Boolean).join(' | '),
      lang:'عربي'};
    btn.disabled=true; btn.textContent='جارٍ الإرسال…';
    fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(L)})
      .then(function(r){ if(!r.ok) throw 0; f.style.display='none'; ok.classList.add('show'); })
      .catch(function(){ btn.disabled=false; btn.textContent='اطلب اتصالاً'; err.textContent='تعذّر الإرسال الآن. اتصل بنا مباشرة على 054 132 3331 أو راسلنا على واتساب.'; });
  });
})();
