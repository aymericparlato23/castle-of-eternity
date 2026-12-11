'use strict';
// ===== utilitaires et graphismes =====
const T=16,VH=240,VW=(()=>{const a=Math.max(innerWidth,innerHeight)/Math.max(1,Math.min(innerWidth,innerHeight));return Math.round(VH*Math.min(2.2,Math.max(1.6,a))/2)*2})();
const RND=Math.random;
let GR=RND;
const rng=s=>{let v=(Math.abs(s|0))%2147483646+1;return()=>(v=v*16807%2147483647)/2147483647};
const hh=(x,y)=>(((x*73856093)^(y*19349663))>>>0)%997/997;
function shade(h,a){const n=parseInt(h.slice(1,7),16);let r=n>>16,g=n>>8&255,b=n&255;const t=a<0?0:255,p=Math.abs(a);
 r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function cnv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');if(fn)fn(q);return c}
const D={
 c(q,col,x,y,r){q.fillStyle=col;q.beginPath();q.arc(x,y,r,0,7);q.fill()},
 e(q,col,x,y,rx,ry){q.fillStyle=col;q.beginPath();q.ellipse(x,y,rx,ry,0,0,7);q.fill()},
 r(q,col,x,y,w,h){q.fillStyle=col;q.fillRect(x,y,w,h)},
 p(q,col,pts){q.fillStyle=col;q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill()},
 l(q,col,w,pts){q.strokeStyle=col;q.lineWidth=w;q.lineCap='round';q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()}
};
function mk(rows,pal){const w=Math.max(...rows.map(r=>r.length));return cnv(w,rows.length,q=>{
 rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch]){q.fillStyle=pal[ch];q.fillRect(x,y,1,1)}}))})}

// ----- décors -----
function mkTree(c){return cnv(34,46,q=>{
 D.r(q,'#4a2e1a',14,28,6,16);D.r(q,'#6b4226',15,28,3,16);D.r(q,'#3a2414',12,42,10,3);
 D.c(q,c[0],17,19,14);D.c(q,c[0],8,24,8);D.c(q,c[0],26,24,8);D.c(q,c[1],16,16,11);D.c(q,c[1],9,21,6);D.c(q,c[1],24,19,7);D.c(q,c[2],13,12,6);D.c(q,c[2],20,11,4);D.c(q,c[2],8,18,3);
 for(let i=0;i<26;i++)D.r(q,c[3],5+RND()*18|0,4+RND()*14|0,2,1);for(let i=0;i<18;i++)D.r(q,c[0],6+RND()*22|0,18+RND()*12|0,2,1)})}
