'use strict';
// ===== personnages dessinés (style chibi détaillé, 2x résolution) =====
const OL='#22161a';
function shp(q,fill,path,lw){q.beginPath();path(q);q.lineJoin='round';q.lineCap='round';q.lineWidth=lw||1.3;q.strokeStyle=OL;q.stroke();q.fillStyle=fill;q.fill()}
const rr=(q,x,y,w,h,r)=>{q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath()};
const lgr=(q,x0,y0,x1,y1,a,b)=>{const g=q.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const rgr=(q,x,y,r,a,b,c)=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,c);return g};
const ellP=(x,y,rx,ry)=>q=>q.ellipse(x,y,rx,ry,0,0,7);

// o: skin hair hairStyle band top topD pants boots scarf cape robe skirt hood mask beard hat pauldron shield quiver apron pack feather fur
// ----- monstres -----
function drawMob(q,t,m,d){
 const lt=shade(m,.45),dk=shade(d,-.35);
 if(t==='slime'){
  shp(q,rgr(q,11,8,24,lt,m,d),p=>{p.moveTo(2.5,23.5);p.bezierCurveTo(-.5,10,8,2,16,2);p.bezierCurveTo(24,2,32.5,10,29.5,23.5);p.quadraticCurveTo(16,26.5,2.5,23.5);p.closePath()},1.4);
  q.fillStyle='rgba(0,0,0,.15)';q.beginPath();q.ellipse(16,22,12,2.6,0,0,7);q.fill();
  [[11,13],[21,13]].forEach(([x,y])=>{shp(q,'#fff',ellP(x,y,3,3.6),.9);D.e(q,'#1a1420',x+.5,y+.6,1.9,2.5);D.c(q,'#fff',x+1.3,y-.6,.9)});
  D.l(q,'#1a1420',.9,[[14.4,18.4],[16,19.6],[17.6,18.4]]);
  q.fillStyle='rgba(255,140,160,.45)';q.beginPath();q.ellipse(7.5,17.5,1.8,1,0,0,7);q.ellipse(24.5,17.5,1.8,1,0,0,7);q.fill();
  q.fillStyle='rgba(255,255,255,.85)';q.beginPath();q.ellipse(9,6.8,3.2,1.6,-.5,0,7);q.fill();D.c(q,'#fff',14,4.6,.9);
 }else if(t==='bat'){
  [-1,1].forEach(s=>shp(q,lgr(q,20,4,20+s*19,18,m,d),p=>{const X=x=>20+s*x;p.moveTo(X(2),10);p.lineTo(X(17),2.5);p.lineTo(X(19),8);p.lineTo(X(16),8.6);p.lineTo(X(17.5),13.5);p.lineTo(X(12.5),12.6);p.lineTo(X(11),17);p.lineTo(X(7),13);p.lineTo(X(3),15);p.closePath()}));
  [-1,1].forEach(s=>{D.l(q,shade(m,.25),.6,[[20+s*3,11],[20+s*16,4]]);D.l(q,shade(m,.25),.6,[[20+s*3,12],[20+s*12,12.5]])});
  [[15.5,7],[24.5,7]].forEach(([x,y],i)=>shp(q,m,p=>{p.moveTo(x-1.6,y+1);p.lineTo(x+(i?1.5:-1.5),y-6);p.lineTo(x+(i?-2:2),y);p.closePath()}));
  shp(q,rgr(q,18,9,10,lt,m,d),ellP(20,12,6.4,6.8));D.e(q,shade(m,.3),20,14.6,3.4,3);
  [[17.4,11],[22.6,11]].forEach(([x,y])=>{D.e(q,'#ffde4a',x,y,1.6,1.9);D.r(q,'#1a1020',x-.3,y-1.2,.7,2.4)});
  D.p(q,'#fff',[[18.6,15.4],[19.4,15.4],[19,17]]);D.p(q,'#fff',[[20.6,15.4],[21.4,15.4],[21,17]]);
 }else if(t==='golem'){
  const st=lgr(q,4,6,28,30,lt,d);
  shp(q,shade(m,-.2),p=>rr(p,8.5,25,6.5,8.5,2));shp(q,shade(m,-.2),p=>rr(p,17,25,6.5,8.5,2));
  shp(q,st,p=>rr(p,5.5,11,21,16,4.5),1.4);
  shp(q,st,p=>rr(p,.5,12.5,7,13,3));shp(q,st,p=>rr(p,24.5,12.5,7,13,3));shp(q,shade(m,-.1),ellP(4,26,3.8,3.4));shp(q,shade(m,-.1),ellP(28,26,3.8,3.4));
  shp(q,st,p=>rr(p,10.5,2.5,11,10,3.5));
  [[13.4,7.4],[18.6,7.4]].forEach(([x,y])=>{D.r(q,'#5ff2ff',x-1.4,y-.8,2.8,1.8);D.r(q,'#e8ffff',x-.6,y-.5,1,1)});
  D.l(q,dk,.8,[[12,15],[15,19],[13,23]]);D.l(q,dk,.8,[[21,14],[19,18]]);D.l(q,dk,.8,[[3,16],[5,20]]);
  [[8,12],[24,12.5],[15,11.5]].forEach(([x,y])=>{D.c(q,'#4f8a3a',x,y,2.2);D.c(q,'#7ab85a',x-.6,y-.6,1)});
  D.c(q,shade(m,.55),9,14,1);D.c(q,shade(m,.55),14,3.8,.9);
 }else if(t==='knight'){
  shp(q,'#d8d4c8',p=>rr(p,10,27,3.2,8,1.2));shp(q,'#d8d4c8',p=>rr(p,15,27,3.2,8,1.2));
  shp(q,lgr(q,8,33,20,37,m,d),p=>{rr(p,8.6,33.4,5.4,3.6,1.4)});shp(q,lgr(q,14,33,22,37,m,d),p=>rr(p,14.6,33.4,5.4,3.6,1.4));
  shp(q,lgr(q,6,14,22,30,lt,d),p=>rr(p,6.5,14,15,14,4),1.4);D.r(q,shade(d,-.2),7,24,14,2);D.r(q,'#e7b84c',13,23.6,2,2.6);
  shp(q,lgr(q,3,14,9,20,lt,m),ellP(6.4,15.6,3.6,3));shp(q,lgr(q,19,14,25,20,lt,m),ellP(21.6,15.6,3.6,3));
  D.l(q,OL,2.6,[[24,24],[26.5,5]]);D.l(q,'#e8eef5',1.6,[[24,24],[26.5,5]]);D.l(q,'#e7b84c',2,[[21.6,21],[26.4,22]]);
  shp(q,lgr(q,7,2,21,14,lt,d),p=>rr(p,7.6,1.6,12.8,13,5),1.4);
  D.r(q,'#120c10',9.4,7,9.2,2.6);D.c(q,'#ff4a3a',11.4,8.3,1);D.c(q,'#ff4a3a',16.6,8.3,1);
  shp(q,'#d23a33',p=>{p.moveTo(13,2);p.quadraticCurveTo(11,-2,6,0);p.quadraticCurveTo(10,1,12,4);p.closePath()},.8);
  shp(q,lgr(q,0,17,8,32,shade(d,.1),dk),p=>{p.moveTo(.6,17.5);p.lineTo(8.4,17.5);p.lineTo(8.4,25);p.lineTo(4.5,31);p.lineTo(.6,25);p.closePath()});
  D.r(q,'#e7b84c',4,19,1.2,8);D.r(q,'#e7b84c',2,21.5,5,1.2);
 }else{
  shp(q,lgr(q,4,12,24,36,m,d),p=>{p.moveTo(14,9);p.lineTo(24.5,35);p.quadraticCurveTo(14,36.5,3.5,35);p.closePath()},1.4);
  D.l(q,shade(m,.3),.8,[[14,12],[10,34]]);D.r(q,'#e7b84c',6,30.5,16,1.2);
  shp(q,shade(m,-.1),p=>rr(p,4,17,6,8,2.5));shp(q,shade(m,-.1),p=>rr(p,18.6,17,6,8,2.5));
  shp(q,lgr(q,6,4,22,18,lt,d),ellP(14,12,7.4,7));D.e(q,'#0a0810',14,13,4.6,4.4);
  D.c(q,'#ffd84a',12,12.6,1.1);D.c(q,'#ffd84a',16,12.6,1.1);
  shp(q,lgr(q,6,0,22,8,lt,m),p=>{p.moveTo(6.5,7.5);p.quadraticCurveTo(12,4,15,-0);p.quadraticCurveTo(17,3,21.5,7.5);p.closePath()});D.p(q,'#ffd84a',[[14,3],[15,4.6],[13,4.6]]);
  D.l(q,OL,2.4,[[25,9],[25,35]]);D.l(q,'#7a4a24',1.4,[[25,9],[25,35]]);
  const og=q.createRadialGradient(25,7,0,25,7,5);og.addColorStop(0,'#ffffff');og.addColorStop(.4,lt);og.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=og;q.beginPath();q.arc(25,7,5,0,7);q.fill();D.c(q,lt,25,7,2.2);D.c(q,'#fff',24.3,6.3,.8);
 }
}
const MSIZE={slime:[32,26],bat:[40,24],golem:[32,35],knight:[28,38],mage:[28,37]};
const MCACHE={};
function mobSpr(t,m,d){const k=t+m+d;if(MCACHE[k])return MCACHE[k];const [w,h]=MSIZE[t];const c=cnv(w,h,q=>drawMob(q,t,m,d));c.hd=true;return MCACHE[k]=c}

