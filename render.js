const SKB=['bS1','bS2','bS4','bS3'];
'use strict';
// ===== rendu =====
const SC=2;
const b2=cnv(VW*SC,VH*SC),bx=b2.getContext('2d');bx.filter='blur(3px)';const TILT=bx.filter==='blur(3px)';bx.filter='none';
const dk=cnv(VW*SC,VH*SC),dkx=dk.getContext('2d');
const PARTS=Array.from({length:60},()=>({x:RND()*VW,y:RND()*VH,s:.6+RND()*1.4,p:RND()*6,v:.5+RND()}));
function spr(img,x,y,flip,sx,sy){const k=img.sc||(img.hd?.5:1),w=img.width*k*(sx||1),h=img.height*k*(sy||1);
 cx.save();cx.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(flip)cx.scale(-1,1);cx.drawImage(img,-w/2,-h,w,h);cx.restore()}
function shadow(x,y,rx){cx.fillStyle='rgba(0,20,0,.3)';cx.beginPath();cx.ellipse(x,y,rx,rx*.36,0,0,7);cx.fill()}
function drawWeapon(){
 const a0=Math.atan2(P.dir.y,P.dir.x),pr=1-P.sw/.18,c=SV.cls,ox=P.x,oy=P.y-9;if(c==='hunter')return;
 cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=c==='rogue'?'rgba(200,170,255,.7)':c==='tamer'?'rgba(230,200,140,.6)':'rgba(210,235,255,.7)';cx.lineWidth=c==='tank'?4:3;
 const span=c==='tank'?1.5:1.1;cx.beginPath();cx.arc(ox,oy,c==='tank'?16:13,a0-span,a0-span+2*span*pr);cx.stroke();cx.lineWidth=1;cx.strokeStyle='rgba(255,255,255,.8)';cx.beginPath();cx.arc(ox,oy,c==='tank'?16:13,a0-span+2*span*pr-.4,a0-span+2*span*pr);cx.stroke();cx.restore()}
