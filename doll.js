'use strict';
// ===== personnage en couches (pixel art) : corps, apparence et équipement visible =====
const DW=40,DH=56,DOL='#1e1418';
const CLASSES={
 tank:{n:'Gardien',role:'Tank',sk:[{n:'Coup de bouclier',t:'Base',lv:1,cost:15,cd:4,d:"Frappe l'ennemi devant toi et l'étourdit brièvement : interrompt l'attaque d'un gardien."},{n:'Mur de fer',t:'Intermédiaire',lv:5,cost:30,cd:12,d:'Lève ton bouclier 4 s : dégâts subis −70 % et projectiles bloqués.'},{n:"Peau d'acier",t:'Passif',lv:10,passive:1,d:'Défense +25 % et régénération lente de la santé quand tu n\'es pas touché.'},{n:'Bastion inébranlable',t:'Ultime',lv:20,cost:0,cd:1,d:'Plante ton arme : onde de choc, puis une zone qui réduit de moitié les dégâts subis pendant 6 s.'}],desc:"Ligne de front et protection : beaucoup de santé et de défense, frappe large, encaisse les coups des gardiens.",hp:16,hpL:3,atk:2,atkL:.8,def:4,crit:5,cd:150,as:.7,spd:56},
 rogue:{n:'Voleur',role:'Critiques',sk:[{n:"Pas de l'ombre",t:'Base',lv:1,cost:15,cd:4,d:"Bondis dans le dos de l'ennemi le plus proche et enchaîne une double entaille à fort taux de critique."},{n:'Lame empoisonnée',t:'Intermédiaire',lv:5,cost:30,cd:12,d:'Pendant 8 s, tes coups empoisonnent : dégâts continus.'},{n:'Réflexes félins',t:'Passif',lv:10,passive:1,d:'Vitesse d\'attaque +25 % et 30 % de chances d\'esquiver les attaques de zone.'},{n:'Danse des mille lames',t:'Ultime',lv:20,cost:0,cd:1,d:'Tu disparais, invulnérable, et enchaînes une série de frappes éclair sur ta cible.'}],desc:"Vitesse, critiques et esquive : enchaînements rapides et placement dans le dos des boss.",hp:8,hpL:1.6,atk:1.6,atkL:.9,def:0,crit:30,cd:220,as:.3,spd:76},
 hunter:{n:'Chasseur',role:'Distance',sk:[{n:'Tir perçant',t:'Base',lv:1,cost:15,cd:4,d:'Une flèche puissante qui traverse les ennemis et affaiblit leur défense 5 s.'},{n:'Piège à pointes',t:'Intermédiaire',lv:5,cost:30,cd:10,d:'Pose un piège qui immobilise 3 s puis ralentit (2 pièges au maximum).'},{n:'Œil de faucon',t:'Passif',lv:10,passive:1,d:'Loin de ta cible : dégâts critiques +40 % et portée accrue.'},{n:'Pluie de flèches',t:'Ultime',lv:20,cost:0,cd:1,d:'Une volée de flèches s\'abat 3 s sur une large zone et cloue les ennemis sur place.'}],desc:"Distance, précision et contrôle : garde les menaces à distance et exploite leurs points faibles.",hp:10,hpL:2,atk:2,atkL:1,def:1,crit:10,cd:175,as:.5,spd:64},
 tamer:{n:'Dresseur',role:'Compagnon',sk:[{n:'Ordre : Mord !',t:'Base',lv:1,cost:15,cd:4,d:'Flocon bondit sur la cible, la mord et la marque 6 s : tes coups lui font +40 % de dégâts.'},{n:'Sifflet de ralliement',t:'Intermédiaire',lv:5,cost:30,cd:12,d:'Soigne 15 % de ta santé et accélère le duo (déplacement et attaque) pendant 6 s.'},{n:'Lien sauvage',t:'Passif',lv:10,passive:1,d:'Flocon absorbe 25 % des dégâts que tu subis et ton mana se régénère plus vite.'},{n:'Fureur alpha',t:'Ultime',lv:20,cost:0,cd:1,d:'Flocon grandit et entre en rage 10 s : il frappe en même temps que toi à chaque coup.'}],desc:"Duo et polyvalence : combat avec Flocon, un louveteau qui agit comme un second combattant.",hp:11,hpL:2,atk:1.3,atkL:.6,def:1,crit:5,cd:150,as:.55,spd:64}
};
// ---------- options d'apparence ----------
const LOOK_OPTS={
 sex:[['h','Homme'],['f','Femme']],
 hair:[['court','Court ébouriffé'],['sauvage','Ébouriffé sauvage'],['attache','Longs attachés'],['brosse','En brosse'],['bandeau','Bandeau'],['boucles','Bouclés'],['long','Longs détachés'],['tresse','Tresse'],['chauve','Rasé']],
 hc:[['chatain','Châtain',['#3a2214','#6a4426','#9a6a3e']],['noir','Noir',['#141018','#2a2430','#4a4252']],['blond','Blond',['#7a5a20','#c8a04a','#f4e09a']],['roux','Roux',['#5a200c','#b04a22','#ec8a48']],['gris','Gris',['#44444a','#8e8e96','#e4e4ea']],['auburn','Auburn',['#3a1414','#7a2a24','#b05040']]],
 beard:[['none','Aucune'],['troisj','De 3 jours'],['bouc','Bouc et moustache'],['courte','Courte taillée'],['fournie','Fournie'],['guerrier','De guerrier'],['sage','De sage']],
 eyes:[['normal','Normaux'],['rond','Ronds'],['plisse','Plissés'],['joyeux','Rieurs']],
 ec:[['brun','Bruns',['#2a1a14','#5a3a24']],['bleu','Bleus',['#16244a','#3a6ad0']],['vert','Verts',['#16321a','#3a8a4a']],['gris','Gris',['#24242a','#7a8494']],['ambre','Ambre',['#3a2008','#c08a2a']],['violet','Violets',['#2a1438','#8a4ac0']]],
 mouth:[['neutre','Neutre'],['sourire','Sourire'],['grand','Grand sourire'],['serieux','Sérieuse'],['etonne','Étonnée']],
 skin:[['clair','Clair','#f2be94'],['rose','Rosé','#f4c8ae'],['hale','Hâlé','#d89a68'],['brun','Brun','#a8693e'],['fonce','Foncé','#6e4226']]};