const DG={
 pine:(snow)=>cnv(28,46,q=>{D.r(q,'#4a2e1a',12,36,4,9);for(let i=0;i<4;i++){const y=4+i*8,w=5+i*3.3;D.p(q,'#1d4a34',[[14,y-4],[14-w,y+8],[14+w,y+8]]);D.p(q,'#2e6a48',[[14,y-4],[14-w,y+8],[14,y+8]]);
  if(snow){D.p(q,'#ffffff',[[14,y-4],[14-w*.45,y+2],[14+w*.45,y+2]]);D.r(q,'#e8f2ff',14-w|0,y+7,w*2|0,1)}}}),
 palm:()=>cnv(32,46,q=>{for(let i=0;i<9;i++){D.c(q,i%2?'#8a6a3a':'#6a4a2a',15+i*.4,43-i*3.4,2.6)}D.c(q,'#5a3a1a',17,13,3);
  [[-1,-.3],[1,-.4],[-1,.5],[1,.4],[0,-1]].forEach(([dx,dy])=>{D.l(q,'#2f7a32',3,[[17,13],[17+dx*7,13+dy*7-2],[17+dx*13,13+dy*10+3]]);D.l(q,'#6cb84a',1,[[17,13],[17+dx*7,13+dy*7-3],[17+dx*12,13+dy*10+2]])})}),
 dead:(c)=>cnv(28,42,q=>{D.l(q,c,4,[[14,41],[14,20],[10,10]]);D.l(q,c,2,[[14,24],[21,15],[24,8]]);D.l(q,c,2,[[12,16],[5,12]]);D.l(q,c,2,[[20,16],[18,9]]);D.l(q,shade(c,.25),1,[[13,40],[13,21]])}),
 cactus:()=>cnv(20,32,q=>{D.r(q,'#2f6a2e',7,6,6,25);D.c(q,'#2f6a2e',10,6,3);D.r(q,'#2f6a2e',2,13,4,8);D.r(q,'#2f6a2e',2,19,7,3);D.r(q,'#2f6a2e',14,9,4,8);D.r(q,'#2f6a2e',11,15,7,3);
  D.r(q,'#5aa04a',8,6,1,24);D.r(q,'#5aa04a',3,13,1,7);D.r(q,'#5aa04a',15,9,1,7);D.c(q,'#f28fb1',10,4,2)}),
 rock:(c,snow)=>cnv(22,18,q=>{D.e(q,c[0],11,11,10,7);D.e(q,c[1],10,9,8,5.5);D.e(q,c[2],7,7,3,2);if(snow)D.e(q,'#f4f8ff',10,5,7,2.6)}),
 crystal:(c)=>cnv(20,28,q=>{D.p(q,c[0],[[10,1],[15,12],[13,27],[7,27],[5,12]]);D.p(q,c[1],[[10,1],[10,27],[7,27],[5,12]]);D.p(q,c[0],[[4,10],[7,18],[5,27],[1,27],[1,16]]);D.p(q,c[1],[[16,13],[19,18],[18,27],[14,27]]);
  D.r(q,c[2],8,6,1,8);D.r(q,'#fff',9,4,1,2)}),
 column:(c,broken)=>cnv(16,42,q=>{D.r(q,c[2],1,37,14,5);D.r(q,c[0],3,8,10,30);D.r(q,c[1],4,8,2,30);D.r(q,c[2],10,8,2,30);D.r(q,c[2],7,8,1,30);
  if(broken)D.p(q,c[0],[[3,8],[6,4],[9,7],[13,3],[13,9],[3,9]]);else{D.r(q,c[2],1,3,14,5);D.r(q,c[1],1,3,14,1)}}),
 bush:(c)=>cnv(20,16,q=>{D.c(q,c[0],10,9,7);D.c(q,c[1],7,7,5);D.c(q,c[1],13,8,4);D.c(q,c[2],6,5,2)}),
 mush:()=>cnv(12,12,q=>{D.r(q,'#efe6d0',4,6,3,5);D.e(q,'#c8322f',5.5,5,5,3.5);D.r(q,'#fff',3,3,1,1);D.r(q,'#fff',7,4,1,1);D.r(q,'#efe6d0',9,8,2,3);D.e(q,'#c8322f',10,7,2.5,2)}),
 skull:()=>cnv(12,10,q=>{D.c(q,'#e8e0c8',6,4,3.5);D.r(q,'#e8e0c8',4,6,5,3);D.r(q,'#2a2018',4,3,2,2);D.r(q,'#2a2018',7,3,2,2)}),
 reed:()=>cnv(14,18,q=>{for(let i=0;i<5;i++){const x=2+i*2.5;D.l(q,'#5a7a3a',1,[[x,17],[x+1,5+i%2*3]]);D.r(q,'#6a4a2a',x,4+i%2*3,2,4)}}),
 weed:()=>cnv(12,20,q=>{for(let i=0;i<3;i++)D.l(q,i%2?'#2f8a5a':'#4ab07a',2,[[3+i*3,19],[1+i*3,13],[5+i*3,7],[3+i*3,1]])}),
 coral:(c)=>cnv(20,20,q=>{D.l(q,c[0],3,[[10,19],[10,9],[5,4]]);D.l(q,c[0],3,[[10,12],[16,6]]);D.l(q,c[0],2,[[10,15],[4,11]]);D.c(q,c[1],5,4,2);D.c(q,c[1],16,6,2);D.c(q,c[1],4,11,1.6)}),
 cloud:()=>cnv(26,18,q=>{D.c(q,'#c8d8f0',13,11,7);D.c(q,'#c8d8f0',6,12,5);D.c(q,'#c8d8f0',20,12,5);D.c(q,'#fff',12,9,7);D.c(q,'#fff',6,10,4.5);D.c(q,'#fff',19,10,4.5)}),
 statue:(c)=>cnv(18,38,q=>{D.r(q,c[2],2,30,14,8);D.r(q,c[1],3,30,12,2);D.c(q,c[0],9,6,3.5);D.r(q,c[0],6,10,6,13);D.r(q,c[0],6,23,2,7);D.r(q,c[0],10,23,2,7);D.l(q,c[0],2,[[12,12],[15,4]]);D.r(q,c[1],7,10,1,12);D.r(q,'#e7b84c',14,1,2,4)}),
 tomb:(c)=>cnv(16,18,q=>{D.r(q,c[0],3,6,10,11);D.c(q,c[0],8,6,5);D.r(q,c[1],4,6,2,10);D.r(q,'#a06aff',7,8,2,5);D.r(q,c[2],2,16,12,2)}),
 hedge:(c)=>cnv(20,20,q=>{D.r(q,c[0],2,6,16,13);D.c(q,c[0],10,7,8);D.r(q,c[1],3,7,13,4);D.c(q,c[2],6,5,2);D.c(q,'#f28fb1',13,9,1.2);D.c(q,'#fff',8,12,1.2)}),
 lamp:()=>cnv(10,34,q=>{D.r(q,'#2b2b33',4,10,3,22);D.r(q,'#2b2b33',2,31,7,2);D.r(q,'#2d2d35',2,2,7,8);D.r(q,'#ffe7a0',3,3,5,6);D.r(q,'#2d2d35',1,1,9,2)}),
 stall:(c)=>cnv(32,28,q=>{D.r(q,'#6b4226',3,10,2,17);D.r(q,'#6b4226',27,10,2,17);for(let i=0;i<8;i++)D.r(q,i%2?'#f6f2e4':c,1+i*4,4,4,7);D.r(q,shade(c,-.3),1,11,32,1);
  D.r(q,'#8a5a34',3,18,26,8);D.r(q,'#a06a40',3,18,26,2);['#d23a33','#f2c14e','#4fc7a3','#9a6ad0'].forEach((k,i)=>D.c(q,k,8+i*5,16,2))}),
 barrel:()=>cnv(12,14,q=>{D.e(q,'#7a4a24',6,8,5,6);D.r(q,'#4a3a2a',1,4,10,1);D.r(q,'#4a3a2a',1,10,10,1);D.e(q,'#9a6a3a',6,3,5,2)})
};
const DECO={
 tree:{s:()=>mkTree(['#1f5a2c','#2f7d3a','#4aa547','#9adb70']),so:1},
 tree2:{s:()=>mkTree(['#245c2a','#3a8a34','#5cb848','#f2c0d8']),so:1},
 treeD:{s:()=>mkTree(['#1e2e1a','#2c4224','#3e5a30','#6a8a48']),so:1},
 treeS:{s:()=>mkTree(['#2a5a2a','#3a7a34','#e88ab0','#fff0f6']),so:1},
 pine:{s:()=>DG.pine(true),so:1},bush:{s:()=>DG.bush(['#2c6a2a','#3f8a35','#6cb84a'])},
 rock:{s:()=>DG.rock(['#5d544d','#7f756c','#a49a8f']),so:1},rockD:{s:()=>DG.rock(['#8a5a30','#b07a44','#d8a868']),so:1},
 rockS:{s:()=>DG.rock(['#6a7d92','#8ea2b8','#c4d4e4'],true),so:1},rockV:{s:()=>DG.rock(['#1e1616','#3a2c2a','#5a4642']),so:1},rockR:{s:()=>DG.rock(['#5a7a70','#7a9a90','#a8c0b4']),so:1},
 mush:{s:DG.mush,so:0},skull:{s:DG.skull,so:0},reed:{s:DG.reed,so:0},weed:{s:DG.weed,so:0},
 cactus:{s:DG.cactus,so:1},palm:{s:DG.palm,so:1},
 crystal:{s:()=>DG.crystal(['#4a8fd0','#8cc8f0','#e6f6ff']),so:1,li:'rgba(150,210,255,'},
 crystalR:{s:()=>DG.crystal(['#8a1a10','#d04020','#ffb070']),so:1,li:'rgba(255,120,60,'},
 crystalP:{s:()=>DG.crystal(['#3a1a6a','#7a4ad0','#d0b0ff']),so:1,li:'rgba(170,110,255,'},
 dead:{s:()=>DG.dead('#5a4a3a'),so:1},deadC:{s:()=>DG.dead('#2a1e1a'),so:1},deadS:{s:()=>DG.dead('#3a2e4a'),so:1},
 coral:{s:()=>DG.coral(['#e06a8a','#ffb0c4']),so:1},coral2:{s:()=>DG.coral(['#f08a3a','#ffd08a']),so:1},
 column:{s:()=>DG.column(['#b8b0a0','#d8d0c0','#8a8270'],true),so:1},columnG:{s:()=>DG.column(['#e8c870','#fff0b0','#b0903a']),so:1},columnM:{s:()=>DG.column(['#e8e4dc','#ffffff','#b8b2a6']),so:1},
 cloud:{s:DG.cloud,so:1},statue:{s:()=>DG.statue(['#a8a8b0','#d0d0d8','#7a7a84']),so:1},statueG:{s:()=>DG.statue(['#d8b860','#f8e0a0','#9a7a30']),so:1},
 tomb:{s:()=>DG.tomb(['#4a4458','#6a6280','#2a2438']),so:1},hedge:{s:()=>DG.hedge(['#2c6a2a','#3f8a35','#6cb84a']),so:1},
 lamp:{s:DG.lamp,so:0,li:'rgba(255,210,120,'},barrel:{s:DG.barrel,so:1},
 stallR:{s:()=>DG.stall('#c8322f'),so:1},stallB:{s:()=>DG.stall('#2a6fbf'),so:1},stallG:{s:()=>DG.stall('#3a8a3a'),so:1}
};
const DCACHE={};const deco=n=>DCACHE[n]||(DCACHE[n]=DECO[n].s());

