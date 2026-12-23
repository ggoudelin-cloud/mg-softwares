/* MG Softwares — comportement du site (langue, thème, menu, plateau animé, cookies) */
(function(){
  'use strict';
  var LANGS=['fr','en','it','de'];
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
  function curLang(){var l=document.documentElement.lang;return LANGS.indexOf(l)>-1?l:'fr';}

  /* ── langue ── */
  function setLang(l,persist){
    if(LANGS.indexOf(l)<0)l='fr';
    document.documentElement.lang=l;
    if(persist)store('mgs_lang',l);
    var sel=document.getElementById('lang');if(sel)sel.value=l;
    var t=document.documentElement.getAttribute('data-title-'+l);if(t)document.title=t;
    var d=document.documentElement.getAttribute('data-desc-'+l);
    var m=document.querySelector('meta[name="description"]');if(d&&m)m.setAttribute('content',d);
    renderCookieText();
  }
  var sel=document.getElementById('lang');
  if(sel)sel.addEventListener('change',function(){setLang(sel.value,true);});

  /* ── thème ── */
  var tb=document.getElementById('theme');
  function applyTheme(t){if(t)document.documentElement.setAttribute('data-theme',t);else document.documentElement.removeAttribute('data-theme');}
  (function(){var t=store('mgs_theme');if(t==='light'||t==='dark')applyTheme(t);})();
  if(tb)tb.addEventListener('click',function(){
    var cur=document.documentElement.getAttribute('data-theme');
    if(!cur)cur=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
    var nx=cur==='dark'?'light':'dark';applyTheme(nx);store('mgs_theme',nx);
  });

  /* ── menu mobile ── */
  var bg=document.getElementById('burger'),mn=document.getElementById('menu');
  if(bg&&mn){
    bg.addEventListener('click',function(){var o=mn.classList.toggle('open');bg.setAttribute('aria-expanded',o?'true':'false');});
    mn.addEventListener('click',function(e){if(e.target.tagName==='A'){mn.classList.remove('open');bg.setAttribute('aria-expanded','false');}});
  }

  /* ── e-mail anti-robot ── */
  var em=[99,111,110,116,97,99,116,64,109,103,45,115,111,102,116,119,97,114,101,115,46,102,114].map(function(c){return String.fromCharCode(c);}).join('');
  document.querySelectorAll('[data-mail]').forEach(function(a){a.href='mailto:'+em;a.textContent=em;});

  /* ── impression ── */
  document.querySelectorAll('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print();});});

  /* ── année ── */
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear();});

  /* ── plateau de score animé (accueil) ── */
  var board=document.getElementById('board');
  if(board){
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rows=[].slice.call(board.querySelectorAll('.row'));
    var scores=rows.map(function(r){return +r.getAttribute('data-start');});
    var MAXV=150;
    function paint(){
      var top=0;scores.forEach(function(s,i){if(s>scores[top])top=i;});
      rows.forEach(function(r,i){
        r.querySelector('.n').textContent=scores[i];
        var b=r.querySelector('.bar i');b.style.width=Math.min(100,scores[i]/MAXV*100)+'%';
      });
      var c=board.querySelector('.crown');
      var who=rows[top].querySelector('b').textContent;
      board.querySelectorAll('[data-win]').forEach(function(n){n.textContent=who;});
      c.style.visibility='visible';
    }
    paint();
    if(!reduce){
      var steps=[[0,12],[1,18],[2,9],[0,21],[3,14],[1,24],[2,16],[0,6],[3,19]],k=0;
      setInterval(function(){
        if(document.hidden)return;
        var st=steps[k%steps.length];k++;
        if(k%steps.length===0){scores=rows.map(function(r){return +r.getAttribute('data-start');});}
        else scores[st[0]]+=st[1];
        paint();
        var n=rows[st[0]].querySelector('.n');n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop');
      },1900);
    }
  }

  /* ── cookies / mesure d'audience (consentement explicite) ── */
  var GA_ID='G-NQP91KFD54',KEY='mgs_cookie_consent',VER='1';
  var TXT={
    fr:{t:"🍪 Mesure d'audience",p:"Ce site peut utiliser Google Analytics pour mesurer l'audience (pages vues, pays), uniquement si vous l'acceptez. Aucune publicité, aucune revente de données.",ok:"Accepter",no:"Refuser"},
    en:{t:"🍪 Audience measurement",p:"This site can use Google Analytics to measure audience (page views, country), only if you accept. No advertising, no data resale.",ok:"Accept",no:"Decline"},
    it:{t:"🍪 Misurazione del pubblico",p:"Questo sito può usare Google Analytics per misurare il pubblico (pagine viste, paese), solo se accettate. Nessuna pubblicità, nessuna rivendita di dati.",ok:"Accetta",no:"Rifiuta"},
    de:{t:"🍪 Reichweitenmessung",p:"Diese Website kann Google Analytics zur Reichweitenmessung (Seitenaufrufe, Land) nutzen, nur mit Ihrer Zustimmung. Keine Werbung, kein Datenverkauf.",ok:"Akzeptieren",no:"Ablehnen"}
  };
  function getC(){try{var o=JSON.parse(store(KEY)||'null');return o&&o.version===VER?o.value:null;}catch(e){return null;}}
  function setC(v){store(KEY,JSON.stringify({value:v,version:VER,date:new Date().toISOString()}));}
  function loadGA(){
    if(window._gaLoaded)return;window._gaLoaded=true;
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
    gtag('js',new Date());gtag('config',GA_ID,{anonymize_ip:true});
  }
  function renderCookieText(){
    var b=document.getElementById('ck');if(!b)return;var x=TXT[curLang()];
    b.querySelector('h3').textContent=x.t;b.querySelector('p').textContent=x.p;
    b.querySelector('[data-ok]').textContent=x.ok;b.querySelector('[data-no]').textContent=x.no;
  }
  function showBanner(){
    if(document.getElementById('ck'))return;
    var b=document.createElement('div');b.id='ck';b.setAttribute('role','dialog');b.setAttribute('aria-label','Cookies');
    b.innerHTML='<h3 style="margin:0 0 6px;font-size:1.05rem"></h3><p></p><div class="cta-row"><button class="btn" data-ok type="button"></button><button class="btn alt" data-no type="button"></button></div>';
    document.body.appendChild(b);renderCookieText();
    b.querySelector('[data-ok]').addEventListener('click',function(){setC('accepted');b.remove();loadGA();});
    b.querySelector('[data-no]').addEventListener('click',function(){setC('refused');b.remove();});
  }
  window.mgsCookies=function(){try{localStorage.removeItem(KEY);}catch(e){}showBanner();};
  document.querySelectorAll('[data-cookies]').forEach(function(n){n.addEventListener('click',window.mgsCookies);});
  var c=getC();if(c==='accepted')loadGA();else if(c===null)showBanner();

  setLang(curLang(),false);
})();