const LOOK_DEF={sex:'h',hair:'court',hc:'chatain',beard:'none',eyes:'normal',ec:'brun',mouth:'neutre',skin:'clair'};
const optV=(k,v)=>(LOOK_OPTS[k].find(o=>o[0]===v)||LOOK_OPTS[k][0]);
// ---------- garde-robe : apparence des objets ----------
const COLORS={lin:['lin','#d8c8a0','m'],noir:['noir','#2e2a34'],rouge:['rouge','#a8302c'],bleu:['bleu','#2f5aa0'],vert:['vert','#3f7a34'],brun:['brun','#7a4a28'],violet:['violet','#5a3a7a'],blanc:['blanc','#e8e4d8'],gris:['gris','#7a7e88'],or:['doré','#c9a24a'],acier:['d’acier','#9aa4b0']};
const FEM={noir:'noire',bleu:'bleue',vert:'verte',brun:'brune',violet:'violette',blanc:'blanche',gris:'grise',or:'dorée',lin:'de lin',rouge:'rouge',acier:'d’acier'};
const colAdj=(c,f)=>c==='lin'?'de lin':c==='acier'?'d’acier':f?(FEM[c]||COLORS[c][0]):COLORS[c][0];
const WEAR={
 tete:{bandeau:['Bandeau','m',0],capuche:['Capuche','f',0],chapeau:['Chapeau à plume','m',1],casque:['Casque','m',1],ombre:["Capuche d'ombre",'f',2],heaume:['Heaume à panache','m',2],cerclet:['Cerclet','m',2]},
 corps:{tunique:['Tunique','f',0],cuir:['Gilet de cuir','m',1],chasse:['Tunique de chasse','f',1],mailles:['Cotte de mailles','f',1],plates:['Armure de plates','f',2],robe:['Robe','f',1]},
 cape:{cape:['Cape','f',0],manteau:['Grande cape','f',1]},
 pieds:{sandales:['Sandales','f',0],bottes:['Bottes de cuir','f',1],greves:['Grèves','f',2]}};
const WEAP={tank:['Épée en bois','Épée','Masse d’armes'],hunter:['Arc court','Arc long','Arc composite'],rogue:['Couteau','Dagues','Lames jumelles'],tamer:['Corde','Fouet','Fouet de dresseur']};
const SIGN={ // tenues de légende (celles de l'image)
 tank:{tete:{lk:'heaume',c:'acier'},corps:{lk:'plates',c:'acier'},pieds:{lk:'greves',c:'acier'},arme:2},
 rogue:{tete:{lk:'ombre',c:'violet'},corps:{lk:'cuir',c:'brun'},cape:{lk:'manteau',c:'noir'},pieds:{lk:'bottes',c:'brun'},arme:2},
 hunter:{tete:{lk:'chapeau',c:'vert'},corps:{lk:'chasse',c:'vert'},pieds:{lk:'bottes',c:'brun'},arme:2},
 tamer:{corps:{lk:'cuir',c:'brun'},pieds:{lk:'bottes',c:'brun'},arme:2}};

// ---------- dessin pixel ----------
function pl(c){return[shade(c,-.32),c,shade(c,.28)]}
function inset(r,i,h){const d=Math.min(i,h-1-i);if(d>=r)return 0;const t=r-d-.5;return Math.round(r-Math.sqrt(Math.max(0,r*r-t*t)))}
function rsh(q,x,y,w,h,r,c){q.fillStyle=c;for(let i=0;i<h;i++){const k=inset(r,i,h);if(w-2*k>0)q.fillRect(x+k,y+i,w-2*k,1)}}
function part(q,x,y,w,h,c,r,noOl){r=r==null?1:r;const P=pl(c);if(!noOl)rsh(q,x-1,y-1,w+2,h+2,r+1,DOL);rsh(q,x,y,w,h,r,P[1]);
 for(let i=0;i<h;i++){const k=inset(r,i,h);if(w-2*k<=0)continue;q.fillStyle=P[2];q.fillRect(x+k,y+i,1,1);q.fillStyle=P[0];q.fillRect(x+w-1-k,y+i,1,1)}
 q.fillStyle=P[2];const k0=inset(r,0,h);q.fillRect(x+k0,y,w-2*k0,1);q.fillStyle=P[0];const k1=inset(r,h-1,h);q.fillRect(x+k1+1,y+h-1,w-2*k1-1,1)}
const px=(q,x,y,c,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w||1,h||1)};
function outline(c){const q=c.getContext('2d');try{const id=q.getImageData(0,0,c.width,c.height),d=id.data,W=c.width,H=c.height,o=new Uint8ClampedArray(d);
 const [r,g,b]=[30,20,24];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3])continue;
  if((x>0&&d[i-1])||(x<W-1&&d[i+7])||(y>0&&d[i-W*4+3])||(y<H-1&&d[i+W*4+3])){o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=255}}
 id.data.set(o);q.putImageData(id,0,0)}catch(_){}}