// ----- icônes d'objets -----
const ICACHE={};
function icon(kind,col){const key=kind+col;if(ICACHE[key])return ICACHE[key];
 const c=cnv(24,24,q=>{const dk=shade(col,-.4),lt=shade(col,.4);
  switch(kind){
  case'tete':D.e(q,col,12,12,8,8);D.r(q,'#0000',0,0,0,0);D.r(q,col,4,12,16,6);D.r(q,dk,6,13,12,2);D.r(q,lt,7,6,3,3);D.r(q,dk,4,18,16,2);break;
  case'corps':D.p(q,col,[[5,4],[19,4],[21,10],[18,11],[18,21],[6,21],[6,11],[3,10]]);D.p(q,dk,[[9,4],[15,4],[12,8]]);D.r(q,'#6b4226',6,15,12,2);D.r(q,lt,8,10,2,4);break;
  case'pieds':D.r(q,col,4,5,6,13);D.r(q,col,4,15,9,5);D.r(q,col,13,5,6,13);D.r(q,col,13,15,9,5);D.r(q,dk,4,17,9,2);D.r(q,dk,13,17,9,2);D.r(q,lt,5,6,2,8);break;
  case'epee':D.l(q,'#dfe7ef',3,[[6,18],[19,5]]);D.l(q,'#ffffff',1,[[8,15],[18,5]]);D.l(q,col,3,[[4,13],[11,20]]);D.l(q,'#6b4226',3,[[6,18],[3,21]]);break;
  case'dague':D.l(q,'#dfe7ef',3,[[6,18],[14,10]]);D.l(q,col,2,[[4,14],[10,20]]);D.l(q,'#dfe7ef',3,[[18,18],[10,10]]);D.l(q,col,2,[[20,14],[14,20]]);break;
  case'arc':q.strokeStyle=col;q.lineWidth=3;q.beginPath();q.arc(6,12,12,-1.1,1.1);q.stroke();D.l(q,'#f6f2e4',1,[[11,2],[11,22]]);D.l(q,'#dfe7ef',1,[[3,12],[21,12]]);D.p(q,'#dfe7ef',[[21,12],[17,10],[17,14]]);break;
  case'baton':D.l(q,'#6b4226',3,[[7,21],[16,7]]);D.c(q,col,17,6,4);D.c(q,lt,16,5,1.5);break;
  case'anneau':q.strokeStyle=col;q.lineWidth=3;q.beginPath();q.arc(12,14,6,0,7);q.stroke();D.p(q,'#ff6a8a',[[12,3],[16,7],[12,10],[8,7]]);break;
  case'amulette':D.l(q,'#c9a24a',1,[[5,3],[12,12],[19,3]]);D.c(q,col,12,15,5);D.c(q,lt,11,14,2);break;
  case'couronne':D.p(q,col,[[4,19],[4,8],[8,13],[12,5],[16,13],[20,8],[20,19]]);D.r(q,dk,4,17,16,2);D.c(q,'#d23a33',12,14,1.6);D.c(q,'#4aa0ff',7,15,1.2);D.c(q,'#4aa0ff',17,15,1.2);break;
  case'cape':D.p(q,col,[[8,3],[16,3],[21,21],[3,21]]);D.p(q,dk,[[12,6],[16,21],[8,21]]);D.r(q,'#c9a24a',9,3,6,2);break;
  case'bottes':D.r(q,col,6,6,6,12);D.r(q,col,6,15,10,5);D.p(q,'#f6f2e4',[[12,8],[22,3],[19,9],[22,10],[12,13]]);break;
  case'carquois':D.r(q,'#6a4426',8,6,8,16);D.r(q,'#8a5a32',9,7,6,14);D.r(q,col,8,9,8,2);D.r(q,col,8,17,8,2);D.r(q,'#e8e0d0',9,2,1,5);D.r(q,'#e8e0d0',12,1,1,6);D.r(q,'#e8e0d0',14,3,1,4);D.r(q,'#c84a3a',9,1,1,2);D.r(q,'#4a8ac8',12,0,1,2);break;
  case'collier':q.strokeStyle='#7a4a24';q.lineWidth=4;q.beginPath();q.arc(12,11,7,0,7);q.stroke();q.strokeStyle=col;q.lineWidth=1.5;q.beginPath();q.arc(12,11,7,0,7);q.stroke();D.r(q,'#c9c9d0',10,17,4,5);D.r(q,'#e7b84c',11,18,2,2);break;
  case'jambes':D.r(q,col,6,4,12,5);D.r(q,col,6,8,5,13);D.r(q,col,13,8,5,13);D.r(q,dk,11,8,2,6);D.r(q,lt,7,9,2,10);D.r(q,lt,14,9,2,10);D.r(q,'#6a4426',6,4,12,2);break;
  case'bouclier':D.p(q,col,[[4,4],[20,4],[20,12],[12,21],[4,12]]);D.p(q,lt,[[12,4],[20,4],[20,12],[12,21]]);D.r(q,'#e7b84c',11,6,2,12);D.r(q,'#e7b84c',7,9,10,2);break;
  case'potion':D.r(q,'#c9d6e8',10,3,4,5);D.c(q,'#c9d6e8',12,15,7);D.c(q,col,12,16,5.5);D.r(q,lt,9,12,2,3);D.r(q,'#8a5a34',9,2,6,2);break;
  case'mat':D.p(q,dk,[[12,3],[20,10],[17,20],[7,20],[4,10]]);D.p(q,col,[[12,3],[20,10],[12,13],[4,10]]);D.p(q,lt,[[12,3],[15,7],[12,10],[9,7]]);break;
  }});
 return ICACHE[key]=c.toDataURL()}
