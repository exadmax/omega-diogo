(() => {
'use strict';
const canvas=document.querySelector('#world'), c=canvas.getContext('2d');
if(!c)return;
const status=document.querySelector('#scene-status');
const doors=[...document.querySelectorAll('[data-room]')];
const labels=['Projetos','Artigos','Perfil'], colors=['#78f0b4','#69c9ff','#a6e8ff'];
const motion=document.querySelector('#pause-spin'),skipBuild=document.querySelector('#skip-build');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const W=800,H=640,F=860,BASE=880,step=2*Math.PI/3;
const layer=[], hits=[];
let assembly=1,bootStart=null,logoPhase=null;
const LOGO_MS=1550,BOOT_MS=1680;
let roll=-.24,camera={x:0,y:0,z:-BASE},chosen=-1,hover=-1,open=0,fade=0,busy=false;
function spin(x,y,a){const s=Math.sin(a),co=Math.cos(a);return [x*co-y*s,x*s+y*co]}
function point(i,x,y,z,door=false){
 if(door){const a=open*Math.PI*.43,d=x-60;x=60+d*Math.cos(a);z-=d*Math.sin(a);}
 if(i<0)return [x,y,z];
 // Each staircase is built against its own gravity axis, not on one shared ground plane.
 const [xx,yy]=spin(x,y,i*step);
 return [xx,yy,z];
}
function cameraPoint(p){
 const [x,y]=spin(p[0],p[1],roll);
 return [x-camera.x,y-camera.y,p[2]-camera.z];
}
function screen([x,y,z]){const d=Math.max(12,z);return [W/2+F*x/d,H/2-F*y/d,z]}
function poly(i,pts,color,hit=false,leaf=false,width=1){
 const p=pts.map(v=>point(i,...v,leaf));
 layer.push({p,i,color,hit,leaf,width});
}
function box(i,x,y,z,w,h,d,tone,hit=false){
 const [front,top,side]=tone;
 const a=[x,y,z],b=[x+w,y,z],e=[x+w,y+h,z],f=[x,y+h,z],h1=[x,y+h,z+d],g=[x+w,y+h,z+d],k=[x+w,y,z+d];
 poly(i,[a,b,e,f],front,hit);poly(i,[f,e,g,h1],top,hit);poly(i,[b,k,g,e],side,hit);
}
const stone=['#365f70','#86bdb4','#507e8c'], dark=['#183445','#406773','#284e61'], light=['#447890','#aff2ce','#689bab'];
const arch=(cx,base,rad,straight,z)=>{
 const p=[[cx-rad,base,z],[cx+rad,base,z]];
 for(let n=0;n<=20;n++){const theta=n*Math.PI/20;p.push([cx+rad*Math.cos(theta),base+straight+rad*Math.sin(theta),z])}
 return p;
};
const target=[99,-108,-8];
function build(){
 // A deep central well and staggered landings suggest rooms that share walls, not floors.
 poly(-1,Array.from({length:6},(_,j)=>[211*Math.cos(j*Math.PI/3),211*Math.sin(j*Math.PI/3),120]),'#163244');
 for(let i=0;i<3;i++){
  box(i,-193,-214,70,380,19,100,dark);
  box(i,-163,-188,57,18,108,68,stone);
  box(i,-18,-190,80,27,133,35,dark);
  box(i,140,-192,38,30,161,62,stone);
  box(i,-177,-151,95,338,12,54,dark);
  box(i,-185,-204,-41,56,22,104,light,true);
  for(let n=0;n<12;n++){
   const x=-145+n*16,y=-181+n*6,z=-46+n*2.3;
   box(i,x,y-13,z,16.3,13,66, n%3===0?light:stone,true);
   box(i,x+10,y,z+1,2,25,2,dark,true);
   const lineY=y+26;
   poly(i,[[x,lineY,z],[x+16,lineY+6,z+2.3],[x+16,lineY+9,z+2.3],[x,lineY+3,z]],'#93dcbe',true,false,.4);
  }
  box(i,43,-128,-14,118,13,97,light,true);
  for(let n=0;n<6;n++)box(i,43+19*n,-115,-13,2,18,2,dark,true);
  box(i,43,-98,-14,106,3,3,stone,true);
  poly(i,arch(99,-115,46,42,13),'#63a2b0',true);
  poly(i,arch(99,-115,39,39,-8),'#08191e',true);
  poly(i,arch(99,-115,38,38,-8.5),'#1a4554',true,true);
  // Fine inset and a hinge-side opening leaf.
  poly(i,arch(99,-111,31,34,-9),'#285d70',true,true,.7);
  poly(i,[[123,-77,-10],[127,-77,-10],[127,-73,-10],[123,-73,-10]],colors[i],true,true,.6);
 }
}
build();
function paint(pts,fill,stroke='#15191f',width=1){
 c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 c.fillStyle=fill;c.fill();
 if(width){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function assemble(p,i){
 if(assembly>=1)return p;
 if(i<0)return [p[0],p[1],p[2]+330*(1-ease(assembly))];
 const a=clamp((assembly-i*.095)/.81),v=1-ease(a),theta=i*step;
 const [x,y]=spin(p[0],p[1],v*(i===1?-.58:.59));
 const [dx,dy]=spin(235*v,-410*v,theta);
 return [x+dx,y+dy,p[2]+v*(690+160*i)];
}
function renderLogo(p){
 const g=window.omegaContours;if(!g)return;
 const appear=ease(clamp(p/.14)),exit=ease(clamp((p-.79)/.21));
 const alpha=appear*(1-exit), angle=-.26+23*p*p*p*p, tilt=-.17+.24*Math.sin(p*Math.PI);
 const sy=Math.sin(angle),cy=Math.cos(angle),sx=Math.sin(tilt),cx=Math.cos(tilt);
 const scale=(.88+appear*.24)*(1-exit*.18);
 const t=(point,z)=>{
  const [x,y]=point,xx=x*cy+z*sy,depth=-x*sy+z*cy;
  const yy=y*cx-depth*sx,zz=y*sx+depth*cx,zoom=730/(730+zz)*scale;
  return [W/2+xx*zoom,H/2+yy*zoom,zz]
 };
 const zFace=cy>=0?-15:15;
 const zBack=-zFace;
 const palette=['#08c9fa','#08c9fa','#43fa7b'];
 const gradient=c.createLinearGradient(W/2-215*scale,0,W/2+215*scale,0);
 gradient.addColorStop(0,'#09c8ff');gradient.addColorStop(.51,'#28e4ce');gradient.addColorStop(1,'#42ff82');
 const all=[];
 const faces=g.map((loops,type)=>loops.map(contour=>{
  const a=contour.map(v=>t(v,zFace)),b=contour.map(v=>t(v,zBack));
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length,quad=[a[j],a[k],b[k],b[j]];
   all.push({q:quad,z:quad.reduce((sum,v)=>sum+v[2],0)/4,type});
  }
  return a;
 }));
 c.save();c.globalAlpha=alpha;
 all.sort((a,b)=>b.z-a.z).forEach(({q,type})=>paint(q,type===2?'#11854e':'#136c8c',null,0));
 for(let i=0;i<faces.length;i++){
  c.beginPath();
  for(const contour of faces[i]){
   contour.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  }
  c.fillStyle=i===0?gradient:palette[i];
  c.shadowColor=i===2?'#22e080':'#00caff';
  c.shadowBlur=9+10*appear;
  c.fill('evenodd');
 }
 c.restore();
}
function draw(){
 const rect=canvas.getBoundingClientRect(),pixel=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*pixel)),h=Math.max(1,Math.round(w*H/W));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 c.setTransform(w/W,0,0,h/H,0,0);
 const bg=c.createRadialGradient(410,282,18,410,282,420);
 bg.addColorStop(0,'#183c50');bg.addColorStop(1,'#071521');c.fillStyle=bg;c.fillRect(0,0,W,H);
 c.fillStyle='#76ccdf38';for(let x=12;x<W;x+=18)for(let y=10;y<H;y+=18)c.fillRect(x,y,1,1);
 if(logoPhase!==null){renderLogo(logoPhase);hits.length=0;return}
 if(assembly<1){
  const pulse=Math.sin(assembly*Math.PI);
  c.save();c.strokeStyle='#67dfd5';c.globalAlpha=pulse*.26;c.lineWidth=1;
  for(let i=0;i<3;i++){
   c.beginPath();c.ellipse(W/2,H/2,92+i*41,56+i*24,0,0,2*Math.PI);c.stroke();
  }
  [[0,0],[1,0],[2,0]].forEach(([i])=>{
   const pt=screen(cameraPoint(assemble(point(i,0,-150,0),i)));
   c.beginPath();c.moveTo(W/2,H/2);c.lineTo(pt[0],pt[1]);c.stroke();
  });
  c.restore();
 }
 hits.length=0;
 const shapes=layer.map(o=>{
  let p=o.p;
  if(o.leaf&&o.i===chosen){
   p=p.map(([x,y,z])=>{const [lx,ly]=spin(x,y,-o.i*step);const angle=open*Math.PI*.43,d=lx-60;return point(o.i,60+d*Math.cos(angle),ly,z+d*Math.sin(angle))});
  }
  const q=p.map(v=>cameraPoint(assemble(v,o.i)));return {...o,q,depth:q.reduce((v,a)=>v+a[2],0)/q.length};
 }).filter(o=>o.q.every(p=>p[2]>12)).sort((a,b)=>b.depth-a.depth);
 for(const s of shapes){
  if(assembly<1)c.globalAlpha=clamp((assembly-(s.i<0?0:s.i*.095))*5);
  const p=s.q.map(screen), accent=s.i>=0&&s.hit&&(s.i===hover||s.i===chosen);
  paint(p,s.color,accent?colors[s.i]+'b0':'#0b2937',accent?1.55:s.width);
  if(s.hit&&assembly>=1)hits.push({p,i:s.i});
 }
 c.globalAlpha=1;
 if(assembly>=1&&(camera.z===-BASE||fade<.12)){
  for(let i=0;i<3;i++){
   const [x,y]=screen(cameraPoint(point(i,149,-41,-20)));
   c.fillStyle='#11151a';c.beginPath();c.arc(x,y,15,0,2*Math.PI);c.fill();c.strokeStyle=colors[i];c.lineWidth=1.4;c.stroke();
   c.font='700 16px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle=colors[i];c.fillText(String(i+1),x,y);
   hits.push({p:[[x-16,y-16],[x+16,y-16],[x+16,y+16],[x-16,y+16]],i});
  }
 }
 if(fade>0){c.fillStyle='rgba(13,16,20,'+fade+')';c.fillRect(0,0,W,H)}
}
function inside(p,x,y){
 let yes=false;
 for(let j=0,k=p.length-1;j<p.length;k=j++){
  const [a,b]=p[j],[d,e]=p[k];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)yes=!yes;
 }
 return yes;
}
function hit(e){const rect=canvas.getBoundingClientRect();return [...hits].reverse().find(o=>inside(o.p,(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height))?.i??-1}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
let anim=0,lastIdle=0,manualPause=false,pointerOnMap=false,focusOnDoor=false;
function updateMotion(){
 motion.hidden=reduce.matches;
 motion.setAttribute('aria-pressed',String(manualPause));
}
motion.addEventListener('click',()=>{manualPause=!manualPause;updateMotion()});
reduce.addEventListener('change',()=>{updateMotion();if(reduce.matches&&assembly<1)finishBuild()});
updateMotion();
function drift(t){
 const elapsed=lastIdle?Math.min(48,t-lastIdle):0;
 lastIdle=t;
 if(canvas.getClientRects().length&&assembly>=1&&!busy&&!reduce.matches&&!manualPause&&!pointerOnMap&&!focusOnDoor&&elapsed){
  roll=(roll+elapsed*2*Math.PI/90000)%(2*Math.PI);
  draw();
 }
 requestAnimationFrame(drift);
}
requestAnimationFrame(drift);
function finishBuild(){
 assembly=1;logoPhase=null;skipBuild.hidden=true;status.textContent='Escolha um destino';draw();
}
function buildTick(t){
 if(assembly>=1)return;
 if(bootStart===null)bootStart=t;
 const elapsed=t-bootStart;
 if(elapsed<LOGO_MS&&window.omegaContours){
  logoPhase=clamp(elapsed/LOGO_MS);draw();requestAnimationFrame(buildTick);return;
 }
 if(logoPhase!==null){logoPhase=null;status.textContent='Montando o mundo…'}
 const progress=clamp((elapsed-(window.omegaContours?LOGO_MS:0))/BOOT_MS);
 if(progress>=1){finishBuild();return}
 assembly=progress;
 draw();requestAnimationFrame(buildTick);
}
skipBuild.addEventListener('click',()=>{finishBuild();doors[0].focus()});
if(!reduce.matches&&['','#inicio','#conteudo'].includes(location.hash)){
 assembly=0;logoPhase=window.omegaContours?0:null;skipBuild.hidden=false;status.textContent=window.omegaContours?'Omega Diogo · abertura':'Montando o mundo…';requestAnimationFrame(buildTick);
}

function enter(i){
 if(busy||!doors[i])return;
 if(reduce.matches){location.assign(doors[i].href);return}
 if(assembly<1)finishBuild();
 chosen=i;busy=true;hover=-1;
 doors[i].setAttribute('aria-current','true');status.textContent='Alinhando a escada…';
 const initial=roll, goal=-i*step, diff=Math.atan2(Math.sin(goal-initial),Math.cos(goal-initial));
 const start=performance.now();
 function tick(now){
  const t=now-start;
  roll=initial+diff*ease(clamp(t/630));
  open=ease(clamp((t-610)/360));
  const fly=clamp((t-860)/650),move=fly*fly;
  camera={x:target[0]*ease(clamp(fly*2)),y:target[1]*ease(clamp(fly*2)),z:-BASE+(BASE+target[2]+45)*move};
  fade=ease(clamp((fly-.83)/.14));
  if(t>=860&&status.textContent!=='Entrando: '+labels[i])status.textContent='Entrando: '+labels[i];
  draw();
  if(t<1510)anim=requestAnimationFrame(tick);else location.assign(doors[i].href);
 }
 anim=requestAnimationFrame(tick);
}
doors.forEach((a,i)=>{a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();enter(i)});a.addEventListener('focus',()=>{focusOnDoor=true;if(!busy){hover=i;draw()}});a.addEventListener('blur',()=>{focusOnDoor=false;if(!busy){hover=-1;draw()}})});
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')pointerOnMap=true;if(busy)return;const i=hit(e);if(i!==hover){hover=i;canvas.style.cursor=i<0?'default':'pointer';draw()}});
canvas.addEventListener('pointerleave',()=>{pointerOnMap=false;if(!busy){hover=-1;draw()}});
canvas.addEventListener('click',e=>{const i=hit(e);if(i>=0)enter(i)});
document.addEventListener('keydown',e=>{if(!canvas.getClientRects().length||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,select,[contenteditable]'))return;
 if(e.key==='Escape'&&busy){reset();return}
 if(/^[123]$/.test(e.key)){e.preventDefault();enter(Number(e.key)-1)}
});
function reset(){cancelAnimationFrame(anim);assembly=1;logoPhase=null;skipBuild.hidden=true;busy=false;pointerOnMap=canvas.matches(':hover');focusOnDoor=doors.includes(document.activeElement);roll=-.24;open=0;fade=0;chosen=-1;hover=-1;camera={x:0,y:0,z:-BASE};status.textContent='Escolha um destino';doors.forEach(a=>a.removeAttribute('aria-current'));draw()}
addEventListener('pageshow',e=>{if(e.persisted)reset()});
addEventListener('portfolioroute',e=>{
 if(e.detail==='inicio')reset();
 else{cancelAnimationFrame(anim);busy=false;assembly=1;logoPhase=null;skipBuild.hidden=true}
});
new ResizeObserver(draw).observe(canvas);
draw();
})();
