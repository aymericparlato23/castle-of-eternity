'use strict';
// ===== lieux d'un étage : ville-camp, terres, donjon, salle du gardien =====
const DUNC=[['#7a7468','#6a645a','#8a8478'],['#b8946a','#a8845a','#c8a47a'],['#8aa0b8','#7890a8','#a0b8cc'],['#7a7a80','#6a6a72','#8a8a92'],['#5a6a4a','#4a5a3c','#6a7a5a'],['#4a3a36','#3a2c28','#5a4a44'],['#6a8a84','#5a7a74','#7a9a94'],['#d8d0c0','#c8c0b0','#e8e0d0'],['#3a3448','#2e2a3a','#4a4458'],['#c8c0b0','#b8b0a0','#d8d0c0']];
const dunCol=f=>DUNC[Math.min(9,(f-1)/10|0)];
function slab(px,py,c){g.fillStyle=c[1];g.fillRect(px,py,T,T);g.fillStyle=c[0];g.fillRect(px+1,py+1,7,7);g.fillRect(px+8,py+8,7,7);g.fillStyle=c[2];g.fillRect(px+1,py+1,7,1);g.fillRect(px+8,py+8,7,1);g.fillStyle=shade(c[1],-.35);g.fillRect(px,py,T,1);g.fillRect(px,py,1,T);if(GR()<.2){g.fillStyle=shade(c[1],-.25);g.fillRect(px+3+GR()*8|0,py+3+GR()*8|0,3,1)}}
function bricks(px,py,c,dk){g.fillStyle=shade(c[1],-.55);g.fillRect(px,py,T,T);for(let yy=0;yy<16;yy+=4)for(let xx=((yy/4)%2)?-4:0;xx<16;xx+=8){g.fillStyle=shade(c[(GR()*3)|0],dk?-.35:-.1);g.fillRect(px+xx+1,py+yy+1,7,3);g.fillStyle=shade(c[2],dk?-.2:.1);g.fillRect(px+xx+1,py+yy+1,7,1)}}
// ---------- ville-camp ----------
function buildTown(f,seed){
 const B=bioOf(f);GR=rng(seed+f*131);const W=30,H=24,map=new Array(W*H).fill(0),cx0=15;
 const S=(x,y,t)=>{if(x>=0&&y>=0&&x<W&&y<H)map[y*W+x]=t};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<2||y<2||x>=W-2||y>=H-2)S(x,y,4);
 for(let y=2;y<H-2;y++){S(cx0-1,y,2);S(cx0,y,2)}for(let x=2;x<W-2;x++){S(x,12,2);S(x,13,2)}
 for(let y=9;y<=16;y++)for(let x=cx0-4;x<=cx0+3;x++)S(x,y,6);
 S(cx0-1,1,15);S(cx0,1,15);
 const HS=[[3,3,5,4],[21,3,5,4],[3,16,5,4],[21,16,5,4]];HS.forEach(([X,Y,w,h])=>{for(let y=Y;y<Y+h;y++)for(let x=X;x<X+w;x++)S(x,y,7)});
 const objs=[],npcs=[];
 const can=cnv(W*T,H*T);g=can.getContext('2d');const dc=dunCol(f);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=map[y*W+x],px=x*T,py=y*T;
  if(t===4){bricks(px,py,dc);continue}grassT(px,py,B.gr,B.sp);if(GR()<.12)detail(B,px,py);
  if(t===2||t===6||t===15)cobble(px,py,t===6?shade(B.pa.b||'#8c7c5e',.1):'#8c7c5e',B.pa.k==='cobble'?B.pa.c:['#cdbf9c','#bfb08c','#d8cba8','#b3a37f'],'#efe6cc','#7d6d51')}
 for(let x=0;x<W;x++){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x*T,2*T,T,4)}
 HS.forEach(([X,Y,w,h],i)=>house(X,Y,w,h,['#a33f3f','#2fa595','#3d5a8a','#8a5a2a'][(i+f)%4],['#d8c8a8','#c8a888','#b8a890','#a89070'][(i+f*3)%4]));
 // porte de sortie vers les terres
 const gx=(cx0-1)*T,gy=2*T;g.fillStyle='#bfb6a2';g.fillRect(gx-6,gy-26,44,26);g.fillStyle='#120c0a';g.fillRect(gx+2,gy-20,28,20);circ('#120c0a',gx+16,gy-20,14);g.fillStyle='#4a4038';for(let i=0;i<7;i++)g.fillRect(gx+4+i*4,gy-30,2,30);
 // obélisque de téléportation
 objs.push({x:cx0*T,y:12*T+14,img:obelisk(),n:'obelisk',li:'rgba(140,220,255,',ly:-20,tp:1});
 objs.push({x:(cx0+3)*T+8,y:15*T+15,img:board(),n:'board'});
 [[cx0-5,8],[cx0+4,8],[cx0-5,17],[cx0+4,17]].forEach(([x,y])=>objs.push({x:x*T+8,y:y*T+14,img:deco('lamp'),n:'lamp',li:'rgba(255,210,120,',ly:-28}));
 objs.push({x:(cx0-4)*T+8,y:10*T+15,img:deco('stallR'),n:'stallW'});
 npcs.push({id:'weap',name:'Guillaume le marchand',x:(cx0-4)*T+8,y:11*T+12,role:'shop'});
 objs.push({x:(cx0+4)*T+8,y:10*T+15,img:deco('stallG'),n:'stallP'});
 npcs.push({id:'alch',name:'Pascal, marchand de potions',x:(cx0+4)*T+8,y:11*T+12,role:'shop'});
 npcs.push({id:'c2',name:'Gardienne du tableau',x:(cx0+2)*T+8,y:15*T+12,role:'board'});
 npcs.push({id:['c1','c3','c4'][f%3],name:'Habitant',x:(cx0-3)*T+8,y:15*T+12,wander:1,home:{x:(cx0-3)*T+8,y:15*T+12},line:f});
 const COL={0:B.gr[0],2:'#d8cba8',4:'#4a4440',6:'#bfb08c',7:'#a33f3f',15:'#3a2a20'};
 return{lib:{x:23.5*T,y:20*T+8},forge:{x:23.5*T,y:7*T+8},houses:HS.map((h,i)=>i===3?h.concat(['#4a5a7a','#b8b0a0',1]):i===1?h.concat(['#7a3a2a','#8a7a6a',2]):h.concat([['#a33f3f','#2fa595','#3d5a8a','#8a5a2a'][(i+f)%4],['#d8c8a8','#c8a888','#b8a890','#a89070'][(i+f*3)%4]])),walls:1,kind:'town',f,B,name:'Camp de l’étage '+f,W,H,map,can,sol:new Set([4,7,15]),objs,npcs,col:COL,start:{x:cx0*T,y:17*T+8},exit:{x:cx0*T,y:2*T+12},tp:{x:cx0*T,y:12*T+14},fx:B.fx,tint:B.tint,dark:Math.min(B.dark,.25),liquid:{}}}
