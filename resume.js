'use strict';
(()=>{
 const cv=$('#resume'),sections=[...cv.querySelectorAll('.cv-part')];
 const index=[...cv.querySelectorAll('.cv-index a')],entries=[...cv.querySelectorAll('details')];
 const all=$('.cv-open'),languages=[...cv.querySelectorAll('.cv-langs button')];
 const stamp=$('.cv-stamp'),bar=$('.cv-tools'),rail=$('.cv-index');
 function label(){
  const open=entries.every(el=>el.open);
  all.firstElementChild.textContent=open?'Collapse all':'Expand all';
  all.lastElementChild.textContent=open?'全部收起':'全部展开';
  all.setAttribute('aria-expanded',String(open));all.setAttribute('aria-label',cv.lang==='en'?all.firstElementChild.textContent:all.lastElementChild.textContent);
 }
 function language(lang){
  cv.lang=lang;label();
  for(const el of languages)el.setAttribute('aria-pressed',String(el.lang===lang));
  stamp.setAttribute('aria-label',lang==='en'?'Flip the stamp to meet Miso':'翻转邮票，看看味噌');
  try{localStorage.setItem('desk-resume',lang)}catch{}
 }
 try{if(localStorage.getItem('desk-resume')==='zh-CN')language('zh-CN')}catch{}
 // Keep the first visible entry in place as the translated lines reflow.
 function preserve(change){
  const y=bar.offsetHeight+(getComputedStyle(rail).display==='flex'?rail.offsetHeight:0);
  const anchor=[...cv.querySelectorAll('.cv-lead,h3,details,dl>div')].find(el=>el.getBoundingClientRect().bottom>y);
  const top=anchor?.getBoundingClientRect().top;
  change();
  if(anchor)scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
  update();
 }
 languages.forEach(el=>el.onclick=()=>preserve(()=>language(el.lang)));
 all.onclick=()=>preserve(()=>{
  const expand=entries.some(el=>!el.open);
  entries.forEach(el=>el.open=expand);label();
 });
 $('.cv-pdf').onclick=()=>print();
 stamp.onclick=()=>{const on=toggle(stamp);ping(on?587:440)};
 let frameId;
 function update(){
  frameId=0;
  if(root.dataset.reader!=='resume')return;
  const rect=cv.getBoundingClientRect();
  bar.style.setProperty('--done',clamp(-rect.top/Math.max(1,rect.height-innerHeight)));
  let active=0;
  sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight*.32)active=i});
  if(rect.bottom<=innerHeight+1)active=sections.length-1;
  index.forEach((a,i)=>{
   if(i===active)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 }
 function redraw(){if(!frameId&&root.dataset.reader==='resume')frameId=requestAnimationFrame(update)}
 addEventListener('scroll',redraw,{passive:true});addEventListener('resize',redraw);
 entries.forEach(el=>el.addEventListener('toggle',()=>{label();redraw()}));
 label();
 const target=hash=>hash==='#resume'?cv:hash.startsWith('#cv-')?document.getElementById(hash.slice(1)):null;
 function visit(el,focus){
  if(el.matches('details'))el.open=true;
  if(focus){
   const destination=el.querySelector('summary')||el;
   if(!destination.matches('summary'))destination.tabIndex=-1;
   destination.focus({preventScroll:true});
  }
  el.scrollIntoView({behavior:'instant',block:'start'});redraw();
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.button)return;
  const dest=target(link.hash);
  if(!dest)return;
  e.preventDefault();
  if(link.dataset.voice==='zh')language('zh-CN');
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  visit(dest,true);
 });
 function restore(){
  const el=target(location.hash);
  if(el)visit(el,false);
 }
 addEventListener('hashchange',restore);
 if(target(location.hash)){
  restore();
  document.fonts.ready.then(restore);
 }
})();

// Print the currently selected language, then restore the reader's open entries.
(()=>{
 let closed=[];
 addEventListener('beforeprint',()=>{
  if(root.dataset.reader!=='resume')return;
  closed=[...document.querySelectorAll('#resume details:not([open])')];
  closed.forEach(row=>row.open=true);
 });
 addEventListener('afterprint',()=>{
  closed.forEach(row=>row.open=false);
  closed=[];
 });
})();
