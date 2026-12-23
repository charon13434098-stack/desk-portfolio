'use strict';
(()=>{
// The career timeline opens on request, preserving the reading position behind it.
// Every person, employer and number below is fictional sample content.
const stops=[
 ['Northfield','2014 – 2018','Geography','Riverside College · BA','I started with footpaths. Who walks here, and why do they turn at that wall? The map never quite matched the ground.','Walk it before you draw it','Geography taught me to look at a place twice. The second visit usually changes the drawing.','Research','Education'],
 ['Riverport','2018 – 2020','Two <em>atlases</em>','Foxglove Maps · Assistant editor','I took two pocket atlases from first draft to print, checking one place name at a time.','From draft to press','Maps go out of date the day they are printed. I kept a list of corrections, so the next edition had somewhere to begin.','Editing','Publishing'],
 ['Riverport','2020 – 2021','The <em>corner shelf</em>','Corner Shelf · Shop assistant','I moved to the other side of the counter. People told me what they were looking for, and it was rarely the title they had written down.','Two tables, three talks','I set out two themed tables and helped with three evening talks. The best ideas came from questions at the till.','Research','Publishing','Community'],
 ['Harbor City','2022 – 2024','800+ <em>postcards</em>','Harbor University · MA','One smudged character can move a postcard by ten years. I tested OCR on a box of eight hundred.','A person reads every card','The machine makes the first reading and I make the second. Try correcting the sample below.','Research','Product','Education'],
 ['Harbor City','2023 – Present','Open <em>Door</em>','Side project · Founder','A listing shows you the windows. I built a place where tenants can mention the draught.','120+ sample members','I wrote the posting rules and checked notes by hand. In a small building, one detail can give the writer away.','Community','Editing'],
 ['Harbor City','Spring 2024','18 <em>interviews</em>','Paper Plane · Product research intern','I asked people how they get through their morning mail, then looked at where new users gave up.','Where people stopped','Most of them stopped at the same screen. It asked for a lot and explained very little.','Research','Product'],
 ['Harbor City','Autumn 2024','Night <em>Lap</em>','Northlight Studio · Content design intern','I planned posts for a night cycling festival. A poster that unlocked for one evening drew 640 comments.','A reason to reply','The poster gave riders something to argue about. I wrote the next opening line from their answers.','Community','Editing']
];
const line=$('#line'),route=$('.route'),file=$('#files'),paper=$('.file-body'),copy=$('.rail-copy');
const cases=['#community','#research','#campaign'],names=['BA','Maps','Shop','MA','Door','Plane','Lap'];
const two=n=>String(n).padStart(2,'0');
let selected=-1,held=false,shown=false,progress=0;
const viewer=document.createElement('dialog');
viewer.id='career';viewer.setAttribute('aria-label','Harbor Express · Career journey');
document.body.append(viewer);viewer.append(line);line.hidden=false;line.inert=false;
viewer.onclose=()=>{shown=held=false;schedule()};
viewer.addEventListener('click',e=>{if(e.target.closest('a[href]'))viewer.close()});
addEventListener('resize',()=>{if(viewer.open)draw(progress)});
function seek(i){
 if(file.open)file.close();
 if(i===-1||i===7){
  viewer.close();$(i===-1?'#home':'#work').scrollIntoView();return;
 }
 progress=i/6;
 if(!viewer.open)viewer.showModal();
 shown=true;show(Math.round(i));draw(progress);
}
const dots=names.map((n,i)=>{
 let b=document.createElement('button');b.innerHTML='<span>'+n+'</span>';b.setAttribute('aria-label',n+' · '+stops[i][1]);b.onclick=()=>seek(i);
 route.append(b);return b;
});
route.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;held={x:e.clientX,id:e.pointerId,moved:false};route.setPointerCapture(e.pointerId);
});
function scrub(e){
 const box=$('.track').getBoundingClientRect();
 return clamp((e.clientX-box.left)/box.width)*6;
}
route.onpointermove=e=>{
 if(!held||e.pointerId!==held.id)return;
 if(!held.moved&&Math.abs(e.clientX-held.x)<5)return;
 held.moved=true;seek(scrub(e));
};
route.onpointerup=e=>{if(held){held=false;seek(Math.round(scrub(e)))}};
route.onpointercancel=()=>held=false;
$('.previous').onclick=()=>seek(selected-1);
$('.forward').onclick=()=>seek(selected+1);
document.addEventListener('keydown',e=>{
 if(!shown||file.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(selected+(e.key==='ArrowLeft'?-1:1))}
});
const translations={
 zh:[
 ['河岸学院 · 地理学学士','我从小路开始。谁会走这里？为什么在那堵墙边转弯？地图和地面总有一点对不上。'],
 ['毛地黄地图社 · 助理编辑','我跟进了两本袖珍地图册，从初稿到印刷，一个地名一个地名地核对。'],
 ['街角书架 · 店员','我走到了柜台的另一边。读者告诉我他们想找什么，那往往不是纸条上写的书名。'],
 ['海港大学 · 设计史硕士','一个模糊的字，就能让明信片差上十年。我用八百张明信片测试了文字识别。'],
 ['开门 · 发起人','房源照片只会给你看窗户。我做了一个地方，让租客也能说说漏风的事。'],
 ['纸飞机 · 产品研究实习生','我问大家早上怎样处理邮件，再去看新用户在哪一步放弃。'],
 ['北光工作室 · 内容设计实习生','我为一场夜间骑行节策划内容。一张只开放一晚的海报收到了 640 条评论。']
 ],
 ja:[
 ['リバーサイド学院 · 地理学','小道から始めました。誰がここを歩き、なぜあの壁で曲がるのか。地図と地面は、いつも少しだけずれていました。'],
 ['フォックスグローブ地図社 · 編集補佐','小さな地図帳を二冊、最初の原稿から印刷まで担当しました。地名を一つずつ確かめました。'],
 ['コーナーシェルフ · 店員','カウンターの反対側に立ちました。お客さんが本当に探しているものは、メモの題名とは違うことが多いのです。'],
 ['ハーバー大学 · デザイン史','にじんだ一文字で、葉書の年代は十年変わります。八百枚の葉書で文字認識を試しました。'],
 ['オープンドア · 創設者','物件の写真には窓しか写りません。すきま風のことも書ける場所を作りました。'],
 ['ペーパープレーン · 製品リサーチ','朝のメールをどう片づけるかを聞き、新しい利用者がどこであきらめるかを調べました。'],
 ['ノースライト · コンテンツデザイン','夜の自転車祭りの投稿を企画しました。一晩だけ公開したポスターに 640 件のコメントが届きました。']
 ]
};
let language='en';
function narrate(i){
 const [role,body]=translations[language]?.[i]||stops[i].slice(3,5);
 for(const [selector,text] of [['h3',role],['p',body]]){
  const el=copy.querySelector(selector);el.lang=language;el.textContent=text;
 }
 for(const b of copy.querySelectorAll('[data-voice]'))b.setAttribute('aria-pressed',String(b.dataset.voice===language));
}
for(const b of copy.querySelectorAll('[data-voice]'))b.onclick=()=>{language=b.dataset.voice;narrate(selected);ping(494)};
function show(i){
 if(i===selected)return;
 if(selected>=0&&shown&&!held)ping([392,440,494,523,587,659,784][i]);
 const s=stops[i];selected=i;
 $('.rail-meta b').textContent=two(i+1)+' / 07';$('.rail-meta span').textContent=s[1];
 $('.rail-copy h2').innerHTML=s[2];narrate(i);
 $('.where').textContent=s[0];$('.rail-tags span').textContent=s[7];
 $('.notes-open').innerHTML=(i===3?'Try the OCR check':'Field notes')+' <span>↗</span>';
 const more=$('.rail-actions a');more.hidden=i<3;more.href=cases[i-4]||'#archive';more.textContent='View project ↓';
 dots.forEach((el,j)=>{if(j===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
 if(!reduced.matches&&!held)copy.animate([{opacity:.18,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'});
}
const view=$('#line canvas'),ctx=view.getContext('2d',{alpha:false});
let last=-1,lastW=0,lastH=0;
function draw(t){
 const w=line.clientWidth,h=line.clientHeight;
 if(!w||!h||last===t&&lastW===w&&lastH===h)return;
 const scale=Math.min(2,devicePixelRatio,Math.sqrt(3100000/(w*h)));
 if(w!==lastW||h!==lastH){view.width=w*scale;view.height=h*scale;lastW=w;lastH=h}
 last=t;ctx.setTransform(scale,0,0,scale,0,0);
 landscape(ctx,w,h,t);
 line.classList.toggle('dusk',t>.55);
 line.style.setProperty('--position',t*100+'%');
}
document.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>seek(+b.dataset.path));
document.querySelectorAll('.ride').forEach(a=>a.onclick=e=>{e.preventDefault();seek(0)});
function displayFile(html){
 paper.innerHTML=html;
 if(!file.open)file.showModal();
 file.scrollTop=0;
 $('.file-top button').focus({preventScroll:true});
 paper.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>seek(+b.dataset.stop));
 paper.querySelectorAll('a').forEach(a=>a.onclick=()=>{file.close();viewer.close()});
}
file.addEventListener('click',e=>{if(e.target===file)file.close()});
$('.file-top button').onclick=()=>file.close();
const tools={
 'SQL':['Find product work','SELECT title FROM stops WHERE skill = &#39;Product&#39;','Harbor University · Paper Plane'],
 'Excel':['Read a campaign total','900 likes + 640 comments','1,540 interactions · not unique people'],
 'QGIS':['Group places by city','Riverport · 2 career stops','Foxglove Maps → Corner Shelf'],
 'Notion':['Track a submission','Submitted → In review → Published','Flagged → Review again → Keep or remove'],
 'Obsidian':['Link a research note','[[Postcard]] → [[OCR draft]]','[[Verified reading]] → [[Research note]]']
};
const topics=['All','Research','Editing','Publishing','Community','Product','Education'];
function index(tag='All'){
 const items=stops.map((s,i)=>tag!=='All'&&!s.slice(7).includes(tag)?'':'<button data-stop="'+i+'"><small>'+two(i+1)+'</small><span>'+(['Riverside College','Foxglove Maps','Corner Shelf','Harbor University','Open Door','Paper Plane','Night Lap'][i])+'</span><time>'+s[1].match(/20[0-9]{2}/)[0]+'</time> ↗</button>').join('');
 displayFile('<h2 id="file-title">Skills <em>index</em></h2><p>Pick a skill to find where I used it.</p><div class="topics">'+topics.map(t=>'<button aria-pressed="'+(tag===t)+'">'+t+'</button>').join('')+'</div><div class="file-list">'+items+'</div><div class="toolkit"><b>Languages</b> English · Chinese · Japanese<br><b>Tools</b> '+Object.keys(tools).map(k=>'<button>'+k+'</button>').join(' ')+'<div hidden class="tool-sample"></div></div><div class="file-foot"><a href="#cv-skills">Résumé · Skills ↗</a></div>');
 paper.querySelectorAll('.toolkit button').forEach(b=>b.onclick=()=>{
  const box=$('.tool-sample'),[title,q,r]=tools[b.textContent];
  box.hidden=b.getAttribute('aria-pressed')==='true';
  paper.querySelectorAll('.toolkit button').forEach(a=>a.setAttribute('aria-pressed',String(a===b&&!box.hidden)));
  box.innerHTML='<small>Illustration / '+title+'</small><code>'+q+'</code><br>'+r;
  if(!box.hidden)box.scrollIntoView({block:'nearest',behavior:'instant'});
 });
 paper.querySelectorAll('.topics button').forEach(b=>b.onclick=()=>{index(b.textContent);$('.topics [aria-pressed=true]').focus({preventScroll:true})});
}
document.querySelectorAll('.index-open,.skills-open').forEach(b=>b.onclick=()=>index());
function notes(i){
 const s=stops[i],test=i===3?'<div class="transcribe"><small>Illustrative transcription · choose the matching reading</small><strong lang="zh">一九二六年</strong><button lang="zh">一九二八年</button><button lang="zh">一九二六年</button><output aria-live="polite"></output></div>':'';
 displayFile('<small>'+two(i+1)+' &nbsp; / &nbsp; '+s[3]+'</small><h2 id="file-title">'+s[5]+'</h2><p>'+s[6]+'</p>'+test+'<div class="topics">'+s.slice(7).map(n=>'<button>'+n+' ↗</button>').join('')+'</div><div class="file-foot"><button data-stop="'+i+'">Return to stop</button>'+(i>=4?'<a href="'+cases[i-4]+'">Read project ↓</a>':'<button data-stop="'+(i+1)+'">Next stop →</button>')+'</div>');
 paper.querySelectorAll('.topics button').forEach((b,k)=>b.onclick=()=>index(s[7+k]));
 paper.querySelectorAll('.transcribe button').forEach((b,k)=>b.onclick=()=>{
  $('.transcribe output').textContent=k?'Verified. 1926 can go into the notes.':'Check the fourth character. It changes the year.';
  ping(k?660:294);
 });
}
$('.notes-open').onclick=()=>notes(selected);
document.querySelectorAll('.chapter').forEach((a,j)=>{
 const b=document.createElement('button');b.className='case-note';b.textContent=j===3?'Try the OCR check ↗':'Field notes ↗';b.onclick=()=>notes([4,6,5,3][j]);a.querySelector('.copybook').append(b);
});
resize();
// A railway print drawn in six depth planes. Stable random seeds attach details
// to their buildings. The same scroll offset always reconstructs the same view.
function landscape(c,w,h,t){
 const portrait=w/h<.8,S=Math.min(w/(portrait?510:1190),h/830),W=w/S,H=h/S;
 c.save();c.scale(S,S);
 let seed=41;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const night=smooth(.49,.63,t),sunset=smooth(.02,.49,t),ink='#172935',cream='#fff2c7';
 function blend(a,b,p){
  const v=[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),p)));
  return '#'+v.map(n=>n.toString(16).padStart(2,'0')).join('');
 }
 const hue=(a,b,d)=>blend(blend(a,b,sunset),d,night);
 const rect=(x,y,b,l,col)=>{c.fillStyle=col;c.fillRect(x,y,b,l)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()};
 function stroke(pts,col,d=1){c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=d;c.stroke()}
 const grad=c.createLinearGradient(0,0,0,H*.79);
 grad.addColorStop(0,hue('#8dc9cc','#faa577','#142440'));
 grad.addColorStop(.53,hue('#fff4d8','#ffdfab','#405082'));
 grad.addColorStop(.92,hue('#f7c993','#ff9261','#f58378'));
 rect(0,0,W,H,grad);
 const y=H*.79,city=smooth(.037,.18,t),jp=smooth(.348,.49,t);
 const cx=W*(portrait?.73:.776)-t*W*.101,cy=H*(portrait?.565:.315)+sin(t*5)*48,r=portrait?80:110;
 c.globalAlpha=night;
 for(let j=0;j<112;j++){
  const x=rand()*W,b=rand()*y*.82,a=rand()*2;
  circle(x,b,a*.67,cream);if(j%7===0){rect(x-.7,b-4,.9,8,cream);rect(x-3.5,b,7,.8,cream)}
 }
 c.globalAlpha=1;
 const glow=c.createRadialGradient(cx,cy,1,cx,cy,2.4*r);
 glow.addColorStop(0,'#ffe99699');glow.addColorStop(1,'#ffe69500');circle(cx,cy,2.4*r,glow);
 circle(cx,cy,r,night>.6?'#ffebc7':'#fff5c5');
 // Windswept clouds and cranes
 for(let i=0;i<18;i++){
  const x=(rand()*(W+680)-t*235+W+680)%(W+680)-260,b=(.14+rand()*.53)*H,l=rand()*247+108;
  const fill=i%2?'#fff6dd66':'#fff1cc44';
  poly([[x,b],[x+l*.37,b-4],[x+l*.49,b-9],[x+l*.6,b-7],[x+l*.73,b-3],[x+l,b+2]],fill);
  rect(x+l*.3,b+7,l*.51,1.4,fill)
 }
 for(let i=0;i<7;i++){
  const x=W*(portrait?.33:.58)+i*15-64*t,b=cy-64+sin(i*.81)*13-i*4;
  stroke([[x-5,b-3],[x,b],[x+4,b-5]],night>.4?'#ffe9bd':'#66423c',1.65);
 }
 rect(0,y-1,W,H-y+1,hue("#8b503b","#823c39","#283049"));
 const horizon=y-35,peak=H*(portrait?.604:.38),mx=W*(portrait?.52:.71)-80*(t-.5);
 function mountain(x,top,width,col,snow){
  const pts=[],ridge=[];
  for(let i=-55;i<=55;i++){
   const k=i/55,px=x+k*width,py=top+(horizon-top)*Math.pow(Math.max(0,abs(k)-.05),.92)+rand()*2.8;
   pts.push([px,py]);if(abs(k)<.36)ridge.push([px,py]);
  }
  poly([[x-width,horizon],...pts,[x+width,horizon]],col);
  if(snow){
   poly([...ridge,...ridge.slice().reverse().map(([a,b],i)=>[a,mix(b,top+(horizon-top)*.18,.57)+rand()*15])],snow);
   poly([[x-10,top+15],[x-width*.5,horizon],[x+width*.9,horizon],[x+70,top+64]],'#53214322');
  }
 }
 function abs(x){return Math.abs(x)}
 for(let k=0;k<3;k++){
  const pts=[];
  for(let i=-2;i<=65;i++){
   const a=i/63*W,u=a+t*W*(.15+k*.15);
   pts.push([a,horizon-((1-city)*(.52-k*.16)+.045)*(horizon-peak)*(1+sin(u/86)*.37+.32*sin(u/46)+rand()*.19)]);
  }
  poly([[0,y],...pts,[W,y]],hue(['#d3b69b','#b18771','#92665b'][k],'#db856f','#805675'));
 }
 if(jp>0){c.globalAlpha=jp;mountain(mx+150,peak+(horizon-peak)*.42,430,hue('#997274','#c07c70','#5a5380'));mountain(mx-120,peak+(horizon-peak)*.6,470,hue('#8a6a70','#a5626a','#4a4672'));c.globalAlpha=1}
 if(city<1){
  c.globalAlpha=1-city;
  mountain(mx+178,peak+(horizon-peak)*.4,410,'#9db08c');mountain(mx-95,peak+(horizon-peak)*.55,425,'#84a07f');
  for(let k=0;k<4;k++){
   const pts=[];
   for(let i=-1;i<=87;i++){
    const a=i/86*W;pts.push([a,y-86+k*27+sin(a/106+k*1.22+t*18)*31+rand()*2]);
   }
   poly([[0,y],...pts,[W,y]],['#c6c878','#9db465','#6f9455','#47704b'][k]);
  }c.globalAlpha=1;
 }
 function blocks(layer){
  let x=-(t*(layer+1)*435)%64-20;seed=31+layer*771;
  const distance=t*(layer+1)*435;
  seed+=Math.floor(distance/64);
  for(let j=0;x<W+36;x+=64,j++){
   const idx=j+Math.floor(distance/64);
   seed=(idx+1)*158311+layer*519;
   for(let a=0;a<2;a++){
    let b=31+rand()*7,X=x+a*32,ht=25+rand()*99+(layer===0?41:0);
    const level=portrait?1:clamp((X/W-.35)*6);
    ht*=.34+.66*level;
    const Y=y-ht,fill=layer?hue('#923f35','#843940','#263555'):hue('#b47257','#b65d4d','#674969');
    rect(X,Y,b,ht,fill);rect(X,Y,6,ht,'#ffac7566');rect(X+6,Y-6,15,6,fill);
    if(rand()>.73){rect(X+16,Y-27,1.1,24,fill);circle(X+16,Y-27,1.5,'#ff593b')}
    for(let m=Y+6;m<y;m+=11)for(let l=X+9;l<X+b-4;l+=7){
     let v=rand();if(v>.49)rect(l,m,3.5,5,v>.86?'#ffec9b':'#fbad6f');
    }
   }
  }
 }
 if(city>0){
  c.globalAlpha=city;
  blocks(0);
  const skyY=H*(portrait?.515:.17);
  function clockTower(x,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   rect(-30,-300,60,300,'#a4553f');rect(-30,-300,14,300,'#d3825f');rect(-37,-306,74,9,'#6e3b3a');rect(-35,-228,70,6,'#6e3b3a');
   poly([[-37,-306],[0,-392],[37,-306]],'#5f3f4a');rect(-1.5,-416,3,30,'#5f3f4a');circle(0,-416,4,'#ffa277');
   circle(0,-264,24,'#6e3b3a');circle(0,-264,20,'#fff2c7');stroke([[0,-278],[0,-264],[10,-258]],'#4b3a3a',2.6);
   for(let k=0;k<5;k++)rect(-7,-205+k*38,14,22,'#ffca81');
   c.restore();
  }
  function wheel(x,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   stroke([[-52,0],[0,-150],[52,0]],'#743845',7);
   for(const r of [112,102]){c.beginPath();c.arc(0,-150,r,0,Math.PI*2);c.strokeStyle='#b64634';c.lineWidth=3;c.stroke()}
   for(let k=0;k<12;k++){
    const a=k*Math.PI/6+t*5,X=Math.cos(a),Y=sin(a);
    stroke([[0,-150],[X*112,-150+Y*112]],'#d3825f',1.6);c.beginPath();c.roundRect(X*112-8,-150+Y*112,16,15,4);c.fillStyle=k%2?'#ffca81':'#c24330';c.fill();
   }
   circle(0,-150,9,'#743845');c.restore();
  }
  function lighthouse(x,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   const lamp=night>.4?.42:.2;
   poly([[0,-341],[-330,-392],[-330,-300]],'rgba(255,236,170,'+lamp+')');poly([[0,-341],[330,-392],[330,-300]],'rgba(255,236,170,'+lamp+')');
   const at=b=>40-b*.066,band=(a,b,col)=>poly([[-at(a),-a],[at(a),-a],[at(b),-b],[-at(b),-b]],col);
   for(let k=0;k<6;k++)band(k*52,k*52+52,k%2?'#c8422e':'#fff0d6');
   poly([[8,0],[40,0],[19.4,-312],[4,-312]],'#5321432e');
   for(let k=0;k<3;k++)rect(-5,-250+k*88,9,17,ink);
   rect(-29,-321,58,9,ink);rect(-14,-360,28,39,'#ffd976');rect(-14,-360,3,39,ink);rect(11,-360,3,39,ink);rect(-1,-360,2,39,ink);
   poly([[-20,-360],[0,-386],[20,-360]],'#a83826');rect(-1.5,-400,3,16,ink);
   c.restore();
  }
  if(jp<1){
   c.globalAlpha=city*(1-jp);
   const x=W*(portrait?.66:.775)-(t-.22)*W*.26,sc=(y-skyY)/470;
   wheel(x+132*sc,sc);clockTower(x-48*sc,sc);
  }
  if(jp>0){c.globalAlpha=jp;lighthouse(W*(portrait?.855:.871)-(t-.5)*155,(y-skyY-35)/400)}
  c.globalAlpha=city;blocks(1);c.globalAlpha=1;
 }
 // Air above the type stays clear even at the narrowest portrait ratio.
 const veil=portrait?c.createLinearGradient(0,0,0,y):c.createLinearGradient(0,0,W*.67,0);
 const mist=hue('#fff1cc','#ffe2ba','#1d2d51');
 veil.addColorStop(0,mist+'ec');veil.addColorStop(.6,mist+'cc');veil.addColorStop(1,mist+'00');
 rect(0,0,W,y,veil);
 const rail=H*.822,car=Math.min(1.14,H/850)*.94,top=rail-68*car;
 // Telegraph lines sag between supports, moving faster than the distant city.
 for(let j=-1;j<3;j++){
  const step=W*.94,X=j*step-(t*W*2.34)%step+W*.95;
  const mast=top-(portrait?68:121);
  for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(X,mast+k*13);c.quadraticCurveTo(X+step/2,mast+(k+1)*41,X+step,mast+k*13);
   c.strokeStyle=ink;c.lineWidth=1.65;c.stroke();
  }
  rect(X-3,mast-14,6,200,ink);
  for(let k=0;k<2;k++){rect(X-27,mast+5+k*21,56,4,ink);rect(X+15,mast+k*21,6,8,ink)}
 }
 rect(0,rail-6,W,H-rail+7,ink);rect(0,rail+2,W,3,'#ce7052');rect(0,rail+11,W,3,'#98614d');
 for(let x=-(t*9824)%50;x<W;x+=50)rect(x,rail+5,5,7,'#84524b');
 function coach(x,first){
  c.save();c.translate(x,rail);c.scale(car,car);
  for(let a of [35,188]){circle(a,-5,7,'#0e1623');rect(a-15,-13,33,9,'#27202a')}
  rect(15,-68,195,6,'#453738');rect(43,-73,39,6,ink);rect(146,-73,39,6,ink);
  c.beginPath();c.roundRect(0,-64,228,54,[6,first?17:6,4,4]);c.fillStyle='#ffe7b3';c.fill();c.lineWidth=2.8;c.strokeStyle=ink;c.stroke();
  const accent=t>.43?'#15746b':'#c24330';
  rect(1,-27,226,11,accent);rect(1,-30,226,2,accent);
  for(let i=0;i<9;i++){
   const a=7+24*i;
   if(first&&i===8)break;
   if(i%4===0){rect(a-2,-57,23,44,ink);rect(a,-55,19,41,accent);rect(a+9,-54,1,40,ink)}
   rect(a,-54,19,21,ink);rect(a+2,-52,15,16,'#ffce77');rect(a+2,-52,15,3,cream);
   if(i%4===0)rect(a+8,-53,3,19,ink);
   if(i===3||i===6){
    circle(a+8,-42,4.2,'#4b3a3a');circle(a+8,-35,5.2,'#4b3a3a');
   }
  }
  if(first){rect(199,-54,26,22,ink);rect(202,-50,20,14,'#97b3a6');rect(204,-24,7,4,cream);rect(219,-24,6,4,cream)}
  c.restore();
 }
 const nose=W*(.48+.43*t)+sin(t*14)*W*.095;
 for(let i=0;i<6;i++)coach(nose-(i+1)*232*car,i===0);
 c.restore();
}
})();