function obelisk(){return cnv(18,40,q=>{D.r(q,'#5a5248',1,34,16,6);D.r(q,'#7a7468',2,34,14,2);D.p(q,'#4a4a58',[[4,34],[14,34],[12,10],[9,5],[6,10]]);D.p(q,'#6a6a7a',[[4,34],[9,34],[9,5],[6,10]]);D.p(q,'#9fe6ff',[[9,9],[12,16],[9,26],[6,16]]);D.p(q,'#e8faff',[[9,11],[10,16],[9,20],[8,16]])})}
function board(){return cnv(26,30,q=>{D.r(q,'#4a2e1a',3,10,3,20);D.r(q,'#4a2e1a',20,10,3,20);D.r(q,'#7a5434',1,4,24,16);D.r(q,'#9a6a40',1,4,24,2);[[3,7,'#f2e8d0'],[11,8,'#e8dcc0'],[17,6,'#f2e8d0'],[6,13,'#e8dcc0']].forEach(([x,y,c])=>{D.r(q,c,x,y,6,6);D.r(q,'#8a7a5a',x+1,y+2,4,1);D.r(q,'#c8322f',x+2,y,2,1)})})}
// ---------- donjon (labyrinthe) ----------
function buildDungeon(f,seed){
 GR=rng(seed+f*977+5);const N=9,CW=4,W=N*CW+1,H=N*CW+1,map=new Array(W*H).fill(4),dc=dunCol(f),B=bioOf(f);
 const S=(x,y,t)=>{if(x>=0&&y>=0&&x<W&&y<H)map[y*W+x]=t};const tA=(x,y)=>(x<0||y<0||x>=W||y>=H)?4:map[y*W+x];
 const vis=new Uint8Array(N*N),cell=(cx,cy)=>{for(let y=0;y<CW-1;y++)for(let x=0;x<CW-1;x++)S(cx*CW+1+x,cy*CW+1+y,0)};
 const st=[[3,N-1]];vis[(N-1)*N+3]=1;cell(3,N-1);
 while(st.length){const [x,y]=st[st.length-1];const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>{const a=x+dx,b=y+dy;return a>=0&&b>=0&&a<N&&b<N&&!vis[b*N+a]});
  if(!nb.length){st.pop();continue}const [dx,dy]=nb[(GR()*nb.length)|0],a=x+dx,b=y+dy;vis[b*N+a]=1;cell(a,b);
  for(let k=0;k<CW-1;k++){if(dx)S(Math.max(x,a)*CW,y*CW+1+k,0);else S(x*CW+1+k,Math.max(y,b)*CW,0)}st.push([a,b])}
 for(let i=0;i<8;i++){const x=1+(GR()*(N-2))|0,y=1+(GR()*(N-2))|0;for(let k=0;k<CW-1;k++){if(GR()<.5)S((x+1)*CW,y*CW+1+k,0);else S(x*CW+1+k,(y+1)*CW,0)}}
 for(let y=2*CW+1;y<5*CW;y++)for(let x=2*CW+1;x<5*CW;x++)S(x,y,0);
 for(let x=3*CW+1;x<4*CW;x++){S(x,0,4)}
 const door={x:(3*CW+2)*T,y:1*T+8};
 // pièges
 const traps=[],objs=[],chests=[];
 for(let i=0;i<14+f/6;i++){const x=1+GR()*(W-2)|0,y=1+GR()*(H-2)|0;if(tA(x,y)!==0||(y>(N-1)*CW-1&&Math.abs(x-(3*CW+2))<3)||(x>2*CW&&x<5*CW&&y>2*CW&&y<5*CW))continue;S(x,y,9);traps.push({k:'spike',x,y,ph:GR()*3})}
 for(let i=0;i<5+f/10;i++){for(let tries=0;tries<40;tries++){const x=1+GR()*(W-2)|0,y=1+GR()*(H-2)|0;if(tA(x,y)!==4)continue;
  const dirs=[[1,0],[-1,0],[0,1]].filter(([dx,dy])=>tA(x+dx,y+dy)===0&&tA(x+dx*2,y+dy*2)===0);if(!dirs.length)continue;const [dx,dy]=dirs[0];traps.push({k:'arrow',x,y,dx,dy,t:GR()*3});break}}
 for(let cy=0;cy<N;cy++)for(let cx=0;cx<N;cx++){const x=cx*CW+2,y=cy*CW+2;let open=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{if(tA(x+dx*2,y+dy*2)!==4)open++});if(open===1&&GR()<.6&&!(cx===3&&cy===N-1))chests.push({x:x*T+8,y:y*T+12,open:false})}
 // rendu
 const can=cnv(W*T,H*T);g=can.getContext('2d');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=map[y*W+x],px=x*T,py=y*T;
  if(t===4){const face=tA(x,y+1)!==4;bricks(px,py,dc,!face);if(!face){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(px,py,T,T)}else{g.fillStyle='rgba(0,0,0,.15)';g.fillRect(px,py+12,T,4)}continue}
  slab(px,py,dc);if(tA(x,y-1)===4){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(px,py,T,5)}
  if(t===9){g.fillStyle=shade(dc[1],-.4);for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.fillRect(px+2+i*5,py+2+j*5,2,2)}}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(map[y*W+x]===4&&tA(x,y+1)===0&&GR()<.12)objs.push({x:x*T+8,y:(y+1)*T+2,img:torch(),n:'torch',li:'rgba(255,170,80,',ly:-12,wall:1});
 // porte du gardien
 const dx0=door.x-16,dy0=0;g.fillStyle='#2a1e14';g.fillRect(dx0,dy0+2,32,22);g.fillStyle='#5a3a22';g.fillRect(dx0+3,dy0+5,26,19);g.fillStyle='#3a2414';for(let i=0;i<5;i++)g.fillRect(dx0+5+i*5,dy0+5,1,19);g.fillStyle='#9aa4b0';g.fillRect(dx0+3,dy0+10,26,2);g.fillRect(dx0+3,dy0+18,26,2);circ('#c9a24a',door.x,dy0+15,2);
 g.fillStyle='#c8322f';g.fillRect(dx0+12,dy0+2,8,3);
 const COL={0:dc[1],4:shade(dc[1],-.6),9:'#8a3a3a'};
 return{kind:'dungeon',f,B,name:'Donjon du gardien · étage '+f,W,H,map,can,sol:new Set([4]),objs,npcs:[],col:COL,start:{x:(3*CW+2)*T,y:(H-2)*T+6},door,traps,chests,mini:{x:(3.5*CW)*T,y:(3.5*CW)*T},fx:null,tint:['rgba(255,190,120,.35)','rgba(40,30,80,.45)'],dark:.45,liquid:{}}}