// L = {app, tete,corps,cape,pieds (objets {lk,c}), w:{cls,t}, back, npc options}
function drawDoll(q,L,dir,fr){
 const A=L.app,sk=optV('skin',A.skin)[2],HP=optV('hc',A.hc)[2],hair=HP[1],EC=optV('ec',A.ec)[2];
 const T_=L.tete,C=L.corps||{lk:'tunique',c:'lin'},K=L.cape,Pd=L.pieds,W=L.w||{};
 const col=o=>o?COLORS[o.c]?COLORS[o.c][1]:o.c:null;
 const top=col(C),robe=C.lk==='robe',plates=C.lk==='plates',mail=C.lk==='mailles';
 const shirt=C.lk==='cuir'?'#d8c8a0':top,sleeve=plates?'#9aa4b0':mail?'#8a8e98':C.lk==='chasse'?top:shirt;
 const pants=plates?'#4a4a56':L.pants||'#5a4a3a';
 const lL=fr===1?1:0,lR=fr===2?1:0,aw=fr===1?1:fr===2?-1:0;
 const back=dir==='u';
 const hood=T_&&(T_.lk==='capuche'||T_.lk==='ombre'),helm=T_&&(T_.lk==='casque'||T_.lk==='heaume'),hat=T_&&T_.lk==='chapeau',mage=T_&&T_.lk==='mage';
 // --- arrière-plan : cape, carquois, sac, cheveux longs, capuche ---
 if(K&&!back)part(q,7,24,26,K.lk==='manteau'?25:21,col(K),2);
 if(L.back==='sac'&&!back)part(q,7,23,26,16,'#8a5a34',3);
 if(W.cls==='hunter'&&!back){part(q,28,17,4,12,'#7a4a24',1);px(q,28,14,'#f6f2e4',2,3);px(q,30,13,'#c8322f',2,3)}
 if(!back&&!helm&&!hood)hairBackF(q,A,HP);
 if(hood&&!back)part(q,6,3,28,25,shade(col(T_),-.15),7);
 // --- jambes et pieds ---
 if(!robe){part(q,14,38-lL,5,9,pants,1);part(q,21,38-lR,5,9,pants,1)}
 const foot=(x,l)=>{const y=l?-1:0;
  if(!Pd||Pd.lk==='sandales'){part(q,x,46+y,7,4,sk,1);px(q,x,47+y,'#6b4226',7,1);px(q,x+3,46+y,'#6b4226',1,3)}
  else if(Pd.lk==='bottes'){part(q,x,43+y,7,7,col(Pd),1);px(q,x,45+y,shade(col(Pd),-.25),7,1)}
  else{part(q,x,42+y,7,8,col(Pd),1);px(q,x+2,43+y,shade(col(Pd),.35),3,2)}};
 foot(13,lL);foot(20,lR);
 // --- corps ---
 if(robe){part(q,11,26,18,23,top,2);px(q,19,28,shade(top,-.3),2,20)}
 else{part(q,12,26,16,11,top,2);part(q,11,34,18,6,shade(top,-.12),2);
  if(C.lk==='cuir'&&!back){part(q,12,26,16,11,shirt,2);part(q,13,27,6,10,top,1);part(q,21,27,6,10,top,1);px(q,18,27,shade(shirt,-.2),4,9)}
  if(C.lk==='chasse'||C.lk==='cuir'){for(let i=0;i<10;i++)px(q,14+i*1.2|0,27+i,'#5a3a1a',2,1)}
  if(mail)for(let y=27;y<37;y+=2)for(let x=13+(y%4?1:0);x<27;x+=2)px(q,x,y,'#5e626c');
  if(plates&&!back){px(q,15,28,'#d8e0ea',3,1);px(q,22,28,'#d8e0ea',3,1);px(q,19,30,'#5e6670',2,5);part(q,12,34,7,5,'#8a94a0',1);part(q,21,34,7,5,'#8a94a0',1)}}
 if(!robe||true){px(q,12,33,'#4a2e1a',16,2);if(!back){px(q,19,33,'#e7b84c',2,2);if(C.lk==='cuir'||C.lk==='chasse')part(q,22,35,4,3,'#7a4a24',1)}}
 // --- bras ---
 const arm=(x,dy)=>{part(q,x,27+dy,4,9,sleeve,1);if(C.lk==='chasse'||W.cls==='hunter')px(q,x,32+dy,'#6b4226',4,2);part(q,x,35+dy,4,3,sk,1)};
 arm(8,aw);arm(28,-aw);
 if(plates){part(q,6,24,8,5,'#b8c2ce',2);part(q,26,24,8,5,'#b8c2ce',2)}
 if(K&&!back)part(q,11,24,18,3,col(K),1);
 // --- armes (vue de face) ---
 if(!back)drawWeapon_(q,W,aw);
 // --- tête ---
 if(!hood){part(q,8,14,3,5,sk,1);part(q,29,14,3,5,sk,1)}
 part(q,10,7,20,19,sk,5);
 if(back){drawBackHead(q,L,HP,T_);if(K)part(q,8,25,24,K.lk==='manteau'?24:20,col(K),2);if(W.cls==='hunter'){part(q,22,18,4,13,'#7a4a24',1);px(q,22,15,'#f6f2e4',2,3);px(q,24,14,'#c8322f',2,3)}if(L.back==='sac')part(q,10,24,20,16,'#8a5a34',3);return}
 // visage
 px(q,19,20,shade(sk,-.18));
 const brow=HP[0];if(!helm)px(q,13,14,A.hair==='chauve'?shade(sk,-.35):brow,3,1),px(q,24,14,A.hair==='chauve'?shade(sk,-.35):brow,3,1);
 const eye=(x,s)=>{const c0=EC[0],c1=EC[1];
  if(A.eyes==='normal'){px(q,x,16,c0,2,4);px(q,x,18,c1,2,1);px(q,s?x+1:x,16,'#fff')}
  if(A.eyes==='rond'){px(q,x-(s?0:1),16,c0,3,4);px(q,x-(s?0:1),18,c1,3,1);px(q,s?x+1:x-1,16,'#fff');px(q,s?x-0:x+1,19,'#fff')}
  if(A.eyes==='plisse'){px(q,x-(s?0:1),18,c0,3,1);px(q,x,19,c1,2,1)}
  if(A.eyes==='joyeux'){px(q,x-(s?0:1),18,c0);px(q,x+(s?0:0),17,c0);px(q,x+(s?2:1),18,c0)}
  if(A.sex==='f'&&A.eyes!=='plisse'){px(q,s?x+2:x-1,15,'#1a1010');px(q,s?x+2:x-1,16,'#1a1010')}};
 eye(14,0);eye(24,1);
 q.globalAlpha=.55;px(q,11,20,'#ff8a8a',2,1);px(q,27,20,'#ff8a8a',2,1);q.globalAlpha=1;
 const lip=A.sex==='f'?'#c8505a':'#9a4a3a';
 const mouth=()=>{switch(A.mouth){
  case'sourire':px(q,18,23,lip,4,1);px(q,17,22,lip);px(q,22,22,lip);break;
  case'grand':px(q,17,22,'#5a1a1a',6,2);px(q,18,22,'#fff',4,1);break;
  case'serieux':px(q,19,22,'#6a3a2a',2,1);break;
  case'etonne':px(q,19,21,'#5a1a1a',2,2);break;
  default:px(q,18,22,lip,4,1)}};
 if(!(T_&&T_.lk==='ombre')&&!L.mask){
  const bm=HP[1],bd=HP[0];
  beardF(q,A,HP);
  mouth()}
 if(L.mask||(T_&&T_.lk==='ombre')){part(q,10,19,20,7,'#24222c',2);px(q,11,19,'#3a3646',18,1)}
 // cheveux devant
 if(!helm&&!hood&&!mage){
  hairFrontF(q,A,HP)}
 if(helm){const s=col(T_);part(q,8,3,24,12,s,6);part(q,8,10,4,15,s,1);part(q,28,10,4,15,s,1);for(let x=13;x<28;x+=3)px(q,x,6,shade(s,-.45),1,4);px(q,9,12,shade(s,-.3),22,1);
  if(T_.lk==='heaume'){part(q,18,0,4,4,'#c8322f',1);px(q,12,1,'#c8322f',7,2);px(q,10,3,'#c8322f',3,1);px(q,13,1,'#e8584a',4,1)}}
 if(hood){const s=col(T_);part(q,6,3,28,10,s,6);part(q,6,8,5,18,s,2);part(q,29,8,5,18,s,2);px(q,11,12,shade(s,-.35),18,1)}
 if(hat){const s=col(T_);part(q,11,2,18,8,s,3);part(q,4,9,32,4,shade(s,-.1),2);px(q,11,8,'#6b4226',18,1);q.strokeStyle='#c8322f';q.fillStyle='#c8322f';px(q,26,5,'#c8322f',2,2);px(q,28,3,'#c8322f',2,2);px(q,30,1,'#f6f2e4',2,2);px(q,32,0,'#f6f2e4',1,1)}
 if(T_&&T_.lk==='bandeau'){px(q,9,10,DOL,22,4);px(q,10,11,col(T_),20,2);part(q,31,11,3,4,col(T_),1)}
 if(T_&&T_.lk==='cerclet'){px(q,10,10,'#8a6a20',20,2);px(q,10,10,'#e7c46a',20,1);px(q,19,9,'#4aa0ff',2,2)}
 if(mage){const s=col(T_);part(q,4,9,32,4,s,2);q.fillStyle=DOL;q.beginPath();q.moveTo(10,10);q.lineTo(22,-1);q.lineTo(30,10);q.fill();q.fillStyle=s;q.beginPath();q.moveTo(11,10);q.lineTo(22,0);q.lineTo(29,10);q.fill();px(q,11,8,'#e7b84c',18,1)}
}
function drawBackHead(q,L,HP,T_){const s=T_&&(COLORS[T_.c]?COLORS[T_.c][1]:T_.c);
 if(T_&&(T_.lk==='capuche'||T_.lk==='ombre')){part(q,7,3,26,24,s,7);px(q,19,8,shade(s,-.3),2,16);return}
 if(T_&&(T_.lk==='casque'||T_.lk==='heaume')){part(q,8,3,24,22,s,6);if(T_.lk==='heaume')part(q,18,0,4,5,'#c8322f',1);return}
 hairBackView(q,L.app,HP);
 if(T_&&T_.lk==='chapeau'){part(q,11,2,18,8,s,3);part(q,4,9,32,4,shade(s,-.1),2);px(q,26,5,'#c8322f',2,2);px(q,28,3,'#f6f2e4',2,2)}
 if(T_&&T_.lk==='bandeau')px(q,9,11,s,22,2);
 if(T_&&T_.lk==='mage'){part(q,4,9,32,4,s,2);q.fillStyle=s;q.beginPath();q.moveTo(11,10);q.lineTo(22,0);q.lineTo(29,10);q.fill()}}