function drawHero(){
 if(P.inv>0&&P.dash<=0&&P.shield<=0&&!(P.dinv>0)&&((time*20)|0)%2)return;
 if(!HEROF)HEROF=heroFrames();
 const up=P.dir.y<-.5&&Math.abs(P.dir.y)>Math.abs(P.dir.x)*1.2,fr=P.mv?(HEROF.w2?1+((P.an*.6|0)%2):[1,0,2,0][(P.an|0)%4]):0,img=(P.atkA>0&&HEROF.atk)?HEROF.atk[up?'u':'d'][Math.min(HEROF.atk.d.length-1,((1-P.atkA/(P.atkD||.4))*HEROF.atk.d.length)|0)]:(up?HEROF.u:HEROF.d)[fr];
 const s=Math.sin(P.an*1.6),bob=P.mv?Math.abs(s)*1.2:0,br=P.mv?0:Math.sin(time*2.6)*.018,pr=P.sw>0?Math.sin((1-P.sw/.18)*Math.PI):0;
 const lean=(P.mv?P.dir.x*.08:0)+(P.sw>0?P.dir.x*.1*pr:0),w=img.width*isc(img),h=img.height*isc(img);
 shadow(P.x,P.y,6.5);
 if(P.dash>0){cx.globalAlpha=.3;cx.save();cx.translate(P.x-P.dir.x*10,P.y-P.dir.y*10);cx.scale(P.face,1);cx.drawImage(img,-w/2,-h+2.5,w,h);cx.restore();cx.globalAlpha=1}
 if(P.sw>0&&up)drawWeapon();
 cx.save();cx.translate(P.x+P.dir.x*3*pr,P.y+P.dir.y*2*pr-bob);cx.rotate(lean);
 cx.scale((up?1:P.face)*(1+(P.mv?Math.abs(s)*.03:0)-br*.5),1-(P.mv?Math.abs(s)*.04:0)+br);cx.drawImage(img,-w/2,-h+2.5,w,h);cx.restore();
 if(P.sw>0&&!up)drawWeapon();
 if(P.shield>0){cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(140,200,255,${.5+Math.sin(time*10)*.2})`;cx.lineWidth=1.5;cx.beginPath();cx.ellipse(P.x,P.y-12,13,16,0,0,7);cx.stroke();cx.fillStyle='rgba(120,180,255,.12)';cx.fill();cx.restore()}
}
function mobImg(m){if(m._t!==time){m._t=time;const vx=m.x-(m.ox==null?m.x:m.ox),vy=m.y-(m.oy==null?m.y:m.oy);m.ox=m.x;m.oy=m.y;m.svx=(m.svx||0)*.8+vx*.2;m.svy=(m.svy||0)*.8+vy*.2;m._mv=Math.hypot(m.svx,m.svy)>.04}
 const dx=m._mv?m.svx:P.x-m.x,dy=m._mv?m.svy:P.y-m.y;
 if(m.type==='kingf'){const A=m.anim,fr=m.vulnT>0?7:A&&A.t>0?A.f:(Math.sin(time*1.4)>0?0:2);const rk=sprOf('kf'+fr,dx,dy);if(rk&&rk[0]){m._flip=rk[1];return rk[0]}}
 const rr=sprOf(MSP[m.type]||m.type,dx,dy);
 if(rr&&rr[0]){m._flip=rr[1];return m.gold?tinted(rr[0],'#ffd040',.5):rr[0]}
 m._flip=MOB[m.type].quad?m.face<0:false;return artSpr(m.type,m.col[0],m.col[1],(m.an|0)%2)}
const isc=img=>img.sc||(img.hd?.5:1);
function drawMobE(m){
 const M=MOB[m.type],img=mobImg(m),fly=MOB[m.type].fly?9+Math.sin(time*5+m.ph)*3:0;
 shadow(m.x,m.y,(MOB[m.type].fly?5:m.r+1)*(m.boss?1.1:1));
 if(m.boss){cx.save();cx.globalCompositeOperation='lighter';const gr=cx.createRadialGradient(m.x,m.y,1,m.x,m.y,m.r*2.2);gr.addColorStop(0,m.guard?'rgba(255,90,60,.35)':'rgba(255,200,120,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.fillRect(m.x-m.r*2.2,m.y-m.r*2.2,m.r*4.4,m.r*4.4);cx.restore()}
 let sx=m.sc,sy=m.sc;if(m.type==='slime'){const s=Math.sin(time*6+m.ph);sx*=1+s*.06;sy*=1-s*.08}
 const bob=M.quad?0:(Math.abs(m.vx||0)+1)&&Math.sin(m.an*1.6)*.5;
 cx.globalAlpha=m.f>0?.5:(m.st==='wind'&&((time*16)|0)%2?.6:1);
 spr(img,m.x,m.y-fly-Math.abs(bob),m._flip,sx,sy);cx.globalAlpha=1;
 if(m.gold&&((time*6+m.ph)|0)%3===0){cx.fillStyle='#fff8c0';cx.fillRect(m.x+(RND()-.5)*14,m.y-6-RND()*10,1,1)}
 if(m.slow>0){cx.fillStyle='rgba(170,220,255,.5)';cx.fillRect(m.x-4,m.y-2,8,1)}
 if(!m.boss&&m.hp<m.max){const w=12,yy=m.y-img.height*isc(img)*m.sc-3-fly;cx.fillStyle='#000a';cx.fillRect(m.x-w/2-.5,yy-.5,w+1,3);cx.fillStyle='#e4574e';cx.fillRect(m.x-w/2,yy,w*m.hp/m.max,2)}
}
function drawNPC(n){const fr=n.wander&&(n.vx||n.vy)?[1,0,2,0][(n.an|0)%4]:0;const ni=npcImg(n,fr),img=ni?ni[0]:NPCS[n.id][fr],w=img.width*isc(img),h=img.height*isc(img);shadow(n.x,n.y,6);
 cx.save();cx.translate(n.x,n.y);const br=Math.sin(time*1.9+n.x)*.028;cx.scale(((ni?ni[1]:n.vx<0)?-1:1)*(1-br*.5),1+br);cx.drawImage(img,-w/2,-h+2.5,w,h);cx.restore()}
function drawPortal(){const p=LV.portal,o=LV.open;cx.save();
 cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(p.x,p.y+4,14,5,0,0,7);cx.fill();
 cx.translate(p.x,p.y-6);for(let i=0;i<3;i++){cx.strokeStyle=o?`hsla(${190+i*30},90%,${70-i*8}%,.9)`:'rgba(140,130,150,.8)';cx.lineWidth=2;cx.beginPath();cx.ellipse(0,0,11-i*3,14-i*4,0,time*(o?3:.5)*(i%2?-1:1),time*(o?3:.5)*(i%2?-1:1)+4.5);cx.stroke()}
 if(!o){cx.strokeStyle='#5a4a3a';cx.lineWidth=2;cx.beginPath();cx.moveTo(-10,-10);cx.lineTo(10,10);cx.moveTo(10,-10);cx.lineTo(-10,10);cx.stroke();cx.fillStyle='#c9a24a';cx.fillRect(-3,-3,6,6)}
 cx.restore()}
function drawLoot(o){const b=Math.abs(Math.sin(time*5+o.x))*2.5;shadow(o.x,o.y,3.5);
 const ic=o.k==='pot'?sprGet('pot_hp'):o.k==='mpot'?sprGet('pot_mp'):o.k==='gold'?goldIcon(o.v):o.k==='mat'&&MATS[o.id]?sprGet('lt_'+MATS[o.id][2]):o.k==='gear'&&o.item.k?sprGet('ic_'+o.item.k):null;
 if(ic){const z=o.k==='gold'?(o.v>=15?16:o.v>=10?13:10):13;cx.drawImage(ic,o.x-z/2,o.y-z-b,z,z)}
 else if(o.k==='gold'){cx.fillStyle='#a8761f';cx.beginPath();cx.arc(o.x,o.y-4-b,3.6,0,7);cx.fill();cx.fillStyle='#f6d36b';cx.beginPath();cx.arc(o.x-.4,o.y-4.4-b,2.5,0,7);cx.fill()}
 else if(o.k==='mat'){const c=MATS[o.id][1];cx.fillStyle=shade(c,-.4);cx.beginPath();cx.moveTo(o.x,o.y-9-b);cx.lineTo(o.x+4,o.y-5-b);cx.lineTo(o.x,o.y-1-b);cx.lineTo(o.x-4,o.y-5-b);cx.fill();cx.fillStyle=c;cx.fillRect(o.x-1.5,o.y-7-b,3,3)}
 else if(o.k==='heal'){cx.fillStyle='#e4574e';cx.beginPath();cx.arc(o.x-1.6,o.y-6-b,2,0,7);cx.arc(o.x+1.6,o.y-6-b,2,0,7);cx.fill();cx.beginPath();cx.moveTo(o.x-3.6,o.y-5.4-b);cx.lineTo(o.x,o.y-1.5-b);cx.lineTo(o.x+3.6,o.y-5.4-b);cx.fill()}
 else if(o.k==='gear'){cx.fillStyle='#7a5434';cx.fillRect(o.x-5,o.y-9-b,10,7);cx.fillStyle='#e7b84c';cx.fillRect(o.x-5,o.y-7-b,10,1.5);cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=RCOL[o.item.r];cx.globalAlpha=.4+Math.sin(time*6)*.2;cx.fillRect(o.x-1,o.y-22-b,2,13);cx.restore()}
 else if(o.k==='shard'){cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle='rgba(170,220,255,.35)';cx.beginPath();cx.arc(o.x,o.y-7,8+Math.sin(time*4)*2,0,7);cx.fill();cx.restore();cx.fillStyle='#e6f6ff';cx.beginPath();cx.moveTo(o.x,o.y-14-b);cx.lineTo(o.x+4,o.y-7-b);cx.lineTo(o.x,o.y-1-b);cx.lineTo(o.x-4,o.y-7-b);cx.fill();cx.fillStyle='#8cc8f0';cx.fillRect(o.x,o.y-12-b,2,9)}}
function drawPet(){const pv=typeof sprOf==='function'&&sprOf('wolf',pet.vx||pet.face,pet.vy||0);if(pv&&pv[0]){shadow(pet.x,pet.y,4.5);spr(pv[0],pet.x,pet.y,pv[1],.82,.82);return}if(!PUP.complete||!PUP.naturalWidth)return;shadow(pet.x,pet.y,4.5);const hop=Math.abs(Math.sin(pet.an*1.4))*2,w=PUP.width*.8,h=PUP.height*.8;
 cx.save();cx.translate(pet.x,pet.y-hop);cx.scale(pet.face>0?-1:1,1);if(pet.rage>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.35+Math.sin(time*12)*.15;cx.fillStyle='#ff6a2a';cx.beginPath();cx.ellipse(0,-h/2,w*.7,h*.6,0,0,7);cx.fill();cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 cx.drawImage(PUP,-w/2,-h+1,w,h);cx.restore()}
function drawChest(c){const fr=!c.open?0:(time-(c.openT||-9))<.15?1:2;shadow(c.x,c.y,7);spr(chestArt(fr),c.x,c.y+2,false);return;shadow(c.x,c.y,7);cx.fillStyle='#3a2414';cx.fillRect(c.x-8,c.y-10,16,10);cx.fillStyle='#8a5a2a';cx.fillRect(c.x-7,c.y-9,14,8);cx.fillStyle='#c9a24a';cx.fillRect(c.x-7,c.y-6,14,1.5);
 if(c.open){cx.fillStyle='#2a1a10';cx.fillRect(c.x-7,c.y-13,14,4)}else{cx.fillStyle='#a06a30';cx.fillRect(c.x-7,c.y-13,14,4);cx.fillStyle='#e7c46a';cx.fillRect(c.x-1,c.y-8,2,3);if(((time*3)|0)%4===0){cx.fillStyle='#fff8c0';cx.fillRect(c.x+5,c.y-14,1,1)}}}
function drawNode(o){const c=MATS[o.id][1];shadow(o.x,o.y,5);cx.fillStyle=shade(c,-.5);cx.beginPath();cx.moveTo(o.x-6,o.y);cx.lineTo(o.x-3,o.y-8);cx.lineTo(o.x+2,o.y-6);cx.lineTo(o.x+6,o.y);cx.fill();cx.fillStyle=c;cx.fillRect(o.x-3,o.y-7,3,3);cx.fillRect(o.x+1,o.y-5,2,2);
 if(((time*2+o.x)|0)%3===0){cx.fillStyle='#fff';cx.fillRect(o.x-1,o.y-9,1,1)}}
function drawTraps(){for(const t of TRAPS){const px=t.x*T,py=t.y*T;
 if(t.k==='spike'){if(t.on){cx.fillStyle='#d8dce4';for(let i=0;i<3;i++)for(let j=0;j<3;j++){cx.beginPath();cx.moveTo(px+2+i*5,py+5+j*5);cx.lineTo(px+3+i*5,py+j*5);cx.lineTo(px+4+i*5,py+5+j*5);cx.fill()}}else if((time+t.ph)%3>1.7){cx.fillStyle='rgba(255,80,60,.35)';cx.fillRect(px+1,py+1,14,14)}}
 if(t.k==='arrow'){cx.fillStyle='#2a2420';cx.fillRect(px+5+t.dx*5,py+6+t.dy*5,6,4);cx.fillStyle='#6a5a4a';cx.fillRect(px+6+t.dx*6,py+7+t.dy*6,4,2)}}}
function draw(){
 cx.setTransform(SC,0,0,SC,0,0);cx.imageSmoothingEnabled=false;cx.globalCompositeOperation='source-over';
 const camX=Math.round(cam.x),camY=Math.round(cam.y);
 cx.drawImage(LV.can,camX,camY,VW,VH,0,0,VW,VH);
 cx.save();cx.translate(-camX,-camY);
 // liquides animés
 const x0=camX/T|0,y0=camY/T|0;
 for(let y=y0;y<=y0+VH/T+1;y++)for(let x=x0;x<=x0+VW/T+1;x++){const lq=LV.liquid[tAt(x,y)];if(!lq)continue;const h=hh(x,y),px=x*T,py=y*T;
  if(lq==='lava'){cx.fillStyle=`rgba(255,${180+Math.sin(time*2+h*9)*40|0},80,.25)`;cx.fillRect(px,py,T,T);if((time+h*5)%2<.15){cx.fillStyle='#ffe08a';cx.fillRect(px+h*12|0,py+(h*97%12)|0,2,2)}continue}
  if(lq==='quicksand'){cx.strokeStyle='rgba(120,90,50,.35)';cx.beginPath();cx.arc(px+8,py+8,(time*3+h*6)%6,0,7);cx.stroke();continue}
  if(LV.kind==='hub'&&tAt(x,y-1)===9)continue;
  for(let k=0;k<2;k++){const oy=((time*(lq==='bog'?5:20)+h*16+k*8)%16);cx.fillStyle=lq==='bog'?'rgba(150,190,120,.25)':'rgba(190,225,255,.35)';cx.fillRect(px+3+((h*37+k*5)%9),py+oy,4,1)}
  if((time*1.7+h*9)%3<.3){cx.fillStyle='rgba(255,255,255,.85)';const sx=px+2+h*11|0,sy=py+2+(h*97%11)|0;cx.fillRect(sx-2,sy,5,1);cx.fillRect(sx,sy-2,1,5)}}
 if(LV.kind==='hub')for(let x=x0;x<=x0+VW/T+1;x++)for(let y=y0;y<=y0+VH/T+1;y++){if(tAt(x,y)===13&&tAt(x,y-1)===3){for(let k=0;k<3;k++){const oy=(time*60+k*10+x*7)%20;cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(x*T+3+k*4,y*T+oy,1,4)}}}
 if(LV.city){const fx=LV.W/2*T,fy=10*T-2;for(let k=0;k<8;k++){const a=time*2+k*.8,r=(time*14+k*3)%10;cx.fillStyle='rgba(200,235,255,.8)';cx.fillRect(fx+Math.cos(a)*r,fy-6+Math.sin(a)*r*.5-(10-r)*.6,1,1)}}
 if(LV.kind==='boss'&&LV.open)drawPortal();if(TRAPS.length)drawTraps();
 for(const f of FX){if(f.k==='tele'){const p=1-f.t/f.max;cx.fillStyle=`rgba(255,60,40,${.12+p*.25})`;cx.strokeStyle='rgba(255,90,60,.9)';cx.lineWidth=1;cx.beginPath();cx.ellipse(f.x,f.y,f.r,f.r*.6,0,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(255,140,80,.45)';cx.beginPath();cx.ellipse(f.x,f.y,f.r*p,f.r*.6*p,0,0,7);cx.fill()}
  if(f.k==='line'){const p=1-f.t/f.max;cx.save();cx.translate(f.x,f.y);cx.rotate(Math.atan2(f.dy,f.dx));cx.fillStyle=`rgba(255,60,40,${.15+p*.25})`;cx.fillRect(0,-8,f.len,16);cx.fillStyle='rgba(255,140,80,.5)';cx.fillRect(0,-8,f.len*p,16);cx.restore()}
  if(f.k==='splash'){cx.strokeStyle=`rgba(230,245,255,${f.t})`;cx.lineWidth=1;cx.beginPath();cx.ellipse(f.x,f.y,f.r+2,(f.r+2)*.45,0,0,7);cx.stroke()}}
 // entités triées
 const ents=[],vis=(x,y)=>x>camX-40&&x<camX+VW+40&&y>camY-10&&y<camY+VH+60;
 for(const o of LV.objs)if(vis(o.x,o.y))ents.push({y:o.y,d:()=>{const near=o.tree&&P.y<o.y&&P.y>o.y-40&&Math.abs(P.x-o.x)<15;cx.globalAlpha=near?.55:1;cx.drawImage(o.img,Math.round(o.x-o.img.width/2),Math.round(o.y-o.img.height+1));cx.globalAlpha=1}});
 if(LV.npcs)for(const n of LV.npcs)if(vis(n.x,n.y))ents.push({y:n.y,d:()=>drawNPC(n)});
 for(const o of LOOT)ents.push({y:o.y-1,d:()=>o.k==='node'?drawNode(o):drawLoot(o)});
 for(const c of (LV.chests||[]))ents.push({y:c.y,d:()=>drawChest(c)});
 for(const o of CRIT)if(vis(o.x,o.y))ents.push({y:o.y,d:o.k==='fish'?()=>drawCrit(o):()=>{const im=critImg(o);shadow(o.x,o.y,3);spr(im,o.x,o.y-(o.z||0),o.face<0)}});
 for(const m of mobs)if(vis(m.x,m.y))ents.push({y:m.y,d:()=>drawMobE(m)});
 if(SV.cls==='tamer')ents.push({y:pet.y,d:drawPet});
 ents.push({y:P.y-.1,d:()=>drawTrail(null)});ents.push({y:P.y,d:drawHero});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
 // projectiles et effets
 for(const p of PROJ){if(p.arrow){cx.save();cx.translate(p.x,p.y);cx.rotate(Math.atan2(p.vy,p.vx));cx.fillStyle='#6a4a2a';cx.fillRect(-6,-.5,9,1);cx.fillStyle='#d8dce4';cx.fillRect(3,-1,3,2);cx.restore();continue}const gr=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,5);gr.addColorStop(0,'#fff');gr.addColorStop(.4,p.c);gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.fillRect(p.x-5,p.y-5,10,10)}
 for(const a of ARR){const an=Math.atan2(a.vy,a.vx);cx.save();cx.translate(a.x,a.y);cx.rotate(an);if(a.magic){cx.fillStyle='rgba(120,255,140,.35)';cx.beginPath();cx.arc(0,0,4,0,7);cx.fill();cx.fillStyle='#9affa8';cx.beginPath();cx.arc(0,0,2,0,7);cx.fill();cx.fillStyle='#e8ffe8';cx.fillRect(-.6,-.6,1.2,1.2);cx.restore();continue}cx.fillStyle='#8a5a2a';cx.fillRect(-6,-.5,9,1);cx.fillStyle='#e8eef5';cx.fillRect(3,-1,3,2);cx.fillStyle='#f6f2e4';cx.fillRect(-7,-1.5,2,3);cx.restore()}
 for(const f of FX){if(f.k==='dust'){cx.fillStyle=f.c||'#d8c8a0';cx.globalAlpha=Math.max(0,f.t*1.4);cx.beginPath();cx.arc(f.x,f.y-1,1.2+(.45-f.t)*3,0,7);cx.fill();cx.globalAlpha=1}
  if(f.k==='pt'){cx.fillStyle=f.c;cx.globalAlpha=Math.min(1,f.t*2);cx.fillRect(f.x,f.y,1.5,1.5);cx.globalAlpha=1}
  if(f.k==='wave'||f.k==='ring'){cx.strokeStyle=f.k==='wave'?'rgba(255,220,150,.85)':f.c;cx.lineWidth=f.k==='wave'?3:2;cx.beginPath();cx.ellipse(f.x,f.y-(f.k==='ring'?0:2),f.r,f.r*.55,0,0,7);cx.stroke()}}
 for(const m of mobs)if(m.st==='wind'&&m.ai==='slam'){cx.strokeStyle='rgba(255,90,60,.5)';cx.lineWidth=1;cx.beginPath();cx.ellipse(m.x,m.y,m.boss?78:46,(m.boss?78:46)*.55,0,0,7);cx.stroke()}
 // lumières
 cx.globalCompositeOperation='lighter';
 for(const o of LV.objs)if(o.li&&vis(o.x,o.y)){const a=.22+Math.sin(time*3+o.x)*.05,yy=o.y+(o.ly||-12),gr=cx.createRadialGradient(o.x,yy,1,o.x,yy,24);gr.addColorStop(0,o.li+a+')');gr.addColorStop(1,o.li+'0)');cx.fillStyle=gr;cx.fillRect(o.x-24,yy-24,48,48)}
 if(LV.kind==='boss'&&LV.open){const gr=cx.createRadialGradient(LV.portal.x,LV.portal.y-6,1,LV.portal.x,LV.portal.y-6,34);gr.addColorStop(0,'rgba(140,220,255,.4)');gr.addColorStop(1,'rgba(140,220,255,0)');cx.fillStyle=gr;cx.fillRect(LV.portal.x-34,LV.portal.y-40,68,68)}
 cx.globalCompositeOperation='source-over';
 // indicateur de quête
 for(const o of (LV.npcs||[]))if(hasQuest(o))qMark(o,0);
 cx.restore();
 post(camX,camY);
}
let PJ=null;
function post(camX,camY){
 const SP=(x,y)=>PJ?PJ(x,y):[x-camX,y-camY];const g3=!!PJ;
 // rayons et teinte
 if((LV.kind==='hub'||LV.kind==='field'||LV.kind==='town')&&(LV.kind==='hub'||['motes','petals','clouds','sand'].includes(LV.fx))){cx.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const x=((time*5+i*150)%(VW+260))-60,gr=cx.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'rgba(255,240,200,.08)');gr.addColorStop(1,'rgba(255,240,200,0)');cx.fillStyle=gr;cx.beginPath();cx.moveTo(x,0);cx.lineTo(x+24+i*8,0);cx.lineTo(x-110+i*8,VH);cx.lineTo(x-134,VH);cx.fill()}}
if(!g3){ cx.globalCompositeOperation='soft-light';const cg=cx.createLinearGradient(0,0,0,VH);cg.addColorStop(0,LV.tint[0]);cg.addColorStop(1,LV.tint[1]);cx.fillStyle=cg;cx.fillRect(0,0,VW,VH);
 cx.globalCompositeOperation='source-over';
 if(LV.dark>0){dkx.globalCompositeOperation='source-over';dkx.clearRect(0,0,dk.width,dk.height);dkx.fillStyle=`rgba(6,2,18,${LV.dark})`;dkx.fillRect(0,0,dk.width,dk.height);dkx.globalCompositeOperation='destination-out';
  const hole=(x,y,r)=>{x=(x-camX)*SC;y=(y-camY)*SC;r*=SC;const gr=dkx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');dkx.fillStyle=gr;dkx.fillRect(x-r,y-r,r*2,r*2)};
  hole(P.x,P.y-8,LV.kind==='dungeon'?70:85);LV.objs.forEach(o=>{if(o.li)hole(o.x,o.y-10,34)});if(LV.kind==='boss')mobs.forEach(m=>hole(m.x,m.y-10,40));PROJ.forEach(p=>hole(p.x,p.y,16));
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(dk,0,0);cx.setTransform(SC,0,0,SC,0,0)}}
 // météo
 weather();
 if(TILT&&!g3){bx.globalCompositeOperation='source-over';bx.clearRect(0,0,b2.width,b2.height);bx.filter='blur(3px)';bx.drawImage(cv,0,0);bx.filter='none';bx.globalCompositeOperation='destination-in';
  const m=bx.createLinearGradient(0,0,0,b2.height);m.addColorStop(0,'#000');m.addColorStop(.18,'rgba(0,0,0,0)');m.addColorStop(.8,'rgba(0,0,0,0)');m.addColorStop(1,'#000');bx.fillStyle=m;bx.fillRect(0,0,b2.width,b2.height);
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(b2,0,0);cx.setTransform(SC,0,0,SC,0,0)}
 if(!g3||!G3.q){const vg=cx.createRadialGradient(VW/2,VH/2,VH*.42,VW/2,VH/2,VW*.72);vg.addColorStop(0,'rgba(0,0,20,0)');vg.addColorStop(1,'rgba(0,10,30,.5)');cx.fillStyle=vg;cx.fillRect(0,0,VW,VH)}
 // textes
 cx.textAlign='center';
 for(const f of fl){const [x,y]=SP(f.x,f.y);cx.font=(f.big?'600 10px':'9px')+' "Pixelify Sans",monospace';cx.globalAlpha=Math.min(1,f.t*2);cx.fillStyle='#000';cx.fillText(f.s,x+.6,y+.6);cx.fillStyle=f.c;cx.fillText(f.s,x,y);cx.globalAlpha=1}
 const n=nearNPC(),sp=n?null:nearSpot();
 if((n||sp)&&!DLG.open){const t=tr(n?'Parler':sp.t),[x,y0]=SP(P.x,P.y),y=y0+12;cx.font='9px "Pixelify Sans",monospace';cx.fillStyle='rgba(10,16,32,.85)';const tw=cx.measureText(t).width+12;cx.fillStyle='rgba(30,18,10,.85)';cx.fillRect(x-tw/2,y-8,tw,11);cx.strokeStyle='#c9a24a';cx.lineWidth=.6;cx.strokeRect(x-tw/2,y-8,tw,11);cx.fillStyle='#f6e8c8';cx.fillText(t,x,y)}
 // barre du boss
 if(F&&F.boss&&mobs.includes(F.boss)){const b=F.boss,w=200,x=(VW-w)/2,y=64;cx.fillStyle='rgba(20,12,6,.8)';cx.fillRect(x-4,y-11,w+8,20);cx.strokeStyle='#c9a24a';cx.lineWidth=.8;cx.strokeRect(x-4,y-11,w+8,20);cx.font='700 9px Cinzel,serif';cx.fillStyle=b.guard?'#ff9a7a':'#ffe7a0';cx.fillText(b.name,VW/2,y-2);
  cx.fillStyle='#3a1a1a';cx.fillRect(x,y+1,w,5);cx.fillStyle=b.vulnT>0?'#ffe066':b.guard?'#ff5a3a':'#e4574e';cx.fillRect(x,y+1,w*Math.max(0,b.hp)/b.max,5);
  cx.fillStyle='#f2d27a';for(const t of[1/3,2/3]){cx.fillRect(x+w*t-.5,y,1,7)}cx.font='700 7px Cinzel,serif';cx.textAlign='right';cx.fillStyle='#ffe7a0';cx.fillText('Phase '+b.phase+'/3',x+w,y-2);cx.textAlign='center';}
 // étiquette et mini-carte
 cx.textAlign='center';cx.font='9px "Pixelify Sans",monospace';cx.fillStyle='rgba(10,16,32,.7)';const lab=LV.kind==='field'?`${tr('Étage')} ${LV.f} · ${LV.name}`:LV.name;cx.fillRect(VW/2-cx.measureText(lab).width/2-4,VH-15,cx.measureText(lab).width+8,12);cx.fillStyle='#ffe7a0';cx.fillText(lab,VW/2,VH-6);
 // bannière
 if(BAN){const a=Math.min(1,BAN.t*2,(2.6-BAN.t)*3);cx.globalAlpha=a;cx.textAlign='center';const by=VH*.32;cx.fillStyle='rgba(20,12,6,.78)';cx.fillRect(0,by,VW,40);cx.fillStyle='#c9a24a';cx.fillRect(0,by,VW,1);cx.fillRect(0,by+39,VW,1);cx.fillStyle='rgba(201,162,74,.4)';cx.fillRect(0,by+3,VW,.5);cx.fillRect(0,by+36,VW,.5);
  cx.fillStyle=BAN.c;cx.font='700 15px Cinzel,"Pixelify Sans",serif';cx.fillText(BAN.a,VW/2,VH*.32+18);cx.fillStyle='#f6e8c8';cx.font='italic 10px Alegreya,serif';cx.fillText(BAN.b,VW/2,VH*.32+32);cx.globalAlpha=1}
 if(FADE>0){cx.fillStyle=`rgba(0,0,0,${FADE})`;cx.fillRect(0,0,VW,VH)}
}
function weather(){const fx=LV.fx;if(!fx)return;cx.save();
 for(const p of PARTS){
  if(fx==='snow'){p.y+=p.v*.6;p.x+=Math.sin(time+p.p)*.3;cx.fillStyle='rgba(255,255,255,.85)';cx.fillRect(p.x,p.y,p.s,p.s)}
  else if(fx==='embers'){p.y-=p.v*.5;p.x+=Math.sin(time*2+p.p)*.2;cx.fillStyle=`rgba(255,${120+p.p*20|0},60,${.5+Math.sin(time*4+p.p)*.3})`;cx.fillRect(p.x,p.y,p.s,p.s)}
  else if(fx==='bubbles'){p.y-=p.v*.35;p.x+=Math.sin(time*2+p.p)*.25;cx.strokeStyle='rgba(220,250,255,.55)';cx.lineWidth=.5;cx.beginPath();cx.arc(p.x,p.y,p.s+.5,0,7);cx.stroke()}
  else if(fx==='petals'){p.y+=p.v*.4;p.x+=.3+Math.sin(time+p.p)*.3;cx.fillStyle='rgba(255,180,210,.8)';cx.fillRect(p.x,p.y,p.s+.6,p.s*.6)}
  else if(fx==='sand'){p.x+=p.v*.9;p.y+=Math.sin(time+p.p)*.1;cx.fillStyle='rgba(240,210,150,.55)';cx.fillRect(p.x,p.y,p.s,.8)}
  else if(fx==='wisps'){p.y-=p.v*.15;p.x+=Math.sin(time+p.p)*.3;cx.fillStyle=`rgba(180,140,255,${.4+.3*Math.sin(time*2+p.p)})`;cx.fillRect(p.x,p.y,p.s,p.s)}
  else if(fx==='motes'||fx==='clouds'||fx==='fog'){p.y-=p.v*.1;p.x+=Math.sin(time+p.p)*.12;cx.fillStyle=`rgba(255,236,170,${.3+.25*Math.sin(time*2+p.p)})`;cx.fillRect(p.x,p.y,p.s,p.s)}
  if(p.y>VH+4){p.y=-4;p.x=RND()*VW}if(p.y<-4){p.y=VH+4;p.x=RND()*VW}if(p.x>VW+4)p.x=-4;if(p.x<-4)p.x=VW+4}
 if(fx==='fog'){for(let i=0;i<4;i++){const x=((time*6+i*110)%(VW+200))-100,y=40+i*50,gr=cx.createRadialGradient(x,y,0,x,y,90);gr.addColorStop(0,'rgba(220,235,220,.22)');gr.addColorStop(1,'rgba(220,235,220,0)');cx.fillStyle=gr;cx.fillRect(x-90,y-90,180,180)}}
 if(fx==='clouds'){for(let i=0;i<3;i++){const x=((time*8+i*150)%(VW+240))-120,y=VH-20-i*80;cx.fillStyle='rgba(255,255,255,.18)';cx.beginPath();cx.ellipse(x,y,70,18,0,0,7);cx.fill()}}
 cx.restore()}

// ---------- HUD ----------
let lastH='';
let lastCD='';
let lastS='';
function hud(){
 if(SV.cls&&SV.load){const cds=SV.load.map((id,i)=>{const k=id&&SKD(id);if(!k)return'0.00';return i===3?(1-P.ult/100).toFixed(2):(P.cds[i]/(k.cd||1)).toFixed(2)}).join()+','+(P.dodgeCd/1.1).toFixed(2);
  if(cds!==lastCD){lastCD=cds;const a=cds.split(',');a.slice(0,4).forEach((v,i)=>$(SKB[i]).style.setProperty('--cd',v));$('bD').style.setProperty('--cd',a[4]);$('bS3').classList.toggle('ready',P.ult>=100&&!!(SV.load[3]&&hasSk(SV.load[3])))}}
 const sts=Object.keys(P.st).filter(k=>P.st[k]>0).map(k=>k+(P.st[k]|0)).join();if(sts!==lastS){lastS=sts;$('sts').innerHTML=Object.keys(P.st).filter(k=>P.st[k]>0).map(k=>`<span style="color:${STC2[k]}">${tr(STN[k])} ${Math.ceil(P.st[k])} s</span>`).join('');$('bU').classList.toggle('hot',(P.st.psn>0||P.st.bld>0)&&SV.anti>0)}
 const q=objective();
 const s=[P.hp|0,STC.mhp,P.mp|0,SV.lvl,SV.xp,SV.gold,SV.pot,q,SV.cls,SV.cris,SV.anti,SV.pts,P.ult|0,(SV.load||[]).join(),(SV.skills||[]).length].join('|');if(s===lastH)return;lastH=s;
 $('hpb').style.width=Math.max(0,P.hp/STC.mhp*100)+'%';$('hpt').textContent=Math.max(0,P.hp|0)+' / '+STC.mhp;
 $('mpb').style.width=(P.mp/STC.mmp*100)+'%';$('mpt').textContent=(P.mp|0)+' / '+STC.mmp;
 $('lv').textContent=tr('Nv')+' '+SV.lvl;$('xpb').style.width=(SV.xp/need()*100)+'%';$('gd').textContent=SV.gold+' '+tr('or');$('pc').textContent='x'+SV.pot;$('uc').textContent='x'+SV.anti;$('cr').textContent='◆ '+(SV.cris||0);document.querySelector('[data-open=perso]').classList.toggle('badge',SV.pts>0);$('qt').textContent=q;
 if(SV.cls&&SV.load){SKB.forEach((bid,i)=>{const id=SV.load[i],k=id&&hasSk(id)&&SKD(id),b=$(bid);b.querySelector('.n').textContent=k?k.n:'—';b.querySelector('small').textContent=!k?(i===3?'Ultime':'Vide'):i===3?(P.ult|0)+' %':k.cost+' mana';b.classList.toggle('lock',!k)})}
}
function objective(){return tr(objective0())}
function objective0(){const f=curF();if(SV.q!==1)return"Parle au vieux sage Michel, avec son bâton";
 switch(LV.kind){case'boss':return LV.open?"Monte l'escalier vers l'étage "+(f+1):'Vaincs '+(F&&F.boss?F.boss.name:'le gardien');case'dungeon':return'Trouve la porte du gardien, au fond du donjon';case'field':return"Explore, puis entre dans le donjon (au nord)";default:return SV.best>=f?`Étage ${f} déjà vaincu · record ${SV.best}/100`:'Prépare-toi, puis sors vers les terres'}}
function overlay3d(){
 cx.setTransform(SC,0,0,SC,0,0);cx.clearRect(0,0,VW,VH);cx.imageSmoothingEnabled=false;
 const pr=G3.proj;PJ=(x,y)=>{const a=pr(x,y);return[a[0],a[1]]};
 const W_=(x,y,h)=>{const a=pr(x,y,h),b=pr(x+16,y,h);const k=(b[0]-a[0])/16;cx.setTransform(SC*k,0,0,SC*k,SC*(a[0]-k*x),SC*(a[1]-k*y));return k};
 const G_=(x,y)=>{const a=pr(x,y),b=pr(x+16,y),c=pr(x,y+16);const k=(b[0]-a[0])/16,fy=(c[1]-a[1])/16;cx.setTransform(SC*k,0,0,SC*fy,SC*(a[0]-k*x),SC*(a[1]-fy*y))};
 for(const f of FX){
  if(f.k==='tele'){G_(f.x,f.y);const p=1-f.t/f.max;cx.fillStyle=`rgba(255,60,40,${.14+p*.25})`;cx.strokeStyle='rgba(255,110,70,.95)';cx.lineWidth=1;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(255,150,90,.5)';cx.beginPath();cx.arc(f.x,f.y,f.r*p,0,7);cx.fill()}
  if(f.k==='line'){G_(f.x,f.y);const p=1-f.t/f.max;cx.save();cx.translate(f.x,f.y);cx.rotate(Math.atan2(f.dy,f.dx));cx.fillStyle=`rgba(255,60,40,${.15+p*.25})`;cx.fillRect(0,-9,f.len,18);cx.fillStyle='rgba(255,150,90,.5)';cx.fillRect(0,-9,f.len*p,18);cx.restore()}
  if(f.k==='wave'){G_(f.x,f.y);cx.strokeStyle='rgba(255,220,150,.9)';cx.lineWidth=3;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.stroke()}
  if(f.k==='ring'){G_(f.x,f.y);cx.strokeStyle=f.c;cx.lineWidth=2;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.stroke()}
  if(f.k==='splash'){G_(f.x,f.y);cx.strokeStyle=`rgba(230,245,255,${f.t})`;cx.lineWidth=1;cx.beginPath();cx.arc(f.x,f.y,f.r+2,0,7);cx.stroke()}}
 for(const m of mobs)if(m.st==='wind'&&m.ai==='slam'){G_(m.x,m.y);cx.strokeStyle='rgba(255,90,60,.6)';cx.lineWidth=1;cx.beginPath();cx.arc(m.x,m.y,46,0,7);cx.stroke()}
 for(const t of TRAPS){if(t.k!=='spike')continue;const px=t.x*T,py=t.y*T,p=(time+t.ph)%3;let h=0,sh=0;
  if(p>1.65&&p<2.08){sh=Math.sin(time*70)*.5;h=p>1.85?1.2:0}else if(p>=2.08&&p<2.16)h=1.5+(p-2.08)/.08*10.5;else if(p>=2.16&&p<2.8)h=12-Math.max(0,(p-2.5))*.8;else if(p>=2.8&&p<3)h=Math.max(0,11.8*(1-(p-2.8)/.18));
  if(h<=0||LV.map[(t.y+1)*LV.W+t.x]===4)continue;for(let j=0;j<3;j++){const ry=py+4+j*4.2;W_(px+8,ry);for(let i=0;i<3;i++){const bx=px+3.6+i*4.4+sh,hh=h*(0.9+((i*7+j*3)%4)*.05);
   cx.fillStyle='#2a2a30';cx.fillRect(bx-1.4,ry-1.2,2.8,1.2);
   cx.beginPath();cx.moveTo(bx-1.7,ry);cx.lineTo(bx,ry-hh);cx.lineTo(bx,ry);cx.fillStyle='#e8ecf4';cx.fill();
   cx.beginPath();cx.moveTo(bx,ry-hh);cx.lineTo(bx+1.7,ry);cx.lineTo(bx,ry);cx.fillStyle='#7c8494';cx.fill();
   cx.strokeStyle='#22242c';cx.lineWidth=.35;cx.beginPath();cx.moveTo(bx-1.7,ry);cx.lineTo(bx,ry-hh);cx.lineTo(bx+1.7,ry);cx.stroke();
   if(hh>6){cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(bx-.3,ry-hh+.6,.5,1.4)}}}}
 for(const t of TRAPS){if(t.k!=='arrow'||!(t.fire>0))continue;const x=t.x*T+8+t.dx*9,y=t.y*T+8+t.dy*9;W_(x,y+2,8);cx.fillStyle=`rgba(255,230,180,${t.fire*2.4})`;cx.beginPath();cx.arc(x,y,1.5+(.25-t.fire)*10,0,7);cx.fill()}
 for(const o of CRIT)if(o.k==='fish'&&o.st!=='jump'){W_(o.x,o.y);drawCrit(o)}
 for(const p of PROJ){W_(p.x,p.y+8,8);if(p.arrow){cx.save();cx.translate(p.x,p.y);cx.rotate(Math.atan2(p.vy,p.vx));cx.fillStyle='#6a4a2a';cx.fillRect(-6,-.5,9,1);cx.fillStyle='#d8dce4';cx.fillRect(3,-1,3,2);cx.restore();continue}
  const gr=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,6);gr.addColorStop(0,'#fff');gr.addColorStop(.4,p.c);gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.fillRect(p.x-6,p.y-6,12,12)}
 for(const a of ARR){W_(a.x,a.y+9,9);cx.save();cx.translate(a.x,a.y);cx.rotate(Math.atan2(a.vy,a.vx));if(a.magic){cx.fillStyle='rgba(120,255,140,.35)';cx.beginPath();cx.arc(0,0,4,0,7);cx.fill();cx.fillStyle='#9affa8';cx.beginPath();cx.arc(0,0,2,0,7);cx.fill();cx.fillStyle='#e8ffe8';cx.fillRect(-.6,-.6,1.2,1.2);cx.restore();continue}cx.fillStyle='#8a5a2a';cx.fillRect(-6,-.5,9,1);cx.fillStyle='#e8eef5';cx.fillRect(3,-1,3,2);cx.fillStyle='#f6f2e4';cx.fillRect(-7,-1.5,2,3);cx.restore()}
 for(const f of FX){if(f.k==='pt'){W_(f.x,f.y);cx.fillStyle=f.c;cx.globalAlpha=Math.min(1,f.t*2);cx.fillRect(f.x,f.y,1.5,1.5);cx.globalAlpha=1}
  if(f.k==='ess'){W_(f.x,f.y,f.h);const a=Math.min(1,f.t)*.9;cx.fillStyle=`rgba(190,120,255,${a*.35})`;cx.beginPath();cx.arc(f.x,f.y,f.r*2.4,0,7);cx.fill();cx.fillStyle=`rgba(235,210,255,${a})`;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill()}
  if(f.k==='puff'){W_(f.x,f.y,f.h);const q=1-f.t/f.l,a=Math.sin(Math.min(1,q)*Math.PI)*.2;if(a>0){cx.fillStyle=`rgba(205,200,195,${a})`;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill();cx.fillStyle=`rgba(235,232,228,${a*.6})`;cx.beginPath();cx.arc(f.x-f.r*.25,f.y-f.r*.25,f.r*.55,0,7);cx.fill()}}
  if(f.k==='smoke'){W_(f.x,f.y,f.h);const a=Math.min(1,f.t*1.2)*Math.min(1,(f.l-f.t)*4)*.55;cx.fillStyle=`rgba(${f.c},${f.c},${f.c+6},${a})`;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill()}
  if(f.k==='leaf'){G_(f.x,f.y);cx.save();cx.translate(f.x,f.y-f.z);cx.rotate(f.r);cx.globalAlpha=Math.min(1,f.t*2);cx.fillStyle=f.c;cx.fillRect(-1.6,-.8,3.2,1.6);cx.fillStyle='#1e3a18';cx.fillRect(-1.6,-.1,3.2,.3);cx.restore();cx.globalAlpha=1}
  if(f.k==='dust'){G_(f.x,f.y);cx.fillStyle=f.c||'#d8c8a0';cx.globalAlpha=Math.max(0,f.t*1.2);cx.beginPath();cx.arc(f.x,f.y,1.4+(.45-f.t)*4,0,7);cx.fill();cx.globalAlpha=1}}
 if(P.bastion){G_(P.bastion.x,P.bastion.y);cx.strokeStyle=`rgba(242,210,122,${.6+Math.sin(time*6)*.2})`;cx.lineWidth=2;cx.beginPath();cx.arc(P.bastion.x,P.bastion.y,50,0,7);cx.stroke();cx.fillStyle='rgba(242,210,122,.12)';cx.fill()}
 for(const t of HTRAPS){G_(t.x,t.y);cx.fillStyle='#6a5a4a';cx.beginPath();cx.arc(t.x,t.y,5,0,7);cx.fill();cx.fillStyle='#d8dce4';for(let i=0;i<6;i++){const a=i/6*7;cx.fillRect(t.x+Math.cos(a)*4-.5,t.y+Math.sin(a)*4-.5,1.2,1.2)}}
 for(const f of FX)if(f.k==='rain'){G_(f.x,f.y);cx.fillStyle='rgba(255,230,160,.12)';cx.strokeStyle='rgba(255,230,160,.6)';cx.lineWidth=1;cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill();cx.stroke();
  W_(f.x,f.y);cx.strokeStyle='#e8dcc0';cx.lineWidth=.8;for(let i=0;i<10;i++){const a=RND()*7,r=RND()*f.r,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r*.6,h=RND()*30;cx.beginPath();cx.moveTo(x,y-h-8);cx.lineTo(x,y-h);cx.stroke()}}
 for(const m of mobs){if(m.bleed){W_(m.x,m.y);cx.fillStyle='#d8302a';cx.fillRect(m.x+Math.cos(time*5+m.ph)*4,m.y-6-((time*18+m.ph*7)%10),1.5,2)}
  if(m.vulnT>0){G_(m.x,m.y);cx.strokeStyle=`rgba(255,224,102,${.5+Math.sin(time*12)*.3})`;cx.lineWidth=1.5;cx.beginPath();cx.arc(m.x,m.y,m.r+6,0,7);cx.stroke()}
  if(m.stun>0){W_(m.x,m.y);for(let i=0;i<3;i++){const a=time*5+i*2.1;cx.fillStyle='#f2d27a';cx.fillRect(m.x+Math.cos(a)*8-1,m.y-24*m.sc+Math.sin(a)*2-1,2,2)}}
  if(m.poison){W_(m.x,m.y);cx.fillStyle='rgba(150,230,90,.8)';cx.fillRect(m.x+Math.sin(time*7+m.ph)*5,m.y-10-((time*20+m.ph*9)%14),1.5,1.5)}
  if(m.mark>0||m.vuln>0){W_(m.x,m.y);cx.strokeStyle=m.mark>0?'#ff9a5a':'#c8a0ff';cx.lineWidth=1;cx.beginPath();cx.arc(m.x,m.y-28*m.sc,3,0,7);cx.stroke();cx.beginPath();cx.moveTo(m.x-5,m.y-28*m.sc);cx.lineTo(m.x+5,m.y-28*m.sc);cx.moveTo(m.x,m.y-28*m.sc-5);cx.lineTo(m.x,m.y-28*m.sc+5);cx.stroke()}
  if(m.root>0){G_(m.x,m.y);cx.strokeStyle='#8a6a3a';cx.lineWidth=1.5;cx.beginPath();cx.arc(m.x,m.y,m.r+3,0,7);cx.stroke()}}
 drawTrail(W_);W_(P.x,P.y);if(P.sw>0)drawWeapon();
 if(P.wall>0){cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle='rgba(160,200,255,.18)';cx.strokeStyle='rgba(180,220,255,.8)';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(P.x+P.dir.x*10-8,P.y-22);cx.lineTo(P.x+P.dir.x*10+8,P.y-22);cx.lineTo(P.x+P.dir.x*10+8,P.y-4);cx.lineTo(P.x+P.dir.x*10,P.y+2);cx.lineTo(P.x+P.dir.x*10-8,P.y-4);cx.closePath();cx.fill();cx.stroke();cx.restore()}
 if(P.st.stn>0){for(let i=0;i<3;i++){const a=time*6+i*2.1;cx.fillStyle='#f2d27a';cx.fillRect(P.x+Math.cos(a)*6-1,P.y-30+Math.sin(a)*1.5-1,2,2)}}
 if(P.st.psn>0&&((time*6)|0)%2){cx.fillStyle='rgba(150,230,90,.8)';cx.fillRect(P.x+Math.sin(time*5)*4,P.y-14-((time*16)%10),1.5,1.5)}
 if(P.combo===4&&time-P.lastAtk<.25){cx.strokeStyle='rgba(255,231,160,.8)';cx.lineWidth=1;cx.beginPath();cx.arc(P.x,P.y-8,14,0,7);cx.stroke()}
 if(P.poisonT>0&&((time*8)|0)%2){cx.fillStyle='#9ae05a';cx.fillRect(P.x+P.dir.x*8,P.y-10,1.5,1.5)}
 if(P.shield>0){cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(140,200,255,${.5+Math.sin(time*10)*.2})`;cx.lineWidth=1.5;cx.beginPath();cx.ellipse(P.x,P.y-13,13,17,0,0,7);cx.stroke();cx.fillStyle='rgba(120,180,255,.12)';cx.fill();cx.restore()}
 if(LV.kind==='boss'&&LV.open){W_(LV.portal.x,LV.portal.y);drawPortal()}
 for(const o of (LV.npcs||[]))if(hasQuest(o)){W_(o.x,o.y);qMark(o,1)}
 for(const m of mobs)if(!m.boss&&m.hp<m.max){W_(m.x,m.y);const w=12,mi=mobImg(m),yy=m.y-mi.height*isc(mi)*m.sc-4-(MOB[m.type].fly?9:0);cx.fillStyle='#000a';cx.fillRect(m.x-w/2-.5,yy-.5,w+1,3);cx.fillStyle='#e4574e';cx.fillRect(m.x-w/2,yy,w*m.hp/m.max,2)}
 cx.setTransform(SC,0,0,SC,0,0);
 post(0,0);PJ=null}
