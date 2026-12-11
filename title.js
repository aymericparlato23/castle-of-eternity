'use strict';
// ===== écran d'accueil : fond peint, dragons et cascades animés, menu =====
var TITLE=true;
(function(){
 const IW=1344,IH=756;
 const root=document.createElement('div');root.id='title';
 root.innerHTML=`<canvas id="tcv"></canvas><div id="tpan" hidden></div><div id="ttoast"></div>`;
 document.body.appendChild(root);
 const cv=root.querySelector('#tcv'),cx=cv.getContext('2d'),pan=root.querySelector('#tpan'),toast=root.querySelector('#ttoast');
 const bg=new Image(),wf=new Image();bg.src='title/bg.webp';wf.src='title/wf.png';
 const WFX=613,WFY=384;let wfMask=null,off=null;
 wf.onload=()=>{off=document.createElement('canvas');off.width=wf.width;off.height=wf.height};
 // zones du menu (coordonnées de l'image)
 const ITEMS=[['play',275,456,440,494],['load',275,498,440,532],['opt',275,537,440,571],['cred',275,575,440,609],['quit',275,614,440,648]];
 let S=1,OX=0,OY=0,hov=-1,sel=0;
 function fit(){const w=SCW(),h=SCH(),d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';
  S=Math.max(w/IW,h/IH)*d;OX=(w*d-IW*S)/2;OY=(h*d-IH*S)/2;
  // garder le menu visible sur les écrans étroits
  const minX=-(275-12)*S;if(OX<minX)OX=minX}
 addEventListener('resize',fit);fit();
 const toImg=(e)=>{const d=cv.width/SCW(),[x,y]=locXY(e);return[(x*d-OX)/S,(y*d-OY)/S]};
 const hit=(x,y)=>ITEMS.findIndex(([,a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
 // dragons : silhouettes lointaines qui planent autour du château
 const DR=[{cx:1120,cy:188,rx:60,ry:16,s:1,sp:.16,ph:0,fl:5.2},{cx:1178,cy:270,rx:48,ry:20,s:1.15,sp:.12,ph:2,fl:4.4},{cx:650,cy:350,rx:70,ry:22,s:.9,sp:.14,ph:4,fl:5.8},{cx:1212,cy:362,rx:30,ry:8,s:.5,sp:.2,ph:1,fl:6.5}];
 function dragon(x,y,s,fl,dir,a){cx.save();cx.translate(x,y);cx.scale(s*dir,s);cx.globalAlpha=a;cx.fillStyle='#4e3644';cx.strokeStyle='#4e3644';
  const w=Math.sin(fl);// battement d'ailes
  // aile arrière
  cx.beginPath();cx.moveTo(-2,-2);cx.lineTo(-6,-8-w*9);cx.lineTo(4,-14-w*12);cx.lineTo(6,-6-w*4);cx.lineTo(10,-10-w*8);cx.lineTo(6,-1);cx.closePath();cx.globalAlpha=a*.75;cx.fill();cx.globalAlpha=a;
  // corps
  cx.beginPath();cx.ellipse(0,0,9,3.4,-.12,0,7);cx.fill();
  // cou et tête
  cx.beginPath();cx.moveTo(6,-1);cx.quadraticCurveTo(11,-5,14,-5);cx.lineTo(18,-4);cx.lineTo(14,-2.5);cx.quadraticCurveTo(10,-1,7,2);cx.fill();
  cx.beginPath();cx.moveTo(15,-5.5);cx.lineTo(13,-8);cx.lineTo(16,-6);cx.fill();
  // queue
  cx.lineWidth=1.6;cx.beginPath();cx.moveTo(-8,0);cx.quadraticCurveTo(-15,3+Math.sin(fl*.5)*2,-21,0);cx.stroke();cx.beginPath();cx.moveTo(-21,0);cx.lineTo(-24,-2);cx.lineTo(-23,2);cx.fill();
  // pattes
  cx.lineWidth=1;cx.beginPath();cx.moveTo(-3,2);cx.lineTo(-5,5);cx.moveTo(3,2);cx.lineTo(2,5);cx.stroke();
  // aile avant
  cx.beginPath();cx.moveTo(-1,-1);cx.lineTo(-9,-6-w*12);cx.lineTo(2,-16-w*15);cx.lineTo(5,-8-w*6);cx.lineTo(11,-13-w*10);cx.lineTo(7,0);cx.closePath();cx.fill();
  cx.restore()}
 // écume au pied des cascades
 const FOOT=[[640,640],[670,630],[758,680],[1066,672],[1170,640],[1246,612]],MIST=[];
 const SPK=[[417,463,1],[436,484,.6]];
 const RAYS=[[.40,40,.13,.44],[.47,30,.17,.4],[.53,52,.11,.46],[.59,34,.15,.4],[.65,46,.09,.34],[.71,30,.13,.27]].map(([a,w,sp,al],i)=>({a,w,sp,al,ph:i*1.7}));
 const RC=document.createElement('canvas');RC.width=IW;RC.height=IH;let LM=null;
 function litMask(){const c=document.createElement('canvas');c.width=IW;c.height=IH;const g=c.getContext('2d');g.drawImage(bg,0,0,IW,IH);let d;try{d=g.getImageData(0,0,IW,IH)}catch(_){return c}
  const p=d.data;for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2],L=r*.3+gg*.55+b*.15,a=Math.min(1,Math.max(0,(L-85)/45))*Math.min(1,Math.max(0,(r-b-5)/30));p[i]=p[i+1]=p[i+2]=255;p[i+3]=a*255|0}
  g.putImageData(d,0,0);return c}
 // étincelles dans la trouée de lumière et sur le château (jamais sur le logo ni le menu)
 function twk(){let x,y;do{x=520+Math.random()*640;y=10+Math.random()*420}while(x<600&&y>90);return{x,y,t:0,l:.8+Math.random()*1.6,s:.6+Math.random()*.7}}
 const TWK=Array.from({length:16},()=>{const p=twk();p.t=Math.random()*p.l;return p});
 let t0=performance.now(),run=true,STK=null;
 function frame(now){if(!run)return;const t=(now-t0)/1000;
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#1a1420';cx.fillRect(0,0,cv.width,cv.height);
  let Z=1;const ZX=960,ZY=400;if(closing){const k=Math.min(1,(now-closing)/1200);Z=1+k*k*2.4}
  cx.setTransform(S*Z,0,0,S*Z,OX+ZX*S*(1-Z),OY+ZY*S*(1-Z));cx.imageSmoothingEnabled=true;
  if(bg.complete&&bg.naturalWidth)cx.drawImage(bg,0,0,IW,IH);
  // cascades : la texture de l'eau coule vers le bas, découpée par sa propre forme
  if(off&&wf.complete&&wf.naturalWidth){const q=off.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,off.width,off.height);
   if(!STK){STK=[];for(let L=0;L<2;L++){const c=document.createElement('canvas');c.width=wf.width;c.height=180;const g=c.getContext('2d');
     for(let k=0;k<(L?260:420);k++){const x=Math.random()*c.width,y=Math.random()*c.height,len=18+Math.random()*(L?70:40),w=L?1.6:1,a=L?.35+Math.random()*.4:.18+Math.random()*.3;
      const gr=g.createLinearGradient(0,y,0,y+len);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(235,245,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;
      for(const oy of[0,-c.height,c.height])g.fillRect(x,y+oy,w,len)}STK.push(c)}}
   // l'eau descend en continu : deux couches de filets qui glissent vers le bas, sans retour en arrière
   for(let L=0;L<2;L++){const c=STK[L],H=c.height,o=(t*(L?95:60))%H;for(let y=-H+o;y<off.height;y+=H)q.drawImage(c,0,y)}
   q.globalCompositeOperation='destination-in';q.drawImage(wf,0,0);
   cx.globalCompositeOperation='screen';cx.globalAlpha=.85;cx.drawImage(off,WFX,WFY);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  // brume et gouttelettes
  if(MIST.length<70&&Math.random()<.9){const f=FOOT[(Math.random()*FOOT.length)|0];MIST.push({x:f[0]+(Math.random()-.5)*20,y:f[1],vx:(Math.random()-.5)*14,vy:-6-Math.random()*10,t:0,l:1.4+Math.random()*1.4,r:3+Math.random()*6})}
  for(let i=MIST.length-1;i>=0;i--){const m=MIST[i];m.t+=1/60;if(m.t>m.l){MIST.splice(i,1);continue}m.x+=m.vx/60;m.y+=m.vy/60;m.r+=.05;const a=Math.sin(m.t/m.l*Math.PI)*.22;cx.fillStyle=`rgba(235,240,250,${a})`;cx.beginPath();cx.arc(m.x,m.y,m.r,0,7);cx.fill()}
  // rayons de lumière : ils tombent des nuages en haut à gauche et glissent lentement sur le château
  {const SX=360,SY=-90;if(!LM&&bg.complete&&bg.naturalWidth)LM=litMask();if(LM){const q=RC.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,IW,IH);
   for(let i=0;i<RAYS.length;i++){const r=RAYS[i],an=r.a+Math.sin(t*r.sp+r.ph)*.035+Math.sin(t*.13)*.015,L=1300,w=r.w*(1+.25*Math.sin(t*r.sp*1.7+r.ph)),al=r.al*(.55+.45*Math.sin(t*r.sp*2.3+r.ph*2));
    const ex=SX+Math.cos(an)*L,ey=SY+Math.sin(an)*L,nx=-Math.sin(an),ny=Math.cos(an),g=q.createLinearGradient(SX,SY,ex,ey);
    g.addColorStop(0,`rgba(255,236,190,${al*.6})`);g.addColorStop(.55,`rgba(255,226,170,${al})`);g.addColorStop(.85,`rgba(255,220,160,${al*.6})`);g.addColorStop(1,'rgba(255,220,160,0)');q.fillStyle=g;
    q.beginPath();q.moveTo(SX+nx*6,SY+ny*6);q.lineTo(ex+nx*w,ey+ny*w);q.lineTo(ex-nx*w,ey-ny*w);q.lineTo(SX-nx*6,SY-ny*6);q.fill()}
   // les rayons n'éclairent que ce qui est déjà au soleil : faces claires du château et nuages dorés
   q.globalCompositeOperation='destination-in';q.drawImage(LM,0,0);
   cx.save();cx.globalCompositeOperation='screen';cx.drawImage(RC,0,0);cx.restore()}
   if(0)for(const p of TWK){p.t+=1/60;if(p.t>p.l){Object.assign(p,twk())}const k=Math.sin(p.t/p.l*Math.PI),r=(1.5+k*4.5)*p.s;cx.fillStyle=`rgba(255,246,214,${k*.85})`;
    cx.beginPath();cx.moveTo(p.x,p.y-r);cx.lineTo(p.x+r*.22,p.y-r*.22);cx.lineTo(p.x+r,p.y);cx.lineTo(p.x+r*.22,p.y+r*.22);cx.lineTo(p.x,p.y+r);cx.lineTo(p.x-r*.22,p.y+r*.22);cx.lineTo(p.x-r,p.y);cx.lineTo(p.x-r*.22,p.y-r*.22);cx.fill();
    cx.fillStyle=`rgba(255,240,200,${k*.25})`;cx.beginPath();cx.arc(p.x,p.y,r*1.6,0,7);cx.fill()}
  }
  // yeux rouges des gargouilles du logo : lueur qui palpite et petit éclat
  {cx.save();cx.globalCompositeOperation='lighter';
   for(const [x,y,ph] of [[157.5,200,0],[546,201.5,2.1]]){const k=.5+.5*Math.sin(t*2.2+ph),fl=Math.max(0,Math.sin(t*.9+ph*1.3))**12;
    const g=cx.createRadialGradient(x,y,0,x,y,9+k*4);g.addColorStop(0,`rgba(255,60,40,${.55+k*.4})`);g.addColorStop(.35,`rgba(230,20,20,${.25+k*.25})`);g.addColorStop(1,'rgba(200,0,0,0)');cx.fillStyle=g;cx.fillRect(x-14,y-14,28,28);
    cx.fillStyle=`rgba(255,200,180,${.6+k*.4})`;cx.fillRect(x-1,y-1,2,2);
    if(fl>.02){const r=10*fl;cx.fillStyle=`rgba(255,90,70,${fl})`;cx.fillRect(x-r,y-.6,r*2,1.2);cx.fillRect(x-.6,y-r,1.2,r*2)}}
   cx.restore()}
  // dragons
  if(0)for(const d of DR){const a=t*d.sp+d.ph,x=d.cx+Math.cos(a)*d.rx,y=d.cy+Math.sin(a*2)*d.ry*.5+Math.sin(a)*d.ry*.5,dir=-Math.sin(a)>=0?1:-1,glide=(Math.sin(t*.7+d.ph)>.55);dragon(x,y+Math.sin(t*d.fl)*.8,d.s,glide?.6:t*d.fl,dir,.9)}
  // étincelles du menu
  if(0)for(const [x,y,s] of SPK){const k=(Math.sin(t*3+x)+1)/2;cx.fillStyle=`rgba(255,240,180,${.25+k*.75})`;const r=(2+k*5)*s;cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x+r*.25,y-r*.25);cx.lineTo(x+r,y);cx.lineTo(x+r*.25,y+r*.25);cx.lineTo(x,y+r);cx.lineTo(x-r*.25,y+r*.25);cx.lineTo(x-r,y);cx.lineTo(x-r*.25,y-r*.25);cx.fill()}
  // surbrillance de l'option survolée (JOUER est déjà mis en valeur sur l'image)
  const h=sel;if(h>=0){const [,a,b,c,d]=ITEMS[h];if(h>0){const g=cx.createLinearGradient(a,0,c+20,0);g.addColorStop(0,'rgba(255,214,120,0)');g.addColorStop(.3,'rgba(255,214,120,.22)');g.addColorStop(1,'rgba(255,214,120,0)');cx.fillStyle=g;cx.fillRect(a-10,b+2,c-a+40,d-b-4)}
   cx.fillStyle='#ffd27a';const yy=(b+d)/2;cx.beginPath();cx.moveTo(258,yy-7);cx.lineTo(270,yy);cx.lineTo(258,yy+7);cx.fill()}
  // « appuyez sur entrée » qui respire
  if(closing){const k=Math.min(1,(now-closing)/1150);cx.setTransform(1,0,0,1,0,0);cx.fillStyle=`rgba(255,255,255,${k*k})`;cx.fillRect(0,0,cv.width,cv.height)}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 function say(m){toast.textContent=m;toast.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('on'),2200)}
 function click(){try{SFX.pick()}catch(_){}}
 function startMusic(){try{auInit();setTimeout(()=>{if(TITLE&&typeof setMusic==='function')setMusic('town')},80)}catch(_){}}
 let closing=0;function close(){if(closing)return;closing=performance.now();try{setMusic(null);SFX.portal&&SFX.portal()}catch(_){}
  setTimeout(()=>{TITLE=false;run=false;root.style.background='#fff';cv.style.display='none';pan.hidden=true;try{if(LV)setAmbience()}catch(_){}requestAnimationFrame(()=>{root.classList.add('out');setTimeout(()=>root.remove(),900)})},1250)}
 function act(k){click();
  if(k==='play')return close();
  if(k==='load'){if(SV.cls&&SV.eq&&SV.eq.arme)return close();return say('Aucune partie sauvegardée pour l’instant')}
  if(k==='opt')return options();
  if(k==='cred')return credits();
  if(k==='quit'){try{window.close()}catch(_){}pan.hidden=false;pan.className='bye';pan.innerHTML=`<div><h2>À bientôt, aventurier</h2><p>Tu peux fermer cette page.</p><button data-k="back">Revenir à l’écran d’accueil</button></div>`}}
 function options(){const v=Object.assign({m:70,s:100,a:100,mu:55},SV.vol);pan.hidden=false;pan.className='par';
  const sl=(k,l)=>`<label>${l}<input type="range" min="0" max="100" value="${v[k]}" data-v="${k}"><b>${v[k]}</b></label>`;
  pan.innerHTML=`<div><h2>Options</h2>${sl('m','Volume général')}${sl('mu','Musique')}${sl('s','Effets')}${sl('a','Ambiance')}
   <p class="lg">${(typeof LANGS!=='undefined'?LANGS:[['fr','Français'],['en','English'],['es','Español']]).map(([k,l])=>`<button data-lang="${k}" class="${(SV.lang||'fr')===k?'on':''}">${l}</button>`).join('')}</p>
   <button data-k="back">Retour</button></div>`}
 function credits(){pan.hidden=false;pan.className='par';pan.innerHTML=`<div><h2>Crédits</h2><p><b>Castle of Eternity</b></p><p>Idée, univers et création artistique :<br><b>Aymeric Parlato</b></p><p class="mut">Merci d’avoir joué !</p><button data-k="back">Retour</button></div>`}
 pan.addEventListener('input',e=>{const r=e.target.closest('[data-v]');if(!r)return;SV.vol=Object.assign({m:70,s:100,a:100,mu:55},SV.vol);SV.vol[r.dataset.v]=+r.value;r.nextElementSibling.textContent=r.value;try{setVol();save()}catch(_){}});
 pan.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;click();if(b.dataset.k==='back'){pan.hidden=true;return}
  if(b.dataset.lang){SV.lang=b.dataset.lang;try{applyLang();save()}catch(_){}pan.querySelectorAll('[data-lang]').forEach(x=>x.classList.toggle('on',x===b))}});
 cv.addEventListener('pointermove',e=>{const [x,y]=toImg(e);hov=hit(x,y);if(hov>=0)sel=hov;cv.style.cursor='default'});
 cv.addEventListener('pointerdown',e=>{startMusic();if(!pan.hidden)return;const [x,y]=toImg(e);const i=hit(x,y);if(i>=0){sel=i;act(ITEMS[i][0])}});
 addEventListener('keydown',e=>{if(!TITLE)return;startMusic();if(!pan.hidden){if(e.key==='Escape')pan.hidden=true;return}
  if(e.key==='ArrowDown'){sel=(sel+1)%ITEMS.length;hov=-1;click()}else if(e.key==='ArrowUp'){sel=(sel+ITEMS.length-1)%ITEMS.length;hov=-1;click()}
  else if(e.key==='Enter'||e.key===' '){act(ITEMS[sel][0])}e.stopPropagation()},true);
})();
