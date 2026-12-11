'use strict';
// lampadaires : on garde une distance minimale entre eux
const spaced=(L,d)=>{const k=[];for(const p of L)if(k.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>=d))k.push(p);return k};

// ===== construction du monde : île du village et étages-biomes =====
let g=null;
const circ=(c,x,y,r)=>D.c(g,c,x,y,r),ell=(c,x,y,rx,ry)=>D.e(g,c,x,y,rx,ry);
const spk=(c,px,py,n,w,h)=>{g.fillStyle=c;for(let i=0;i<n;i++)g.fillRect(px+GR()*(16-w)|0,py+GR()*(16-h)|0,w,h)};
function cobble(px,py,base,cols,hi,lo){g.fillStyle=base;g.fillRect(px,py,T,T);
 for(let yy=0;yy<16;yy+=5)for(let xx=(yy/5)%2?-3:0;xx<16;xx+=6){g.fillStyle=cols[(GR()*cols.length)|0];g.fillRect(px+xx+1,py+yy+1,5,4);g.fillStyle=hi;g.fillRect(px+xx+2,py+yy+1,3,1);g.fillStyle=lo;g.fillRect(px+xx+1,py+yy+4,5,1)}}
function grassT(px,py,cols,sp){const n=hh(px,py);g.fillStyle=cols[n<.33?0:n<.66?1:2];g.fillRect(px,py,T,T);spk(sp[0],px,py,5,1,2);spk(sp[1],px,py,4,1,2)}
function flowers(px,py){const cs=[['#f6e27a','#e8b83a'],['#f28fb1','#c8587f'],['#ffffff','#c9d6e8'],['#b58cf0','#7a52c0']];
 for(let i=0;i<3;i++){const c=cs[(GR()*4)|0],fx=px+2+GR()*11|0,fy=py+2+GR()*11|0;g.fillStyle='#3f8a2e';g.fillRect(fx,fy+2,1,2);g.fillStyle=c[1];g.fillRect(fx-1,fy,3,2);g.fillStyle=c[0];g.fillRect(fx,fy-1,1,3);g.fillRect(fx-1,fy,3,1)}}
function waterT(px,py,c){const gr=g.createLinearGradient(px,py,px+T,py+T);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(px,py,T,T);spk(c[2],px,py,2,4,1)}
function skyT(px,py,H,dark){const k=py/(H*T);if(dark){g.fillStyle='#07050d';g.fillRect(px,py,T,T);if(GR()<.3){g.fillStyle='#8a6ad0';g.fillRect(px+GR()*15|0,py+GR()*15|0,1,1)}return}
 const gr=g.createLinearGradient(0,py,0,py+T);gr.addColorStop(0,`hsl(${210-k*30},${45-k*10}%,${62+k*16}%)`);gr.addColorStop(1,`hsl(${210-(k+.03)*30},${45-k*10}%,${62+(k+.03)*16}%)`);g.fillStyle=gr;g.fillRect(px,py,T,T)}
function clouds(px,py){for(let i=0;i<3;i++){const x=px+GR()*16,y=py+GR()*16,r=4+GR()*7;circ('rgba(210,222,240,.9)',x,y+2,r);circ('rgba(255,255,255,.95)',x-1,y,r*.85)}}
function cliffBelow(px,py,c){g.fillStyle=c[0];g.beginPath();g.moveTo(px,py);g.lineTo(px+T,py);for(let x=16;x>=0;x-=4)g.lineTo(px+x,py+8+GR()*7);g.closePath();g.fill();
 g.fillStyle=c[1];for(let i=0;i<3;i++)g.fillRect(px+GR()*13|0,py+2+GR()*6|0,3,2);g.fillStyle='#4f9a36';g.fillRect(px,py,T,2);
 if(GR()<.5){g.strokeStyle=c[2];g.lineWidth=1;g.beginPath();const x=px+3+GR()*10;g.moveTo(x,py+6);g.lineTo(x+GR()*4-2,py+14+GR()*6);g.stroke()}}