let lt=performance.now();
function loop(t){const dt=Math.min(.05,(t-lt)/1000);lt=t;if(window.TITLE){requestAnimationFrame(loop);return}if(SV.cls){step(dt);if(G3.ok&&SV.gfx!=='2d'){try{G3.render();overlay3d();G3.err=0}catch(e){console.error(e);G3.err=(G3.err||0)+1;G3.lv=null;draw();if(G3.err>240){G3.ok=false;$('gl').style.display='none'}}}else draw();hud()}requestAnimationFrame(loop)}

// point d'exclamation rouge et fin au-dessus des PNJ qui ont une quête
function hasQuest(n){try{if(n.id==='orin')return SV.q!==1;if(SV.q!==1)return false;if(n.id==='brann'||(n.id==='c2'&&LV.kind==='town'))return offers(curF()).some(q=>!SV.qtaken[q.id])||(SV.quests||[]).some(q=>qDone(q));if(n.id==='masque')return true}catch(_){}return false}
function qMark(n,g3){const ni=npcImg(n),img=ni?ni[0]:null,hgt=img?img.height*isc(img):30,x=n.x,b=Math.sin(time*3+n.x)*1.2,top=n.y-hgt-9+b;
 cx.save();const gl=cx.createRadialGradient(x,top+5,0,x,top+5,9);gl.addColorStop(0,'rgba(255,60,40,.45)');gl.addColorStop(1,'rgba(255,60,40,0)');cx.fillStyle=gl;cx.fillRect(x-9,top-4,18,18);
 cx.fillStyle='#3a0806';cx.fillRect(x-1.6,top-.6,3.2,8.4);cx.fillRect(x-1.6,top+8.9,3.2,3.2);
 const gr=cx.createLinearGradient(0,top,0,top+8);gr.addColorStop(0,'#ff6a50');gr.addColorStop(1,'#c8140e');cx.fillStyle=gr;cx.beginPath();cx.moveTo(x-1,top);cx.lineTo(x+1,top);cx.lineTo(x+.55,top+7.4);cx.lineTo(x-.55,top+7.4);cx.closePath();cx.fill();
 cx.fillStyle='#e8201a';cx.fillRect(x-.9,top+9.5,1.8,1.8);cx.fillStyle='rgba(255,220,200,.8)';cx.fillRect(x-.6,top+.6,.5,3);cx.restore()}

// traînée blanche derrière le héros pendant l'esquive
function drawTrail(g3){if(TRAIL.length<1)return;const pts=TRAIL.concat([{x:P.x,y:P.y,t:time}]);cx.save();cx.lineCap='round';cx.lineJoin='round';
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],age=time-a.t,al=Math.max(0,1-age/.28);if(al<=0)continue;
  for(const [h,w,o] of [[14,6,.35],[14,3,.9],[22,2,.5],[6,2,.5]]){if(g3)g3(a.x,a.y);cx.strokeStyle=`rgba(255,255,255,${o*al})`;cx.lineWidth=w*al+.5;cx.beginPath();cx.moveTo(a.x,a.y-h);cx.lineTo(b.x,b.y-h);cx.stroke()}}cx.restore()}