function drawWeapon_(q,W,aw){const t=W.t|0;
 switch(W.cls){
 case'tank':{const sh=t>=1?'#8a5a2a':'#a07a4a';part(q,2,27+aw,10,12,sh,4);px(q,3,32+aw,shade(sh,-.25),8,1);if(t>=1){q.fillStyle='#9aa4b0';q.fillRect(2,27+aw,10,1);q.fillRect(2,38+aw,10,1)}part(q,5,31+aw,4,4,'#b8c2ce',2);
  if(t===2){part(q,31,24-aw,2,14,'#6b4226',0);part(q,29,19-aw,6,6,'#9aa4b0',2);px(q,28,21-aw,'#cfd8e2',1,2);px(q,35,21-aw,'#cfd8e2',1,2);px(q,31,18-aw,'#cfd8e2',2,1)}
  else{const b=t?'#dfe7ef':'#c8a070';part(q,31,19-aw,2,15,b,0);px(q,29,33-aw,t?'#e7b84c':'#8a5a2a',6,2);px(q,31,35-aw,'#6b4226',2,3)}break}
 case'hunter':{q.fillStyle=DOL;for(let y=20;y<46;y++){const x=32+Math.round(Math.sin((y-20)/26*Math.PI)*4);q.fillRect(x-1,y,3,1)}q.fillStyle=t?'#8a5a2a':'#b08850';for(let y=21;y<45;y++){const x=32+Math.round(Math.sin((y-20)/26*Math.PI)*4);q.fillRect(x,y,1,1)}px(q,31,21,'#f6f2e4',1,24);break}
 case'rogue':{const bl=t?'#dfe7ef':'#b8b8b8';[[7,39,-1],[32,39,1]].forEach(([x,y,s])=>{if(t===0&&s<0)return;for(let k=0;k<6;k++){px(q,x+s*k-1,y+k-1,DOL,3,3)}for(let k=0;k<6;k++)px(q,x+s*k,y+k,bl);px(q,x-1,y-1,'#6b4226',2,2)});break}
 case'tamer':{const wc=t?'#6b4226':'#a08060';q.strokeStyle=DOL;q.lineWidth=2;q.beginPath();q.arc(32,40,3,0,7);q.stroke();q.strokeStyle=wc;q.lineWidth=1;q.beginPath();q.arc(32,40,3,0,7);q.stroke();q.beginPath();q.moveTo(33,43);q.quadraticCurveTo(36,48,33,53);q.stroke();if(t===2)px(q,30,37,'#e7b84c',2,1);break}
 case'staff':{part(q,31,14,2,26,'#6b4226',0);part(q,29,10,6,6,'#7fd3ff',3);px(q,30,11,'#fff',2,1);break}}}
const DCACHE2={};
function bakeDoll(L,dir,fr,sc){const key=JSON.stringify(L)+dir+fr+(sc||1);if(DCACHE2[key])return DCACHE2[key];
 const c=cnv(DW,DH);const q=c.getContext('2d');q.imageSmoothingEnabled=false;if(dir==='s')drawDollSide(q,L,fr);else drawDoll(q,L,dir,fr);outline(c);
 let out=c;if(sc&&sc>1){out=cnv(DW*sc,DH*sc);const o=out.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(c,0,0,DW*sc,DH*sc)}else c.hd=true;
 return DCACHE2[key]=out}
// état visuel du héros à partir de la sauvegarde
function heroLook(over){const e=SV.eq,o=x=>x?{lk:x.lk,c:x.c}:null;
 const L={app:SV.app||LOOK_DEF,tete:o(e.tete),corps:o(e.corps)||{lk:'tunique',c:'lin'},cape:o(e.cape),pieds:o(e.pieds),w:{cls:SV.cls,t:e.arme?e.arme.t|0:0}};
 return over?Object.assign(L,over):L}
