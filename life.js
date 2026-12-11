'use strict';
// ===== vie dans les mondes : oiseaux, papillons, lapins, poissons, lucioles... =====
let CRIT=[];
// tous les animaux restent au sol (aucun ne s'envole)
const LIFE={
 hub:[['hen',5,'#f4efe4'],['gbird',5,'#8a5a3a'],['rabbit',3,'#b89a7a'],['fish',5]],
 0:[['gbird',6,'#8a5a3a'],['rabbit',4,'#a8885e'],['frog',2,'#5a9a3a'],['fish',3]],
 1:[['lizard',6,'#c8a050']],
 2:[['rabbit',3,'#f4f6fa'],['gbird',3,'#e8eef4']],
 3:[['hen',6,'#c88a4a'],['gbird',6,'#8a8e9a'],['rat',3,'#6a625a']],
 4:[['frog',8,'#5a9a3a'],['lizard',2,'#4a7a3a']],
 5:[['lizard',5,'#c84a2a']],
 6:[['crab',8,'#e0603a'],['fish',8]],
 7:[['gbird',6,'#f4f4f0'],['rabbit',2,'#f4f4f0']],
 8:[['rat',4,'#3a3440']],
 dun:[['rat',4,'#5a524a']],none:[],
 9:[['gbird',6,'#8a5a3a'],['rabbit',3,'#a8885e']]};
const isWater=(tx,ty)=>{const l=LV.liquid[tAt(tx,ty)];return l==='water'||l==='shallow'||l==='bog'||l==='deep'};
function critSpot(water){for(let i=0;i<300;i++){const tx=2+RND()*(LV.W-4)|0,ty=2+RND()*(LV.H-4)|0;const x=tx*T+8,y=ty*T+10;
 if(water){if(isWater(tx,ty))return{x,y};continue}
 if(!solidAt(x,y)&&!isWater(tx,ty)&&LV.liquid[tAt(tx,ty)]!=='lava'&&Math.hypot(x-P.x,y-P.y)>60)return{x,y}}return null}
function mkCrit(k,c){const s=critSpot(k==='fish');if(!s&&k!=='flock'&&k!=='vulture')return null;
 const o={v:RND()<.4?1:0,k,c,x:s?s.x:0,y:s?s.y:0,hx:s?s.x:0,hy:s?s.y:0,z:0,vx:0,vy:0,vz:0,t:RND()*3,ph:RND()*7,st:'idle',face:RND()<.5?-1:1};
 if(k==='butterfly')o.c=c==='teal'?['#5ad8c8','#2a8a8a']:c==='gold'?['#f2d06e','#c09030']:[['#f6e27a','#c8a030'],['#f2a0c8','#c05a8a'],['#a8d8ff','#4a8ad0'],['#ffffff','#b8b8c8']][RND()*4|0];
 if(k==='flock'){o.x=-60;o.y=40+RND()*(LV.H*T-80);o.z=70;o.n=3+(RND()*4|0);o.t=4+RND()*10}
 if(k==='vulture'){o.cx=LV.W*T*(.3+RND()*.4);o.cy=LV.H*T*(.3+RND()*.4);o.z=60}
 if(k==='bat'){o.cx=o.x;o.cy=o.y;o.z=18}
 return o}
function lifeKey(){return LV.kind==='library'?'none':LV.kind==='hub'?'hub':LV.kind==='dungeon'?'dun':LV.kind==='boss'?'none':Math.min(9,(LV.f-1)/10|0)}
function spawnLife(){CRIT=[];const key=lifeKey();
 for(const [k,n,c] of LIFE[key].map(e=>LV.kind==='town'?[e[0],Math.ceil(e[1]/2),e[2]]:e).concat(LV.kind==='town'?[['hen',4,'#f4efe4']]:[]))for(let i=0;i<n;i++){const o=mkCrit(k,c);if(o)CRIT.push(o)}}