// ---------- île du village ----------
function buildHub(){
 GR=rng(424242);const W=56,H=40,map=new Array(W*H).fill(0);
 const rs=y=>40+Math.round(2*Math.sin(y/5));
 const S=(x,y,t)=>{if(x>=0&&y>=0&&x<W&&y<H)map[y*W+x]=t};const tA=(x,y)=>(x<0||y<0||x>=W||y>=H)?13:map[y*W+x];
 const inVil=(x,y)=>y<20&&x<rs(y)-1&&x>=2&&y>=2;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let t=0;const r=rs(y);
  if(x>=r&&x<=r+4)t=3;
  if(y<20&&x===r-1)t=12;
  if((y===20||y===21)&&x>=2&&x<r-1)t=7;
  if((y===10||y===11)&&x>=4&&x<r)t=4;
  if((y===10||y===11)&&x>=r&&x<=r+4)t=9;
  if((y===10||y===11)&&x>r+4&&x<W-2)t=6;
  if((x===14||x===15)&&y>=3&&y<H-2)t=(y===20||y===21)?11:4;
  if(x<2||y<2||x>=W-2||y>=H-2)t=13;
  map[y*W+x]=t;
 }
 for(let x=2;x<W-2;x++){if(GR()<.3&&tA(x,2)===0)S(x,2,13);if(GR()<.3&&tA(x,H-3)===0)S(x,H-3,13)}
 for(let y=2;y<H-2;y++){if(GR()<.3&&tA(2,y)===0)S(2,y,13);if(GR()<.3&&tA(W-3,y)===0)S(W-3,y,13)}
 for(let y=2;y<=6;y++)for(let x=19;x<=34;x++)S(x,y,14);S(26,6,15);S(27,6,15);
 for(let y=7;y<=9;y++){S(26,y,4);S(27,y,4)}
 const HOUSES=[[5,5,5,4],[18,13,4,4],[30,13,4,3]];
 HOUSES.forEach(([X,Y,w,h])=>{for(let y=Y;y<Y+h;y++)for(let x=X;x<X+w;x++)S(x,y,5)});
 S(7,9,4);for(let x=16;x<=20;x++)S(x,17,4);for(let y=12;y>=12;y--){};for(let y=16;y<=17;y++){S(31,y,4);S(32,y,4)}for(let x=16;x<=31;x++)S(x,17,4);
 [[4,9],[11,8],[4,13],[22,17],[6,17],[24,15]].forEach(([x,y])=>S(x,y,8));
 for(let y=20;y<H-3;y++)if(GR()<.35&&tA(rs(y)-1,y)===0)S(rs(y)-1,y,12);
 const free=(x,y)=>tA(x,y)===0;const objs=[];
 for(let i=0;i<190;i++){const x=3+GR()*(W-6)|0,y=3+GR()*(H-6)|0;
  if(free(x,y)&&!inVil(x,y)&&Math.abs(y-10.5)>2&&Math.abs(x-14.5)>2&&tA(x,y-1)!==7){S(x,y,2);{const n=['tree','tree','tree2'][(GR()*3)|0];objs.push({x:x*T+8,y:y*T+15,img:deco(n),n,tree:1})}}}
 for(let i=0;i<14;i++){const x=2+GR()*(W-4)|0,y=2+GR()*(H-4)|0;if(free(x,y)&&!inVil(x,y))S(x,y,8)}
 for(let i=0;i<80;i++){const x=3+GR()*24|0,y=3+GR()*16|0;if(free(x,y))S(x,y,1)}
 for(let i=0;i<60;i++){const x=GR()*W|0,y=GR()*H|0;if(free(x,y))S(x,y,1)}
 for(let i=0;i<180;i++){const x=GR()*W|0,y=GR()*H|0;if(free(x,y)&&!inVil(x,y))S(x,y,10)}

 const can=cnv(W*T,H*T);g=can.getContext('2d');
 const GC=['#5fac40','#62b043','#65b345'],GS=['#4c9634','#86cc58'];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const t=map[y*W+x],px=x*T,py=y*T;
  if(t===13){skyT(px,py,H);continue}
  grassT(px,py,GC,GS);
  if(t===1)flowers(px,py);
  if(t===10)for(let i=0;i<4;i++){const fx=px+1+GR()*13|0,fy=py+4+GR()*9|0;g.fillStyle='#3c7f2a';g.fillRect(fx,fy,1,4);g.fillRect(fx+2,fy+1,1,3);g.fillStyle='#8fd25e';g.fillRect(fx+1,fy-1,1,5)}
  if(t===4)cobble(px,py,'#8c7c5e',['#cdbf9c','#bfb08c','#d8cba8','#b3a37f'],'#e9dfc2','#7d6d51');
  if(t===6){g.fillStyle='#c9a15c';g.fillRect(px,py,T,T);spk('#b28a48',px,py,5,2,1);spk('#dcb878',px,py,4,1,1)}
  if(t===7){g.fillStyle='#3e2a1c';g.fillRect(px,py,T,T);for(let yy=0;yy<16;yy+=4)for(let xx=((yy/4)%2)?-4:0;xx<16;xx+=8){g.fillStyle=['#7a5236','#6a4630','#85603f','#5f402b'][(GR()*4)|0];g.fillRect(px+xx+1,py+yy+1,7,3);g.fillStyle='#9a6f4b';g.fillRect(px+xx+1,py+yy+1,7,1)}}
  if(t===11){g.fillStyle='#a8987c';g.fillRect(px,py,T,T);for(let s=0;s<16;s+=4){g.fillStyle='#cdbf9e';g.fillRect(px,py+s,T,1);g.fillStyle='#6f6250';g.fillRect(px,py+s+3,T,1)}}
  if(t===3)waterT(px,py,['#2b72d0','#1f5bb3','#3f8ae3']);
  if(t===9){g.fillStyle='#b8a888';g.fillRect(px,py,T,T);for(let s=0;s<16;s+=4){g.fillStyle='#cfc1a1';g.fillRect(px,py+s,T,2);g.fillStyle='#958668';g.fillRect(px+((s/4)%2?3:9),py+s,1,4)}}
  if(t===12){ell('rgba(0,0,0,.25)',px+9,py+13,8,3);ell('#5d544d',px+8,py+10,7.5,6);ell('#7f756c',px+7,py+8,6,4.5);ell('#a49a8f',px+5,py+6,2.5,1.6)}
  if(t===8){ell('rgba(0,0,0,.25)',px+9,py+14,8,3);circ('#2c6a2a',px+8,py+9,7);circ('#3f8a35',px+6,py+7,5);circ('#3f8a35',px+11,py+8,4);circ('#6cb84a',px+5,py+5,2);if(GR()<.6){g.fillStyle=GR()<.5?'#f28fb1':'#c49af2';g.fillRect(px+4,py+9,2,2);g.fillRect(px+10,py+6,2,2)}}
  if(t===2)ell('rgba(0,20,0,.28)',px+12,py+14,12,5);
 }
 const land=t=>t!==3&&t!==9&&t!==13;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const t=map[y*W+x],px=x*T,py=y*T;
  if(t===0||t===1||t===10){
   [[1,0,15,2,1,12],[-1,0,1,2,1,12],[0,1,2,15,12,1],[0,-1,2,1,12,1]].forEach(([dx,dy,ox,oy,ax,ay])=>{if(tA(x+dx,y+dy)===4)for(let i=0;i<3;i++)circ('#c79a52',px+ox+GR()*(ax-1),py+oy+GR()*(ay-1),1.5+GR()*1.5)})}
  if(t===7&&tA(x,y-1)!==7&&tA(x,y-1)!==11){g.fillStyle='#a57a52';g.fillRect(px,py,T,3);g.fillStyle='#4f9a36';g.fillRect(px,py-2,T,2)}
  if(t===7&&tA(x,y+1)!==7){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(px,py+16,T,4)}
  if(t===3){
   if(land(tA(x-1,y))){g.fillStyle='rgba(8,25,60,.45)';g.fillRect(px,py,4,T);g.fillStyle='rgba(225,243,255,.6)';for(let i=0;i<16;i+=3)g.fillRect(px+4+(GR()*2|0),py+i,1,2)}
   if(land(tA(x+1,y))){g.fillStyle='rgba(8,25,60,.35)';g.fillRect(px+13,py,3,T);g.fillStyle='rgba(225,243,255,.6)';for(let i=0;i<16;i+=3)g.fillRect(px+12-(GR()*2|0),py+i,1,2)}
   if(tA(x,y-1)===9){g.fillStyle='#9c8d74';g.fillRect(px,py,T,9);g.fillStyle='#7f715a';for(let s=0;s<9;s+=3)g.fillRect(px,py+s,T,1);g.fillStyle='#163a70';g.beginPath();g.ellipse(px+8,py+9,6,6,0,Math.PI,0);g.fill()}
  }
  if(t===9){if(tA(x,y-1)!==9){g.fillStyle='#5a3a22';g.fillRect(px,py-3,T,3);g.fillStyle='#4a2e1a';g.fillRect(px+1,py-7,3,7);g.fillRect(px+9,py-7,3,7)}if(tA(x,y+1)!==9){g.fillStyle='#5a3a22';g.fillRect(px,py+13,T,3)}}
  if(t===13){
   if(tA(x,y-1)===3){g.fillStyle='rgba(120,180,240,.9)';g.fillRect(px+1,py,14,T);g.fillStyle='#fff';for(let i=0;i<5;i++)g.fillRect(px+2+GR()*12|0,py+GR()*14|0,1,3)}
   else if(land(tA(x,y-1)))cliffBelow(px,py,['#6a4a30','#8a6a4a','#4a3020']);
   else if(GR()<.18)clouds(px,py);
   if(land(tA(x+1,y))&&tA(x+1,y)!==14){g.fillStyle='#5a3e28';g.fillRect(px+13,py,3,T)}
   if(land(tA(x-1,y))&&tA(x-1,y)!==14){g.fillStyle='#5a3e28';g.fillRect(px,py,3,T)}
  }
 }
 HOUSES.forEach(([X,Y,w,h],i)=>house(X,Y,w,h,['#2fa595','#c25454','#4a6fb0'][i],['#5b4a3e','#6a5040','#5a5048'][i]));
 castle();
 // banc + enseigne forge
 g.fillStyle='#7a5434';g.fillRect(17*T+2,9*T,22,3);g.fillRect(17*T+2,9*T+4,22,3);
 g.fillStyle='#3a2a20';g.fillRect(33*T+4,16*T-2,10,8);g.fillStyle='#e7b84c';g.fillRect(33*T+6,16*T,6,4);
 const lamps=spaced([[12,9],[17,12],[13,19],[20,19],[10,15],[34,9],[29,16]],4.5);
 lamps.forEach(([x,y])=>objs.push({x:x*T+8,y:y*T+14,img:deco('lamp'),n:'lamp',li:'rgba(255,210,120,',ly:-28}));
 // deux petites torches de part et d'autre de la porte du château
 [25.55,28.45].forEach(x=>objs.push({x:x*T,y:8.08*T,img:torch(),n:'torch',li:'rgba(255,170,80,',ly:-20}));
 const npcs=[
  {id:'orin',name:'Michel le Sage',x:9*T+8,y:12*T+12},
  {id:'lina',name:'Lina',x:17*T+8,y:18*T+12,role:'shop'},
  {id:'brann',name:'Maître Brann',x:23*T+8,y:8*T+12},
  {id:'king',name:'Roi Aymeric le Paisible',x:25*T+8,y:9*T+4},{id:'queen',name:'Reine Elya',x:29*T+8,y:9*T+4}];
 const COL={0:'#5aa83e',1:'#6cb84a',2:'#2d6a32',3:'#3d8fe0',4:'#e0cf9a',5:'#c25454',6:'#c9a15c',7:'#6b4a32',8:'#3f8a3f',9:'#c9b890',10:'#4f9a36',11:'#c9b890',12:'#8a7f76',13:null,14:'#9a9488',15:'#3a2a20'};
 return {lib:{x:32*T,y:16*T+8},forge:{x:20*T,y:17*T+8},houses:HOUSES.map((h,i)=>i===2?h.concat(['#4a5a7a','#b8b0a0',1]):i===1?h.concat(['#7a3a2a','#8a7a6a',2]):h.concat([['#2fa595','#c25454','#4a6fb0'][i],['#c8b8a0','#d0b898','#c0b4a4'][i]])),castle:1,kind:'hub',name:"Île d'Aube",W,H,map,can,sol:new Set([2,3,5,7,8,12,13,14,15]),objs,npcs,col:COL,
  start:{x:15*T,y:13*T+8},gate:{x:27*T,y:7*T},fx:'motes',tint:['rgba(255,214,150,.55)','rgba(110,150,255,.4)'],dark:0,liquid:{3:'water'},inVil,rs};
}
function house(X,Y,w,h,roof,wall){
 const x=X*T,y=Y*T,W=w*T,H=h*T,wy=y+H*.48|0;
 g.fillStyle='rgba(0,15,0,.3)';g.fillRect(x+8,y+H-3,W,9);
 g.fillStyle=wall;g.fillRect(x+2,wy,W-4,y+H-wy);
 for(let i=0;i<50;i++){g.fillStyle=GR()<.5?shade(wall,.12):shade(wall,-.15);g.fillRect(x+3+GR()*(W-10)|0,wy+GR()*(y+H-wy-3)|0,4,2)}
 g.fillStyle='#3a2a20';g.fillRect(x+5,wy,3,y+H-wy);g.fillRect(x+W-9,wy,3,y+H-wy);
 for(const px of [x+3,x+W-11])for(let j=0;j<5;j++){circ('#c2b296',px+3.5,wy+5+j*5,2.6);circ('#8f7d66',px+3.5,wy+5+j*5,1.2)}
 const dx=x+W/2-6|0,dy=y+H-17;
 g.fillStyle='#7a5434';g.fillRect(dx-12,y+H-4,36,4);
 g.fillStyle='#4a3020';g.fillRect(dx-2,dy-1,16,14);circ('#4a3020',dx+6,dy,8);g.fillStyle='#2c4a8a';g.fillRect(dx,dy,12,13);circ('#2c4a8a',dx+6,dy,6);
 g.fillStyle='#e7b84c';g.fillRect(dx+3,dy+5,2,2);g.fillRect(dx+7,dy+5,2,2);
 for(const lx of [dx-8,dx+16]){g.fillStyle='#2d2d35';g.fillRect(lx,dy,4,7);g.fillStyle='#ffe7a0';g.fillRect(lx+1,dy+1,2,5)}
 if(w>4){g.fillStyle='#3a2a20';g.fillRect(x+12,wy+6,10,8);g.fillStyle='#ffe7a0';g.fillRect(x+13,wy+7,8,6)}
 const ry=y-6,rb=wy+5,rd=shade(roof,-.45);
 g.fillStyle=rd;g.beginPath();g.moveTo(x-6,rb);g.lineTo(x+W+6,rb);g.lineTo(x+W-4,ry);g.lineTo(x+4,ry);g.fill();
 for(let yy=ry+2,row=0;yy<rb-2;yy+=4,row++){const k=(yy-ry)/(rb-ry),l=x+4-10*k,r=x+W-4+10*k;
  for(let xx=l+(row%2?3:0);xx<r-4;xx+=6){g.fillStyle=GR()<.5?roof:shade(roof,-.12);g.fillRect(xx|0,yy,5,4);g.fillStyle=shade(roof,.3);g.fillRect(xx|0,yy,5,1);g.fillStyle=rd;g.fillRect(xx|0,yy+3,5,1)}}
 g.fillStyle=shade(rd,-.2);g.fillRect(x-6,rb,W+12,2);g.fillStyle=rd;g.fillRect(x+4,ry-1,W-8,3);
}
function castle(){
 const X0=17*T,X1=37*T,yT=3*T,yB=7*T;
 const brick=(x0,y0,w,h,cols,mort)=>{g.fillStyle=mort;g.fillRect(x0,y0,w,h);for(let yy=y0;yy<y0+h;yy+=5)for(let xx=x0+((yy/5|0)%2?-5:0);xx<x0+w;xx+=10){g.fillStyle=cols[(GR()*cols.length)|0];g.fillRect(Math.max(x0,xx+1),yy+1,Math.min(9,x0+w-xx-1),4);g.fillStyle='#ffffff18';g.fillRect(Math.max(x0,xx+1),yy+1,Math.min(9,x0+w-xx-1),1)}};
 const SC=['#8a8478','#7d776c','#968f82','#736d63'];
 // donjon central
 brick(24*T,0,6*T,yT+8,SC,'#55504a');
 for(let i=0;i<4;i++){g.fillStyle='#2a2420';g.fillRect(24*T+10+i*22,6,6,10);g.fillStyle='#f2c14e';g.fillRect(24*T+11+i*22,9,4,6);g.fillStyle='#2a2420';g.fillRect(24*T+10+i*22,24,6,10);g.fillStyle='#f2c14e';g.fillRect(24*T+11+i*22,27,4,6)}
 // tours latérales
 [[X0-6,'L'],[X1-30,'R']].forEach(([tx])=>{brick(tx,T,36,yB-T,SC,'#55504a');g.fillStyle='rgba(0,0,0,.18)';g.fillRect(tx+26,T,10,yB-T);
  for(let i=0;i<4;i++){g.fillStyle='#55504a';g.fillRect(tx+i*9,T-5,6,5)}g.fillStyle='#3d4a66';g.beginPath();g.moveTo(tx-3,T-4);g.lineTo(tx+18,-14);g.lineTo(tx+39,T-4);g.fill();
  g.fillStyle='#2a2420';g.fillRect(tx+15,T+14,6,10);g.fillStyle='#f2c14e';g.fillRect(tx+16,T+17,4,6)});
 // rempart
 brick(X0,yT,X1-X0,yB-yT,SC,'#55504a');
 for(let x=X0;x<X1;x+=10){g.fillStyle='#8a8478';g.fillRect(x,yT-6,6,6);g.fillStyle='#a8a296';g.fillRect(x,yT-6,6,1)}
 g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X0,yB-6,X1-X0,6);
 for(let i=0;i<14;i++){g.fillStyle='#4f8a3a';g.fillRect(X0+GR()*(X1-X0)|0,yT+GR()*(yB-yT)|0,3+GR()*4|0,2)}
 [X0+30,X0+60,X1-60,X1-90].forEach(x=>{g.fillStyle='#2a2420';g.fillRect(x,yT+14,6,10);g.fillStyle='#f2c14e';g.fillRect(x+1,yT+17,4,6)});
 // porte
 const gx=26*T,gy=yB;
 g.fillStyle='#bfb6a2';g.fillRect(gx-4,gy-34,40,34);circ('#bfb6a2',gx+16,gy-30,20);
 g.fillStyle='#120c0a';g.fillRect(gx+2,gy-26,28,26);circ('#120c0a',gx+16,gy-26,14);
 g.fillStyle='#4a4038';for(let i=0;i<7;i++)g.fillRect(gx+4+i*4,gy-38,2,38);for(let j=0;j<5;j++)g.fillRect(gx+2,gy-34+j*7,28,2);
 // bannières
 [gx-16,gx+40].forEach(bx=>{g.fillStyle='#2a3f8f';g.fillRect(bx,yT+4,10,26);g.beginPath();g.moveTo(bx,yT+30);g.lineTo(bx+5,yT+25);g.lineTo(bx+10,yT+30);g.fillStyle='#2a3f8f';g.fill();g.fillStyle='#f2c14e';g.fillRect(bx+3,yT+10,4,8);g.fillRect(bx+1,yT+13,8,2)});
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(X0,yB,X1-X0,6);
}