function signLook(cls,app){const S=SIGN[cls];return{app:app||SV.app||LOOK_DEF,tete:S.tete||null,corps:S.corps,cape:S.cape||null,pieds:S.pieds,w:{cls,t:S.arme}}}
function heroFrames(){if(typeof classFrames==='function'){const cf=classFrames(SV.cls||'tank');if(cf)return cf}const L=heroLook();return{d:[0,1,2].map(f=>bakeDoll(L,'d',f)),u:[0,1,2].map(f=>bakeDoll(L,'u',f)),s:[0,1,2].map(f=>bakeDoll(L,'s',f))}}
function dollURL(L,sc){return bakeDoll(L,'d',0,sc||4).toDataURL()}
// ---- compétences : identifiants, et nouvelles techniques à apprendre auprès du bibliothécaire ----
(()=>{const ids={tank:['bash','wall','skin','bastion'],rogue:['step','poison','reflex','dance'],hunter:['pierce','trap','hawk','rain'],tamer:['bite','rally','link','alpha']};
 for(const c in ids)CLASSES[c].sk.forEach((k,i)=>{k.id=c+'_'+ids[c][i];if(k.t==='Ultime')k.ult=1})
 const X={
 tank:[{id:'tank_taunt',n:'Cri de défi',t:'Active',cost:20,cd:10,d:'Provoque tous les ennemis proches : ils sont brièvement étourdis et subissent +25 % de dégâts pendant 5 s.',learn:{floor:3,gold:120}},
  {id:'tank_charge',n:'Charge au bouclier',t:'Active',cost:25,cd:8,d:'Fonce droit devant en renversant tout sur ton passage, et étourdit les ennemis touchés.',learn:{floor:6,quest:{k:'kills',t:'boar',n:15},qd:'Vaincre 15 sangliers'}},
  {id:'tank_quake',n:'Frappe sismique',t:'Active',cost:30,cd:12,d:'Frappe le sol : onde de choc autour de toi qui blesse et ralentit les ennemis.',learn:{floor:12,gold:450}},
  {id:'tank_thorns',n:'Épines de fer',t:'Passif',passive:1,d:'Renvoie 25 % des dégâts de mêlée subis à l’attaquant.',learn:{floor:15,quest:{k:'mats',m:'fer',n:6},qd:'Apporter 6 Fer'}},
  {id:'tank_judgment',n:'Jugement du rempart',t:'Ultime',ult:1,d:'Immense onde sacrée : dégâts massifs autour de toi, étourdit 2 s et rend 25 % de ta santé.',learn:{floor:25,quest:{k:'best',n:20},qd:'Vaincre le gardien de l’étage 20'}}],
 rogue:[{id:'rogue_fan',n:'Éventail de dagues',t:'Active',cost:20,cd:6,d:'Lance cinq dagues en éventail devant toi.',learn:{floor:3,gold:120}},
  {id:'rogue_smoke',n:'Bombe fumigène',t:'Active',cost:25,cd:12,d:'Nuage de fumée : tu deviens intouchable 1,5 s et les ennemis proches sont désorientés.',learn:{floor:6,quest:{k:'kills',t:'spider',n:15},qd:'Vaincre 15 araignées'}},
  {id:'rogue_backstab',n:'Coup dans le dos',t:'Active',cost:15,cd:9,d:'Ta prochaine attaque est un coup critique garanti à ×3.',learn:{floor:12,gold:450}},
  {id:'rogue_vampire',n:'Lames avides',t:'Passif',passive:1,d:'Chaque coup te rend 6 % des dégâts infligés en santé.',learn:{floor:15,quest:{k:'mats',m:'soie',n:6},qd:'Apporter 6 Soie d’araignée'}},
  {id:'rogue_twins',n:'Ombres jumelles',t:'Ultime',ult:1,d:'Pendant 8 s, une ombre répète chacun de tes coups.',learn:{floor:25,quest:{k:'best',n:20},qd:'Vaincre le gardien de l’étage 20'}}],
 hunter:[{id:'hunter_volley',n:'Salve',t:'Active',cost:20,cd:6,d:'Deux volées rapides de trois flèches en éventail.',learn:{floor:3,gold:120}},
  {id:'hunter_mark',n:'Marque du chasseur',t:'Active',cost:15,cd:8,d:'Marque la cible la plus proche : +40 % de dégâts contre elle pendant 8 s.',learn:{floor:6,quest:{k:'kills',t:'wolf',n:15},qd:'Vaincre 15 loups'}},
  {id:'hunter_net',n:'Filet',t:'Active',cost:15,cd:10,d:'Lance un filet qui immobilise les ennemis dans une zone pendant 3 s.',learn:{floor:12,gold:450}},
  {id:'hunter_wind',n:'Pas du vent',t:'Passif',passive:1,d:'+15 % de vitesse de déplacement et +8 % d’esquive.',learn:{floor:15,quest:{k:'mats',m:'plume',n:6},qd:'Apporter 6 Plumes'}},
  {id:'hunter_storm',n:'Flèche tempête',t:'Ultime',ult:1,d:'Une flèche géante qui transperce tout sur sa ligne avec des dégâts énormes.',learn:{floor:25,quest:{k:'best',n:20},qd:'Vaincre le gardien de l’étage 20'}}],
 tamer:[{id:'tamer_howl',n:'Hurlement',t:'Active',cost:20,cd:12,d:'Flocon hurle : les ennemis proches sont paralysés de peur puis ralentis.',learn:{floor:3,gold:120}},
  {id:'tamer_heal',n:'Soins sauvages',t:'Active',cost:25,cd:14,d:'Herbes et baume : rend 25 % de ta santé.',learn:{floor:6,quest:{k:'kills',t:'mushroom',n:15},qd:'Vaincre 15 champignons toxiques'}},
  {id:'tamer_pack',n:'Appel de la meute',t:'Active',cost:35,cd:18,d:'Deux loups spectraux mordent les ennemis proches pendant 8 s.',learn:{floor:12,gold:450}},
  {id:'tamer_bond',n:'Crocs partagés',t:'Passif',passive:1,d:'Les morsures de ton compagnon font +40 % de dégâts.',learn:{floor:15,quest:{k:'mats',m:'croc',n:8},qd:'Apporter 8 Crocs'}},
  {id:'tamer_spirit',n:'Esprit-loup',t:'Ultime',ult:1,d:'Pendant 10 s : +35 % de dégâts, +30 % de vitesse, et chaque coup te soigne un peu.',learn:{floor:25,quest:{k:'best',n:20},qd:'Vaincre le gardien de l’étage 20'}}]};
 for(const c in X)CLASSES[c].sk.push(...X[c])})();

// PNJ
const NPC_LOOK={
 aldebert:{app:{sex:'h',hair:'chauve',hc:'gris',beard:'sage',eyes:'plisse',ec:'gris',mouth:'neutre',skin:'clair'},corps:{lk:'robe',c:'#6a5a3a'},pieds:{lk:'bottes',c:'brun'},w:{cls:'staff'}},
 orin:{app:{sex:'h',hair:'chauve',hc:'gris',beard:'sage',eyes:'plisse',ec:'gris',mouth:'neutre',skin:'clair'},tete:{lk:'mage',c:'#5a3a8a'},corps:{lk:'robe',c:'#6a43a8'},pieds:{lk:'bottes',c:'brun'},w:{cls:'staff'}},
 brann:{app:{sex:'h',hair:'attache',hc:'auburn',beard:'fournie',eyes:'normal',ec:'vert',mouth:'serieux',skin:'hale'},tete:null,corps:{lk:'plates',c:'acier'},cape:{lk:'cape',c:'rouge'},pieds:{lk:'greves',c:'acier'},w:{cls:'tank',t:1}},
 lina:{app:{sex:'f',hair:'attache',hc:'noir',beard:'none',eyes:'rond',ec:'brun',mouth:'sourire',skin:'rose'},tete:null,corps:{lk:'robe',c:'#d86a8a'},pieds:{lk:'bottes',c:'brun'},w:{}},
 garrick:{app:{sex:'h',hair:'brosse',hc:'chatain',beard:'guerrier',eyes:'normal',ec:'brun',mouth:'neutre',skin:'hale'},tete:null,corps:{lk:'cuir',c:'#4a3a2a'},pieds:{lk:'bottes',c:'noir'},w:{}},
 pip:{app:{sex:'h',hair:'sauvage',hc:'chatain',beard:'none',eyes:'joyeux',ec:'brun',mouth:'grand',skin:'clair'},tete:{lk:'bandeau',c:'vert'},corps:{lk:'tunique',c:'vert'},pieds:{lk:'bottes',c:'brun'},back:'sac',w:{}},
 masque:{app:{sex:'h',hair:'court',hc:'noir',beard:'none',eyes:'plisse',ec:'violet',mouth:'neutre',skin:'hale'},tete:{lk:'capuche',c:'noir'},corps:{lk:'robe',c:'#24222a'},pieds:{lk:'bottes',c:'noir'},mask:true,w:{}},
 c1:{app:{sex:'f',hair:'long',hc:'chatain',beard:'none',eyes:'normal',ec:'bleu',mouth:'sourire',skin:'clair'},corps:{lk:'robe',c:'#5a8ac0'},pieds:{lk:'sandales'},w:{}},
 c2:{app:{sex:'f',hair:'tresse',hc:'blond',beard:'none',eyes:'rond',ec:'vert',mouth:'neutre',skin:'rose'},corps:{lk:'tunique',c:'#c8a050'},pieds:{lk:'bottes',c:'brun'},w:{}},
 c3:{app:{sex:'h',hair:'court',hc:'noir',beard:'bouc',eyes:'normal',ec:'brun',mouth:'neutre',skin:'brun'},tete:{lk:'casque',c:'acier'},corps:{lk:'mailles',c:'gris'},pieds:{lk:'bottes',c:'brun'},w:{cls:'tank',t:1}},
 c4:{app:{sex:'h',hair:'boucles',hc:'roux',beard:'troisj',eyes:'normal',ec:'ambre',mouth:'sourire',skin:'clair'},corps:{lk:'cuir',c:'brun'},pieds:{lk:'sandales'},w:{}}};
