/* Reversible tracking shots. Every anchor is a UV on the same 2:1 desk. */
(()=>{
'use strict';
const pages=[
 ['The desk','Hello, I’m <em>Robin.</em>','I read at this desk in two ways. Old postcards in the morning, messages from people in the afternoon.','书桌','你好，我是<em>小满。</em>','同一张书桌上，我有两种读法。上午读旧明信片，下午读大家发来的消息。','Wink','眨眨眼'],
 ['The book stack','Between <em>the lines.</em>','I used to work on maps, where one wrong letter sends you to another town. I still read slowly.','手边的书','字里<em>行间。</em>','我做过地图编辑。错一个字，就会把人带到另一座小镇。所以我到现在还读得很慢。','Read the margin','读页边批注'],
 ['Tea & a keyboard','One more <em>question.</em>','For Paper Plane, I asked 18 people about their morning mail. The best answers came after the tea was poured.','茶杯与键盘','再问<em>一句。</em>','为了纸飞机，我问了 18 个人早上怎样处理邮件。最好的回答，总在倒完茶之后。','Refill the cup','续杯']
];
// Three stops. Scroll positions run from 0 to SPAN, and the last .30 of that
// range is the move into the computer.
const SPAN=.84,marks=[.14,.3,.46],tour=document.createElement('section');
tour.id='desk-tour';tour.hidden=tour.inert=true;tour.setAttribute('aria-label','Around the desk');
tour.innerHTML=`<div class="paper-wash"></div><div class="tour-progress" aria-hidden="true"></div><div class="tour-bar"><button class="tour-back">↑ &nbsp; Desk</button><button class="tour-lang">中文</button><a href="#resume" class="tour-cv">Résumé</a><a href="#work">Work &nbsp; ↘</a></div>
<div class="tour-page"><div class="tour-loc"></div><h2></h2><p></p><button class="tour-try"></button></div>
<button class="tour-touch" tabindex="-1" aria-hidden="true"></button>
<div class="tour-note" role="status"></div>
<nav class="tour-index" aria-label="Desk views">${marks.map((m,i)=>'<button aria-label="'+pages[i][0]+'"><span>0'+(i+1)+'</span></button>').join('')}<button class="tour-next" aria-label="Next view">↓</button></nav>`;
room.append(tour);
// Pen marks are projected in desk coordinates so they reverse with their objects.
const details=[
 [.244,.154,.056,100,100,['M81 40 Q77 24 65 10','M63 59 Q44 43 19 40','M56 82 Q35 78 22 88']],
 [.313,.913,.153,300,58,['M15 14 Q99 2 279 17 Q166 13 73 28 Q165 21 209 26','M264 29 Q277 8 287 28 Q296 16 299 25 Q299 34 282 43 Q263 36 264 29']],
 [.816,.591,.093,130,140,['M61 130 C99 98 31 91 61 65 C85 44 119 24 97 13 C84 7 75 18 71 31 C66 9 39 5 37 24 Q34 40 70 58','M37 123 C39 98 3 91 28 68','M93 113 C77 91 118 79 104 60']]
];
const marksSVG=document.createElementNS('http://www.w3.org/2000/svg','svg');
marksSVG.setAttribute('aria-hidden','true');marksSVG.classList.add('scroll-ink');
tour.prepend(marksSVG);
function drawMark(i,x,y,L,d,alpha){
 const [u,v,w,bw,bh,paths]=details[i];
 if(marksSVG.dataset.ink!==String(i)){
  marksSVG.dataset.ink=i;
  marksSVG.setAttribute('viewBox','0 0 '+bw+' '+bh);
  marksSVG.innerHTML=paths.map(path=>'<path pathLength="1" d="'+path+'"/>').join('');
 }
 const ink=marksSVG.style;
 ink.left=x+(u-.5)*L+'px';ink.top=y+(v-.5)*L/2+'px';ink.width=w*L+'px';
 ink.opacity=alpha;
 for(const [j,line] of [...marksSVG.children].entries()){
  line.style.strokeDashoffset=1-smooth(-.06+j*.012,-.014+j*.006,d);
 }
}
const page=$('.tour-page'),target=$('.tour-touch'),note=$('.tour-note'),langs=$('.tour-lang'),back=$('.tour-back'),work=$('.tour-bar a:last-child'),cvLink=$('.tour-cv'),next=$('.tour-next'),buttons=[...tour.querySelectorAll('nav button')].slice(0,3);
const jump=r=>{const top=Math.min(1,r/SPAN)*travel;scrollTo({top,behavior:Math.abs(scrollY-top)>height*2?'instant':'smooth'})};
// Miso’s motion was timed for four stops. Pass quickly over the retired one.
window.deskClock=s=>{const r=s*SPAN;return r+.16*smooth(.31,.41,r)};
let current=-1,zh=false,action=-1e4,last=-1;
const text=(el,txt)=>{el.textContent=txt};
function setCopy(i){
 const info=pages[i],j=zh?3:0;
 current=i;action=-1e4;
 tour.dataset.view=i;tour.dataset.side=i?'right':'left';tour.lang=zh?'zh-CN':'en';
 text(cvLink,zh?'简历':'Résumé');cvLink.dataset.voice=zh?'zh':'en';
 cvLink.href=['#resume','#cv-archive','#cv-research'][i];
 text(back,zh?'↑　书桌':'↑　Desk');text(langs,zh?'EN':'中文');text(work,zh?'作品　↘':'Work　↘');
 text($('.tour-loc'),'0'+(i+1)+'　/　'+info[j]);page.querySelector('h2').innerHTML=info[j+1];
 text(page.querySelector('p'),info[j+2]);text($('.tour-try'),info[zh?7:6]+'  ↗');
 next.setAttribute('aria-label',zh?'下一幕':'Next view');
 buttons.forEach((b,n)=>{b.setAttribute('aria-label',pages[n][j]);b.setAttribute('aria-current',i===n?'step':'false')});
 note.getAnimations().forEach(a=>a.cancel());note.replaceChildren();
}
back.onclick=()=>jump(0);langs.onclick=()=>{zh=!zh;setCopy(current);schedule()};
buttons.forEach((b,i)=>b.onclick=()=>jump(marks[i]));
next.onclick=()=>jump(marks[current+1]||1);
document.addEventListener('keydown',e=>{
 if(tour.inert||tour.hidden||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  jump(e.key==='ArrowLeft'?marks[current-1]||0:marks[current+1]||1);
 }
});
$('.explore').onclick=e=>{if(travel){e.preventDefault();jump(marks[0])}};
function respond(){
 action=performance.now();schedule();
 const i=current;
 const words=zh?['你好！','我的笔记 · 800 多张明信片，每张都有人读过。','续满了。']:['Hi there!','In my notes: 800+ postcards, each one read by a person.','Fresh tea!'];
 note.getAnimations().forEach(a=>a.cancel());note.dataset.effect=i;text(note,words[i]);
 if(i===2)for(let j=0;j<3;j++)note.append(document.createElement('i'));
 note.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0',offset:.14},{opacity:1,translate:'0 -5px',offset:.8},{opacity:0,translate:'0 -18px'}],{duration:i===1?3800:1890,easing:'ease-out'});
 window.deskCast.sound(['pop','key','tea'][i],3);
}
target.onclick=$('.tour-try').onclick=respond;
window.tourExpression=t=>{
 const age=t-action;
 if(age>1120||tour.hidden)return false;
 const wave=clamp(1.52*sin(Math.PI*age/1120));
 if(current===0)attention[2]=wave;
 return current===0;
};
// [object u, v, screen x, y, crop width in vw and vh]. Last shot hands off to CRT.
const wide=[
 [.334,.235,.657,.404,2.04,3.35],[.295,.708,.254,.528,1.91,3.25],
 [.79,.764,.346,.57,1.85,3.23],
 [.59,.46,.5,.49,1.46,2.58]
];
const tall=[
 [.333,.254,.5,.605,3.65,1.79],[.32,.71,.5,.657,3.81,1.93],
 [.803,.746,.51,.668,3.63,1.8],
 [.591,.456,.5,.5,2.48,1.7]
];
function pose(a){
 const L=Math.min(a[4]*width,a[5]*height);
 return [a[2]*width-(a[0]-.5)*L,a[3]*height-(a[1]-.5)*L/2,L];
}
const header=$('header'),intro=$('.intro');
window.rideFrame=s=>{
 const r=s*SPAN;
 if(last!==r){
  header.inert=r>.05;intro.inert=r>.06;
  last=r;
 }
 const amount=smooth(.014,.115,r)*(1-smooth(.605,.71,r));
 window.deskShot=null;
 const visible=r>.066&&r<.561;
 if(tour.hidden===visible)tour.hidden=!visible;
 if(amount){
  const shots=width/height<=.88?tall:wide;
  const n=Math.min(2,Math.max(0,Math.floor((r-.14)/.16)));
  const t=smooth(marks[n]+.028,marks[n]+.137,r);
  const a=pose(shots[n]),b=pose(shots[n+1]);
  const [x,y,L]=a.map((v,j)=>mix(v,b[j],t));
  window.deskShot={amount,zoom:L/side,x,y};
  if(visible){
   const i=Math.min(2,Math.max(0,Math.round((r-.14)/.16)));
   if(i!==current)setCopy(i);
   const d=r-marks[i],alpha=1-smooth(.041,.08,Math.abs(d));
   const nav=smooth(.066,.109,r)*(1-smooth(.5,.561,r));
   tour.inert=nav<.33;page.inert=target.inert=alpha<.5;
   drawMark(i,x,y,L,d,alpha);
   tour.style.opacity=nav;
   tour.style.setProperty('--read-position',clamp((r-.066)/.495));
   tour.style.setProperty('--show',alpha);
   page.style.transform='translateY('+(-Math.sign(d)*(1-alpha)*22)+'px)';
   const u=[.334,.307,.816][i],v=[.237,.715,.814][i];
   const px=x+(u-.5)*L,py=y+(v-.5)*L/2;
   tour.style.setProperty('--sx',px+'px');tour.style.setProperty('--sy',py+'px');
   tour.style.setProperty('--sw',L*[.126,.26,.112][i]+'px');
  }
 }
 if(r<.12)return .229*smooth(0,.12,r);
 if(r<.54)return .229+.06*(r-.12)/.42;
 return .289+.711*(r-.54)/.3;
};
schedule();
})();