// ---------- biomes de la tour ----------
const BIO=[
 {n:'Forêt enchantée',sfx:'sylvestre',mat:'bois',gr:['#5fac40','#62b043','#66b445'],sp:['#4c9634','#86cc58'],det:'flowers',pa:{k:'dirt',c:['#c9a15c','#b28a48','#dcb878']},edge:{k:'foliage',c:['#1f5a2c','#2f7d3a','#4aa547']},
  hz:{k:'solid',t:'water',c:['#2b72d0','#1f5bb3','#73b5ec']},hzN:3,deco:[['tree',5],['tree2',3],['bush',5],['rock',1]],fx:'motes',tint:['rgba(255,214,150,.55)','rgba(110,150,255,.4)'],dark:0,pal:['#4fc7a3','#2e8f75'],types:['slime','bat','golem'],guard:['golem','Gardien Sylvestre'],edgeDeco:'tree'},
 {n:'Désert des Mirages',sfx:'des sables',mat:'sable',gr:['#e3c27e','#dcba74','#e8c986'],sp:['#c9a15c','#f2dca0'],det:'ripples',pa:{k:'dirt',c:['#c79a52','#b0874a','#d8b070']},edge:{k:'rock',c:['#a0703f','#7a5230','#c08a52']},
  hz:{k:'slow',t:'quicksand',c:['#b89a5e','#a38652','#cdb070']},hzN:4,deco:[['cactus',4],['palm',2],['rockD',3],['skull',2]],fx:'sand',tint:['rgba(255,200,120,.6)','rgba(255,160,90,.35)'],dark:0,pal:['#e0a040','#a06a20'],types:['knight','golem','mage'],guard:['golem','Colosse des Sables']},
 {n:'Montagne de Glace',sfx:'de givre',mat:'givre',gr:['#e8f0f8','#dfe9f4','#f2f6fb'],sp:['#c4d6e8','#ffffff'],det:'snow',pa:{k:'dirt',c:['#c9d8e6','#b4c6d8','#d8e4f0']},edge:{k:'rock',c:['#7e94ad','#5e7590','#a8bcd0'],snow:1},
  hz:{k:'ice',t:'ice',c:['#a9d4f0','#8cc0e6','#e6f6ff']},hzN:5,deco:[['pine',5],['crystal',2],['rockS',2]],fx:'snow',tint:['rgba(200,225,255,.5)','rgba(150,170,255,.4)'],dark:0,pal:['#9fd4ff','#4a8fd0'],types:['golem','bat','knight'],guard:['golem','Yéti Ancestral'],edgeDeco:'pine'},
 {n:"Grande Cité d'Aurelia",city:1,sfx:"d'Aurelia",mat:'fer',gr:['#a8a090','#a09888','#b0a898'],sp:['#8a8274','#c0b8a8'],det:'none',pa:{k:'cobble',c:['#cdbf9c','#bfb08c','#d8cba8','#b3a37f'],b:'#8c7c5e'},edge:{k:'wall',c:['#8a6a4a','#6a4a30','#a5825e']},
  hz:{k:'solid',t:'water',c:['#2b72d0','#1f5bb3','#73b5ec']},hzN:0,deco:[],fx:'motes',tint:['rgba(255,220,170,.5)','rgba(120,140,255,.35)'],dark:0,pal:['#c9a24a','#8a6a24'],types:['knight','mage','knight'],guard:['knight','Capitaine de la Garde']},
 {n:'Marais Brumeux',sfx:'des brumes',mat:'mousse',gr:['#5a6e3e','#52663a','#627644'],sp:['#45572e','#7a8c50'],det:'reeds',pa:{k:'dirt',c:['#6e5a3a','#5a4a30','#806a48']},edge:{k:'foliage',c:['#22331c','#33482a','#4a6038']},
  hz:{k:'slow',t:'bog',c:['#3e5a3a','#324c30','#6f8f5a']},hzN:6,deco:[['dead',3],['treeD',3],['reed',3],['mush',2]],fx:'fog',tint:['rgba(160,200,140,.45)','rgba(60,80,90,.5)'],dark:.2,pal:['#7a9a3a','#4a6a20'],types:['slime','mage','bat'],guard:['slime','Hydre des Brumes'],edgeDeco:'treeD'},
 {n:'Volcan Écarlate',sfx:'du volcan',mat:'obsi',gr:['#4a3c3a','#433534','#52433f'],sp:['#2e2424','#6a5450'],det:'cracks',pa:{k:'dirt',c:['#6a5a52','#5a4a44','#7a6860']},edge:{k:'rock',c:['#2a2020','#1a1414','#3e302c']},
  hz:{k:'lava',t:'lava',c:['#ff6a1f','#e0400f','#ffd34a']},hzN:5,deco:[['rockV',3],['deadC',2],['crystalR',2]],fx:'embers',tint:['rgba(255,140,80,.55)','rgba(120,20,20,.45)'],dark:.15,pal:['#e0502a','#8a2410'],types:['golem','knight','bat'],guard:['golem','Seigneur de Magma']},
 {n:'Ruines Englouties',sfx:'des abysses',mat:'perle',gr:['#d8cfa8','#cfc59e','#e0d8b2'],sp:['#bfb38a','#efe8c8'],det:'shells',pa:{k:'dirt',c:['#a8a490','#989480','#b8b4a0']},edge:{k:'deep',c:['#1f6fa0','#185a86','#4aa0d0']},
  hz:{k:'slow',t:'shallow',c:['#4ab0c8','#3a98b4','#a8e8f0']},hzN:6,deco:[['coral',3],['coral2',2],['column',3],['rockR',2],['weed',2]],fx:'bubbles',tint:['rgba(140,230,255,.5)','rgba(40,90,180,.45)'],dark:0,pal:['#3ac0b0','#1a7a70'],types:['slime','mage','knight'],guard:['slime','Kraken des Ruines']},
 {n:'Cité Céleste',sfx:'céleste',mat:'plume',gr:['#f4f1ea','#ece8de','#faf8f2'],sp:['#dcd6c8','#ffffff'],det:'marble',pa:{k:'cobble',c:['#f2e0a8','#e8d090','#f8eac0'],b:'#c0a050'},edge:{k:'void',c:[]},
  hz:{k:'solid',t:'void',c:[]},hzN:4,deco:[['columnG',3],['cloud',3],['statueG',1]],fx:'clouds',tint:['rgba(255,240,200,.55)','rgba(170,200,255,.4)'],dark:0,pal:['#f2e0a8','#c0a050'],types:['bat','mage','knight'],guard:['knight','Archange de Bronze']},
 {n:'Royaume des Ombres',sfx:'des ombres',mat:'ombre',gr:['#2e2838','#28233a','#342e40'],sp:['#1c1826','#4a4060'],det:'runes',pa:{k:'dirt',c:['#3e3650','#342e44','#4a4260']},edge:{k:'void',c:[],dark:1},
  hz:{k:'solid',t:'abyss',c:[]},hzN:4,deco:[['crystalP',3],['deadS',2],['tomb',2]],fx:'wisps',tint:['rgba(160,120,255,.4)','rgba(20,0,40,.5)'],dark:.62,pal:['#8a4ad0','#4a1a80'],types:['mage','bat','knight'],guard:['mage','Prince des Ténèbres']},
 {n:'Jardins du Sommet',sfx:'royal',mat:'orr',gr:['#6cba50','#66b44a','#72c056'],sp:['#4f9a36','#9ad870'],det:'flowers',pa:{k:'cobble',c:['#e8e2d4','#d8d0c0','#f2ece0'],b:'#a8a090'},edge:{k:'hedge',c:['#2c6a2a','#3f8a35','#6cb84a']},
  hz:{k:'solid',t:'water',c:['#5ab0e0','#4090c8','#c0e8ff']},hzN:3,deco:[['columnM',3],['hedge',3],['statue',2],['treeS',2]],fx:'petals',tint:['rgba(255,220,180,.5)','rgba(150,170,255,.35)'],dark:0,pal:['#f2c14e','#a07a20'],types:['knight','mage','golem'],guard:['knight','Roi de la Tour']}
];
const bioOf=f=>BIO[Math.min(9,Math.floor((f-1)/10))];