NPC_LOOK.champi=NPC_LOOK.c4;NPC_LOOK.alch=NPC_LOOK.lina||NPC_LOOK.c2;NPC_LOOK.weap=NPC_LOOK.garrick||NPC_LOOK.brann;NPC_LOOK.ecorce=NPC_LOOK.orin;
const NPCS={};Object.keys(NPC_LOOK).forEach(k=>{const L=NPC_LOOK[k];L.app=Object.assign({},LOOK_DEF,L.app);NPCS[k]=[0,1,2].map(f=>bakeDoll(L,'d',f))});
// compagnon : Flocon le louveteau (tiré de ton image)
const PUP=new Image();PUP.src=document.getElementById('pupsrc').textContent.trim();

// ---------- coiffures et barbes ----------
const HAIRB=(q,x,y,w,h,c,r)=>part(q,x,y,w,h,c,r==null?2:r);
function curls(q,pts,HP){pts.forEach(([x,y],i)=>{part(q,x,y,5,5,i%3?HP[1]:shade(HP[1],-.12),2)});pts.forEach(([x,y],i)=>{if(i%2)px(q,x+1,y+1,HP[2])})}
function hairBackF(q,A,HP){switch(A.hair){
 case'long':part(q,8,12,24,22,HP[0],4);break;
 case'attache':part(q,27,8,5,18,HP[0],2);px(q,27,10,'#6b4226',5,2);break;
 case'boucles':curls(q,[[6,8],[28,8],[5,14],[29,14],[6,20],[28,20],[10,3],[24,3],[17,1]],HP);break;
 case'sauvage':[[6,14,1,10,8,18],[33,14,38,10,31,18]].forEach(t=>{q.fillStyle=DOL;q.beginPath();q.moveTo(t[0],t[1]);q.lineTo(t[2],t[3]);q.lineTo(t[4],t[5]);q.fill()});break}}
function hairFrontF(q,A,HP){const c=HP[1],d=HP[0],l=HP[2];
 const spikes=(arr)=>arr.forEach(t=>{q.fillStyle=DOL;q.beginPath();q.moveTo(t[0]-1,t[1]+1);q.lineTo(t[2],t[3]-1);q.lineTo(t[4]+1,t[5]+1);q.fill();q.fillStyle=c;q.beginPath();q.moveTo(t[0],t[1]+1);q.lineTo(t[2],t[3]);q.lineTo(t[4],t[5]+1);q.fill();q.fillStyle=l;q.fillRect(t[2]-(t[2]>20?1:0),t[3]+2,1,2)});
 switch(A.hair){
 case'chauve':part(q,8,13,3,6,c,1);part(q,29,13,3,6,c,1);px(q,15,8,'#ffffff55',4,2);return;
 case'brosse':part(q,10,4,20,6,c,1);part(q,8,8,3,8,c,1);part(q,29,8,3,8,c,1);for(let x=11;x<29;x+=2)px(q,x,4,l);px(q,10,9,d,20,1);return;
 case'bandeau':{const w='#9a6a3a';part(q,8,13,3,7,c,1);part(q,29,13,3,7,c,1);part(q,9,4,22,10,w,5);px(q,10,8,shade(w,-.25),20,1);px(q,10,11,shade(w,-.25),20,1);px(q,12,5,shade(w,.3),6,1);part(q,4,9,5,3,w,1);part(q,3,12,3,5,shade(w,-.1),1);part(q,6,12,3,4,w,1);return}
 case'boucles':curls(q,[[9,4],[14,2],[19,2],[24,3],[28,6],[8,9],[29,11],[11,8],[17,6],[23,7],[8,14],[29,16]],HP);px(q,12,13,c,16,1);return;
 case'sauvage':spikes([[9,7,4,1,13,6],[13,5,14,-1,18,5],[18,4,22,-2,23,5],[22,5,28,0,28,7],[27,8,35,4,30,12],[10,9,3,7,10,13],[11,13,13,17,15,13],[17,13,19,17,21,13],[23,13,26,17,27,13]]);part(q,9,5,22,9,c,5);part(q,8,9,3,10,c,1);part(q,29,9,3,10,c,1);px(q,13,6,l,4,1);px(q,22,7,l,3,1);return;
 case'attache':part(q,9,5,22,8,c,5);px(q,19,5,d,1,7);px(q,13,6,l,4,1);px(q,23,6,l,3,1);part(q,8,9,3,14,c,1);part(q,29,9,3,14,c,1);return}
 // court, long, tresse
 part(q,9,5,22,9,c,5);
 for(let x=10;x<30;x+=3){px(q,x,13,c,2,2+((x/3|0)%2));px(q,x+1,15+((x/3|0)%2),DOL)}
 part(q,8,9,3,A.hair==='long'?22:9,c,1);part(q,29,9,3,A.hair==='long'?22:9,c,1);
 px(q,13,6,l,4,1);px(q,22,7,l,3,1);px(q,11,9,l,1,2);px(q,16,4,DOL,3,1);px(q,17,3,c,2,2);
 if(A.hair==='tresse')for(let k=0;k<6;k++)part(q,8+(k%2),23+k*3,3,3,c,1)}