function torch(){return cnv(8,14,q=>{D.r(q,'#4a3a2a',3,6,2,8);D.r(q,'#6a5a4a',1,5,6,2)})}
// ---------- salle du gardien ----------
function buildBossRoom(f,seed){
 GR=rng(seed+f*31);const W=24,H=18,map=new Array(W*H).fill(0),dc=dunCol(f),B=bioOf(f);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<1||y<2||x>=W-1||y>=H-1)map[y*W+x]=4;
 [[5,5],[18,5],[5,12],[18,12]].forEach(([x,y])=>map[y*W+x]=5);
 const can=cnv(W*T,H*T);g=can.getContext('2d');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=map[y*W+x],px=x*T,py=y*T;
  if(t===4){const face=y<H-1&&map[(y+1)*W+x]!==4;bricks(px,py,dc,!face);if(!face){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(px,py,T,T)}continue}
  slab(px,py,dc);if(x>=10&&x<=13&&y>=3)cobble(px,py,shade(B.pal[1],-.4),[shade(B.pal[0],-.2),shade(B.pal[1],-.1)],shade(B.pal[0],.2),shade(B.pal[1],-.5))}
 g.strokeStyle='rgba(200,170,90,.5)';g.lineWidth=2;g.beginPath();g.arc(12*T,9.5*T,58,0,7);g.stroke();g.beginPath();g.arc(12*T,9.5*T,30,0,7);g.stroke();
 const objs=[];[[5,5],[18,5],[5,12],[18,12]].forEach(([x,y])=>objs.push({x:x*T+8,y:y*T+15,img:deco('column'),n:'column',li:null}));
 [[2,3],[21,3],[2,15],[21,15]].forEach(([x,y])=>objs.push({x:x*T+8,y:y*T+14,img:brazier(),n:'brazier',li:'rgba(255,150,70,',ly:-14}));
 const COL={0:dc[1],4:shade(dc[1],-.6),5:'#8a8270'};
 return{kind:'boss',f,B,name:'Salle du Gardien · étage '+f,W,H,map,can,sol:new Set([4,5]),objs,npcs:[],col:COL,start:{x:12*T,y:15*T+8},arena:{x:12*T,y:8*T},portal:{x:12*T,y:2*T+14},fx:'embers',tint:['rgba(255,170,110,.4)','rgba(60,20,40,.45)'],dark:.3,liquid:{}}}