function buildTower(f,seed){
 const B=bioOf(f);GR=rng(seed+f*7919);
 const city=!!B.city,W=city?44:46,H=city?34:36,map=new Array(W*H).fill(0),dy=city?(H>>1)-13:0;
 const S=(x,y,t)=>{if(x>=0&&y>=0&&x<W&&y<H)map[y*W+x]=t};const tA=(x,y)=>(x<0||y<0||x>=W||y>=H)?4:map[y*W+x];
 const cx0=W>>1,start={x:cx0*T,y:(H-4)*T+8},portal={x:cx0*T,y:3*T+8},arena={x:cx0*T,y:(H/2-1)*T};
 const prot=new Uint8Array(W*H),P=(x,y)=>{if(x>=0&&y>=0&&x<W&&y<H)prot[y*W+x]=1};
 const objs=[],npcs=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<2||y<2||x>=W-2||y>=H-2)S(x,y,4);
 if(city){
  for(let y=2;y<H-2;y++){S(cx0-1,y,2);S(cx0,y,2)}
  for(let x=2;x<W-2;x++){S(x,12+dy,2);S(x,13+dy,2)}
  for(let y=8+dy;y<=17+dy;y++)for(let x=cx0-6;x<=cx0+5;x++)S(x,y,6);
  S(cx0-1,9+dy,8);S(cx0,9+dy,8);S(cx0-1,10+dy,8);S(cx0,10+dy,8);
  for(let y=1;y<=4;y++)for(let x=cx0-2;x<=cx0+1;x++)P(x,y);for(let y=H-5;y<H-1;y++)for(let x=cx0-2;x<=cx0+1;x++)P(x,y);
  const blds=[];
  for(let i=0;i<500;i++){const w=3+GR()*3|0,h=2+GR()*2|0,x=2+GR()*(W-4-w)|0,y=3+GR()*(H-5-h)|0;let ok=true;
   for(let yy=y-1;yy<=y+h&&ok;yy++)for(let xx=x-1;xx<=x+w&&ok;xx++){const t=tA(xx,yy);if((xx>=x&&xx<x+w&&yy>=y&&yy<y+h)&&(t!==0||prot[yy*W+xx]))ok=false;if(t===7||t===2||t===6||t===8)ok=false}
   if(ok){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)S(xx,yy,7);blds.push([x,y,w,h])}}
  const stalls=[['stallR',cx0-5,15+dy],['stallB',cx0+4,15+dy],['stallG',cx0-5,9+dy],['barrel',cx0+4,9+dy],['barrel',cx0+5,10+dy]];
  stalls.forEach(([n,x,y])=>{S(x,y,5);objs.push({x:x*T+8,y:y*T+15,img:deco(n),n})});
  spaced([[cx0-2,5],[cx0+1,5],[cx0-2,H-6],[cx0+1,H-6],[cx0-11,11+dy],[cx0-7,11+dy],[cx0+6,11+dy],[cx0+10,11+dy],[cx0-11,14+dy],[cx0+10,14+dy],[cx0-7,8+dy],[cx0+6,17+dy],[5,11+dy],[W-6,14+dy]],4.5).forEach(([x,y])=>{if(tA(x,y)!==7)objs.push({x:x*T+8,y:y*T+14,img:deco('lamp'),n:'lamp',li:'rgba(255,210,120,',ly:-28})});
  for(let i=0;i<6;i++){const k=['c1','c2','c3','c4'][i%4];const p=i<3?{x:(cx0-4+i*3)*T+8,y:(i%2?16:8)*T+12+dy*T}:{x:(4+GR()*(W-8)|0)*T+8,y:(i%2?12:13)*T+12+dy*T};
   npcs.push({id:k,name:['Citadin','Marchande','Garde','Passant'][i%4],x:p.x,y:p.y,wander:1,home:{x:p.x,y:p.y},line:i})}
  npcs.push({id:'pip',name:'Pip le colporteur',x:(cx0+3)*T+8,y:(14+dy)*T+12,role:'shop'});
  map.blds=blds;
 }else{
  // l'entrée du donjon change de place à chaque étage : il faut la chercher
  const ex=GR()<.5?6+(GR()*(cx0-10)|0):cx0+4+(GR()*(W-cx0-10)|0);portal.x=ex*T;
  let x=cx0;
  for(let y=H-3;y>=2;y--){for(let dx=-1;dx<=1;dx++){S(x+dx,y,2);P(x+dx,y)}if(y<H-4&&y>4){const r=GR(),pull=y<H*.6?.55:.15;if(r<pull)x+=Math.sign(ex-x);else{const r2=GR();x+=r2<.35?-1:r2<.7?1:0}x=Math.max(5,Math.min(W-6,x))}}
  {const y=5,a=Math.min(x,ex),b=Math.max(x,ex);for(let xx=a-1;xx<=b+1;xx++)for(let dy2=-1;dy2<=1;dy2++){S(xx,y+dy2,2);P(xx,y+dy2)}}
  for(let y=2;y<=5;y++)for(let dx=-2;dx<=1;dx++){S(ex+dx,y,2);P(ex+dx,y)}
  for(let y=H-5;y<H-2;y++)for(let dx=-2;dx<=1;dx++){S(cx0+dx,y,2);P(cx0+dx,y)}
  const ay=H/2-1|0;for(let y=ay-5;y<=ay+5;y++)for(let xx=cx0-6;xx<=cx0+6;xx++)if(Math.hypot(xx-cx0,(y-ay)*1.1)<5.2)P(xx,y);
  for(let y=2;y<H-2;y++)for(let xx=2;xx<W-2;xx++)if(map[y*W+xx]===0&&GR()<.14)map[y*W+xx]=1;
  // eau : de vraies mares et de vrais lacs aux bords arrondis, avec des roseaux sur la rive
  if(B.hz.t==='water'&&B.hzN){const nL=Math.max(1,Math.round(B.hzN*.7));for(let i=0;i<nL;i++){let hx=0,hy=0,ok=false;for(let tr=0;tr<30&&!ok;tr++){hx=6+GR()*(W-12);hy=7+GR()*(H-14);ok=!prot[(hy|0)*W+(hx|0)]&&Math.abs(hx-cx0)>4}if(!ok)continue;
    const big=GR()<.5,rx=big?3.6+GR()*2.2:2.2+GR()*1.2,ry=rx*(.62+GR()*.2),a1=GR()*6,a2=GR()*6;
    for(let y=Math.floor(hy-ry-1);y<=hy+ry+1;y++)for(let xx=Math.floor(hx-rx-1);xx<=hx+rx+1;xx++){if(xx<3||y<3||xx>W-4||y>H-4)continue;const dx=(xx+.5-hx)/rx,dy=(y+.5-hy)/ry,th=Math.atan2(dy,dx),rr=1+.16*Math.sin(2*th+a1)+.09*Math.sin(3*th+a2);if(dx*dx+dy*dy<=rr*rr&&!prot[y*W+xx]&&tA(xx,y)!==4)S(xx,y,3)}}
   for(let y=3;y<H-3;y++)for(let xx=3;xx<W-3;xx++){if(tA(xx,y)!==0&&tA(xx,y)!==1)continue;if(prot[y*W+xx])continue;const nw=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>tA(xx+a,y+b)===3);if(nw&&GR()<.3)objs.push({x:xx*T+4+GR()*8,y:y*T+15,img:deco('reed'),n:'reed',ly:-8})}}
  else for(let i=0;i<B.hzN*2;i++){const hx=4+GR()*(W-8),hy=5+GR()*(H-10),rx=1.4+GR()*2.4,ry=1.2+GR()*1.8;
   for(let y=Math.floor(hy-ry);y<=hy+ry;y++)for(let xx=Math.floor(hx-rx);xx<=hx+rx;xx++){if(((xx-hx)/rx)**2+((y-hy)/ry)**2<=1&&!prot[y*W+xx]&&tA(xx,y)!==4)S(xx,y,3)}}
  const tot=B.deco.reduce((a,b)=>a+b[1],0);
  const occ=new Set();
  for(let i=0;i<170;i++){const tx=3+GR()*(W-6)|0,ty=3+GR()*(H-6)|0;const t=tA(tx,ty);if((t!==0&&t!==1)||prot[ty*W+tx]||occ.has(ty*W+tx))continue;occ.add(ty*W+tx);
   let r=GR()*tot,name=B.deco[0][0];for(const [n,w] of B.deco){if((r-=w)<0){name=n;break}}
   const d=DECO[name];if(d.so)S(tx,ty,5);objs.push({x:tx*T+8,y:ty*T+15,img:deco(name),n:name,li:d.li,ly:-12})}
  if(B.edgeDeco)for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++)if(map[y*W+xx]===4&&GR()<.55&&(xx<3||xx>W-4||y<3||y>H-4))objs.push({x:xx*T+8,y:y*T+15,img:deco(B.edgeDeco),n:B.edgeDeco,edge:1});
 }
 // ---- rendu ----
 const can=cnv(W*T,H*T);g=can.getContext('2d');
 const ground=(px,py)=>{grassT(px,py,B.gr,B.sp)};
 for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){
  const t=map[y*W+xx],px=xx*T,py=y*T;
  if(t===4){edgeT(B,px,py,H);continue}
  ground(px,py);
  if(t===1)detail(B,px,py);
  if(t===2||t===6){if(B.pa.k==='cobble'||t===6)cobble(px,py,t===6?shade(B.pa.b||'#8c7c5e',.1):(B.pa.b||'#8c7c5e'),B.pa.c,shade(B.pa.c[0],.3),shade(B.pa.c[0],-.35));else{g.fillStyle=B.pa.c[0];g.fillRect(px,py,T,T);spk(B.pa.c[1],px,py,5,2,1);spk(B.pa.c[2],px,py,4,1,1)}}
  if(t===3)hazT(B,px,py,H);
  if(t===8){cobble(px,py,'#8c7c5e',B.pa.c,'#fff','#666')}
  if(city&&t===0)cobble(px,py,'#6a6254',['#8a8274','#7e7668','#948c7e'],'#aaa290','#5a5244');
 }
 for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const t=map[y*W+xx],px=xx*T,py=y*T;
  if(t===4&&tA(xx,y+1)!==4&&B.edge.k!=='void'&&B.edge.k!=='deep'){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(px,py+16,T,5)}
  if(t===3&&B.hz.k==='solid'&&B.hz.t==='water'){if(tA(xx,y-1)!==3){g.fillStyle='rgba(225,243,255,.55)';g.fillRect(px,py,T,1);g.fillStyle='rgba(8,25,60,.4)';g.fillRect(px,py+1,T,3)}}
  if(t===2&&!city&&B.pa.k==='dirt')[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const n=tA(xx+dx,y+dy);if(n===0||n===1)for(let i=0;i<2;i++)circ(shade(B.pa.c[0],-.08),px+8+dx*7+(dy?GR()*10-5:0),py+8+dy*7+(dx?GR()*10-5:0),1.5+GR())})}
 if(city){map.blds.forEach(([X,Y,w,h])=>house(X,Y,w,h,['#a33f3f','#2fa595','#3d5a8a','#8a5a2a','#7a4a8a'][(GR()*5)|0],['#d8c8a8','#c8a888','#b8a890','#a89070'][(GR()*4)|0]));
  const fx=(cx0-1)*T,fy=9*T;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(fx+2,fy+28,30,5);circ('#b8b0a0',fx+16,fy+16,15);circ('#8a8274',fx+16,fy+16,13);circ('#3a90e0',fx+16,fy+16,11);circ('#b8b0a0',fx+16,fy+14,4);circ('#d8d0c0',fx+16,fy+9,2.5)}
 const COL={0:city?'#6a6254':B.gr[0],1:B.gr[1],2:B.pa.c[0],3:B.hz.c[0]||'#000',4:B.edge.k==='void'?null:(B.edge.c[0]||'#222'),5:shade(B.gr[0],-.3),6:B.pa.c[1],7:'#a33f3f',8:'#3a90e0'};
 const sol=new Set([4,5,7,8]);if(B.hz.k==='solid')sol.add(3);
 const lq={};if(['water','bog','shallow','lava','quicksand'].includes(B.hz.t))lq[3]=B.hz.t;if(B.edge.k==='deep')lq[4]='deep';
 drawField(start,portal);
 const houses=city?map.blds.map((b,i)=>b.concat([['#a33f3f','#2fa595','#3d5a8a','#8a5a2a','#7a4a8a'][i%5],['#d8c8a8','#c8a888','#e0d0b8','#b8a890'][i%4]])):[];
 return {houses,kind:'field',f,B,name:B.n,W,H,map,can,sol,objs,npcs,col:COL,start,portal,arena,fx:B.fx,tint:B.tint,dark:B.dark,liquid:lq,city}
}
function edgeT(B,px,py,H){const c=B.edge.c;
 switch(B.edge.k){
 case'foliage':g.fillStyle=c[0];g.fillRect(px,py,T,T);for(let i=0;i<5;i++)circ(c[1],px+GR()*16,py+GR()*16,3+GR()*3);for(let i=0;i<3;i++)circ(c[2],px+GR()*16,py+GR()*12,1.5+GR()*1.5);break;
 case'rock':g.fillStyle=c[1];g.fillRect(px,py,T,T);for(let i=0;i<3;i++){const x=px+GR()*14,y=py+GR()*14;ell(c[0],x+1,y+2,5,4);ell(c[2],x,y,4,3)}if(B.edge.snow){g.fillStyle='#f4f8ff';for(let i=0;i<3;i++)g.fillRect(px+GR()*12|0,py+GR()*14|0,5,2)}break;
 case'wall':g.fillStyle='#3e2a1c';g.fillRect(px,py,T,T);for(let yy=0;yy<16;yy+=4)for(let xx=((yy/4)%2)?-4:0;xx<16;xx+=8){g.fillStyle=c[(GR()*3)|0];g.fillRect(px+xx+1,py+yy+1,7,3)}if(GR()<.2){g.fillStyle='#2a1e14';g.fillRect(px+5,py+4,6,8);g.fillStyle='#ffe7a0';g.fillRect(px+6,py+5,4,6)}break;
 case'deep':waterT(px,py,['#1f6fa0','#185a86','#4aa0d0']);break;
 case'hedge':g.fillStyle=c[0];g.fillRect(px,py,T,T);for(let i=0;i<4;i++)circ(c[1],px+GR()*16,py+GR()*16,3+GR()*2);g.fillStyle=c[2];g.fillRect(px+GR()*12|0,py+2,3,1);break;
 case'void':skyT(px,py,H,B.edge.dark);if(!B.edge.dark&&GR()<.25)clouds(px,py);break;
 }}