function beardF(q,A,HP){const bm=HP[1],bd=HP[0],bl=HP[2];
 const must=(t)=>{px(q,15,21,bm,10,t||1);px(q,15,22,bm,1,1);px(q,24,22,bm,1,1)};
 switch(A.beard){
 case'troisj':q.globalAlpha=.38;for(let y=18;y<26;y++)for(let x=11;x<29;x++)if((x+y)%2&&(y>21||x<15||x>24))px(q,x,y,bd);q.globalAlpha=1;break;
 case'bouc':must();part(q,18,23,4,5,bm,1);break;
 case'courte':part(q,10,16,2,8,bm,0,1);part(q,28,16,2,8,bm,0,1);part(q,11,23,18,3,bm,1);must();break;
 case'fournie':case'guerrier':case'sage':
  part(q,9,15,3,11,bm,1);part(q,28,15,3,11,bm,1);part(q,10,22,20,6,bm,2);part(q,12,26,16,3,bm,2);px(q,14,20,bm,12,2);px(q,13,21,bm,2,2);px(q,25,21,bm,2,2);px(q,12,24,bl,3,1);px(q,23,25,bl,3,1);
  if(A.beard==='guerrier'){part(q,15,28,3,6,bm,1);part(q,22,28,3,6,bm,1);px(q,15,33,'#e7b84c',3,1);px(q,22,33,'#e7b84c',3,1);px(q,16,30,bd,1,2);px(q,23,30,bd,1,2)}
  if(A.beard==='sage'){part(q,11,27,18,7,bm,3);part(q,13,33,14,6,bm,3);part(q,16,38,8,4,bm,2);px(q,15,30,bl,1,6);px(q,20,32,bl,1,7);px(q,24,29,bl,1,5)}break}}
function hairBackView(q,A,HP){const c=HP[1],l=HP[2];
 if(A.hair==='chauve'){part(q,10,7,20,19,optV('skin',A.skin)[2],5);part(q,11,18,18,5,c,2);return}
 if(A.hair==='boucles'){part(q,9,5,22,21,c,6);curls(q,[[8,4],[14,2],[20,2],[26,4],[8,10],[27,10],[9,16],[26,16],[13,9],[20,9],[16,15],[11,20],[22,20]],HP);return}
 if(A.hair==='bandeau'){part(q,9,5,22,21,c,6);part(q,9,4,22,11,'#9a6a3a',5);part(q,17,12,6,4,'#8a5a2a',1);part(q,16,15,3,6,'#9a6a3a',1);part(q,21,15,3,5,'#9a6a3a',1);return}
 if(A.hair==='brosse'){part(q,10,4,20,20,c,4);return}
 part(q,9,5,22,21,c,6);px(q,14,8,l,5,1);px(q,13,13,shade(c,-.2),14,1);
 if(A.hair==='sauvage')[[9,8,2,3],[15,4,17,-1],[24,4,28,0],[30,8,37,4]].forEach(t=>{q.fillStyle=c;q.beginPath();q.moveTo(t[0],t[1]);q.lineTo(t[2],t[3]);q.lineTo(t[0]+5,t[1]+2);q.fill()});
 if(A.hair==='long')part(q,10,20,20,14,c,3);
 if(A.hair==='attache'){px(q,18,14,'#6b4226',4,2);part(q,18,16,4,14,c,2)}
 if(A.hair==='tresse')for(let k=0;k<5;k++)part(q,18+(k%2),22+k*3,3,3,c,1)}