function brazier(){return cnv(14,18,q=>{D.r(q,'#3a3030',5,8,4,10);D.e(q,'#5a4a40',7,8,6,2.4);D.e(q,'#ff8a3a',7,6,4,3);D.e(q,'#ffd84a',7,5,2,2)})}

// ---- intérieur de la bibliothèque ----
function buildLibrary(f){const W=16,H=11,map=new Array(W*H).fill(0),B=bioOf(Math.max(1,f));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<1||y<2||x>=W-1||y>=H-1)map[y*W+x]=4;
 for(let y=4;y<H-1;y++){map[y*W+7]=6;map[y*W+8]=6}
 const objs=[],sol=new Set([4,5]);
 for(let x=1;x<W-1;x++){if(x===7||x===8)continue;map[2*W+x]=5;objs.push({x:x*T+8,y:2*T+15,img:deco('barrel'),n:'shelf'})}
 [[2,5],[2,7],[13,5],[13,7]].forEach(([x,y])=>{map[y*W+x]=5;objs.push({x:x*T+8,y:y*T+15,img:deco('barrel'),n:'shelfs'})});
 [[4,6],[11,6]].forEach(([x,y])=>{map[y*W+x]=5;map[y*W+x+1]=5;objs.push({x:(x+1)*T,y:y*T+15,img:deco('barrel'),n:'rtable',li:'rgba(255,200,120,',ly:-10})});
 map[3*W+7]=5;map[3*W+8]=5;objs.push({x:8*T,y:3*T+15,img:deco('barrel'),n:'lectern',li:'rgba(160,220,255,',ly:-12});
 const can=cnv(W*T,H*T);g=can.getContext('2d');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=map[y*W+x],px=x*T,py=y*T;if(t===4){bricks(px,py,['#5a4a3a','#4a3c30','#6a5848']);continue}
  g.fillStyle=t===6?'#8a2a24':'#7a4e2c';g.fillRect(px,py,T,T);g.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<T;k+=4)g.fillRect(px,py+k,T,1)}
 const npcs=[{id:'aldebert',name:'Romain',x:8*T,y:3*T+2}];
 return{kind:'library',f:Math.max(1,f),B,name:'Bibliothèque',W,H,map,can,sol,objs,npcs,col:{0:'#7a4e2c',4:'#3a2c20',5:'#5a3a20',6:'#8a2a24'},start:{x:8*T,y:(H-2)*T+6},exit:{x:8*T,y:(H-2)*T+12},fx:'motes',tint:['rgba(255,200,140,.4)','rgba(60,30,10,.4)'],dark:.25,liquid:{}}}