function lifeStep(dt){
 for(const o of CRIT){o.t-=dt;o.ph+=dt;const dp=Math.hypot(P.x-o.x,P.y-o.y);
  switch(o.k){
  case'gbird':case'hen':{const sp=o.k==='hen'?55:65;
   if(dp<40&&o.st!=='run'){o.st='run';o.t=.8;const a=Math.atan2(o.y-P.y,o.x-P.x)+(RND()-.5)*.7;o.vx=Math.cos(a)*sp;o.vy=Math.sin(a)*sp;o.face=o.vx<0?-1:1;const v=dv(o.x,o.y,200);if(o.k==='gbird')SFX.bird(v*.6);else nz(.08,{f:1400,f2:700,q:3,g:.05*v})}
   if(o.st==='run'){const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;if(!solidAt(nx,ny)&&!isWater(nx/T|0,ny/T|0)){o.x=nx;o.y=ny}else o.t=0;o.z=Math.abs(Math.sin(o.ph*16))*1.5;if(o.t<0){o.st='idle';o.t=1+RND()*2;o.z=0}}
   else{if(o.t<0){o.t=.4+RND()*1.6;if(RND()<.5){o.hop=.25;o.face=RND()<.5?-1:1}else o.peck=.35}
    if(o.hop>0){o.hop-=dt;const nx=o.x+o.face*16*dt;if(!solidAt(nx,o.y)&&!isWater(nx/T|0,o.y/T|0))o.x=nx;o.z=Math.sin((.25-o.hop)/.25*Math.PI)*1.5}else o.z=0;if(o.peck>0)o.peck-=dt}break}
  case'butterfly':o.x=o.hx+Math.sin(o.ph*.7)*22+Math.sin(o.ph*1.9)*6;o.y=o.hy+Math.cos(o.ph*.5)*14;o.z=7+Math.sin(o.ph*2.3)*3;o.face=Math.cos(o.ph*.7)>0?1:-1;break;
  case'firefly':o.x=o.hx+Math.sin(o.ph*.4)*26;o.y=o.hy+Math.cos(o.ph*.33)*18;o.z=6+Math.sin(o.ph)*4;break;
  case'rabbit':case'lizard':case'rat':case'crab':case'frog':{
   const sp=o.k==='lizard'?95:o.k==='rabbit'?80:o.k==='rat'?70:o.k==='frog'?50:40;
   if(dp<46&&o.st!=='run'){o.st='run';o.t=.9;const a=Math.atan2(o.y-P.y,o.x-P.x)+(RND()-.5)*.6;o.vx=Math.cos(a)*sp;o.vy=Math.sin(a)*sp;if(o.k==='rat')SFX.squeak(dv(o.x,o.y,160))}
   if(o.st==='run'||o.st==='move'){const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;if(!solidAt(nx,ny)&&!isWater(nx/T|0,ny/T|0)){o.x=nx;o.y=ny}else o.t=0;
    if(Math.abs(o.vx)>1)o.face=o.vx<0?-1:1;o.z=(o.k==='rabbit'||o.k==='frog')?Math.abs(Math.sin(o.ph*12))*3:0;if(o.t<0){o.st='idle';o.t=1+RND()*3;o.z=0}}
   else if(o.t<0){o.st='move';o.t=.3+RND()*.6;const a=RND()*7;o.vx=Math.cos(a)*sp*.4;o.vy=Math.sin(a)*sp*.4}
   if(o.k==='frog'&&RND()<dt*.05)SFX.frog(dv(o.x,o.y,200));break}
  case'fish':if(o.st==='jump'){o.jt+=dt;o.z=Math.sin(o.jt/.8*Math.PI)*13;o.x+=o.face*16*dt;if(o.jt>.8){for(let k=0;k<6;k++)FX.push({k:'pt',x:o.x,y:o.y-1,vx:(RND()-.5)*40,vy:-20-RND()*30,t:.4,c:'#e8f6ff'});o.st='idle';o.t=3+RND()*6;FX.push({k:'splash',x:o.x,y:o.y,r:1,t:.6});if(dv(o.x,o.y,160)>.1)nz(.12,{f:900,f2:300,q:1,g:.08*dv(o.x,o.y,160)})}}
   else if(o.t<0){o.st='jump';o.jt=0;o.face=RND()<.5?-1:1;FX.push({k:'splash',x:o.x,y:o.y,r:1,t:.6})}break;
  case'flock':if(o.t<0){o.x+=55*dt;o.y-=6*dt;if(o.x>LV.W*T+80){o.x=-80;o.y=40+RND()*(LV.H*T-80);o.t=8+RND()*14}
   if(Math.abs(o.x-P.x)<160&&!o.sung){o.sung=1;SFX.bird(.35)}}else o.sung=0;break;
  case'vulture':o.x=o.cx+Math.cos(o.ph*.35)*70;o.y=o.cy+Math.sin(o.ph*.35)*40;o.face=Math.sin(o.ph*.35)>0?-1:1;break;
  case'bat':o.x=o.cx+Math.cos(o.ph*1.3)*40+Math.sin(o.ph*3.1)*8;o.y=o.cy+Math.sin(o.ph*1.7)*26;o.z=18+Math.sin(o.ph*5)*4;o.face=Math.cos(o.ph*1.3)<0?1:-1;if(RND()<dt*.04)SFX.squeak(dv(o.x,o.y,180)*.6);break}}
 const before=CRIT.length;CRIT=CRIT.filter(o=>!o.dead);
 }
