'use strict';
const $=s=>document.querySelector(s),root=document.documentElement;
const stage=$('.model'),canvas=$('#world'),screenLink=$('.crt'),room=$('.room'),home=$('#home');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const prop=(key,val)=>root.style.setProperty('--'+key,val);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,p){const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
const {sin,cos,atan2,hypot}=Math;
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
const localTime=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
function clock(){
 if(document.hidden||root.classList.contains('away'))return;
 const time=localTime.format(new Date());
 const [h,m]=time.split(':').map(Number);
 $('time').textContent=time;prop('hr',30*h+.5*m+'deg');prop('min',6*m+'deg');
}
clock();setInterval(clock,1000);

// Both the WebGL camera and the DOM screen use the same pinhole projection.
// Coordinates are Blender world units, with Z pointing up.
const origin=[0,0,.464],display=[.35-.312*sin(.26),.144-.312*cos(.26),.554];
const distance=hypot(.21,5.2,1.236),az=atan2(.21,5.2),el=atan2(1.236,hypot(.21,5.2));
function axes(yaw,tilt){
 const c=cos(yaw),s=sin(yaw),u=cos(tilt),v=sin(tilt);
 return [[c,s,0],[-s*v,c*v,u],[s*u,-c*u,v]];
}
function camera(target,yaw,tilt,d,f,x,y){
 const [right,up,back]=axes(yaw,tilt);
 const basis=[right,up,back].map((axis,i)=>[...axis,-dot(axis,target)-(i===2?d:0)]);
 function project(p,w=1){
  const [a,b,c]=basis.map(row=>dot(row,[...p,w]));
  return [f*a-c*x,-f*b-c*y,-c];
 }
 return {project,basis:basis.flat(),f,x,y};
}
function placeScreen(cam,scale=1,dx=0,dy=0){
 const u=cam.project([cos(.26)*.001,-sin(.26)*.001,0],0);
 const v=cam.project([0,0,-.001],0);
 const o=cam.project(display).map((k,i)=>k-286*u[i]-237*v[i]);
 const col=([x,y,w])=>[scale*x+dx*w,scale*y+dy*w,0,w];
 const matrix=[...col(u),...col(v),0,0,1,0,...col(o)].map(n=>n/o[2]);
 screenLink.style.transform='matrix3d('+matrix.join(',')+')';screenLink.style.visibility='visible';
}
let software=false;
let width,height,side,mid,travel,render,request=0,mx=0,my=0,tx=0,ty=0,prev=0;
function resize(){
 width=room.clientWidth;height=room.clientHeight;side=stage.offsetWidth;mid=stage.offsetTop;
 travel=home.offsetHeight-height;oldProgress=-1;lastGrid=-1;
 const unit=Math.max(8,Math.round(width/82));
 pixels.width=Math.ceil(width/unit);pixels.height=Math.ceil(height/unit);
 const dpr=Math.min(devicePixelRatio,2,2300/width,Math.sqrt(2900000/(width*height)));
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 schedule();
}
function schedule(){if(!request)request=requestAnimationFrame(frame)}
// The pixel pattern is deterministic and reversible. No scroll capture or timers.
const pixels=$('#pixels'),pixel=pixels.getContext('2d'),links=[...document.querySelectorAll('.disks a')];
let lastGrid=-1,idleTimer;
const attention=new Float32Array(4);
const kitten={wake:0,x:0,y:0,ear:0,left:0,right:0,eyes:0,smile:0,swing:0,nod:0,active:false};

const setScreen=(name,val)=>screenLink.style.setProperty('--'+name,val);
function screenSequence(p){
 const click=smooth(.40,.505,p);
 setScreen('compact',mix(.84,.47,smooth(.545,.719,p)));
 setScreen('cursor',smooth(.29,.397,p)-smooth(.50,.55,p));
 setScreen('px',mix(121,-25,click)+'px');setScreen('py',mix(117,-2,click)+'px');
 setScreen('press',1-.16*(smooth(.46,.51,p)-smooth(.51,.55,p)));
 setScreen('folder',1-smooth(.516,.548,p));
 setScreen('bios',smooth(.53,.574,p)-smooth(.699,.762,p));
 setScreen('read',100-Math.floor(18*smooth(.54,.711,p))*100/18+'%');
 const rate=Math.round(smooth(.702,.91,p)*100);
 if(rate===lastGrid)return;
 lastGrid=rate;
 const w=pixels.width,h=pixels.height;
 pixel.clearRect(0,0,w,h);
 if(!rate||rate===100)return;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const noise=sin(x*234.31+y*215.44)*832.88;
  const f=rate/100-Math.hypot((x+.5)/w-.5,(y+.5)/h-.5)*.91-(noise-Math.floor(noise))*.31;
  if(f>0){pixel.fillStyle=f<.033?'#f5c881':f<.087?'#464e3b':'#20241f';pixel.fillRect(x,y,1,1)}
 }
}
const chapters=[...document.querySelectorAll('article')];
const jumpLinks=[...document.querySelectorAll('.shelf a')];
// A deliberate visit to a file must not extend a later tour of the desk.
const library=$('#work');
let fileSeen=false;
function openReader(hash){
 const section=hash==='#resume'||hash.startsWith('#cv-')?'resume':['#community','#campaign','#research','#archive'].includes(hash)?'work':hash==='#about'?'about':'';
 if(section!==root.dataset.reader){root.dataset.reader=section;fileSeen=false}
}
openReader(location.hash);
addEventListener('hashchange',()=>{openReader(location.hash);schedule()});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey)openReader(a.hash);
});
function reading(y){
 if(root.dataset.reader){
  if(y>=library.offsetTop+library.offsetHeight-height*.35)fileSeen=true;
  if(fileSeen&&y<=library.offsetTop+1){
   if(root.dataset.reader==='resume'&&/^#(resume|cv-)/.test(location.hash))history.replaceState(null,'',y>height?'#work':'#home');
   openReader('');
  }
 }
 if(root.dataset.reader!=='work'){
  $('.float-tools').classList.remove('active');
  return;
 }
 const index=chapters.reduce((n,el,i)=>el.offsetHeight&&el.getBoundingClientRect().top<height*.44?i+1:n,0);
 jumpLinks.forEach((el,i)=>{
  if(i&&i===index){if(!el.hasAttribute('aria-current'))el.setAttribute('aria-current','location')}else el.removeAttribute('aria-current');
 });
 $('.float-tools').classList.toggle('active',index>0 && y>$('#work').offsetTop+height*.65);
}
function transition(p){
 const face=1-smooth(.004,.05,p),rest=1-smooth(.01,.168,p);
 prop('face',face);prop('rest',rest);prop('rise',-p*height*.43+'px');
 prop('night',smooth(.833,.905,p));
 prop('projects',smooth(.846,.997,p));prop('click',p>.89?'auto':'none');
 prop('ground',1-smooth(.16,.42,p));
 $('.foot').inert=rest<.1;$('.interact').inert=rest<.25;screenLink.inert=p>.75||(p>.06&&p<.30);
 screenSequence(p);
 links.forEach((el,i)=>el.style.setProperty('--lift',(!travel?0:1-smooth(.837+i*.019,.962+i*.016,p))*115+'px'));
}
let oldProgress=-1;
function frame(now){
 request=0;
 const ratio=travel>0?clamp(scrollY/travel):0;
 const p=window.rideFrame?window.rideFrame(ratio):ratio;
 if(scrollY>=travel*.93||!travel||oldProgress>=.92||fileSeen)reading(scrollY);
 if(p!==oldProgress){
  root.classList.toggle('away',p>=.92);
  transition(p);oldProgress=p;
 }
 if($("#career")?.open||p>=.906||(!travel&&scrollY>=height))return;
 const narrow=width/height<.78;
 // On a phone, leave enough space for both faces before tracking to the right.
 const t=narrow ? .116*smooth(.012,.365,p)+.884*smooth(.30,.876,p):smooth(.028,.967,p);
 const damp=1-Math.exp(-Math.min(now-prev,94)/85);
 prev=now;mx=mix(mx,tx,damp);my=mix(my,ty,damp);
 const active=window.deskAct?.(now,p) || false;
 const pose=p>.065?deskPose(window.deskClock?window.deskClock(ratio):ratio):null;
 if(pose)attention.set([pose.lookX,pose.lookY,pose.blink,pose.blink]);
 const acting=window.tourExpression?.(now);
 const playing=window.misoFrame?.(now,p,pose) || active || acting;
 const par=reduced.matches||pose?0:1-smooth(0,.04,ratio);
 const initial=side*62.5/36;
 const final=Math.max(width/.56,height/.46)*1.10;
 // Linger on both faces before the screen takes over the full frame.
 const shot=window.deskShot, k=shot?.amount||0;
 const zoom=mix(Math.pow(final*distance/initial,t),shot?.zoom||1,k);
 const center=mix(mix(mid,height/2,t),shot?.y||0,k);
 const cx=mix(width/2,shot?.x||0,k);
 const dx=cx-width/2*zoom,dy=center-mid*zoom;
 // The painted contact shadows share the camera's crop, including in poster mode.
 $('.shadows').style.cssText='transform-origin:0 0;transform:translate('+(dx+(width/2-side/2)*(zoom-1))+'px,'+(dy+(mid-side/4)*(zoom-1))+'px) scale('+zoom+')';
 prop('push',zoom);
 const focusFraction=(narrow?smooth(.292,.572,p):smooth(.054,.685,p))*(1-k);
 if(render){
  const focus=origin.map((v,i)=>mix(v,display[i],focusFraction));
  focus[2]+=(1-k)*.055*sin(Math.PI*smooth(0,.54,p));
  const dist=distance*Math.pow(.32,t*(1-k));
  const turn=smooth(narrow ? .326:.22,.765,p)*(1-k);
  const cam=camera(focus,mix(az,-.26,turn)+mx*.045*par,el*(1-turn)-my*.023*par,dist,initial*zoom*dist/distance,cx,center);
  const phase=now/1000;
  if(!render(cam,pose?.headX??mx*par,pose?.headY??my*par,phase,kitten.swing,par)){
   schedule();return;
  }
  placeScreen(cam);$('.poster').style.transform='';
  root.classList.add('live');
  clearTimeout(idleTimer);
  if((playing||(!software&&par>0))&&!document.hidden)idleTimer=setTimeout(schedule,software?110:playing?15:38);
 }else{
  const cam=camera(origin,az,el,distance,initial,width/2,mid);
  const [x,y,w]=cam.project(display);
  const px=dx-(x/w-width/2)*focusFraction*zoom;
  const py=dy-(y/w-mid)*focusFraction*zoom;
  const pic=$('.poster');pic.style.transformOrigin='0 0';
  pic.style.transform='translate('+(px+(width/2-side/2)*(zoom-1))+'px,'+(py+(mid-side/4)*(zoom-1))+'px) scale('+zoom+')';
  placeScreen(cam,zoom,px,py);
 }
 if(Math.abs(mx-tx)+Math.abs(my-ty)>.001)schedule();
}
addEventListener('resize',resize);addEventListener('scroll',schedule,{passive:true});
reduced.addEventListener('change',resize);
addEventListener('pointermove',e=>{
 if(software||!render||e.pointerType!=='mouse'||scrollY>travel||reduced.matches)return;
 tx=2*e.clientX/width-1;ty=2*e.clientY/height-1;schedule();
},{passive:true});
document.addEventListener('pointerleave',()=>{tx=ty=0;schedule()});
root.classList.add('enhanced');
resize();
$('#work').addEventListener('focusin',()=>{
 if(!reduced.matches&&scrollY<travel*.9)scrollTo({top:travel,behavior:'instant'});
});
addEventListener('visibilitychange',()=>{if(!document.hidden){clock();schedule()}});
addEventListener('keydown',e=>{
 if(e.defaultPrevented||$("#files").open||$("#career")?.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){
  const id=scrollY>$('#work').offsetTop+height*.7?'work':'home';
  if(location.hash==='#'+id)document.getElementById(id).scrollIntoView();else location.hash=id;
 }
 if(/^[1-4]$/.test(e.key)&&Math.abs($('#work').getBoundingClientRect().top)<height*.55)links[+e.key-1].click();
});
function toggle(button){
 const state=button.getAttribute('aria-pressed')!=='true';
 button.setAttribute('aria-pressed',String(state));return state;
}
$('.review button').onclick=function(){
 const checked=toggle(this);$('.review').classList.toggle('checked',checked);
 $('.review-status').textContent=checked?'Preview · detail hidden':'Draft · one identifying detail';
 this.textContent=checked?'Show original draft':'Hide identifying detail';
 ping(checked?640:480);
};
$('.race button').onclick=function(){
 const on=toggle(this);$('.race').classList.toggle('unlocked',on);
 this.textContent=on?'Reset wallpaper':'Reveal wallpaper';ping(on?850:430);
};
const drafts=[$('.letter p').innerHTML,'Hi Alex,<br><br>Thanks for the update. Can we review it Friday at 2 pm?<br><br>Sam'];
document.querySelectorAll('.choices button').forEach((button,i,all)=>button.onclick=()=>{
 all.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
 $('.letter p').innerHTML=drafts[i];ping(450+i*120);
 if(!reduced.matches)$('.letter p').animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320});
});
$('.postcard').onclick=function(){
 const on=toggle(this);$('.turn').textContent=on?'Turn back ↻':'Turn me over ↻';ping(414);
};
$('.copy').onclick=async function(){
 const value='robin@example.com';
 try{await navigator.clipboard.writeText(value)}
 catch{
  const box=document.createElement('textarea');box.value=value;
  Object.assign(box.style,{position:'fixed',top:0,opacity:0});document.body.append(box);
  box.select();let ok=false;try{ok=document.execCommand('copy')}catch{}box.remove();this.focus({preventScroll:true});
  if(!ok){window.prompt('Copy this address',value);return}
 }
 this.textContent='Copied ✓';ping(720);setTimeout(()=>this.textContent='Copy email',2200);
};
$('.mode').onclick=function(){
 const dark=toggle(this);root.classList.toggle('evening',dark);
 this.setAttribute('aria-label',dark?'Switch to daylight':'Switch to evening light');ping(dark?320:640);
};
for(let i=1;i<42;i++){
 const dot=document.createElement('i');
 const skyY=i*7.007%93,skyX=i*31.414%100;
 if(skyY<9||skyY<33.5 && skyX>12&&skyX<88)continue;
 dot.style.cssText='left:'+((i*31.414)%100)+'%;top:'+((i*7.007)%93)+'%;--d:-'+(i*.327%6)+'s;--s:'+(i%5===0?10:3+i%4)+'px';
 $('.starlight').append(dot);
}
links.forEach((el,i)=>{
 el.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse')return;
  const box=el.getBoundingClientRect();
  el.style.setProperty('--ry',(e.clientX-box.left-box.width/2)/box.width*30+'deg');
  el.style.setProperty('--rx',(box.height/2-e.clientY+box.top)/box.height*24+'deg');
 });
 el.addEventListener('click',()=>ping(440*2**(i/6)));
});
if('IntersectionObserver' in window){
 const enter=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;
  enter.unobserve(target);
  if(!reduced.matches)target.animate([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'translateY(0)'}],{duration:670,easing:'cubic-bezier(.2,.7,.2,1)'});
 }),{threshold:.06});
 document.querySelectorAll('.copybook,.demo,.about-copy').forEach(el=>enter.observe(el));
}
function ping(freq){
 if(!master||$('.sound').getAttribute('aria-pressed')!=='true')return;
 const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
 wave.frequency.setValueAtTime(freq,t);wave.frequency.exponentialRampToValueAtTime(freq*1.008,t+.17);
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.10,t+.01);gain.gain.exponentialRampToValueAtTime(.001,t+.42);
 wave.connect(gain).connect(master);wave.start(t);wave.stop(t+.45);
}
// A quiet, generative electric-piano loop. Audio starts only on an explicit click.
let audio,master,timer,beat=0;
function phrase(){
 const chord=[[48,55,62,64,71],[45,52,59,60,67],[41,48,55,57,64],[43,50,57,59,62]][beat++%4];
 [0,2,3,4,1,3].forEach((note,i)=>{
  const start=audio.currentTime+[0,.37,.73,1.48,2.22,2.96][i];
  [1,2.002,3.01].forEach((mul,k)=>{
   const osc=audio.createOscillator(),vol=audio.createGain();
   osc.frequency.value=440*2**((chord[note]-69)/12)*mul;
   vol.gain.setValueAtTime(0,start);vol.gain.linearRampToValueAtTime([.082,.018,.004][k],start+.026);
   vol.gain.exponentialRampToValueAtTime(.00001,start+3.5-k*.56);
   osc.connect(vol).connect(master);osc.start(start);osc.stop(start+3.6);
  });
 });timer=setTimeout(phrase,4450);
}
$('.sound').onclick=async function(){
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)}
 const play=this.getAttribute('aria-pressed')==='false';
 if(play){await audio.resume();master.gain.setTargetAtTime(.66,audio.currentTime,.08);phrase()}
 else{clearTimeout(timer);master.gain.setTargetAtTime(0,audio.currentTime,.05)}
 this.setAttribute('aria-pressed',String(play));$('.setting').textContent=play?'on':'off';
};
function script(url){return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=fail;document.head.append(s)})}
async function boot(){
 if(reduced.matches||!window.DecompressionStream)return;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)return;
 const debug=gl.getExtension('WEBGL_debug_renderer_info');
 software=!!debug && /SwiftShader|llvmpipe|software rasterizer/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
 // On software rasterizers a smooth link jump can queue expensive draws.
 if(software)root.classList.add('cpu');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null;root.classList.remove('live');schedule()});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 await Promise.all([script('assets/desk.js'),script('assets/light.js')]);
 const bytes=Uint8Array.from(atob(window.positions),ch=>ch.charCodeAt(0));window.positions=null;
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const data=await new Response(stream).arrayBuffer();
 const source=new Uint16Array(data);
 let pos=0;
 for(const [nv,ni] of window.deskMesh){
  const interleaved=new Int16Array(nv*3);
  for(let axis=0;axis<3;axis++){
   let value=0;
   for(let j=0;j<nv;j++)interleaved[j*3+axis]=value+=source[pos+axis*nv+j];
  }
  source.set(interleaved,pos);pos+=nv*3;
  let index=0;
  for(let j=0;j<ni;j++){index+=source[pos];source[pos++]=index}
 }
 const program=gl.createProgram();
 function shader(type,src){
  const shader=gl.createShader(type);gl.shaderSource(shader,'#version 300 es\n'+src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 layout(location=0) in vec3 position;
 uniform vec4 source[3],view[3];
 uniform vec2 head,resolution,center;
 uniform float focal;
 uniform vec4 anim,pose,mood;
 ${window.misoSkin}
 uniform highp int part;
 out vec3 projector;
 void main(){
  vec4 p=vec4(position/18000.,1.);

  float q=-dot(source[2],p);
  projector=vec3(.5*q+dot(source[0],p)*1.73611111,.5*q-dot(source[1],p)*3.47222222,q);
  float influence=smoothstep(.56,.745,p.z);
  vec3 delta=p.xyz-vec3(-.482,-.096,.82);
  if(part==0){
   p.xyz+=cross(vec3(head.y+anim.x*.008,anim.x*.013,head.x)*influence,delta);
   p.z+=.003*anim.x*smoothstep(.42,.735,p.z);
  }else if(part==6){
   p.xyz=moveMiso(p.xyz,pose,mood,anim);
  }else if(part==2){
   p.x+=.006*anim.z*smoothstep(.24,.91,p.z);
  }
  float depth=-dot(view[2],p);
  vec2 xy=vec2(dot(view[0],p),dot(view[1],p))*focal+center*depth;
  gl_Position=vec4(2.*xy/resolution,1.003*depth-.1,depth);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform sampler2D plate;
 uniform vec4 pose,mood,anim;
 uniform highp int part;
 // Retain the GLB's iris and corneal highlights. Only displace the central
 // texture samples. Lid color comes from the actual fur above and below each eye.
 vec3 amber(vec2 uv){
  vec2 sz=vec2(1536.,1152.);
  vec2 xy=uv*sz;
  bool left=xy.x<344.;
  vec2 center=left?vec2(249.,442.):vec2(450.,457.);
  vec2 delta=xy-center;
  float tilt=left?.26:-.18;
  delta.y-=delta.x*tilt;
  vec2 q=delta/(left?vec2(44.,26.):vec2(65.,28.));
  float side=left?-1.:1.;
  float follow=1.-smoothstep(.53,1.04,length(q));
  vec2 glance=pose.yz*vec2(6.8,-3.1);
  vec3 color=texture(plate,uv-glance*follow/sz).rgb;
  float lid=clamp(1.-mood.z,0.,1.);
  if(lid<.001||length(q)>1.46)return color;
  float y=mix(.31,-.40,mood.w)*(.56-q.x*q.x)-.06*side*q.x;
  float edge=1.-smoothstep(1.01,1.38,length(q*vec2(.97,1.)));
  float split=abs(q.y-y);
  vec2 coatUV=vec2(xy.x,center.y+delta.x*tilt+sign(q.y-y)*(36.+8.*split))/sz;
  vec3 fur=texture(plate,coatUV).rgb;
  float filterWidth=clamp(fwidth(q.y-y),.09,.48);
  float rim=1.-smoothstep(.055,.105+filterWidth*.83,split);
  vec3 closed=mix(fur,vec3(.24,.097,.036),rim*(1.-smoothstep(.81,1.02,abs(q.x))));
  float drop=smoothstep((1.-lid)*1.6-.10,(1.-lid)*1.6+.08,split+.13);
  return mix(color,closed,edge*drop*smoothstep(0.,.15,lid));
 }
 // Coordinates on the Cycles atlas stay attached to the head behind the glasses.
 uniform vec4 attention;
 vec3 glasses(vec2 uv, vec3 original){
  vec2 at=uv*vec2(2560,1280);
  bool left=at.x<855.;
  vec2 d=at-(left?vec2(804.5,303.):vec2(914.,297.));
  d.x*=left?1.:-1.;
  d.y-=d.x*.014;
  vec2 q=d/vec2(28.,15.);
  float frame=1.-smoothstep(.96,1.08,length((d+vec2(3.,-6.))/vec2(42.,27.)));
  if(frame<.001)return original;
  float close=left?attention.z:attention.w;
  vec2 dir=attention.xy;
  float k=1.-smoothstep(.56,1.1,length(q));
  vec3 col=texture(plate,uv-dir*k*vec2(3.8/2560.,2.0/1280.)).rgb;
  float lid=1.-smoothstep(.86,1.18,length((d+vec2(2,0))/vec2(29.,16.)));
  float line=.18-.51*q.x*q.x-.065*q.x;
  vec3 skin=texture(plate,vec2(uv.x,uv.y+(21.-d.y)/1280.)).rgb;
  skin*=.95+.08*smoothstep(-1.,1.,q.y);
  float lash=(1.-smoothstep(.074,.2,abs(q.y-line)))*(1.-smoothstep(.71,1.03,abs(q.x)));
  col=mix(col,mix(skin,vec3(.26,.106,.066),lash),close*lid);
  float shine=1.-smoothstep(.01,.19,abs(q.x+(left?.52:-.52)*q.y-dir.x*1.68*(left?1.:-1.)+.78));
  return mix(original,col+.115*shine*vec3(1.,.95,.77),frame);
 }
 in vec3 projector;
 out vec4 outputColor;
 void main(){
  vec2 uv=projector.xy/projector.z;
  if(part==6){
   outputColor=vec4(amber((uv-vec2(.53125,0.))/vec2(.1875,.28125)),1.);
   return;
  }
  vec4 ink=texture(plate,uv);
  // The baked occlusion under each paw and the curled tail must soften as
  // they lift. Limit the bounced light to the underside on the CRT panel.
  if(part==3 && uv.y<.25 && uv.x>.54 && uv.x<.71){
   vec2 pos=uv*vec2(2560.,1280.);
   float front=mood.x*(1.-smoothstep(.57,1.15,length((pos-vec2(1448.,299.))/vec2(47.,28.))));
   float back=mood.y*(1.-smoothstep(.55,1.12,length((pos-vec2(1508.,305.))/vec2(53.,23.))));
   float tail=smoothstep(.01,.32,anim.y)*(1.-smoothstep(.5,1.18,length((pos-vec2(1724.,282.))/vec2(54.,25.))));
   float lift=max(max(front,back),tail);
   vec3 ambient=mix(vec3(.205,.116,.068),vec3(.785,.684,.58),lift);
   ink.rgb+=ambient*max(0.,1.-ink.r/.87)*(1.-smoothstep(310.,320.,pos.y));
  }
  if(part==0 && uv.x>.29 && uv.x<.38 && uv.y>.19 && uv.y<.28)ink.rgb=glasses(uv,ink.rgb);
  outputColor=vec4(ink.rgb,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const uniform=name=>gl.getUniformLocation(program,name);
 const locations=['view','head','resolution','center','focal','anim','part','pose','mood','attention'].map(uniform);
 gl.uniform4fv(uniform('source'),camera(origin,az,el,distance,1,0,0).basis);
 let offset=0;
 function buffer(target,size){
  const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,new Uint8Array(data,offset,size),gl.STATIC_DRAW);offset+=size;
 }
 const parts=window.deskMesh.map(([nv,ni])=>{
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  buffer(gl.ARRAY_BUFFER,nv*6);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);
  buffer(gl.ELEMENT_ARRAY_BUFFER,ni*(nv>65535?4:2));
  return {vao,count:ni,type:nv>65535?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};
 });
 const textures=await Promise.all(window.light.map(async src=>{
  const image=new Image();image.src=src;await image.decode();
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  return texture;
 }));
 window.light=null;
 // Keep just one submission outstanding. Slow devices skip intermediate poses.
 let fence;
 render=(cam,x,y,phase,pet,par)=>{
  if(fence){
   if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false;
   gl.deleteSync(fence);
  }
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4fv(locations[0],cam.basis);gl.uniform2f(locations[2],width,height);
  gl.uniform2f(locations[3],cam.x-width/2,height/2-cam.y);gl.uniform1f(locations[4],cam.f);
  const breathe=software?0:par;
  gl.uniform4f(locations[5],sin(phase*1.47)*breathe,Math.min(.435,.105*sin(phase*1.82)*breathe+pet),sin(phase*2.05)*breathe,kitten.smile);
  gl.uniform4f(locations[7],kitten.wake,kitten.x,kitten.y,kitten.ear);
  gl.uniform4f(locations[8],kitten.left,kitten.right,kitten.eyes,kitten.smile);
  gl.uniform4fv(locations[9],attention);
  parts.forEach(({vao,count,type},i)=>{
   gl.bindTexture(gl.TEXTURE_2D,textures[[0,1,2,1,2,0,3][i]]);
   gl.uniform1i(locations[6],i);gl.uniform2f(locations[1],i===0?Math.max(-1,Math.min(1,x+kitten.x*kitten.wake*.64))*.052:0,i===0?Math.max(-1,Math.min(1,y+kitten.nod))*.028:0);
   gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,count,type,0);
  });
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
  return true;
 };
 schedule();
}
// A shared résumé link should not have to load the WebGL desk first.
function loadDesk(){boot().catch(error=>console.warn('Using the static desk',error))}
if(root.dataset.reader==='resume'){
 const nearDesk=()=>{
  if(scrollY>travel+height*.5)return;
  removeEventListener('scroll',nearDesk);
  loadDesk();
 };
 addEventListener('scroll',nearDesk,{passive:true});
}else loadDesk();