function detail(B,px,py){
 switch(B.det){
 case'flowers':flowers(px,py);break;
 case'ripples':g.fillStyle=shade(B.gr[0],-.12);for(let i=0;i<3;i++){const y=py+2+i*5+(GR()*2|0);g.fillRect(px+GR()*4|0,y,9,1)}break;
 case'snow':g.fillStyle='#fff';for(let i=0;i<4;i++)g.fillRect(px+GR()*15|0,py+GR()*15|0,1,1);g.fillStyle='#c4d6e8';g.fillRect(px+GR()*10|0,py+GR()*12|0,5,1);break;
 case'reeds':for(let i=0;i<4;i++){const fx=px+1+GR()*13|0,fy=py+5+GR()*8|0;g.fillStyle='#3a4a24';g.fillRect(fx,fy,1,5);g.fillStyle='#7a8c50';g.fillRect(fx+1,fy-1,1,5)}break;
 case'cracks':g.strokeStyle='#1e1616';g.lineWidth=1;g.beginPath();g.moveTo(px+2,py+3+GR()*8);g.lineTo(px+8,py+8);g.lineTo(px+14,py+5+GR()*8);g.stroke();if(GR()<.4){g.fillStyle='#ff7a2a';g.fillRect(px+8,py+8,1,1)}break;
 case'shells':['#fff','#f2b0c0','#f8e0b0'].forEach(c=>{g.fillStyle=c;g.fillRect(px+GR()*14|0,py+GR()*14|0,2,1)});break;
 case'marble':g.fillStyle='rgba(0,0,0,.08)';g.fillRect(px,py+15,T,1);g.fillRect(px+15,py,1,T);g.fillStyle='#e7c86a';g.fillRect(px+7,py+7,2,2);break;
 case'runes':g.fillStyle='#6a4ab0';const x=px+4+GR()*6|0,y=py+4+GR()*6|0;g.fillRect(x,y,4,1);g.fillRect(x+1,y,1,4);g.fillRect(x+3,y+2,1,2);break;
 }}