// ---- intérieur de la forge ----
function buildForge(f){const W=14,H=10,map=new Array(W*H).fill(0),B=bioOf(Math.max(1,f));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<1||y<2||x>=W-1||y>=H-1)map[y*W+x]=4;
 const objs=[],sol=new Set([4,5]),put=(x,y,n,o)=>{map[y*W+x]=5;objs.push(Object.assign({x:x*T+8,y:y*T+15,img:deco('barrel'),n},o||{}))};
 map[2*W+6]=5;map[2*W+7]=5;objs.push({x:7*T,y:2*T+15,img:deco('barrel'),n:'furnace',li:'rgba(255,140,60,',ly:-14});
 [2,3,10,11].forEach(x=>put(x,2,'rack'));put(6,5,'anvil');put(1,6,'barrel');put(1,7,'barrel');put(12,5,'coal');put(12,7,'wtub');
 const can=cnv(W*T,H*T);g=can.getContext('2d');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=map[y*W+x],px=x*T,py=y*T;if(t===4){bricks(px,py,['#5a4a40','#4a3c34','#6a5a4c']);continue}slab(px,py,['#6a625a','#5a524a','#7a726a'])}
 const npcs=[{id:'garrick',name:'Tim le forgeron',x:7*T+8,y:4*T+10,role:'forge'}];
 return{kind:'library',inside:'forge',f:Math.max(1,f),B,name:'Forge',W,H,map,can,sol,objs,npcs,col:{0:'#6a625a',4:'#3a2c20',5:'#4a3a2a'},start:{x:7*T,y:(H-2)*T+6},exit:{x:7*T,y:(H-2)*T+12},fx:'embers',tint:['rgba(255,170,110,.4)','rgba(60,20,10,.45)'],dark:.25,liquid:{}}}
