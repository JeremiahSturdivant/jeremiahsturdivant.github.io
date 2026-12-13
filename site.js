(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const onHome = !!$('#articles');
  const toggle = $('.nav__toggle');
  const dialog = $('#search');
  const input = $('#query');
  const list = $('#matches');
  const nav = $('#navigation');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    $('.nav').classList.toggle('is-open',open);
    if (open) nav.querySelector('a').focus();
  };
  toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  nav.onclick = e => {if(e.target.closest('a')) setMenu(false)};
  $('.signature').onclick = () => setMenu(false);
  matchMedia('(max-width:800px)').addEventListener('change',()=>setMenu(false));
  function find() {
    setMenu(false);
    dialog.showModal();
    input.focus();
    input.select();
    results();
  }
  $('#find').onclick = find;
  $('#search button').onclick = () => dialog.close();
  dialog.onclick = e => {
    const b=dialog.getBoundingClientRect();
    if(e.target.closest('a') || e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
  };
  if(!/Mac|iPad|iPhone/.test(navigator.platform)) $('#find kbd').textContent='Ctrl K';
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){ setMenu(false); toggle.focus() }
    if((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='k'){
      e.preventDefault(); dialog.open?dialog.close():find();
    }
  });
  input.addEventListener('input',results);
  input.addEventListener('keydown',e=>{if(e.key==='Enter') list.querySelector('a')?.click()});

  function element(tag, cls='', value='') {
    const n=document.createElement(tag);
    n.className=cls;
    n.textContent=value;
    return n;
  }
  let all=[], status='Loading writing…';
  function results(){
    const words=input.value.toLowerCase().trim().split(/\s+/);
    const matches=all.filter(a=>words.every(w=>w === 'ai' ? /\bai\b/.test(a.haystack) : a.haystack.includes(w)));
    list.replaceChildren();
    if(!matches.length) list.textContent=status || 'No matches. Try a topic or a shorter phrase.';
    for(const a of matches) {
      const row=element('a','',a.title);
      row.href=a.url;
      row.append(element('small','',a.kind+' · '+a.topic));
      list.append(row);
    }
  }

  function diagram(a){
    const el=element('div','sketch');
    el.setAttribute('aria-hidden','true');
    const svg=body=>'<svg viewBox="0 0 160 100" fill="none">'+body+'</svg>';
    if(a.url.includes('district-lines')) {
      el.innerHTML=svg([...('AAABBAABABABBAAABABAABBBB')].map((v,i)=>'<rect x="'+(13+i%5*27)+'" y="'+(8+Math.floor(i/5)*17)+'" width="24" height="14" rx="2" fill="'+(v==='A'?'#66e5df':'#ff7ba7')+'"/>').join(''));
    }else if(a.url.includes('benefits-backlog')){
      el.innerHTML=svg('<path stroke="#ffffff2a" d="M12 15H148M12 32H148M12 50H148M12 68H148M12 85H148 M12 15V85M46 15V85M80 15V85M114 15V85M148 15V85"/><path d="M12 50L148 15" stroke="#ff7ba7" stroke-width="3"/><path d="M12 50L148 85" stroke="#66e5df" stroke-width="3"/><circle fill="#fff8f0" cx="12" cy="50" r="4"/>');
    }else{
      el.innerHTML=svg(Array.from({length:17},(_,j)=>'<path d="M'+(10+j*5)+' 87V'+(16+j*2)+'H'+(150-j*3)+'V87" stroke="'+(j%2?'#ffa67c':'#ff7ba7')+'" stroke-width="1.6"/>').join(''));
    }
    return el;
  }

  let kind='All', page=0;
  function archive(){
    const active=all.filter(a=>kind==='All'||kind===a.kind);
    const total=Math.ceil(active.length/3);
    const target=$('#articles');
    target.replaceChildren();
    for(const a of active.slice(page*3,page*3+3)){
      const link=element('a','entry');
      link.href=a.url;
      const info=element('div','info');
      const small=element('small');
      small.append(element('span','tag',a.kind),element('span','',a.topic));
      info.append(small,element('h3','',a.title));
      if(a.summary) info.append(element('p','',a.summary));
      const time=element('time','',new Date(a.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}));
      time.dateTime=a.date;
      const arrow=element('span','round');
      arrow.innerHTML='<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 19 5M6 5h13v13"/></svg>';
      link.append(diagram(a),info,time,arrow);
      target.append(link);
    }
    $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
    $('#pagination').hidden=total<=1;
    $('#pagination span').textContent=(page+1)+' / '+total;
    $('#prev').disabled=page===0;
    $('#next').disabled=page>=total-1;
  }
  function initHome(){
    const counts={Interactive:'Interactives',Paper:'Papers',Note:'Notes',Essay:'Essays'};
    for (const k of new Set(['All',...all.map(a=>a.kind)])){
      const button=element('button','',counts[k]||k);
      button.type='button';
      button.dataset.kind=k;
      button.onclick=()=>{kind=k;page=0;archive()};
      $('#filters').append(button);
    }
    $('#prev').onclick=()=>{page--;archive();$('#writing').scrollIntoView()};
    $('#next').onclick=()=>{page++;archive();$('#writing').scrollIntoView()};
    archive();
  }

  if(onHome){
    const sections=['top','writing','lab','about'].map(id=>document.getElementById(id));
    function updateNav(){
      const current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.36).pop()||sections[0];
      nav.querySelectorAll('a').forEach(a=>{
        if (a.hash==='#'+current.id) a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll',updateNav,{passive:true});
    window.addEventListener('resize',updateNav);
    updateNav();
    $$('[data-show]').forEach(button=>{
      button.onclick=()=>{
        const choice=button.dataset.show;
        $$('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        $$('.app__pane [data-figure]').forEach(node=>node.hidden=node.dataset.figure!==choice);
        $('#lab-link').href=choice==='districts'?'/writing/district-lines/':'/writing/benefits-backlog/';
      };
    });
  }
  window.renderFigures(document);
  fetch('/catalog.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(entries=>{
    all=entries.map(a=>({...a,haystack:[a.title,a.kind,a.topic,a.summary,a.text].join(' ').toLowerCase()}));
    all.sort((a,b)=>b.date.localeCompare(a.date)||Number(a.demo)-Number(b.demo)||a.title.localeCompare(b.title));
    status='';
    if(onHome) initHome();
    if(dialog.open)results();
  }).catch(()=>{status='Search is unavailable. Reload to try again.';if(dialog.open) results()});
})();
