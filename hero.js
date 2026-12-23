/* The desk, before the camera leaves it. No new scroll sections or navigation. */
(()=>{
'use strict';
const {at,nudge,wake,gaze,swat,happy,monitor,sound,react,clearDesk,sprite}=window.deskCast;
const $all=s=>[...document.querySelectorAll(s)],intro=$('.intro'),moment=$('.moment'),pager=$('.pager'),map=$('.map'),bell=$('.chime'),art=$('.prints');
const inside=()=>scrollY<Math.max(8,travel*.012),now=()=>performance.now();
const wave=(t,d)=>t>=0&&t<d?Math.sin(t*Math.PI/d):0;
const animate=(el,frames,duration,easing='cubic-bezier(.2,.75,.3,1)')=>{if(!reduced.matches)return el.animate(frames,{duration,easing})};
let tx=0,ty=0,wink=-5000,lock=0,blink=-5000,lookEnd=0,eyeX=0,eyeY=0;
function glance(x,y,d=1750){
 eyeX=x;eyeY=y;lookEnd=now()+d;schedule();
}
function winkAt(){wink=now();glance(.4,-.1,1000);sound('pop')}
function point(x,y){
 const [a,b]=at(.336,.232);
 tx=Math.tanh((x-a)/(side*.22));ty=Math.tanh((y-b)/(side*.19));
 room.style.setProperty('--lamp',Math.round(100*x/width)+'%');
 if(software){if(now()-lock<185)return;lock=now()}
 schedule();
}
document.addEventListener('pointermove',e=>{
 if(inside()&&e.pointerType==='mouse'&&!reduced.matches&&!$('#files').open)point(e.clientX,e.clientY);
},{passive:true});
document.addEventListener('pointerleave',()=>{tx=ty=0;schedule()});
window.deskAct=(t,p)=>{
 if(p>.065||reduced.matches){attention.fill(0);window.slowBlink=0;return false}
 const active=lookEnd>t,limit=1-smooth(.025,.065,p);
 const aimX=limit*(active?eyeX:tx),aimY=limit*(active?eyeY:ty);
 const ease=software?1:.26;
 attention[0]=mix(attention[0],aimX,ease);attention[1]=mix(attention[1],aimY,ease);
 const lid=software?0:wave(t%4950,215);
 attention[2]=limit*Math.max(lid,Math.min(1,1.65*wave(t-wink,720)));
 attention[3]=limit*lid;
 window.slowBlink=Math.min(1,1.24*wave(t-blink,1020));
 return t-wink<750||t-blink<1100||(!software&&(Math.abs(aimX-attention[0])+Math.abs(aimY-attention[1])>.012));
};
// Four winds. The painted paper slip and the air share the same season.
const winds=[
 ['春','Sakura','#cb4329','#ffd6dc','#e79887','M10 23C-6 11 1-2 9 1L11 5 14 1C25 4 20 17 10 23'],
 ['夏','Summer','#217666','#bcd8a5','#3d8269','M3 22Q0 0 22 2Q21 22 3 22M3 22L17 7L7 20'],
 ['秋','Ginkgo','#b4661c','#ffd879','#d98518','M11 18Q0 16 0 8Q2 1 10 1L12 8 13 1Q21 2 23 8Q20 16 13 18L14 24H12Z'],
 ['冬','Snowfall','#43749b','#fff','#79a5c7','M11 0H13V9L20 3 21 5 15 11H24V13H15L21 19 20 21 13 15V24H11V15L4 21 3 19 9 13H0V11H9L3 5 4 3 11 9Z']
];
let season=0,chimeTimer,windDrag=null,dragged=false;
function leaf(n,i){
 const w=winds[n];
 return '<svg viewBox="0 0 24 24"><path fill="'+w[3+i%2]+'" d="'+w[5]+'"/></svg>'
}
function floaters(){
 const box=$('.drift');box.replaceChildren();
 const count=width<650?10:19;
 for(let i=0;i<count;i++){
  const el=document.createElement('i'),size=(7+(i*17%12))*(width<650?.7:1);
  el.style.cssText='width:'+size+'px;height:'+size+'px;left:'+((i*43.27+4)%100)+'%;--duration:'+(13+i%8*1.51)+'s;--start:-'+((i*8.2+4)%31)+'s;--height:'+(i*31%90)+'%;--strength:'+(i%3===0?.34:.68);
  el.innerHTML=leaf(season,i);box.append(el);
 }
}
function gust(x,y,n=14){
 if(reduced.matches)return;
 const trail=$('.trail');
 for(let i=0;i<n;i++){
  const el=document.createElement('i'),dx=(x<width*.5?1:-1)*width*(.12+((i*77)%20)/23);
  const dy=height*(.23+.57*(i%7)/6),size=11+17*(i%5)/4;
  el.style.cssText='top:'+y+'px;left:'+x+'px;width:'+size+'px;height:'+size+'px';
  el.innerHTML=leaf(season,i);trail.append(el);
  const a=el.animate([{opacity:0,transform:'scale(.2)'},{opacity:.94,offset:.11},{transform:'translate('+dx*.52+'px,'+(-68+sin(i*5)*105)+'px) rotate('+(i*137)+'deg)',offset:.43},{opacity:.8,offset:.76},{transform:'translate('+dx+'px,'+dy+'px) rotate('+(540+i*37)+'deg)',opacity:0}],{duration:2400+i%6*310,delay:42*i,fill:'both',easing:'ease-out'});
  a.onfinish=()=>el.remove();
 }
}
function ring(dir=1){
 season=(season+dir+4)%4;const w=winds[season];
 bell.querySelector('text').textContent=w[0];bell.querySelector('span').textContent=w[1];bell.style.setProperty('--wish',w[2]);
 bell.classList.remove('rung');void bell.offsetWidth;bell.classList.add('rung');
 clearTimeout(chimeTimer);chimeTimer=setTimeout(()=>{bell.classList.remove('rung');bell.querySelector('span').textContent='Ring me'},3100);
 floaters();const b=bell.getBoundingClientRect();gust(b.left+b.width*.5,b.bottom-23,22);
 nudge(-1,.7);glance(-.91,-.7);ping([784,880,659,1046][season]);setTimeout(()=>ping([1175,1318,988,1568][season]),120);
}
bell.onpointerdown=e=>{if(e.button!==0)return;windDrag=e.clientX;dragged=false;bell.setPointerCapture(e.pointerId)};
bell.onpointermove=e=>{
 if(windDrag===null)return;
 const dx=e.clientX-windDrag;dragged=Math.abs(dx)>12;
 bell.style.transform='rotate('+Math.max(-28,Math.min(28,-dx/3))+'deg)';
};
bell.onpointerup=e=>{
 const dir=e.clientX<windDrag?-1:1;
 bell.style.transform='';windDrag=null;if(dragged)ring(dir);
};
bell.onpointercancel=()=>{windDrag=null;bell.style.transform=''};
bell.onclick=e=>{if(!dragged||!e.detail)ring();dragged=false};
$('.starlight').after($('.air'));floaters();
// Each of the three books and three disks has an illustration, a result
// and a different icon on the CRT. The motion is a page turn within the hero.
const stories={
 hello:[
  ['Harbor City','Hi, I’m <em>Robin.</em>','I write short copy and ask people how they use things.','cat','Hello!','en'],
  ['海港城','你好，我是林小满','我写短文案，也喜欢问大家怎样使用一件东西。','leaf','Ni hao!','zh'],
  ['港町','林小満です','短い文章を書き、道具の使い方を人に聞いています。','cup','Konnichiwa','ja']
 ],
 book:[
  ['01 · Harbor University','800+ <em>postcards</em>','The machine reads each card first. Then I do.','book','Postcards'],
  ['02 · Foxglove Maps','Two <em>atlases</em>','I followed two pocket atlases from first draft to print.','book','2 atlases'],
  ['03 · Corner Shelf','Life on <em>the shelf</em>','I set out two themed tables and helped with three talks.','leaf','2 + 3']
 ],
 disk:[
  ['01 · Open Door','120+ <em>members</em>','I built a place for tenants to leave notes for the next person.','door','Open Door'],
  ['02 · Night Lap','640 <em>comments</em>','I wrote the copy for a poster that unlocked for one evening.','reply','Night Lap'],
  ['03 · Paper Plane','18 <em>interviews</em>','I listened to people describe their morning mail.','mail','Paper Plane'],
  ['04 · Harbor Files','800+ <em>postcards</em>','I follow each request past the permit, to what happened next.','book','Harbor']
 ]
};
sprite('door',['  ##########  ','  #        #  ','  # ##  ## #  ','  # ##  ## #  ','  #        #  ','  # ##  #### ','  # ##  ## #  ','  #        #  ','  #        #  ','##############']);
let page=-1,kind='',pageDirection=1,lastBook=-1,lastDisk=-1;
const colors=['#17796b','#c24124','#326baa','#a5661a'];
function panorama(k,i){
 const c=(k==='book'?['#326356','#a13824','#876439']:colors)[i],accent=k==='hello'?'#c6432a':c;
 moment.style.setProperty('--accent',accent);
 const side=i%2===0?1:-1;
 const paths=[];
 const add=s=>paths.push(s);
 // Woodblock ridges with a pale sun. The right bank is deeper in colour.
 if(k==='book'||k==='hello'||i===3){
  add('<ellipse cx="'+(k==='hello'?1210:1240)+'" cy="338" rx="127" ry="'+127*width/height/1.6+'" fill="#e95831" opacity=".23"/>');
  for(let n=0;n<4;n++){
   let d='M-10 772';
   for(let j=-1;j<122;j++){
    const peak=108*Math.sin(j*.084+n*1.9)+43*Math.cos(j*.163+2*n)+13*Math.sin(j*.812);
    d+=' L'+j*12+' '+Math.floor(476+n*81+peak+134*Math.sin(j*.026));
   }
   add('<path d="'+d+'V960H-10Z" opacity="'+(.11+n*.052)+'"/>');
  }
  for(let j=0;j<(width/height<.8?0:6);j++){
   add('<path transform="translate('+(1080+j*33)+' '+(222+Math.cos(j)*19-j*8)+') rotate('+(-14+j*3)+')" d="M0 0Q12-2 17 7Q20-2 37-4Q24 1 17 12Q8 2 0 0" opacity=".69"/>');
  }
 }else if(i===2){
  add('<path fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="9 11" d="M-12 615Q48 254 326 344C706 514 972 380 1206 450C1485 535 1340 712 1255 642S1248 422 1328 258"/>');
  for(const [x,y,r,s] of [[1160,width/height<.8?339:278,-21,1.5],[82,529,19,.84],[1220,670,10,.42]]){
   add('<g transform="translate('+x+' '+y+') scale(1 '+width/height/1.6+') rotate('+r+') scale('+s+')"><path d="M0 0L147-19 32 67 27 26Z" opacity=".27"/><path d="M27 26L147-19 39 36 32 67Z" opacity=".7"/><path d="M39 36L147-19 59 62Z" fill="#fff5e4"/></g>');
  }
 }else if(i===1){
  add('<ellipse cx="1235" cy="386" rx="185" ry="'+185*width/height/1.6+'" opacity=".12"/>');
  for(let j=0;j<6;j++)add('<path d="M-60 '+(539+j*19)+'C376 150 965 921 1499 '+(318+j*23)+'" fill="none" stroke="currentColor" stroke-width="'+(j===0?5:2)+'" opacity=".45"/>');
  for(const x of [0,1190])for(let a=0;a<9;a++)for(let b=0;b<6;b++)if((a+b)%2===0)add('<rect transform="translate('+x+' 406) skewY(-23) skewX(-12)" x="'+a*34+'" y="'+b*34+'" width="34" height="34" opacity="'+(.2+.25*a/8)+'"/>');
 }else{
  add('<ellipse cx="1212" cy="352" rx="146" ry="'+146*width/height/1.6+'" fill="#ff8140" opacity=".42"/>');
  for(let n=0;n<10;n++)add('<path d="M-10 '+(585+n*20)+'q110 -72 220 0t220 0t220 0t220 0t220 0t220 0t220 0" stroke="currentColor" stroke-width="2" fill="none" opacity=".29"/>');
  for(let j=0;j<9;j++)add('<path d="M1243 417Q1321 313 1427 440Q1313 391 1243 417" transform="rotate('+(j*36-172)+' 1243 417)" opacity=".45"/>');
  add('<path d="M1240 412Q1302 577 1233 702L1272 700Q1328 543 1244 412Z" opacity=".61"/>');
 }
 art.innerHTML='<svg viewBox="0 0 1440 900" preserveAspectRatio="none" fill="currentColor" style="color:'+accent+'"><defs><linearGradient id="margins"><stop stop-color="white"/><stop offset=".38" stop-color="white" stop-opacity="0"/><stop offset=".62" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient><mask id="banks"><rect width="1440" height="900" fill="url(#margins)"/></mask></defs><g mask="url(#banks)">'+paths.join('')+'</g></svg>';
 animate(art.firstChild,[{opacity:.1,transform:'translateX('+side*pageDirection*50+'px)'},{opacity:1,transform:'none'}],840);
}
function turn(k,index){
 hideMap();clearDesk();saver(false);
 kind=k;page=(index+stories[k].length)%stories[k].length;
 if(k==='book')lastBook=page;if(k==='disk')lastDisk=page;
 const [label,title,caption,icon,text,lang='en']=stories[k][page];
 root.classList.add('browsing');intro.inert=true;moment.hidden=false;pager.hidden=false;
 moment.querySelector('h2').lang=moment.querySelector('p').lang=lang;
 moment.querySelector('h2').innerHTML=title;moment.querySelector('p').textContent=caption;
 $('.moment-meta').textContent=label;
 moment.lang=pager.lang=lang;
 const file=pager.querySelector('.story-cv');
 file.href=k==='hello'?'#resume':k==='book'?'#cv-'+['graduate','press','shop'][page]:['#community','#campaign','#research','#archive'][page];
 file.textContent=k==='disk'?'Open project ↗':lang==='zh'?'简历 ↗':'Résumé ↗';
 file.dataset.voice=lang;
 pager.querySelector('span').textContent=(k==='hello'?['English','中文','日本語'][page]:(k==='disk'?'Disk ':'Book ')+'0'+(page+1)+' / 0'+stories[k].length);
 panorama(k,page);monitor(icon,text,0);
 nudge(k==='disk'?.55:-.65,-.44,3400);glance(k==='disk'?.86:-.64,.56);
 if(k==='hello')winkAt();else ping([392,494,587][page]);
 for(const el of moment.children)animate(el,[{opacity:.15,transform:'translateY(18px) rotateX(-40deg)'},{opacity:1,transform:'none'}],520);
 animate(screenLink.querySelector('.mood'),[{clipPath:'inset(48% 0)'},{clipPath:'inset(0)'}],400);
}
function finish(){
 if(!kind)return;
 kind='';page=-1;moment.hidden=pager.hidden=true;
 root.classList.remove('browsing');intro.inert=!inside();art.replaceChildren();
 screenLink.classList.remove('show');
}
function step(d){pageDirection=d;turn(kind,page+d)}
const [prev,next,back]=pager.querySelectorAll('button');
prev.onclick=()=>step(-1);next.onclick=()=>step(1);back.onclick=finish;
function browse(k){pageDirection=1;turn(k,kind===k?page+1:k==='book'?lastBook+1:k==='disk'?lastDisk+1:0)}
$all('[data-path]').forEach((el,i)=>el.onclick=()=>turn('disk',i+1));
$('.portrait').onclick=e=>{e.preventDefault();browse('hello')};
$('.volumes').onclick=()=>browse('book');
$('.drive').onclick=()=>browse('disk');
screenLink.onclick=e=>{
 if(!inside()||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();if(screenLink.classList.contains('saving'))saver(false);else browse('disk');
};
const nap=document.createElement('div');nap.className='nap';nap.innerHTML='<svg viewBox="0 0 32 32"><use href="#paw"/></svg><small>Tap to wake</small>';screenLink.append(nap);
function saver(on){
 screenLink.classList.toggle('saving',on);
 $('.switch').setAttribute('aria-pressed',String(on));
}
$('.switch').onclick=()=>{
 finish();clearDesk();saver(!screenLink.classList.contains('saving'));sound('pop');
 if(screenLink.classList.contains('saving')){blink=now();happy(1000)}else{winkAt();nudge(.62,-.85)}
};
// The name is an instrument. Keep the original typography in the resting pose.
let han=false;
const given=$('h1 .given'),family=$('h1 em');
function retype(){
 given.classList.toggle('han',han);given.lang=han?'zh-CN':'en';
 for(const [word,txt] of [[given,han?'林小满':'Robin'],[family,'Lin']]){
  word.replaceChildren();
  for(const ch of txt){
   const glyph=document.createElement('span');
   glyph.textContent=ch;glyph.className='glyph';
   glyph.onpointerenter=e=>{if(e.pointerType==='mouse'){
    const i=$all('h1 .glyph').indexOf(glyph);
    ping([392,440,494,523,587,659,784,880][i]);glance(i/4-1,-.9,650);
   }};
   word.append(glyph);
  }
 }
}
// The line under the name follows the script of the name.
function caption(){
 intro.classList.toggle('zh',han);
 for(const el of $all('.intro [data-en]')){el.textContent=han?el.dataset.zh:el.dataset.en;if(han)el.lang='zh-CN';else el.removeAttribute('lang')}
}
function sign(){
 han=!han;retype();caption();winkAt();nudge(.1,.99);
 for(const [i,g] of $all('h1 .glyph').entries()){
  if(!reduced.matches)g.animate([{opacity:0,transform:'translateY(.13em) rotate(10deg)'},{opacity:1,transform:'none'}],{duration:410,delay:i*46,fill:'backwards',easing:'ease-out'});
 }
 monitor('cat',han?'Robin Lin':'Hello!');
}
retype();
for(const word of [given,family]){
 word.setAttribute('role','button');word.setAttribute('aria-label','Switch name script');word.tabIndex=0;
 word.onclick=()=>{sign();if(document.activeElement===family&&han)given.focus({preventScroll:true})};
 word.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();word.click()}};
}
const beforeLeaves=$('.leaves').onclick;
$('.leaves').onclick=()=>{beforeLeaves();glance(-.96,.2);const [x,y]=at(.179,.39);gust(Math.max(20,x),y,17)};
$('.tea').addEventListener('click',()=>{
 glance(.96,.78);const [x,y]=at(.82,.717);
 if(reduced.matches)return;
 const steam=document.createElement('i');steam.className='cup-cloud';steam.style.cssText='left:'+Math.min(width-60,x)+'px;top:'+y+'px';
 steam.innerHTML='<svg viewBox="0 0 90 130"><path d="M47 129Q26 116 44 94C113 26 54 9 45 41C34 14 4 20 10 49C17 78 69 73 58 106" fill="none" stroke="#f6efe2" stroke-width="7" stroke-linecap="round"/></svg>';
 $('.trail').append(steam);
 const path=steam.querySelector('path');
 const a=animate(path,[{strokeDasharray:'0 360',opacity:.3},{strokeDasharray:'300 360',opacity:.95,offset:.67},{strokeDasharray:'300 360',opacity:0}],2400);
 a.onfinish=()=>steam.remove();
});
let lastNose=0;
$('.toy').addEventListener('click',()=>{
 const t=now();blink=t+910;glance(.95,-.3,3450);
 if(t-lastNose<1200){winkAt();happy(1950)}
 lastNose=t;
});
$('.toy').addEventListener('pointermove',e=>{
 if(e.buttons||e.pointerType!=='mouse'||!inside()||!$('#club').hidden)return;
 const [cx,cy]=at(.568,.121);
 if(Math.hypot(cx-e.clientX,cy-e.clientY)<side*.035){
  wake(2500);glance(.92,-.22);gaze(e.clientX,e.clientY);
 }
});
$('.tail').addEventListener('pointerdown',()=>glance(1,.14));
$('.piano').addEventListener('click',()=>glance(.65,1));
$('.seal').addEventListener('click',()=>glance(.86,-1));
room.addEventListener('click',e=>{
 if(!inside()||!e.detail||e.target!==room||window.inkActive)return;
 if(!map.hidden){hideMap();return}
 if(kind){finish();return}
 gust(e.clientX,e.clientY,8);point(e.clientX,e.clientY);nudge(tx,-ty,1650);
});
const sketch=$('.sketch'),paper=sketch.querySelector('canvas'),pen=paper.getContext('2d');
let active=null,strokes=[],color=0;
const palette=['#d74727','#24745e','#2b65af','#df9516'];
function choose(i){
 color=i;
 palette.forEach((c,j)=>{const b=$('.pens').children[j];b.setAttribute('aria-pressed',String(i===j));b.style.background=c});
}
palette.forEach((c,i)=>$('.pens').children[i].onclick=()=>{choose(i);ping(400+i*125)});
function redraw(){
 const scale=Math.min(2,devicePixelRatio);
 if(paper.width!==Math.floor(width*scale)||paper.height!==Math.floor(height*scale)){
  paper.width=width*scale;paper.height=height*scale;
 }
 pen.setTransform(scale,0,0,scale,0,0);pen.clearRect(0,0,width,height);
 pen.lineCap='round';pen.lineJoin='round';
 for(const {points,ink} of strokes){
  pen.strokeStyle=palette[ink];pen.lineWidth=width<650?3.25:4.8;pen.beginPath();
  pen.moveTo(points[0][0]*width-.1,points[0][1]*height);
  for(let j=0;j<points.length;j++){
   const [x,y]=points[j],[u,v]=points[j+1]||points[j];
   pen.quadraticCurveTo(x*width,y*height,(x+u)*.5*width,(y+v)*.5*height);
  }
  pen.stroke();
 }
 $('.undo').disabled=!strokes.length;
}
function startSketch(){
 clearDesk();saver(false);finish();hideMap();
 sketch.hidden=false;root.classList.add('inking');window.inkActive=true;
 choose(color);redraw();monitor('reply','Draw here',0);nudge(1,-.42);glance(.96,.25);
}
function closeSketch(){
 active=null;sketch.hidden=true;root.classList.remove('inking');window.inkActive=false;
 screenLink.classList.remove('show');
}
$('.pencils').onclick=startSketch;
$('.end-ink').onclick=closeSketch;
$('.undo').onclick=()=>{strokes.pop();redraw()};
let paintFrame=0;
function mark(e){
 if(!active||active.id!==e.pointerId)return;
 active.points.push([e.clientX/width,e.clientY/height]);
 if(!paintFrame)paintFrame=requestAnimationFrame(()=>{
  paintFrame=0;gaze(e.clientX,e.clientY);point(e.clientX,e.clientY);redraw();
 });
}
paper.onpointerdown=e=>{
 if(e.button!==0)return;
 paper.setPointerCapture(e.pointerId);wake(5000);
 active={ink:color,points:[],id:e.pointerId};strokes.push(active);mark(e);
};
paper.onpointermove=e=>{
 if(!active)return;
 const moves=e.getCoalescedEvents?.()||[];
 if(moves.length>1)for(let n=0;n<moves.length-1;n++)active.points.push([moves[n].clientX/width,moves[n].clientY/height]);
 mark(e);
};
paper.onpointerup=e=>{if(!active)return;mark(e);active=null;swat(e.clientX>width*.5);ping(360+color*90)};
paper.onpointercancel=paper.onlostpointercapture=()=>active=null;
$('.save').onclick=async()=>{
 if(!window.printDesk)await script('assets/print.js');
 const base=new Image();base.src=window.printDesk;await base.decode();
 const c=document.createElement('canvas'),g=c.getContext('2d');
 const k=2048/Math.max(width,height);c.width=width*k;c.height=height*k;
 g.scale(k,k);g.fillStyle='#fbf3e5';g.fillRect(0,0,width,height);
 g.fillStyle='#2a221d';g.textAlign='center';g.font=Math.min(width*.134,height*.132)+'px Display,serif';
 g.fillText('Robin Lin',width/2,height*.217);
 g.font=Math.min(width*.047,height*.033)+'px Hand,cursive';g.fillStyle='#b23c25';g.fillText('A little note from my desk',width/2,height*.278);
 g.drawImage(base,width/2-side/2,mid-side/4,side,side/2);
 g.save();
 g.translate(width/2+side*.088,mid-side*.01);g.rotate(.037);g.scale(side/1070,side/1070);
 g.fillStyle='#ffe4ac';
 const paw=['   ##    ##   ','   ###  ###   ','    #    #    ','##    ##    ##','##   ####   ##','    ######    ','   ########   ','   ###  ###   '];
 paw.forEach((row,j)=>[...row].forEach((bit,i)=>{if(bit==='#')g.fillRect(i*5-35,j*5-35,5.15,5.15)}));
 g.font='bold 14px monospace';g.fillText('Miso & me',0,34);
 g.restore();
 g.drawImage(paper,0,0,width,height);
 const link=document.createElement('a');link.download='desk-sketch.png';link.href=c.toDataURL('image/png');link.click();sound('chime');
};
// Object labels double as touch targets, including for props outside a narrow crop.
const tips=[
 ['Wind bell','.chime',.134,.02,.067,.401],['Name','.given',.47,-.33,.315,.38],
 ['Say hi','.portrait',.255,.13,.205,.475],['Miso','.toy',.499,.102,.568,.39],
 ['Tail','.tail',.746,.164,.885,.49],['Pencils','.pencils',.86,.36,.84,.623],
 ['Books','.volumes',.25,.915,.205,.747],['Leaves','.leaves',.087,.415,.123,.605],
 ['Disks','.drive',.626,.44,.698,.56],['Power','.switch',.488,.801,.429,.697],
 ['Piano','.piano',.61,.96,.582,.767],['Tea','.tea',.869,.795,.86,.743]
];
function placeMap(){
 const small=width/height<.8;
 for(const [i,b] of [...map.children].entries()){
  const [,sel,x,y,m,n]=tips[i];
  let [a,l]=small?[width*m,height*n]:at(x,y);
  if(!small&&sel==='.chime'){const box=bell.getBoundingClientRect();a=box.right+28;l=box.bottom+17}
  if(!small&&sel==='.given'){a=width*.36;l=intro.offsetTop+height*.075}
  const margin=b.offsetWidth*.56+5;
  b.style.left=Math.max(margin,Math.min(width-margin,a))+'px';
  b.style.top=Math.max(height*.11,Math.min(height*.905,l))+'px';
  b.style.setProperty('--tilt',(i%2===0?-4:4)+'deg');b.style.setProperty('--stem',small?'0px':'2.8svh');
  b.classList.toggle('up',y>.69||sel==='.chime');
 }
}
const find=$('.find');
function hideMap(){
 map.hidden=true;root.classList.remove('mapped');find.setAttribute('aria-expanded','false');
}
for(const [txt,sel] of tips){
 const b=document.createElement('button');b.textContent=txt;
 b.onclick=()=>{hideMap();$(sel).click()};
 map.append(b);
}
find.onclick=()=>{
 if(!map.hidden){hideMap();return}
 finish();clearDesk();saver(false);map.hidden=false;root.classList.add('mapped');
 find.setAttribute('aria-expanded','true');placeMap();
};
room.addEventListener('click',e=>{
 if(e.target.closest('.find,.map,.pager'))return;
 if(!map.hidden)hideMap();
 if(e.target.closest('.play,.toy,.tea,.piano,.tail,.leaves,.seal,.pencils')){finish();saver(false)}
},true);
document.addEventListener('keydown',e=>{
 if(!inside()||$('#career')?.open||$('#files').open||$('#souvenir').open)return;
 if(window.inkActive&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('.undo').click();return}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&(kind||window.inkActive||!map.hidden||screenLink.classList.contains('saving'))){
  e.preventDefault();if(window.inkActive)closeSketch();finish();hideMap();saver(false);
 }else if(kind&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 else if(e.key==='?'||/^[asdfghjk]$/i.test(e.key)){finish();hideMap();saver(false)}
},true);
function out(){
 if(inside()){room.classList.remove('offdesk');return}
 if(room.classList.contains('offdesk'))return;
 room.classList.add('offdesk');
 finish();hideMap();saver(false);if(window.inkActive)closeSketch();
 $('.trail').replaceChildren();
}
addEventListener('scroll',out,{passive:true});
addEventListener('resize',()=>{if(!map.hidden)placeMap();if(window.inkActive)redraw();if(kind)panorama(kind,page)});
out();schedule();
})();