function hazT(B,px,py,H){const c=B.hz.c;
 switch(B.hz.t){
 case'water':waterT(px,py,c);break;
 case'quicksand':g.fillStyle=c[0];g.fillRect(px,py,T,T);g.strokeStyle=c[1];g.lineWidth=1;g.beginPath();g.arc(px+8,py+8,3+GR()*3,0,5);g.stroke();break;
 case'ice':g.fillStyle=c[0];g.fillRect(px,py,T,T);g.fillStyle=c[2];g.fillRect(px+2,py+10,6,1);g.fillRect(px+5,py+7,6,1);g.fillRect(px+9,py+3,4,1);break;
 case'bog':waterT(px,py,c);if(GR()<.3){circ('#4a7a3a',px+5+GR()*6,py+5+GR()*6,2.5);g.fillStyle='#f28fb1';g.fillRect(px+7,py+7,1,1)}break;
 case'lava':{const gr=g.createLinearGradient(px,py,px+T,py+T);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(px,py,T,T);if(GR()<.5)ell('#5a1a0a',px+3+GR()*10,py+3+GR()*10,3,2);g.fillStyle=c[2];g.fillRect(px+GR()*12|0,py+GR()*12|0,3,1);break}
 case'shallow':waterT(px,py,c);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(px+GR()*10|0,py+GR()*14|0,5,1);break;
 case'void':skyT(px,py,H);if(GR()<.3)clouds(px,py);break;
 case'abyss':skyT(px,py,H,1);break;
 }}