// ---------- vue de profil (vers la droite) ----------
function drawDollSide(q,L,fr){
 const A=L.app,sk=optV('skin',A.skin)[2],HP=optV('hc',A.hc)[2],EC=optV('ec',A.ec)[2];
 const T_=L.tete,C=L.corps||{lk:'tunique',c:'lin'},K=L.cape,Pd=L.pieds,W=L.w||{};
 const col=o=>o?COLORS[o.c]?COLORS[o.c][1]:o.c:null;
 const top=col(C),robe=C.lk==='robe',plates=C.lk==='plates',mail=C.lk==='mailles';
 const shirt=C.lk==='cuir'?'#d8c8a0':top,sleeve=plates?'#9aa4b0':mail?'#8a8e98':C.lk==='chasse'?top:shirt,pants=plates?'#4a4a56':L.pants||'#5a4a3a';
 const hood=T_&&(T_.lk==='capuche'||T_.lk==='ombre'),helm=T_&&(T_.lk==='casque'||T_.lk==='heaume'),hat=T_&&T_.lk==='chapeau',mage=T_&&T_.lk==='mage';
 const lf=fr===1?3:fr===2?-2:0,lb=-lf,sw=fr===1?-2:fr===2?2:0;
 if(K)part(q,7,24,9,K.lk==='manteau'?25:21,shade(col(K),-.1),2);
 if(L.back==='sac')part(q,5,22,10,16,'#8a5a34',3);
 if(W.cls==='hunter'){part(q,9,17,4,13,'#7a4a24',1);px(q,9,14,'#f6f2e4',2,3);px(q,11,13,'#c8322f',2,3)}
 if(hood)part(q,8,3,22,24,shade(col(T_),-.15),7);
 if(!helm&&!hood&&!mage&&A.hair==='long')part(q,9,10,10,22,HP[0],3);
 if(!helm&&!hood&&!mage&&A.hair==='attache')part(q,5,9,6,15,HP[0],2);
 // bras arrière + jambe arrière
 part(q,20+sw,27,4,9,shade(sleeve,-.22),1);part(q,20+sw,35,4,3,shade(sk,-.15),1);
 const leg=(x,dark)=>{if(robe)return;part(q,x,38,5,9,dark?shade(pants,-.2):pants,1);
  if(!Pd||Pd.lk==='sandales'){part(q,x,46,7,4,dark?shade(sk,-.15):sk,1);px(q,x,47,'#6b4226',7,1)}else if(Pd.lk==='bottes')part(q,x,43,7,7,dark?shade(col(Pd),-.2):col(Pd),1);else part(q,x,42,7,8,dark?shade(col(Pd),-.2):col(Pd),1)};
 leg(16+lb,1);leg(17+lf,0);
 if(robe){part(q,12,26,15,23,top,2);part(q,16+lf,47,7,3,'#4a2e1a',1)}
 else{part(q,13,26,13,11,top,2);part(q,12,34,15,6,shade(top,-.12),2);
  if(C.lk==='cuir'){part(q,15,27,9,10,top,1);part(q,13,26,4,10,shirt,1)}
  if(C.lk==='chasse'||C.lk==='cuir')for(let i=0;i<9;i++)px(q,14+i,27+i,'#5a3a1a',2,1);
  if(mail)for(let y=27;y<37;y+=2)for(let x=14+(y%4?1:0);x<26;x+=2)px(q,x,y,'#5e626c');
  if(plates){px(q,16,28,'#d8e0ea',6,1);part(q,13,24,9,5,'#b8c2ce',2)}}
 px(q,13,33,'#4a2e1a',13,2);px(q,23,33,'#e7b84c',2,2);if(C.lk==='cuir'||C.lk==='chasse')part(q,13,35,4,3,'#7a4a24',1);
 if(K)part(q,12,24,12,3,col(K),1);
 // arme et bras avant
 const t=W.t|0;
 if(W.cls==='tank'){part(q,20,27,6,13,t>=1?'#8a5a2a':'#a07a4a',3);part(q,21,31,3,4,'#b8c2ce',1);
  if(t===2){part(q,27,22,2,14,'#6b4226',0);part(q,25,18,6,6,'#9aa4b0',2)}else{part(q,27,20,2,14,t?'#dfe7ef':'#c8a070',0);px(q,25,33,'#8a5a2a',6,2)}}
 if(W.cls==='hunter'){q.fillStyle=DOL;for(let y=22;y<46;y++){const x=29+Math.round(Math.sin((y-22)/24*Math.PI)*4);q.fillRect(x-1,y,3,1)}q.fillStyle=t?'#8a5a2a':'#b08850';for(let y=23;y<45;y++){const x=29+Math.round(Math.sin((y-22)/24*Math.PI)*4);q.fillRect(x,y,1,1)}px(q,28,23,'#f6f2e4',1,22)}
 if(W.cls==='rogue'){for(let k=0;k<7;k++){px(q,22+k-1,38-k*.4-1|0,DOL,3,3)}for(let k=0;k<7;k++)px(q,22+k,38-k*.4|0,t?'#dfe7ef':'#b8b8b8')}
 if(W.cls==='tamer'){q.strokeStyle=DOL;q.lineWidth=2;q.beginPath();q.arc(23,40,3,0,7);q.stroke();q.strokeStyle=t?'#6b4226':'#a08060';q.lineWidth=1;q.beginPath();q.arc(23,40,3,0,7);q.stroke()}
 if(W.cls==='staff'){part(q,25,12,2,30,'#6b4226',0);part(q,23,8,6,6,'#7fd3ff',3)}
 part(q,16-sw,27,4,9,sleeve,1);if(C.lk==='chasse'||W.cls==='hunter')px(q,16-sw,32,'#6b4226',4,2);part(q,16-sw,35,4,3,sk,1);
 // tête de profil
 part(q,11,7,19,19,sk,5);px(q,29,18,sk,1,3);px(q,30,19,shade(sk,-.15),1,2);
 if(!hood&&!helm){part(q,15,14,3,5,sk,1);px(q,16,16,shade(sk,-.25),1,2)}
 const e=EC;if(A.eyes==='plisse')px(q,23,18,e[0],3,1);else if(A.eyes==='joyeux'){px(q,23,18,e[0]);px(q,24,17,e[0]);px(q,25,18,e[0])}else{px(q,24,16,e[0],2,4);px(q,24,18,e[1],2,1);px(q,25,16,'#fff')}
 if(A.sex==='f')px(q,26,15,'#1a1010',1,2);
 if(!helm)px(q,23,14,A.hair==='chauve'?shade(sk,-.35):HP[0],4,1);
 q.globalAlpha=.5;px(q,23,20,'#ff8a8a',2,1);q.globalAlpha=1;
 const mask=L.mask||(T_&&T_.lk==='ombre');
 if(!mask){const bm=HP[1];
  if(A.beard==='troisj'){q.globalAlpha=.38;for(let y=18;y<26;y++)for(let x=19;x<29;x++)if((x+y)%2&&y>20)px(q,x,y,HP[0]);q.globalAlpha=1}
  if(A.beard==='bouc'){px(q,24,21,bm,5,1);part(q,25,23,3,4,bm,1)}
  if(A.beard==='courte'){part(q,19,20,9,5,bm,1);px(q,24,21,bm,5,1)}
  if(['fournie','guerrier','sage'].includes(A.beard)){part(q,18,18,12,9,bm,2);if(A.beard==='guerrier'){part(q,25,26,3,6,bm,1);px(q,25,31,'#e7b84c',3,1)}if(A.beard==='sage'){part(q,19,25,10,9,bm,3);part(q,21,33,7,6,bm,2);px(q,23,28,HP[2],1,8)}}
  px(q,25,22,A.sex==='f'?'#c8505a':'#9a4a3a',3,1)}
 else{part(q,19,19,11,7,'#24222c',2)}
 // cheveux de profil
 if(!helm&&!hood&&!mage){const c=HP[1],l=HP[2];
  if(A.hair==='chauve'){part(q,13,13,5,6,c,1)}
  else if(A.hair==='bandeau'){part(q,10,4,20,10,'#9a6a3a',5);px(q,11,8,'#7a4a24',18,1);part(q,6,8,5,3,'#9a6a3a',1);part(q,5,11,3,5,'#8a5a2a',1);part(q,10,10,7,10,c,2)}
  else if(A.hair==='boucles'){part(q,10,9,9,13,c,3);curls(q,[[9,3],[15,1],[21,2],[26,5],[8,9],[13,7],[19,6],[8,15],[13,13]],HP)}
  else if(A.hair==='brosse'){part(q,11,4,17,6,c,1);part(q,11,8,7,9,c,1);for(let x=12;x<27;x+=2)px(q,x,4,l)}
  else{part(q,10,9,9,13,c,3);part(q,10,5,19,9,c,5);px(q,25,12,c,4,2);px(q,27,14,c,2,1);px(q,15,6,l,5,1);
   if(A.hair==='sauvage')[[10,6,3,2],[15,4,13,-2],[21,4,24,-1],[11,12,4,14]].forEach(t=>{q.fillStyle=c;q.beginPath();q.moveTo(t[0],t[1]);q.lineTo(t[2],t[3]);q.lineTo(t[0]+5,t[1]+3);q.fill()});
   if(A.hair==='attache')px(q,8,10,'#6b4226',3,3);
   if(A.hair==='tresse')for(let k=0;k<6;k++)part(q,11+(k%2),20+k*3,3,3,c,1)}}
 if(helm){const s=col(T_);part(q,10,3,21,12,s,6);part(q,10,9,7,16,s,2);px(q,23,10,shade(s,-.45),8,1);px(q,12,6,shade(s,.3),6,1);if(T_.lk==='heaume'){part(q,14,0,4,4,'#c8322f',1);px(q,6,1,'#c8322f',9,2);px(q,4,3,'#c8322f',4,1)}}
 if(hood){const s=col(T_);part(q,8,3,21,10,s,6);part(q,8,8,9,19,s,3);px(q,17,10,shade(s,-.35),12,1)}
 if(hat){const s=col(T_);part(q,12,2,16,8,s,3);part(q,7,9,26,4,shade(s,-.1),2);px(q,12,8,'#6b4226',16,1);px(q,10,4,'#c8322f',3,2);px(q,6,2,'#f6f2e4',4,2)}
 if(mage){const s=col(T_);part(q,6,9,28,4,s,2);q.fillStyle=DOL;q.beginPath();q.moveTo(11,10);q.lineTo(14,-1);q.lineTo(28,10);q.fill();q.fillStyle=s;q.beginPath();q.moveTo(12,10);q.lineTo(14,0);q.lineTo(27,10);q.fill()}
 if(T_&&T_.lk==='bandeau'){px(q,10,10,col(T_),20,2);part(q,6,11,4,4,col(T_),1)}
 if(T_&&T_.lk==='cerclet'){px(q,11,10,'#e7c46a',19,1)}}
