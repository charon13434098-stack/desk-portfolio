/* Miso's desk. All gestures feed the same pose and projection as the scroll camera. */
(()=>{
'use strict';
const toy=$('.toy'),tail=$('.tail'),fx=$('#fx'),club=$('#club'),help=$('.prompt'),trigger=$('.play');
const line=$('.linebox'),yarn=$('.yarn'),keys=$('.octave'),sky=$('.skycat'),gift=$('#souvenir');
const buttons=[...club.querySelectorAll('[data-play]')];
const now=()=>performance.now(),bounded=v=>Math.max(-1,Math.min(1,v));
const onDesk=()=>scrollY<Math.max(12,travel*.016);
const at=(x,y)=>{const r=stage.getBoundingClientRect();return [r.left+r.width*x,r.top+r.height*y]};
const timers=new Map();
function after(id,ms,fn){
 clearTimeout(timers.get(id));
 timers.set(id,setTimeout(()=>{timers.delete(id);fn()},ms));
}
let mode='',awakeUntil=0,happyUntil=0,earTime=-1e4,swatTime=-1e4,swingTime=-1e4,nodTime=-1e4;
let lookX=0,lookY=0,which=0,dragTail=null,lastTime=0,previousScroll=0;
let dragBall=null,toss=0,notes='',shots=0,teaIndex=0,stampCount=0,petCount=0,holding=false;
function wake(ms=6200){
 awakeUntil=now()+ms;earTime=now();schedule();
 after('sleep',ms+45,schedule);
}
function swat(right){
 swatTime=now();which=right?1:-1;swingTime=now();nodTime=now();schedule();
}
function gaze(x,y){
 const [a,b]=at(.571,.107);
 lookX=bounded((x-a)/Math.max(60,side*.18));lookY=bounded((b-y)/Math.max(60,side*.15));schedule();
}
function pulse(t,d){return t>=0&&t<d?sin(Math.PI*t/d):0}
window.misoFrame=(t,p,pose)=>{
 if(p>.06&&previousScroll<=.06)clearDesk();
 previousScroll=p;
 if(pose){
  const {wake,x,y,ear,eyes,swing,left,right}=pose;
  Object.assign(kitten,{wake,x,y,ear,eyes:(1-wake+eyes)*(1-window.slowBlink),swing,left,right,nod:0,smile:0});
  toy.classList.toggle('alert',wake>.01);
  lastTime=t;return false;
 }
 const awake=onDesk()&&(t<awakeUntil||holding||mode==='yarn'||mode==='keys');
 const focus=Number(awake);
 const dt=Math.min(software?850:160,Math.max(0,t-lastTime));lastTime=t;
 const ease=1-Math.exp(-dt/(focus>kitten.wake?105:210));
 const blend=(key,target,f=ease)=>{const n=mix(kitten[key],target,f);kitten[key]=Math.abs(n-target)<.004?target:n};
 blend('wake',focus);blend('x',awake?lookX:0);blend('y',awake?lookY:0);
 const joy=awake&&(holding||t<happyUntil);
 blend('smile',joy?1:0,1-Math.exp(-dt/55));
 const blink=!reduced.matches?Math.max(pulse(t%3580,177),window.slowBlink||0):0;
 kitten.eyes=(1-kitten.smile)*(1-blink);
 const flick=t-earTime,sw=t-swatTime,bounce=t-swingTime;
 kitten.ear=Math.max(pulse(flick,270),.62*pulse(flick-298,253),joy?.45:0);
 const reach=Math.max(0,pulse(sw,740))**.65;
 kitten.left=which<0?reach:0;kitten.right=which>0?reach:0;
 kitten.swing=dragTail?dragTail.angle:(bounce<2150?.423*Math.sin(bounce*.0086)*Math.exp(-bounce*.00142):0);
 kitten.nod=.89*pulse(t-nodTime,640);
 toy.classList.toggle('alert',focus>.01||joy);
 return Math.abs(kitten.wake-focus)>.004||Math.abs(kitten.x-(awake?lookX:0))>.004||
   Math.abs(kitten.y-(awake?lookY:0))>.004||Math.abs(kitten.smile-Number(joy))>.004||
   flick<620||sw<830||bounce<2200||t-nodTime<700;
};
function react(text,x=.365,y=.104,ms=1900){
 if(!onDesk())return;
 fx.querySelector('.aside')?.remove();
 const el=document.createElement('span');el.className='aside';el.textContent=text;fx.append(el);
 const half=el.offsetWidth/2+12;
 let [a,b]=at(x,y);
 if(width/height>=.8){
  a=at(.277,.2)[0]-half;b=at(.24,.19)[1];
 }else{
  b=Math.min(at(.35,.045)[1],b);
  const space=$('.intro p').getBoundingClientRect().bottom+el.offsetHeight+4;
  if(b<space)b=space;
 }
 el.style.left=Math.max(half,Math.min(width-half,a))+'px';el.style.top=Math.max(50,b)+'px';
 if(!reduced.matches)el.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0',offset:.14},{opacity:1,offset:.83},{opacity:0,translate:'0 -9px'}],{duration:ms,fill:'forwards'});
 after('bubble',ms,()=>el.remove());
}
function scatter(chars,x,y,n=6,color='var(--red)'){
 if(!onDesk())return;
 for(let i=0;i<(reduced.matches?1:n);i++){
  const s=document.createElement('i');
  if(chars==='paw')s.innerHTML='<svg viewBox="0 0 32 32"><use href="#paw"/></svg>';
  else s.textContent=chars[i%chars.length];
  const a=(i-(n-1)/2)*.51;
  s.style.cssText='left:'+x+'px;top:'+y+'px;color:'+color+';font-size:'+Math.max(16,Math.min(32,side*.026))+'px';
  fx.append(s);
  if(reduced.matches){setTimeout(()=>s.remove(),750);continue}
  const len=Math.min(118,width*.18)*(1+i%3*.15);
  const anim=s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.65},{transform:'translate('+(Math.sin(a)*len-12)+'px,'+(-Math.cos(a)*len-18)+'px) rotate('+(a*22)+'deg)',opacity:0}],{duration:1120+i*65,easing:'cubic-bezier(.18,.7,.32,1)',delay:i*35,fill:'both'});
  anim.onfinish=()=>s.remove();
 }
}
// Small synthesizer voices. The sound switch is the only way to start audio.
function sound(kind,n=0){
 if(!master||$('.sound').getAttribute('aria-pressed')!=='true')return;
 const t=audio.currentTime;
 const voice=(wave,freq,level,duration,delay=0)=>{
  const o=audio.createOscillator(),v=audio.createGain(),start=t+delay;o.type=wave;
  freq.forEach(([when,f],i)=>o.frequency[i?'exponentialRampToValueAtTime':'setValueAtTime'](f,start+when));
  v.gain.setValueAtTime(.0001,start);v.gain.linearRampToValueAtTime(level,start+Math.min(.028,duration*.2));
  v.gain.exponentialRampToValueAtTime(.0001,start+duration);
  o.connect(v).connect(master);o.start(start);o.stop(start+duration+.02);
 };
 if(kind==='meow'){
  for(let h=1;h<=3;h++)voice('sine',[[0,405*h],[.083,705*h],[.19,583*h],[.4,335*h]],.133/(h*h),.65);
 }else if(kind==='purr'){
  for(let i=0;i<27;i++)voice('triangle',[[0,92],[.045,48]],.071+.025*sin(i*.46),.088,i*.044);
 }else if(kind==='key'){
  const f=261.6256*2**([0,2,4,5,7,9,11,12][n]/12);
  [1,2.001,3.006].forEach((mul,i)=>voice('sine',[[0,f*mul]],[.21,.065,.017][i],1.8-i*.38));
 }else if(kind==='tea'){
  [440,550,756,926].forEach((f,i)=>voice('sine',[[0,f*.67],[.096,f]],.093,.255,i*.105));
 }else if(kind==='chime'){
  [523,659,784,1046].forEach((f,i)=>voice('sine',[[0,f]],.125,1.12,i*.11));
 }else voice('triangle',[[0,780],[.09,186]],.11,.22);
}
// One-bit pixel scenes also work when there is no 3D context.
const displayCanvas=$('.mood canvas'),ctx=displayCanvas.getContext('2d');
const sprites={
 cat:['##         ##','###       ###','####     ####','#############','#############','##  #####  ##','##  #####  ##','###### ######','#### # # ####',' ########### ','   #######   '],
 fish:['    ##       ','  ######   ##',' ######## ###','##  #########','##  #########',' ######## ###','  ######   ##','    ##       '],
 cup:['   #   #    ','  #   #     ','   #   #    ','            ','##########  ','######### ##','#########  #','######### ##',' #########  ','  ######    ','            ','########### '],
 moon:['    ####    ','  ####      ',' ####     # ','#####    ###','#####     # ','######      ',' #######  ##','  ######### ','    #####   '],
 leaf:['        ##','     #####','   #### ##','  #### ###','  ### ####','  ## #### ','  # ###   ','  ###     ',' #        ']
};
function icon(c,name,x,y,size){
 sprites[name].forEach((row,j)=>[...row].forEach((bit,i)=>{if(bit==='#')c.fillRect(x+i*size,y+j*size,size,size)}));
}
function monitor(type,label,ms=2550,index=0){
 ctx.clearRect(0,0,64,36);ctx.fillStyle='#ffe2a2';
 if(type==='bars'){
  for(let i=0;i<8;i++){
   const h=i===index?10:Math.round(4+2*Math.cos(i*1.7+index));
   ctx.fillStyle=i===index?'#f38756':'#ffe2a2';
   for(let j=0;j<h;j++)ctx.fillRect(2+i*8,32-3*j,6,2);
  }
 }else{
  icon(ctx,type,32-Math.floor(sprites[type][0].length*1.5),2,3);
  for(const [x,y] of [[4,9],[57,21],[9,27],[54,4]]){
   ctx.fillRect(x,y-2,1,5);ctx.fillRect(x-2,y,5,1);
  }
 }
 $('.mood strong').textContent=label;screenLink.classList.add('show');
 clearTimeout(timers.get('screen'));
 if(ms)after('screen',ms,()=>{if(club.hidden||!mode)screenLink.classList.remove('show')});
}
// The desk doubles as a live preview of the three career paths.
sprites.book=['######  ######','#    ####    #','# ##  ##  ## #','#     ##     #','# ### ## ### #','#     ##     #','# ##  ##  ## #','#     ##     #','######  ######','     ####     '];
sprites.mail=['###############','##           ##','# ##       ## #','#   ##   ##   #','#     ###     #','#    #   #    #','#  ##     ##  #','# #         # #','###############'];
sprites.reply=['##############','#            #','#  ## ## ##  #','#            #','####  ########','   # #        ','   ##         '];
const previews={6:['reply','640 comments'],5:['mail','18 interviews']};
for(const b of document.querySelectorAll('[data-path]')){
 const enter=()=>{if(!onDesk()||!club.hidden)return;
  const n=b.dataset.path;monitor(...previews[n],0);nodTime=earTime=now();lookY=1;lookX=(+n===3?-1:+n===6?0:1);wake(1750);
 };
 const leave=()=>{if(club.hidden&&!root.classList.contains('browsing'))screenLink.classList.remove('show')};
 b.onpointerenter=e=>{if(e.pointerType==='mouse')enter()};b.onpointermove=e=>{if(e.pointerType==='mouse'&&!screenLink.classList.contains('show'))enter()};b.onpointerleave=leave;
 b.onfocus=enter;b.onblur=leave;
}
const savedKey='desk-club-1',stamps=new Set();
try{for(const id of JSON.parse(localStorage.getItem(savedKey)||'[]'))if(buttons.some(b=>b.dataset.play===id))stamps.add(id)}catch{}
function paintStamps(){
 buttons.forEach(b=>b.classList.toggle('stamped',stamps.has(b.dataset.play)));
 $('#badge b').textContent=stamps.size+'/5';$('#badge').classList.toggle('complete',stamps.size===5);
 $('#badge').setAttribute('aria-label',stamps.size===5?'Open your club pass':stamps.size+' of 5 stamps collected');
}
function collect(id){
 if(stamps.has(id))return;
 stamps.add(id);paintStamps();
 try{localStorage.setItem(savedKey,JSON.stringify([...stamps]))}catch{}
 if(stamps.size===5){
  after('win',650,()=>{if(!onDesk()||club.hidden&&mode==='')return;openTray();help.textContent='All five! Tap Pass for your souvenir.';sound('chime');scatter('✦♥',width/2,height*.5,9)});
 }
}
paintStamps();
function openTray(){
 club.hidden=false;trigger.setAttribute('aria-expanded','true');root.classList.add('playing');side=stage.offsetWidth;mid=stage.offsetTop;schedule();
}
function select(id){
 if(id!==mode)notes='';
 mode=id;keys.hidden=id!=='keys';line.hidden=id!=='yarn';
 if(id!=='yarn'){dragBall=null;cancelAnimationFrame(toss)}
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.play)));
}
function closeTray(){
 select('');club.hidden=true;trigger.setAttribute('aria-expanded','false');root.classList.remove('playing');side=stage.offsetWidth;mid=stage.offsetTop;
 holding=false;dragTail=null;awakeUntil=0;happyUntil=0;notes='';screenLink.classList.remove('show');schedule();
}
function clearDesk(){closeTray();fx.replaceChildren();sky.classList.remove('lit')}
function toggleTray(){
 if(!club.hidden){closeTray();return}
 openTray();help.textContent=stamps.size===5?'Your club pass is ready!':'Play with Miso · Collect five stamps';
 react('This is Miso!',.355,.074);wake(3900);lookX=-.67;lookY=.1;
}
trigger.onclick=toggleTray;
$('.exit').onclick=()=>{closeTray();trigger.focus({preventScroll:true})};
function pet(cuddle=false){
 const second=now()<awakeUntil;
 if(now()>awakeUntil)petCount=0;
 petCount++;wake();swingTime=nodTime=now();
 const cozy=cuddle||second&&petCount%2===0;
 happyUntil=now()+(cozy?1850:0);
 lookX=-.2;lookY=.18;swat(petCount%2===0);
 scatter(cozy?'♥':'✦',...at(.582,.058),cozy?6:4);monitor('cat',cozy?'Purrr...':'Miso OS');
 react(cozy?'That’s the spot!':'Oh, hi!',.36,.095);sound(cozy?'purr':'meow');
 collect('pet');
 if(!club.hidden)help.textContent='Try holding or stroking Miso.';
}
$('.miso-hint').onclick=()=>{if(onDesk())toy.click()};
toy.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&onDesk()){earTime=now();schedule()}});
let press=null,ignoreTap=false;
toy.onpointerdown=e=>{
 if(e.button!==0)return;
 ignoreTap=false;press={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0};toy.setPointerCapture(e.pointerId);
 after('hold',480,()=>{if(press&&!holding){holding=true;ignoreTap=true;pet(true)}});
};
toy.onpointermove=e=>{
 if(!press||e.pointerId!==press.id)return;
 press.travel+=Math.abs(e.clientX-press.x);press.x=e.clientX;
 if(press.travel>19&&!holding){holding=true;ignoreTap=true;pet(true)}
 if(holding){gaze(e.clientX,e.clientY);if(press.travel>74){press.travel=0;earTime=swingTime=now();scatter('♥',e.clientX,e.clientY,3);sound('purr')}}
};
toy.onlostpointercapture=toy.onpointercancel=toy.onpointerup=()=>{press=null;holding=false;clearTimeout(timers.get('hold'))};
toy.onclick=e=>{if(!ignoreTap||!e.detail)pet();ignoreTap=false};
tail.onpointerdown=e=>{
 if(e.button!==0)return;
 dragTail={start:e.clientX,angle:0};tail.setPointerCapture(e.pointerId);wake();lookX=1;lookY=-.45;
};
tail.onpointermove=e=>{if(dragTail){dragTail.angle=Math.max(-.115,Math.min(.435,(e.clientX-dragTail.start)/100));schedule()}};
function releaseTail(){
 dragTail=null;swingTime=now();wake(3800);swat(true);sound('pop');monitor('cat','Hey!');scatter('!?',...at(.677,.189),3);
}
tail.onpointerup=releaseTail;tail.onpointercancel=tail.onlostpointercapture=()=>{if(dragTail){dragTail=null;schedule()}};
tail.onclick=e=>{if(!e.detail)releaseTail()};
document.addEventListener('pointermove',e=>{
 if(onDesk()&&now()<awakeUntil&&!dragBall&&mode!=='yarn'&&!holding&&!dragTail&&e.pointerType==='mouse')gaze(e.clientX,e.clientY);
},{passive:true});
$('.portrait').addEventListener('pointerenter',()=>{nodTime=now();lookX=-1;lookY=.15;wake(2400)});
// A hanging ball with a slack line. A tap tosses it for people who cannot drag.
let ballXY=[0,0],didDrag=false;
function placeBall(x,y){
 const [ax,ay]=at(.465,.089),r=yarn.offsetWidth/2;
 x=Math.max(r+2,Math.min(width-r-2,x));y=Math.max(r,Math.min(height-r,y));
 ballXY=[x,y];yarn.style.transform='translate('+(x-r)+'px,'+(y-r)+'px) rotate('+((x-ax)*.76)+'deg)';
 $('.linebox>svg path').setAttribute('d','M'+ax+' '+ay+' C'+(ax-35)+' '+(ay+70)+' '+(x-33)+' '+(y+62)+' '+x+' '+y);
 gaze(x,y);
}
function originBall(){if(mode==='yarn')placeBall(...at(.455,.358))}
function catchBall(){
 shots++;collect('yarn');swat(ballXY[0]>at(.573,.222)[0]);sound('pop');wake(4100);
 scatter('✦',...ballXY,7);monitor('fish','Catch × '+shots);
 help.textContent=shots%3?'Caught! Toss again · '+shots:'Hat trick! A fish for Miso.';
 if(shots%3===0){react('What a catch!');sound('chime');scatter('♥✦',...at(.581,.184),10)}
}
function arc(x,y,auto){
 const from=[...ballXY],start=now();
 cancelAnimationFrame(toss);
 function tick(t){
  if(mode!=='yarn')return;
  const f=reduced.matches?1:clamp((t-start)/490),u=f*f*(3-2*f);
  placeBall(mix(from[0],x,u),mix(from[1],y,u)-sin(Math.PI*f)*Math.min(50,side*.055));
  if(f<1)toss=requestAnimationFrame(tick);
  else if(auto){catchBall();after('return',330,()=>{if(mode==='yarn'&&!dragBall)arc(...at(.455,.358),false)})}
 }
 toss=requestAnimationFrame(tick);
}
function launch(){
 clearTimeout(timers.get('return'));arc(...at(shots%2?.584:.561,.218),true);
}
yarn.onpointerdown=e=>{
 if(e.button!==0)return;
 cancelAnimationFrame(toss);clearTimeout(timers.get('return'));didDrag=false;
 dragBall=[e.clientX,e.clientY];yarn.setPointerCapture(e.pointerId);
};
yarn.onpointermove=e=>{
 if(!dragBall)return;
 if(hypot(e.clientX-dragBall[0],e.clientY-dragBall[1])>5)didDrag=true;
 if(didDrag)placeBall(e.clientX,e.clientY);
};
yarn.onpointerup=()=>{
 dragBall=null;
 if(!didDrag)return;
 const [x,y]=at(.573,.222);
 if(hypot(x-ballXY[0],y-ballXY[1])<Math.max(47,side*.076)){
  catchBall();after('return',395,()=>{if(mode==='yarn')arc(...at(.455,.358),false)});
 }else{help.textContent='A little closer to the paws!';arc(...at(.455,.358),false)}
};
yarn.onclick=e=>{if(!didDrag||!e.detail)launch();didDrag=false};
yarn.onpointercancel=()=>{dragBall=null;originBall()};
addEventListener('resize',originBall);
const letters='ASDFGHJK',normals=['C','D','E','F','G','A','B','C+'];
function music(i){
 if(mode!=='keys')choose('keys');
 const key=keys.children[i];key.classList.add('down');after('key'+i,245,()=>key.classList.remove('down'));
 notes=(notes+letters[i]).slice(-4);sound('key',i);
 lookX=(i-3.5)/3.5;lookY=-.7;wake();swat(i>3);
 collect('keys');scatter('♪♫',...at(.526+.026*i,.815),3,'#c47229');
 monitor('bars',normals[i]+'  ♪',1900,i);
 if(notes==='ADGK'){
  help.textContent='Secret song · The Harbor Waltz';
  monitor('fish','Encore!',4800);react('Our song!',.35,.09);scatter('♫✦',...at(.55,.19),10);
  [7,6,4,2,4,5,4,2,1,0].forEach((n,j)=>after('song'+j,230*(j+1),()=>{
   if(mode!=='keys'||!onDesk()||notes!=='ADGK')return;
   sound('key',n);swat(j%2);lookX=(n-3.5)/3.5;
   keys.children[n].classList.add('down');after('key'+n,180,()=>keys.children[n].classList.remove('down'));
   if(j===9)help.textContent='A D G K · Play it again!';
  }));
 }
}
[...letters].forEach((key,i)=>{
 const button=document.createElement('button');button.textContent=key;
 button.setAttribute('aria-label','Note '+normals[i]+' · '+key);button.onclick=()=>music(i);keys.append(button);
});
function tea(){
 const fortune=['Fresh ideas','Slow down','Stay curious','Tea for two'][teaIndex++%4];
 wake();lookX=.9;lookY=-.82;sound('tea');collect('tea');
 monitor('cup',fortune,3700);react(fortune+'!',.35,.095);
 const [x,y]=at(.817,.706);scatter('♡♨',Math.min(x,width-48),y,5,'#cc7154');
 if(!club.hidden)help.textContent='Tea leaf no. '+teaIndex+' · '+fortune;
}
for(const [x,y] of [[39,83],[42,25],[80,47],[114,47],[147,22],[154,90],[125,119],[69,119],[185,98],[206,67],[193,54]]){
 const star=document.createElementNS('http://www.w3.org/2000/svg','path');
 star.setAttribute('d','M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6Z');
 star.setAttribute('transform','translate('+x+' '+y+')');star.classList.add('spark');sky.firstElementChild.append(star);
}
function stars(){
 if(!root.classList.contains('evening'))$('.mode').click();
 wake();lookX=.78;lookY=.95;collect('stars');sound('chime');monitor('moon','Harbor  ☆',3300);
 sky.classList.remove('lit');void sky.offsetWidth;sky.classList.add('lit');
 if(!reduced.matches)for(let i=0;i<3;i++){
  const meteor=document.createElement('i');
  meteor.style.cssText='width:12vw;height:2px;background:linear-gradient(90deg,#fff3b7,transparent);right:'+(4+i*27)+'vw;top:7%;border-radius:50%;transform:rotate(-31deg)';
  fx.append(meteor);
  const anim=meteor.animate([{translate:'9vw -5vw',opacity:0},{opacity:1,offset:.22},{translate:'-24vw 15vw',opacity:0}],{duration:1190,delay:380*i,fill:'both'});
  anim.onfinish=()=>meteor.remove();
 }
 help.textContent='Miso in the stars · A harbor night.';
}
$('.mode').addEventListener('click',()=>{if(!root.classList.contains('evening'))sky.classList.remove('lit')});
function choose(id){
 openTray();select(id);
 if(id==='pet'){pet(awakeUntil>now());return}
 if(id==='keys'){
  notes='';wake();lookX=.32;lookY=-.55;
  help.textContent='Try A D G K  ·  '+($('.sound').getAttribute('aria-pressed')==='true'?'Find the secret song':'Turn Sound on to hear');
  monitor('bars','A D G K',3300,2);
 }else if(id==='tea')tea();
 else if(id==='stars')stars();
 else if(id==='yarn'){
  wake();originBall();help.textContent='Drag the yarn to Miso or tap to toss.';
  monitor('fish','Catch me!',3000);
 }
}
buttons.forEach(b=>b.onclick=()=>choose(b.dataset.play));
$('.sound').addEventListener('click',()=>{if(mode==='keys')help.textContent='Try A D G K · Find the secret song'});
$('.piano').onclick=()=>choose('keys');$('.tea').onclick=tea;
$('.leaves').onclick=()=>{
 wake();lookX=-1;lookY=-.1;swat(false);sound('pop');monitor('leaf','New growth');
 const [x,y]=at(.172,.37);scatter('❧❦',Math.max(34,x),y,6,'#67954f');
 react('A little sunshine.',.37,.10);
};
window.deskCast={at,react,scatter,monitor,sound,wake,gaze,swat,closeTray,clearDesk,
  nudge(x,y,ms=2600){lookX=x;lookY=y;nodTime=swingTime=now();wake(ms)},
  happy(ms){happyUntil=now()+ms;wake(ms+500);after('grin',ms+5,schedule)},
  sprite(k,rows){sprites[k]=rows}
};
for(const [cls,txt] of Object.entries({leaves:'Rustle!',volumes:'Turn a page',tail:'Flick!',piano:'Play a tune',tea:'Tea time'}))$('.'+cls).dataset.hint=txt;
$('.seal').onclick=()=>{
 stampCount++;const r=$('.seal').getBoundingClientRect();sound('pop');
 if(!reduced.matches)$('.seal').animate([{scale:'1'},{scale:'.71',offset:.38},{scale:'1.16',offset:.79},{scale:'1'}],{duration:315});
 const [x,y]=at(.574,.115);
 if(stampCount%3){
  scatter('paw',r.left,r.bottom,3);monitor('cat','Stamp '+(stampCount%3)+'/3');return;
 }
 wake();happyUntil=now()+1800;after('grin',1820,schedule);swat(true);react('Miso approved!');sound('chime');monitor('cat','Approved!');
 for(let i=0;i<9;i++){
  const f=document.createElement('i'),u=(i+1)/10;
  f.innerHTML='<svg viewBox="0 0 32 32"><use href="#paw"/></svg>';fx.append(f);
  f.style.cssText='top:'+(mix(r.bottom,y,u)+8*(i%2))+'px;left:'+(mix(r.left,x,u)+30*sin(u*3.14))+'px;transform:rotate(145deg);font-size:18px';
  if(reduced.matches){setTimeout(()=>f.remove(),1500);continue}
  const a=f.animate([{opacity:0},{opacity:1,offset:.08},{opacity:.87,offset:.71},{opacity:0}],{duration:1850,delay:90*i,fill:'both'});a.onfinish=()=>f.remove();
 }
};
// Draw a locally downloadable keepsake. No identifiers or network requests.
function pass(){
 if(stamps.size<5){
  help.textContent='Next · '+buttons.filter(b=>!stamps.has(b.dataset.play)).map(b=>b.textContent.trim()).join(' / ');return;
 }
 const card=gift.querySelector('canvas'),g=card.getContext('2d');
 const ink='#213c37',cream='#fff2d2',red='#d14a2d';
 const date=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'short',day:'2-digit'}).format(new Date());
 g.fillStyle=ink;g.fillRect(0,0,900,570);g.fillStyle=cream;g.fillRect(22,22,856,526);
 g.fillStyle=red;g.fillRect(48,48,804,70);g.fillStyle=cream;g.textAlign='left';
 g.font='24px monospace';g.fillText('DESK   ✳   CLUB',72,92);g.fillText('MEMBER   05 / 05',592,92);
 g.fillStyle=ink;g.font='86px Display, Georgia';g.fillText('Miso Club',60,243);
 g.font='46px Hand,cursive';g.fillText('Official desk companion',66,314);
 g.fillStyle=red;icon(g,'cat',600,163,17);
 for(let i=0;i<5;i++){
  const x=98+i*91;g.beginPath();g.arc(x,390,32,0,Math.PI*2);g.strokeStyle=red;g.lineWidth=3;g.stroke();
  g.fillText('✓',x-16,405);
 }
 g.strokeStyle=ink;g.setLineDash([7,9]);g.beginPath();g.moveTo(46,454);g.lineTo(854,454);g.stroke();g.setLineDash([]);
 g.fillStyle=ink;g.font='24px monospace';g.fillText('ROBIN LIN   /   '+date.toUpperCase(),62,510);
 for(let i=0;i<53;i++)g.fillRect(589+i*4.6,473,1+((i*13)%7)*.44,44);
 gift.querySelector('a').href=card.toDataURL('image/png');sound('chime');gift.showModal();
}
$('#badge').onclick=pass;gift.querySelector('button').onclick=()=>gift.close();
gift.addEventListener('click',e=>{if(e.target===gift)gift.close()});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if($('#career')?.open||$('#files').open||window.inkActive)return;
 if(gift.open){e.stopImmediatePropagation();return}
 if(!onDesk())return;
 if(e.key==='Escape'&&!club.hidden){e.stopImmediatePropagation();closeTray();trigger.focus({preventScroll:true});return}
 if(e.key==='?'&&!e.repeat)toggleTray();
 const i=letters.indexOf(e.key.toUpperCase());
 if(i>=0&&e.key.length===1&&!e.repeat)music(i);
},true);
addEventListener('scroll',()=>{if(!onDesk()&&(!club.hidden||screenLink.classList.contains('show')||sky.classList.contains('lit')))clearDesk()},{passive:true});
})();