function drawField(st,pt){
 // arche de retour vers la ville (en bas)
 const ax=st.x-16,ay=st.y+18;g.fillStyle='#8a8478';g.fillRect(ax-4,ay-30,6,30);g.fillRect(ax+30,ay-30,6,30);g.fillStyle='#a8a296';g.fillRect(ax-6,ay-34,44,6);g.fillStyle='#c9a24a';g.fillRect(ax+12,ay-33,8,4);
 // entrée du donjon (en haut)
 const x=pt.x,y=pt.y+6;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-24,y,48,6);
 g.fillStyle='#5a5248';g.beginPath();g.moveTo(x-26,y+2);g.lineTo(x-20,y-30);g.lineTo(x,y-40);g.lineTo(x+20,y-30);g.lineTo(x+26,y+2);g.fill();
 g.fillStyle='#7a7468';g.beginPath();g.moveTo(x-22,y);g.lineTo(x-17,y-27);g.lineTo(x,y-36);g.lineTo(x+17,y-27);g.lineTo(x+22,y);g.fill();
 g.fillStyle='#0c0808';g.beginPath();g.moveTo(x-12,y+1);g.lineTo(x-12,y-14);g.quadraticCurveTo(x,y-28,x+12,y-14);g.lineTo(x+12,y+1);g.fill();
 g.fillStyle='#c8322f';g.fillRect(x-3,y-34,6,4);g.fillStyle='#a8a296';for(let i=0;i<4;i++){g.fillRect(x-22+i*2,y-6-i*7,4,3);g.fillRect(x+18-i*2,y-6-i*7,4,3)}}