function drawCrit(o){const x=o.x,y=o.y-o.z,f=o.face;cx.save();
 if(o.k!=='flock'&&o.k!=='vulture'&&o.k!=='firefly'&&o.k!=='fish'){cx.fillStyle='rgba(0,20,0,.25)';cx.beginPath();cx.ellipse(o.x,o.y,o.k==='butterfly'?1.5:3,1,0,0,7);cx.fill()}
 switch(o.k){
 case'gbird':{const c=o.c;if(o.st==='fly'){const w=Math.sin(o.ph*28)*3;cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,2.6,1.6,0,0,7);cx.fill();cx.strokeStyle=c;cx.lineWidth=1.2;cx.beginPath();cx.moveTo(x-5,y-w);cx.lineTo(x,y);cx.lineTo(x+5,y-w);cx.stroke()}
  else{const pk=o.peck>0?1.2:0;cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y-2,2.8,2,0,0,7);cx.fill();cx.fillStyle=shade(c,.3);cx.beginPath();cx.ellipse(x+f*.5,y-1.4,1.6,1,0,0,7);cx.fill();
   cx.fillStyle=c;cx.beginPath();cx.arc(x+f*2.4,y-3.6+pk,1.6,0,7);cx.fill();cx.fillStyle='#e8a030';cx.fillRect(x+f*3.8-(f<0?1:0),y-3.6+pk,1.2,.8);cx.fillStyle='#111';cx.fillRect(x+f*2.8,y-4.2+pk,.7,.7);cx.fillStyle='#c88a3a';cx.fillRect(x-.5,y,.6,1);cx.fillRect(x+.8,y,.6,1);cx.fillStyle=shade(c,-.3);cx.fillRect(x-f*3.6,y-2.6,1.6,.9)}break}
 case'butterfly':{const w=Math.abs(Math.sin(o.ph*16))*2.4+.4;cx.fillStyle=o.c[0];cx.beginPath();cx.ellipse(x-w*.7,y-1,w,1.8,.3,0,7);cx.ellipse(x+w*.7,y-1,w,1.8,-.3,0,7);cx.fill();cx.fillStyle=o.c[1];cx.fillRect(x-.3,y-2,.6,2.4);break}
 case'firefly':{cx.globalCompositeOperation='lighter';const a=.45+.45*Math.sin(o.ph*3+o.hx);const gr=cx.createRadialGradient(x,y,0,x,y,5);gr.addColorStop(0,o.c);gr.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=a;cx.fillStyle=gr;cx.fillRect(x-5,y-5,10,10);cx.fillStyle='#fff';cx.fillRect(x-.4,y-.4,.8,.8);break}
 case'rabbit':{const c=o.c;cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y-2.4,3.4,2.4,0,0,7);cx.fill();cx.beginPath();cx.arc(x+f*2.8,y-4,1.8,0,7);cx.fill();cx.fillRect(x+f*2.2-.4,y-8,.9,3.6);cx.fillRect(x+f*3.2-.4,y-7.6,.9,3.2);cx.fillStyle='#fff';cx.beginPath();cx.arc(x-f*3.2,y-2.8,1,0,7);cx.fill();cx.fillStyle='#111';cx.fillRect(x+f*3.4,y-4.4,.6,.6);break}
 case'lizard':{cx.strokeStyle=o.c;cx.lineWidth=1.4;cx.beginPath();cx.moveTo(x-f*6,y-1+Math.sin(o.ph*20)*.6);cx.quadraticCurveTo(x-f*2,y-2,x+f*3,y-1.4);cx.stroke();cx.fillStyle=o.c;cx.beginPath();cx.ellipse(x+f*3.6,y-1.4,1.6,1.1,0,0,7);cx.fill();cx.fillRect(x-1,y-.4,.8,1);cx.fillRect(x+1.6,y-.4,.8,1);break}
 case'rat':{cx.fillStyle=o.c;cx.beginPath();cx.ellipse(x,y-1.6,3,1.8,0,0,7);cx.fill();cx.beginPath();cx.arc(x+f*2.8,y-2,1.3,0,7);cx.fill();cx.strokeStyle='#c8908a';cx.lineWidth=.6;cx.beginPath();cx.moveTo(x-f*3,y-1.4);cx.quadraticCurveTo(x-f*6,y-3,x-f*7,y-.6);cx.stroke();cx.fillStyle='#e8a0a0';cx.fillRect(x+f*2.4,y-3.8,.8,.8);break}
 case'crab':{cx.fillStyle=o.c;cx.beginPath();cx.ellipse(x,y-1.6,3,2,0,0,7);cx.fill();cx.beginPath();cx.arc(x-3.6,y-3,1.2,0,7);cx.arc(x+3.6,y-3,1.2,0,7);cx.fill();cx.fillStyle='#111';cx.fillRect(x-1.2,y-3.4,.6,.6);cx.fillRect(x+.6,y-3.4,.6,.6);break}
 case'frog':{cx.fillStyle=o.c;cx.beginPath();cx.ellipse(x,y-1.8,2.8,2,0,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(x-1.2,y-3.6,.9,0,7);cx.arc(x+1.2,y-3.6,.9,0,7);cx.fill();cx.fillStyle='#111';cx.fillRect(x-1.4,y-3.8,.5,.5);cx.fillRect(x+1,y-3.8,.5,.5);break}
 case'fish':if(o.st==='jump'){cx.translate(x,y);cx.rotate(f*(o.jt/.7-.5)*1.6);cx.fillStyle='#e8a040';cx.beginPath();cx.ellipse(0,0,3.4,1.5,0,0,7);cx.fill();cx.beginPath();cx.moveTo(-f*3,0);cx.lineTo(-f*5.4,-1.6);cx.lineTo(-f*5.4,1.6);cx.fill();cx.fillStyle='#fff6';cx.fillRect(-1,-1,3,.6)}else{cx.fillStyle='rgba(10,30,60,.3)';cx.beginPath();cx.ellipse(x+Math.sin(o.ph)*2,y,3,1.2,0,0,7);cx.fill()}break;
 case'flock':for(let i=0;i<o.n;i++){const bx=o.x-i*9,by=o.y-o.z-(i%2?6:0)+Math.abs(i-o.n/2)*3,w=Math.sin(o.ph*10+i)*3;cx.fillStyle='rgba(0,20,0,.15)';cx.beginPath();cx.ellipse(bx+20,o.y+i*3,3,1.2,0,0,7);cx.fill();cx.strokeStyle=o.c;cx.lineWidth=1.3;cx.beginPath();cx.moveTo(bx-5,by-w);cx.quadraticCurveTo(bx-2,by-2,bx,by);cx.quadraticCurveTo(bx+2,by-2,bx+5,by-w);cx.stroke()}break;
 case'vulture':{const w=Math.sin(o.ph*2)*1.5;cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(o.x+30,o.y+20,9,3,0,0,7);cx.fill();cx.strokeStyle=o.c;cx.lineWidth=2;cx.beginPath();cx.moveTo(x-11,y-o.z+w);cx.quadraticCurveTo(x-4,y-o.z-4,x,y-o.z);cx.quadraticCurveTo(x+4,y-o.z-4,x+11,y-o.z+w);cx.stroke();break}
 case'bat':{const w=Math.sin(o.ph*30)*2.4;cx.fillStyle=o.c;cx.beginPath();cx.moveTo(x-5,y-w);cx.lineTo(x-1.4,y-1);cx.lineTo(x,y+1);cx.lineTo(x+1.4,y-1);cx.lineTo(x+5,y-w);cx.lineTo(x+1,y+.6);cx.lineTo(x-1,y+.6);cx.fill();cx.fillStyle='#ffde4a';cx.fillRect(x-.8,y-.6,.5,.5);cx.fillRect(x+.3,y-.6,.5,.5);break}}
 cx.restore()}