// ----- bestiaire médiéval : gobelin, orque, troll, zombie, plante, loup, sanglier, ours -----
function drawBeast(q,t,m,d,fr){
 const lt=shade(m,.4),dk=shade(d,-.35),lg=fr?1:-1;
 const eyes=(pts,c,r)=>pts.forEach(([x,y])=>{D.c(q,c,x,y,r);D.c(q,'#fff',x-.3,y-.4,r*.4)});
 if(t==='goblin'){
  shp(q,'#4a3424',p=>rr(p,8,23,3.6,5,1.2));shp(q,'#4a3424',p=>rr(p,14.4,23,3.6,5,1.2));
  shp(q,lgr(q,6,14,20,26,'#8a5a34','#5a3a20'),p=>{p.moveTo(7,15);p.lineTo(19,15);p.lineTo(20,24);p.lineTo(17.5,22.5);p.lineTo(15,25);p.lineTo(12.5,22.5);p.lineTo(10,25);p.lineTo(7.5,22.5);p.lineTo(6,24);p.closePath()});
  D.r(q,'#3a2a1a',7,19,12,1.6);
  shp(q,m,p=>rr(p,3.6,15.5,3.4,7,1.6));shp(q,m,p=>rr(p,19,15.5,3.4,7,1.6));
  D.l(q,OL,2.2,[[21,21],[24.5,15]]);D.l(q,'#dfe7ef',1.2,[[21,21],[24.5,15]]);
  [[-1,0],[1,26]].forEach(([s,x0])=>shp(q,lgr(q,x0,6,13,12,lt,m),p=>{p.moveTo(13+s*5,9);p.lineTo(13+s*12.5,4.5);p.lineTo(13+s*6,13);p.closePath()}));
  shp(q,rgr(q,11,7,10,lt,m,d),ellP(13,10,7.2,6.6),1.3);
  eyes([[10.4,9.2],[15.6,9.2]],'#ffd84a',1.6);D.c(q,'#1a1420',10.6,9.4,.7);D.c(q,'#1a1420',15.8,9.4,.7);
  D.e(q,shade(m,-.15),13,11.4,1.4,1.1);
  shp(q,'#2a1010',p=>{p.moveTo(9.5,13.4);p.quadraticCurveTo(13,16.4,16.5,13.4);p.closePath()},.7);D.p(q,'#fff',[[10.6,13.6],[11.6,13.8],[11.1,15]]);D.p(q,'#fff',[[14.4,13.8],[15.4,13.6],[14.9,15]]);
 }else if(t==='orc'){
  shp(q,'#3a3030',p=>rr(p,9,28,5,8,1.5));shp(q,'#3a3030',p=>rr(p,16,28,5,8,1.5));shp(q,'#2a1e16',p=>rr(p,8.4,34,6,3.6,1.4));shp(q,'#2a1e16',p=>rr(p,15.6,34,6,3.6,1.4));
  shp(q,lgr(q,6,15,24,30,'#a0a8b4','#5a6270'),p=>rr(p,6,15.5,18,14,4.5),1.4);D.r(q,'#4a3020',6.5,25,17,2.4);D.r(q,'#c9a24a',13.6,24.6,2.8,3.2);
  D.l(q,'#7a828e',.8,[[9,18],[21,18]]);
  shp(q,lgr(q,1,14,7,26,lt,d),p=>rr(p,1.5,16,5,11,2.2));shp(q,lgr(q,23,14,29,26,lt,d),p=>rr(p,23.5,16,5,11,2.2));
  [[5,15],[25,15]].forEach(([x,y])=>{shp(q,lgr(q,x-4,y-3,x+4,y+3,'#c8d0da','#6a7280'),ellP(x,y,4.4,3.4));D.p(q,'#e8eef5',[[x-1,y-3],[x,y-7],[x+1,y-3]])});
  D.l(q,OL,2.4,[[26,27],[27,6]]);D.l(q,'#7a4a24',1.4,[[26,27],[27,6]]);shp(q,lgr(q,22,4,30,14,'#e8eef5','#8a94a0'),p=>{p.moveTo(27,6);p.quadraticCurveTo(21,8,22.5,14);p.lineTo(27,11);p.closePath()});
  shp(q,rgr(q,13,6,12,lt,m,d),p=>rr(p,9,3,12,12.6,4.5),1.3);
  D.p(q,'#1a1a1a',[[12,3.4],[13.4,-0.4],[15,3.2],[16.6,-0.2],[18,3.4]]);
  D.r(q,shade(d,-.2),10,7,10,1.3);D.c(q,'#ff3a2a',12.6,8.8,.9);D.c(q,'#ff3a2a',17.4,8.8,.9);
  D.r(q,'#2a1010',12.4,12,5.2,1.4);D.p(q,'#f2eedc',[[12.6,13],[13.8,13],[13,9.8]]);D.p(q,'#f2eedc',[[16.2,13],[17.4,13],[17,9.8]]);
 }else if(t==='troll'){
  shp(q,lgr(q,10,32,18,46,m,d),p=>rr(p,10,33,7,10,2.5));shp(q,lgr(q,22,32,30,46,m,d),p=>rr(p,22,33,7,10,2.5));
  shp(q,rgr(q,16,20,18,lt,m,d),ellP(20,25,12.6,11.4),1.5);D.e(q,shade(m,.2),20,28,7,6);
  shp(q,'#6a4a2a',p=>{p.moveTo(10,31);p.lineTo(30,31);p.lineTo(27,37);p.lineTo(23,34);p.lineTo(20,38);p.lineTo(17,34);p.lineTo(13,37);p.closePath()});
  shp(q,lgr(q,0,15,8,38,lt,d),p=>rr(p,1,16,7.4,20,3.5),1.3);shp(q,lgr(q,32,15,40,38,lt,d),p=>rr(p,32,16,7.4,20,3.5),1.3);
  shp(q,m,ellP(4.6,37,4,3.4));
  shp(q,lgr(q,30,8,40,40,'#8a5a30','#4a2e18'),p=>{p.moveTo(34,40);p.lineTo(36,40);p.lineTo(40,10);p.quadraticCurveTo(38,4,34,8);p.closePath()},1.3);
  [[38,12],[37,18],[39.5,16]].forEach(([x,y])=>D.p(q,'#d8d0c0',[[x,y],[x+2.2,y-1],[x+.4,y+1.8]]));
  shp(q,rgr(q,18,6,10,lt,m,d),ellP(20,9.5,7.6,6.8),1.3);
  D.p(q,'#4a6a3a',[[16,3],[18,0],[20,3],[22,0.4],[24,3.4]]);
  eyes([[17,8],[23,8]],'#f2e06a',1.1);D.e(q,shade(m,-.12),20,11,2.6,2.2);
  D.r(q,'#2a1010',16,13.6,8,1.6);D.p(q,'#f2eedc',[[16.6,14.2],[17.8,14.2],[17.2,11.6]]);D.p(q,'#f2eedc',[[22.2,14.2],[23.4,14.2],[22.8,11.6]]);
  [[13,22],[27,27],[22,17]].forEach(([x,y])=>{D.c(q,'#4f8a3a',x,y,2);D.c(q,'#7ab85a',x-.5,y-.5,.8)});
 }else if(t==='zombie'){
  shp(q,'#3a4a6a',p=>rr(p,8,25,4.4,9,1.4));shp(q,'#3a4a6a',p=>rr(p,14,25,4.4,9,1.4));D.r(q,m,9,31,3,2);D.r(q,m,15,30,3,2.4);
  shp(q,'#2a1e16',p=>rr(p,7.6,33,5.2,3,1.2));shp(q,'#2a1e16',p=>rr(p,13.6,33,5.2,3,1.2));
  shp(q,lgr(q,6,14,20,28,'#6a7a9a','#3a4660'),p=>{p.moveTo(6,15);p.lineTo(20,15);p.lineTo(20.5,26);p.lineTo(18,24.5);p.lineTo(16,27);p.lineTo(13,25);p.lineTo(10,27.5);p.lineTo(8,25);p.lineTo(5.5,26);p.closePath()});
  D.r(q,m,11,19,3,4);D.l(q,'#2a2a3a',.6,[[9,17],[10,22]]);
  shp(q,lgr(q,2,15,8,22,'#6a7a9a',m),p=>rr(p,2,15.5,5,5,2));shp(q,lgr(q,19,15,25,22,'#6a7a9a',m),p=>rr(p,19,15.5,5,5,2));
  shp(q,m,ellP(4.5,22,2.6,2.4));shp(q,m,ellP(21.5,22,2.6,2.4));
  shp(q,rgr(q,11,6,10,lt,m,d),ellP(13,9,7,7),1.3);
  D.p(q,'#3a2a20',[[6.5,7],[9,2.6],[12,4],[15,2],[18,3.6],[19.6,7.4],[17,5.4],[13,5],[9,6]]);
  D.c(q,'#1a1a14',10.4,9.2,1.6);D.c(q,'#1a1a14',15.6,9.2,1.6);D.c(q,'#d8f0a0',10.4,9.2,.7);D.c(q,'#d8f0a0',15.6,9.2,.7);
  D.l(q,'#2a1010',.9,[[10.4,13],[11.6,12.4],[13,13.2],[14.4,12.4],[15.6,13]]);D.l(q,'#5a3a3a',.5,[[16,4.6],[18,7],[16.6,7]]);
 }else if(t==='plant'){
  shp(q,lgr(q,0,22,15,30,'#5aa84a','#2a6a2a'),p=>{p.moveTo(15,28);p.quadraticCurveTo(4,30,0.5,23);p.quadraticCurveTo(8,20,15,26);p.closePath()});
  shp(q,lgr(q,15,22,30,30,'#5aa84a','#2a6a2a'),p=>{p.moveTo(15,28);p.quadraticCurveTo(26,30,29.5,23);p.quadraticCurveTo(22,20,15,26);p.closePath()});
  D.l(q,OL,4,[[15,28],[13,22],[16,16]]);D.l(q,'#3a8a3a',2.4,[[15,28],[13,22],[16,16]]);
  shp(q,'#4a9a3a',p=>{p.moveTo(13,21);p.quadraticCurveTo(6,18,5,13);p.quadraticCurveTo(10,15,13.5,19);p.closePath()},.9);
  shp(q,rgr(q,12,6,14,lt,m,d),ellP(15.5,10,10,8.6),1.4);
  [[10,6],[20,5.4],[14,3.4],[22,11],[8,12]].forEach(([x,y])=>D.c(q,'#fff4e8',x,y,1));
  shp(q,'#3a0a14',p=>{p.moveTo(7,11.6);p.quadraticCurveTo(15.5,20.6,24,11.6);p.quadraticCurveTo(15.5,15,7,11.6);p.closePath()},1);
  for(let i=0;i<6;i++){const x=8.6+i*2.9;D.p(q,'#fff',[[x,12.4+Math.abs(i-2.5)*.5],[x+1.4,12.4+Math.abs(i-2.5)*.5],[x+.7,14.6]])}
  D.c(q,'#ffd84a',12,8,1.1);D.c(q,'#ffd84a',19,8,1.1);D.c(q,'#2a0a10',12.2,8.2,.5);D.c(q,'#2a0a10',19.2,8.2,.5);
 }else{
  const big=t==='bear',boar=t==='boar';
  const W=big?40:boar?32:34,bx=big?18:15,by=big?18:boar?14:13,brx=big?14:boar?11:10.5,bry=big?10:boar?7.2:5.6,hx=big?32:boar?26:27,hy=big?13:boar?14:9;
  const legs=[[bx-brx*.6,0],[bx-brx*.25,1],[bx+brx*.3,0],[bx+brx*.65,1]];
  legs.forEach(([x,i],k)=>{const o=(i?lg:-lg)*1.4;shp(q,k%2?dk:shade(d,-.15),p=>rr(p,x+o-1.6,by+bry*.4,big?4.6:3.2,(big?9:boar?7:9),1.3))});
  if(t==='wolf')shp(q,lgr(q,0,4,12,16,lt,d),p=>{p.moveTo(7,11);p.quadraticCurveTo(-1,10,1,3.4);p.quadraticCurveTo(5,7,9,9.6);p.closePath()});
  if(boar)D.l(q,OL,1.4,[[4,12],[1.5,10],[2.5,8]]);
  shp(q,lgr(q,bx,by-bry,bx,by+bry,lt,d),ellP(bx,by,brx,bry),1.4);
  if(big)shp(q,lgr(q,10,6,20,16,lt,m),ellP(bx-3,by-6,8,5));
  if(boar)for(let i=0;i<7;i++)D.p(q,dk,[[6+i*2.4,by-bry+1.4],[7+i*2.4,by-bry-2.2],[8.4+i*2.4,by-bry+1.2]]);
  D.e(q,shade(m,.25),bx+2,by+bry*.55,brx*.6,bry*.35);
  if(t==='wolf'){
   shp(q,lgr(q,22,2,32,14,lt,m),p=>{p.moveTo(22,13);p.lineTo(22.6,5);p.lineTo(25,0.6);p.lineTo(27,4.6);p.lineTo(29,1.6);p.lineTo(30,6);p.lineTo(33.6,10);p.lineTo(31,12.6);p.lineTo(25,14);p.closePath()},1.3);
   D.p(q,shade(m,.45),[[27,9],[33.6,10],[31,12.6],[26,12]]);D.c(q,'#1a1420',33.4,10,1);eyes([[27.6,7.2]],'#ffd84a',.9);
  }else if(boar){
   shp(q,lgr(q,20,8,30,20,lt,m),ellP(hx,hy,6,5.2),1.3);shp(q,'#c88a7a',p=>rr(p,hx+4,hy-1.4,3.8,4.6,1.6),1);D.c(q,'#4a2a20',hx+6.2,hy,.5);D.c(q,'#4a2a20',hx+6.2,hy+1.8,.5);
   D.l(q,OL,2.2,[[hx+3,hy+3.4],[hx+5.4,hy+.4]]);D.l(q,'#f2eedc',1.3,[[hx+3,hy+3.4],[hx+5.4,hy+.4]]);
   shp(q,d,p=>{p.moveTo(hx-3,hy-3.6);p.lineTo(hx-3.6,hy-7.6);p.lineTo(hx,hy-4.6);p.closePath()},.9);eyes([[hx+1,hy-1.6]],'#1a1420',.8);
  }else{
   shp(q,d,ellP(hx-3.4,hy-6,2.4,2.4));shp(q,d,ellP(hx+2.6,hy-6.4,2.4,2.4));
   shp(q,rgr(q,hx-2,hy-3,9,lt,m,d),ellP(hx,hy,7,6.4),1.3);shp(q,shade(m,.35),ellP(hx+4.4,hy+1.6,3.6,2.8),1);D.e(q,'#1a1010',hx+7.4,hy+.8,1.3,1);
   eyes([[hx+1.4,hy-1.8]],'#1a1420',.9);
  }
 }
}
const BSIZE={goblin:[27,29],orc:[30,38],troll:[41,46],zombie:[26,37],plant:[30,30],wolf:[35,24],boar:[33,24],bear:[41,30]};
Object.assign(MSIZE,BSIZE);
const _mobSpr=mobSpr;
function beastSpr(t,m,d,fr){const k=t+m+d+(fr||0);if(MCACHE[k])return MCACHE[k];const [w,h]=MSIZE[t];
 const c=cnv(w,h,q=>BSIZE[t]?drawBeast(q,t,m,d,fr||0):drawMob(q,t,m,d));c.hd=true;return MCACHE[k]=c}