// petits sprites en pixel art (contour sombre), vus de profil et regardant vers la droite
const CRITC={};
function critImg(o){if(o.k==='fish'){const key='fishv'+(o.v||0);if(CRITC[key])return CRITC[key];const cv=cnv(18,10,q=>{const C=o.v?['#e88a3a','#b85a1a','#ffd08a']:['#9ab8c8','#5a7a90','#e8f2f6'];
  fp(q,C[1],[3,5,0,1.5,0,8.5]);fe(q,RG(q,9,5,6,C[0]),9.4,5,6.4,3);fe(q,C[2],10,6.4,4.6,1.2);fp(q,C[1],[7,2.4,10,.6,12,2.6]);if(!o.v)ln(q,'#e888a0',.9,[5,5,14,4.8]);for(let k=0;k<5;k++)dt(q,shade(C[0],-.2),6+k*1.6,3.6+(k%2),1,1);dt(q,'#1a1214',13.4,4,1.2,1.2);dt(q,'#fff',13.6,4,.5,.5);fp(q,C[1],[9,7.6,11,9.4,11.4,7.6])});
  pixelize(cv);cv.hd=true;return CRITC[key]=cv}
const fr=o.k==='gbird'||o.k==='hen'?(o.peck>0?1:0):(o.st==='run'||o.st==='move')?((o.ph*10|0)%2):0,key=o.k+(o.c||'')+fr;if(CRITC[key])return CRITC[key];
 const S={hen:[18,16],gbird:[13,10],rabbit:[18,14],lizard:[22,9],rat:[18,10],crab:[16,11],frog:[14,11]}[o.k]||[12,10],c=o.c||'#8a6a4a',d=shade(c,-.35),l=shade(c,.3);
 const cv=cnv(S[0],S[1],q=>{switch(o.k){
  case'hen':fe(q,RG(q,8,10,6,c),8,10,6,4.5);fp(q,d,[2,8,0,5,4,7]);fe(q,l,9,11,3.5,2);if(fr){fe(q,c,13,11,2.6,2.4);fp(q,'#e8b030',[15,11,17,12.5,15,12.6]);fp(q,'#d8302a',[12,9.4,13,8,14,9.4]);dt(q,'#1a1214',13.6,10.4,1,1)}else{fe(q,c,13,5,2.6,2.6);fp(q,'#e8b030',[15,5,17.4,5.8,15,6.6]);fp(q,'#d8302a',[11.6,3.2,12.6,1.2,13.6,2.6,14.4,1.6,14.6,3.4]);fp(q,'#d8302a',[14.6,6.6,15.4,8.6,14,7.4]);dt(q,'#1a1214',13.8,4.4,1,1);ln(q,c,2.2,[11,6.5,9,9])}
   ln(q,'#e8a030',.9,[7,14,7,16]);ln(q,'#e8a030',.9,[9.6,14,10,16]);break;
  case'gbird':fe(q,RG(q,6,6,4,c),6,6.4,4.4,3);fe(q,l,6.4,7.6,2.6,1.4);fp(q,d,[2,5,0,4,1,7]);if(fr){fe(q,c,9.6,7.4,2,1.8);fp(q,'#e8b030',[11.2,7.6,13,8.6,11,8.6]);dt(q,'#1a1214',10,6.8,1,1)}else{fe(q,c,9.4,3.6,2.1,2);fp(q,'#e8b030',[11,3.4,13,4,11,4.6]);dt(q,'#1a1214',10,3,1,1)}
   ln(q,'#c89040',.7,[5.6,9,5.6,10]);ln(q,'#c89040',.7,[7.2,9,7.4,10]);fp(q,d,[3,5.6,7,4.8,8,6.4,4,7]);break;
  case'rabbit':fe(q,RG(q,8,9,6,c),8,9.4,6,4+fr*.3);fe(q,c,13,6.4,3,2.6);fp(q,c,[11.6,4.6,11,.4,12.8,4]);fp(q,l,[13,4.6,13.4,.6,14.4,4.2]);dt(q,'#1a1214',14,5.6,1,1);dt(q,'#e898a0',15.8,6.8,1,1);fe(q,'#f4f4f0',2.4,8.6,1.8,1.6);fe(q,d,6,12.4+fr,2.6,1.2);fe(q,d,12,12.8-fr,1.6,1);break;
  case'lizard':ln(q,d,2.2,[1,6,6,5.6,10,5]);fe(q,RG(q,11,5,6,c),11,5,5.6,2.4);fe(q,c,17.4,4.6,3,2);dt(q,'#1a1214',18.6,3.8,1,1);[[8,7],[14,7]].forEach(([x,y],i)=>ln(q,d,1.2,[x,y-1,x+(i^fr?1.5:-1.5),y+1]));break;
  case'rat':ln(q,'#c89a98',.8,[1,7,3,4,5,6.4]);fe(q,RG(q,9,6,5,c),9,6.4,5.4,3);fe(q,c,14.6,6,2.8,2.2);fp(q,c,[16,5,18,6.6,16,7.2]);fe(q,'#d8a0a0',13,3.4,1.4,1.4);dt(q,'#1a1214',15.2,5.2,1,1);fe(q,d,7+fr,9,1.4,.8);fe(q,d,12-fr,9,1.4,.8);break;
  case'crab':for(let k=0;k<3;k++){ln(q,d,1,[5-k,6,2-k*.8,9-fr]);ln(q,d,1,[11+k,6,14+k*.8,9-fr])}fe(q,RG(q,8,6,5,c),8,6,5,3.2);fe(q,c,2.4,3,2.2,1.8);fe(q,c,13.6,3,2.2,1.8);dt(q,'#1a1214',6.4,2.6,1,1.4);dt(q,'#1a1214',9.2,2.6,1,1.4);break;
  case'frog':fe(q,RG(q,7,7,5,c),7,7,5.4,3.4-fr*.4);fe(q,c,10,4.2,2.6,2.2);fe(q,c,6,4.2,2.2,2);dt(q,'#e8c040',9.4,3,1.4,1.4);dt(q,'#1a1214',9.8,3.2,.8,1);fe(q,l,7.4,8.6,3,1.2);fe(q,d,3,9+fr,2.4,1.4);break}});
 pixelize(cv);cv.hd=true;return CRITC[key]=cv}
