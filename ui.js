'use strict';
const uIcon=id=>(UICON[id]&&SPR['ic_'+UICON[id]]&&sprURL('ic_'+UICON[id]))||icon(UNIQ[id].ic,UCOL[id]);
// ===== menus : carte, sac, journal, personnage, apparence, tableau, téléportation, boutique, forge =====
const UI={open:false,mode:'tab',tab:'perso',arg:null,sel:null,confirm:false,acc:null,first:false};
let SHOP={id:''};
function refreshShop(){SHOP={id:''}}
function navIcon(k){return cnv(24,24,q=>{switch(k){
 case'carte':D.p(q,'#e8d4a0',[[3,5],[9,3],[15,5],[21,3],[21,19],[15,21],[9,19],[3,21]]);D.l(q,'#8a6a3a',1,[[9,3],[9,19]]);D.l(q,'#8a6a3a',1,[[15,5],[15,21]]);D.l(q,'#a8322f',1.4,[[5,15],[8,11],[12,13],[17,8]]);D.c(q,'#a8322f',17,8,1.6);break;
 case'sac':D.e(q,'#9a6a3a',12,15,8,7);D.r(q,'#7a4a24',8,5,8,5);D.r(q,'#e7b84c',10,9,4,2);D.e(q,'#b8844a',10,13,3,2);break;
 case'journal':D.r(q,'#7a2a2a',4,3,16,18);D.r(q,'#f2e8d0',6,4,13,16);D.r(q,'#7a2a2a',4,3,3,18);D.l(q,'#8a7a5a',1,[[9,8],[17,8]]);D.l(q,'#8a7a5a',1,[[9,11],[17,11]]);D.l(q,'#8a7a5a',1,[[9,14],[15,14]]);D.r(q,'#e7b84c',15,2,2,6);break;
 case'perso':D.p(q,'#b8c2ce',[[4,4],[20,4],[20,12],[12,21],[4,12]]);D.p(q,'#7d8a99',[[12,4],[20,4],[20,12],[12,21]]);D.r(q,'#c8322f',11,6,2,12);D.r(q,'#c8322f',7,10,10,2);break;
 case'param':D.c(q,'#e8d4a0',12,12,8);D.c(q,'#5a3a20',12,12,3.5);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;D.r(q,'#e8d4a0',12+Math.cos(a)*9-2,12+Math.sin(a)*9-2,4,4)}break}}).toDataURL()}
const NAVI={};['carte','sac','journal','perso','param'].forEach(k=>NAVI[k]=navIcon(k));
document.querySelectorAll('[data-open]').forEach(b=>{const i=b.querySelector('img');if(i)i.src=NAVI[b.dataset.open]});
document.querySelectorAll('#mnav button').forEach(b=>{const i=b.querySelector('img');if(i)i.src=NAVI[b.dataset.v]});
function openMenu(tab){if(!SV.cls||DLG.open)return;UI.open=true;UI.mode='tab';UI.tab=tab;UI.sel=null;UI.acc=null;UI.confirm=false;renderMenu()}
function openMode(m,arg){UI.open=true;UI.mode=m;UI.arg=arg;UI.sel=null;UI.acc=null;renderMenu()}
function closeMenu(){if(!SV.cls||UI.first)return;UI.open=false;$('menu').hidden=true;save()}
const bar=(v,m,c,l)=>`<div class="sbar"><span>${l}</span><div class="bt"><i style="width:${Math.max(0,Math.min(100,v/m*100))}%;background:${c}"></i><b>${Math.round(v)} / ${Math.round(m)}</b></div></div>`;
const stat=(ic,l,v)=>`<div class="st"><span>${ic} ${l}</span><b>${v}</b></div>`;
const PH={tete:'tete',corps:'corps',cape:'cape',pieds:'pieds'};
function slotBtn(it,ph,act,v,sel){return `<button class="slot${sel?' sel':''}" style="--rc:${it?RCOL[it.r]:'#6a4a2a'}" data-a="${act}" data-v="${v}" aria-label="${esc(it?it.n:ph)}"><img src="${it?gIcon(it):icon(ph,'#6a5a4a')}" class="${it?'':'ph'}" alt=""></button>`}
function accBtn(id,i){return `<button class="slot${UI.acc===i?' sel':''}" style="--rc:${id?'#e7b84c':'#6a4a2a'}" data-a="acc" data-v="${i}" aria-label="${id?esc(UNIQ[id].n):'Emplacement libre'}"><img src="${id?uIcon(id):icon('anneau','#6a5a4a')}" class="${id?'':'ph'}" alt=""></button>`}
function gearDetail(it,where){const eq=eqOf(it),ok=!clsLocked(it)||it.w===SV.cls;
 const cmp=eq&&eq!==it?['atk','hp','def','crit','spd','dodge'].map(k=>{const d=(it[k]||0)-(eq[k]||0);return d?`<span class="${d>0?'up':'dn'}">${{atk:'Attaque',hp:'PV',def:'Défense',crit:'Critique',spd:'Vitesse',dodge:'Esquive'}[k]} ${d>0?'+':''}${d}</span>`:''}).join(''):'';
 return `<div class="det"><img src="${gIcon(it)}" alt=""><div><b style="color:${RTXT[it.r]}">${esc(it.n)}</b><small>${RAR[it.r]} · ${it.s==='off'?OFFN[it.w]:SLOTN[it.s]} · étage ${it.lv}${it.fg?' · Forgé':''}</small>
 <p>${gStats(it).join(' · ')}</p>${cmp?`<p class="cmp">Comparé à ton équipement : ${cmp}</p>`:''}${ok?'':`<p class="dn">Réservé au ${CLASSES[it.w].n}</p>`}
 <div class="row">${where==='eq'?(it.s==='corps'?'':`<button data-a="unequip" data-v="${(UI.sel&&UI.sel.sl)||it.s}">${tr('Retirer')}</button>`):`${ok?`<button class="pri" data-a="equip" data-v="${it.u}">${tr('Équiper')}</button>`:''}${UI.mode==='shop'?`<button data-a="sell" data-v="${it.u}">Vendre ${it.val} or</button>`:''}<button data-a="drop" data-v="${it.u}">${tr('Jeter')}</button>`}</div></div></div>`}
const inTown=()=>LV&&(LV.kind==='hub'||LV.kind==='town');
function renderMenu(){
 const m=$('menu');m.hidden=false;const b=$('mb');let h='',title='';
 $('mnav').hidden=UI.mode!=='tab';$('mclose').hidden=!SV.cls||UI.first;
 if(UI.mode==='tab'){
  document.querySelectorAll('#mnav button').forEach(x=>x.classList.toggle('on',x.dataset.v===UI.tab));
  if(UI.tab==='perso'){title=tr('Personnage');const c=CLASSES[SV.cls];
   const det=UI.sel&&UI.sel.eq?gearDetail(UI.sel.it,'eq'):'';
   let accPick='';if(UI.acc!==null){const own=Object.keys(SV.items).filter(k=>!SV.acc.includes(k));const cur=SV.acc[UI.acc];
    accPick=`<div class="det"><div><b>${tr('Reliques')} · ${UI.acc+1}</b>${cur?`<p>${esc(UNIQ[cur].n)} : ${UNIQ[cur].fx}</p><div class="row"><button data-a="remacc" data-v="${UI.acc}">${tr('Retirer')}</button></div>`:''}
    ${own.length?`<div class="row">${own.map(k=>`<button class="pri" data-a="setacc" data-v="${k}">${esc(UNIQ[k].n)}</button>`).join('')}</div>`:`<p class="mut">Aucun objet unique disponible. Les défis légendaires du journal en donnent.</p>`}</div></div>`}
   const row=(sl)=>{const it=SV.eq[sl],on=UI.sel&&UI.sel.eq&&UI.sel.it===it&&it;return `<button class="erow${on?' sel':''}" data-a="slot" data-v="${sl}"><span class="sl">${tr(SLOTN[sl])}</span><span class="ic" style="--rc:${it?RCOL[it.r]:'#8a6a3a'}"><img src="${it?gIcon(it):icon(sl==='arme'?WIC[SV.cls]:PH[sl],'#8a7a6a')}" alt=""></span><span class="nm">${it?`<b style="color:${RTXT[it.r]}">${esc(it.n)}</b><small>${gStats(it).join(' · ')}</small>`:`<i>— ${tr('vide')} —</i>`}</span></button>`};
   h+=`<section class="pn"><div class="hero"><img src="${heroPortrait()}" alt=""><div><b>${esc(SV.name||c.n)}</b><small>${c.n} · ${tr('Nv')} ${SV.lvl}${SV.hard?' · Mode extrême':''}</small>${bar(P.hp,STC.mhp,'#b0302c',tr('Santé'))}${bar(P.mp,STC.mmp,'#2f5aa0',tr('Mana'))}${bar(SV.xp,need(),'#b8862a',tr('Expérience'))}</div></div><p class="mut c">L'équipement et les reliques se gèrent dans l'Inventaire.</p></section>
    <section class="pn"><h3>${tr('Statistiques')}</h3>
    ${SV.pts>0?`<div class="pts"><b>${tr('Points à répartir')} : ${SV.pts}</b><small>Touche + pour renforcer une stat</small></div>`:''}
    <div class="st6">${[['❤','PV','Points de vie',STC.mhp,'pv','+5 PV'],['✧','Mana','Énergie des compétences · +6/s',STC.mmp,null],['⚔','ATK','Dégâts physiques et à distance',Math.round(STC.atk),'atk','+1 ATK'],
     ['◈','DEF',`Réduit les dégâts subis de ${Math.round(STC.red*100)} %`,STC.def,'def','+3 DEF'],['»','VIT',`${(1/STC.as).toFixed(1)} coups/s · vitesse ${Math.round(STC.spd)} · esquive ${STC.dodge} %`,STC.vit,'vit','+2 VIT'],
     ['✦','CRIT',`Dégâts ×${(STC.cd/100).toFixed(1)}${SV.cls==='rogue'?' (×2 sur les compétences)':''}`,STC.crit+' %','crit','+1 %']].map(([ic,n,d,v,k,hint])=>`<div class="s"><i>${ic}</i><span><b>${n}</b><small>${d}</small></span><b>${v}</b>${k&&SV.pts>0?`<button class="plus pri" data-a="attr" data-v="${k}" aria-label="${hint}" title="${hint}">+</button>`:'<span></span>'}</div>`).join('')}</div>
    <p class="mut c">Chaque niveau augmente tes stats de base et donne 1 point. Dégâts infligés = ATK × multiplicateur − DEF ennemie × 0,5 (au moins 1).</p>
    </section>
    <section class="pn"><h3>${tr('Compétences')}</h3>
    <div class="slots">${SV.load.map((id,i)=>{const k=id&&hasSk(id)&&SKD(id);return`<div class="slt${UI.pick===i?' on':''}"><button data-a="pick" data-v="${i}"><small>${i===3?'Ultime':'Emplacement '+(i+1)}</small><b>${k?esc(k.n):'—'}</b></button></div>`}).join('')}</div>
    <p class="mut c">${UI.pick!=null?`Choisis une compétence pour ${UI.pick===3?"l'emplacement Ultime":"l'emplacement "+(UI.pick+1)} :`:'Touche un emplacement, puis une compétence apprise. Clavier : E, R, T, et F pour l’ultime.'}</p>
    <div class="erows">${c.sk.map(k=>{const own=hasSk(k.id),fit=UI.pick!=null&&own&&!k.passive&&(UI.pick===3?!!k.ult:!k.ult);
     return`<div class="erow skr${own?'':' locked'}"><span class="sl">${k.t}</span><span class="nm"><b>${esc(k.n)}</b><small>${esc(k.d)}</small><small class="mut">${!own?(k.learn?'À apprendre auprès de Romain, le gardien des connaissances, dans la bibliothèque':'Débloquée au niveau '+k.lv):k.passive?'Toujours active':k.ult?'Se lance quand la jauge d’ultime est pleine':k.cost+' mana · recharge '+k.cd+' s'}</small></span>${fit?`<button class="pri" data-a="assign" data-v="${k.id}">Équiper</button>`:own?(SV.load.includes(k.id)?'<em class="tag up">Équipée</em>':'<em class="tag up">✓</em>'):'<em class="tag">🔒</em>'}</div>`}).join('')}</div></section>`}
  if(UI.tab==='sac'){const c=CLASSES[SV.cls];title=tr('Inventaire')+' · '+c.n;
   const score=it=>(it.atk||0)*3+(it.hp||0)+(it.def||0)*2+(it.crit||0)+(it.spd||0)*.5+(it.dodge||0);
   const slot=(sl)=>{const it=SV.eq[sl],on=UI.sel&&UI.sel.eq&&UI.sel.it===it&&it;const ph={tete:'tete',corps:'corps',jambes:'jambes',pieds:'pieds',cape:'cape',arme:WIC[SV.cls],off:{tank:'bouclier',rogue:'dague',hunter:'carquois',tamer:'collier'}[SV.cls],bague1:'anneau',bague2:'anneau',talis:'amulette'}[sl];
    const pk=slotPh(sl),pu=!it&&sprGet(pk)&&sprURL(pk);return `<button class="islot${on?' sel':''}${it?'':' empty'}" data-a="slot" data-v="${sl}"><span class="ic${pu?' ph':''}" style="--rc:${it?RCOL[it.r]:'#4a5a7a'}"><img src="${it?gIcon(it):pu||icon(ph,'#6a7a94')}" alt=""></span><span><b>${esc(slotN(sl))}</b><small style="${it?'color:'+RTXT[it.r]:''}">${it?esc(it.n)+(it.up?' +'+it.up:''):'— '+tr('vide')+' —'}</small></span></button>`};
   const rel=(i)=>{const id=SV.acc[i];return `<button class="islot${UI.acc===i?' sel':''}" data-a="acc" data-v="${i}"><span class="ic" style="--rc:${id?'#e7b84c':'#4a5a7a'}"><img src="${id?uIcon(id):icon('amulette','#6a7a94')}" alt=""></span><span><b>Artefact ${i+1}</b><small class="${id?'gold':''}">${id?esc(UNIQ[id].n):'— '+tr('vide')+' —'}</small></span></button>`};
   let accPick='';if(UI.acc!==null){const own=Object.keys(SV.items).filter(k=>!SV.acc.includes(k));const cur=SV.acc[UI.acc];
    accPick=`<div class="det"><div><b>Relique ${UI.acc+1}</b>${cur?`<p>${esc(UNIQ[cur].n)} : ${UNIQ[cur].fx}</p><div class="row"><button data-a="remacc" data-v="${UI.acc}">${tr('Retirer')}</button></div>`:''}
    ${own.length?`<div class="row">${own.map(k=>`<button class="pri" data-a="setacc" data-v="${k}">${esc(UNIQ[k].n)}</button>`).join('')}</div>`:`<p class="mut">Aucun objet unique disponible. Les défis légendaires du journal en donnent.</p>`}</div></div>`}
   const hk='cls_'+SV.cls+'_f_k0',hsrc=(SPR[hk]&&sprURL(hk))||heroPortrait();
   // objets du sac : équipement, consommables, matériaux, objets uniques
   const cells=[];
   SV.bag.forEach(it=>{const eq=eqOf(it),ok=!clsLocked(it)||it.w===SV.cls,d=eq?score(it)-score(eq):1;cells.push(`<button class="cell${UI.sel&&UI.sel.it===it?' sel':''}" style="--rc:${RCOL[it.r]}" data-a="sel" data-v="${it.u}" title="${esc(it.n)}"><img src="${gIcon(it)}" alt="">${!ok?'<i class="no">✕</i>':d>0?'<i class="up">▲</i>':''}</button>`)});
   [['pot',potIcon('hp'),SV.pot],['mpot',potIcon('mp'),SV.mpot||0],['anti',icon('potion','#8ac83a'),SV.anti],['scroll',icon('mat','#b36bff'),SV.scroll]].forEach(([k,src,n])=>{if(n>0)cells.push(`<button class="cell${UI.cons===k?' sel':''}" style="--rc:#6a7a94" data-a="cons" data-v="${k}"><img src="${src}" alt=""><em>×${n}</em></button>`)});
   Object.keys(MATS).filter(k=>SV.mats[k]).forEach(k=>cells.push(`<button class="cell${UI.cons==='m:'+k?' sel':''}" style="--rc:#4a5a7a" data-a="cons" data-v="m:${k}"><img src="${matIcon(k)}" alt=""><em>×${SV.mats[k]}</em></button>`));
   Object.keys(SV.items).forEach(k=>cells.push(`<button class="cell${UI.cons==='u:'+k?' sel':''}" style="--rc:#e7b84c" data-a="cons" data-v="u:${k}"><img src="${uIcon(k)}" alt=""></button>`));
   const cap=Math.max(30,Math.ceil((cells.length+1)/10)*10);while(cells.length<cap)cells.push('<span class="cell empty"></span>');
   let info='';if(UI.cons){const k=UI.cons;
    if(k==='pot')info=`<div class="det"><img src="${potIcon('hp')}" alt=""><div><b>${tr('Potion de soin')} (×${SV.pot})</b><p>Rend 40 % de la santé. Se boit avec le bouton Potion.</p></div></div>`;
    else if(k==='mpot')info=`<div class="det"><img src="${potIcon('mp')}" alt=""><div><b>Potion de mana (×${SV.mpot||0})</b><p>Rend 50 % de la mana.</p><div class="row"><button class="pri" data-a="use" data-v="mpot">${tr('Utiliser')}</button></div></div></div>`;
    else if(k==='anti')info=`<div class="det"><img src="${icon('potion','#8ac83a')}" alt=""><div><b>${tr('Antidote')} (×${SV.anti})</b><p>Soigne poison et saignement.</p><div class="row"><button class="pri" data-a="use" data-v="anti">${tr('Utiliser')}</button></div></div></div>`;
    else if(k==='scroll')info=`<div class="det"><img src="${icon('mat','#b36bff')}" alt=""><div><b>${tr('Parchemin de téléportation')} (×${SV.scroll})</b><p>Ramène au camp de l'étage, butin sécurisé.</p><div class="row"><button class="pri" data-a="use" data-v="scroll">${tr('Utiliser')}</button></div></div></div>`;
    else if(k.startsWith('m:')){const m=k.slice(2);if(SV.mats[m])info=`<div class="det"><img src="${matIcon(m)}" alt=""><div><b>${MATS[m][0]} (×${SV.mats[m]})</b><p>Matériau de monstre. Les forgerons s'en servent pour fabriquer et améliorer l'équipement.</p>${UI.mode==='shop'?`<div class="row"><button data-a="sellmat" data-v="${m}">Vendre ${matPrice(m)} or</button></div>`:''}</div></div>`}
    else if(k.startsWith('u:')){const u=k.slice(2);info=`<div class="det"><img src="${uIcon(u)}" alt=""><div><b class="gold">${esc(UNIQ[u].n)}</b><p>${UNIQ[u].fx}${SV.acc.includes(u)?' · porté':''}</p><p class="mut">Se porte dans un emplacement d'artefact.</p></div></div>`}}
   const det=UI.sel&&UI.sel.it?gearDetail(UI.sel.it,UI.sel.eq?'eq':'bag'):accPick||info;
   h+=`<section class="pn inv"><div class="ihead"><b>${tr('Nv')} ${SV.lvl}</b><span><i class="hp">PV</i> ${Math.ceil(P.hp)} / ${STC.mhp} · <i class="mp">PM</i> ${Math.round(P.mp)} / ${STC.mmp} · <i class="po">●</i> ${SV.gold} or · ◆ ${SV.cris||0}</span></div>
    <div class="igrid"><div class="icol">${['tete','corps','cape','jambes','pieds'].map(slot).join('')}</div>
     <div class="imid"><div class="ped"><img src="${hsrc}" alt=""></div><div class="istat">ATQ : ${Math.round(STC.atk)} • DEF : ${STC.def} • VIT : ${STC.vit} • CRIT : ${STC.crit} %</div><div class="irel"><small>Reliques</small><div>${SV.acc.map((id,i)=>`<button class="cell${UI.acc===i?' sel':''}" style="--rc:${id?'#e7b84c':'#3a4660'}" data-a="acc" data-v="${i}" title="${id?esc(UNIQ[id].n):'Relique '+(i+1)}">${id?`<img src="${uIcon(id)}" alt="">`:''}</button>`).join('')}</div></div></div>
     <div class="icol">${['arme','off','talis','bague1','bague2'].map(slot).join('')}</div></div>
    <div class="ibag"><h4>Sac à dos — objets (${SV.bag.length}/30 équipements)</h4><div class="cells">${cells.join('')}</div></div>${det}</section>
   ${(Object.keys(SV.carry.mats).length||SV.carry.gold)?`<p class="warn">Butin porté sur toi depuis le dernier camp : ${SV.carry.gold} or${Object.keys(SV.carry.mats).length?' et des matériaux':''}. Il sera perdu si tu tombes avant de rentrer en ville.</p>`:''}`}
  if(UI.tab==='journal'){title=tr('Journal de quêtes');
   const main=SV.q!==1?"Parle au vieux sage Michel, sur l'Île d'Aube.":SV.best>=100?'Tu as gravi les Cent Étages !':`Vaincre le gardien de l'étage ${SV.best+1}. Plus haut étage atteint : ${SV.top}.`;
   const prog={aube:SV.best>=10?"Retente l'exploit en retournant au donjon de l'étage 10.":`Plus haut étage vaincu : ${SV.best}/10`,vent:SV.best>=19?'Fonce sur le gardien dès ton entrée !':"Atteins l'étage 20.",givre:SV.shards.length+' / 7 éclats trouvés',
    ombre:SV.top>=31?'Cherche dans les ruelles les plus éloignées de la grande place.':"Atteins la cité d'Aurelia.",fortune:SV.golden+' / 3 Gluants dorés',phenix:'Série actuelle : '+SV.streak+' / 5',ecu:'Plus haut étage vaincu : '+SV.best+' / 100'};
   const rev=Object.keys(UNIQ).filter(k=>SV.rev[k]),hid=Object.keys(UNIQ).length-rev.length;
   {const C=[[1,'La promesse d’Aymeric',"Le roi Aymeric envoie ses champions gravir la Tour aux Cent Étages. Celui qui atteindra le sommet, dit-il, libérera le royaume."],
     [10,'Une lueur qui monte',"Quand le premier Grand Gardien est tombé, une lueur violette s'est élevée de sa dépouille et a filé vers le haut de la tour."],
     [20,'Les registres de Romain',"Il y a deux siècles, un roi nommé Aymeric envoyait déjà des chevaliers dans la tour. Son portrait ressemble trait pour trait à notre roi."],
     [30,'Aymeric ne dort plus',"La reine raconte qu'Aymeric ne quitte plus la plus haute fenêtre et dit « sentir » l'avancée de ses champions."],
     [50,'Chaque victoire est une offrande',"Chaque créature abattue, chaque gardien vaincu libère une essence qui remonte jusqu'au souverain. Plus tu montes, plus il devient fort."],
     [70,'Des yeux violets',"Les yeux d'Aymeric brillent de la même lueur que les essences. Il n'a jamais eu besoin de se battre : ses champions récoltent pour lui."],
     [90,'Ce qui t’attend au sommet',"Au 100e étage attend un souverain gorgé de toute la force récoltée durant l'ascension. Le dernier gardien, c'est Aymeric lui-même, devenu Aymeric le Terrible."]].filter(c=>SV.best>=c[0]||(c[0]===1&&SV.q===1));
    if(C.length)h+=`<section class="pn"><h3>Chroniques de la Tour</h3>${C.map(c=>`<div class="q"><div><b>${c[1]}</b><p>${c[2]}</p></div></div>`).join('')}${SV.best>=10?`<p class="mut">Essence montée vers le sommet : <b style="color:#c89aff">${SV.kpow||0}</b></p>`:''}</section>`}
   h+=`<section class="pn"><h3>Quête principale</h3><div class="q"><div><b>La Tour aux Cent Étages</b><p>${main}</p><p class="mut">Chaque étage : camp → terres → donjon → salle du gardien.</p></div></div></section>
   <section class="pn"><h3>Quêtes du tableau <small>${SV.quests.length}/4</small></h3>${SV.quests.map(q=>`<div class="q ${qDone(q)?'ok':''}"><div><b>${esc(q.title)}</b> ${qDone(q)?'<em>À réclamer</em>':'<em class="go">En cours</em>'}<p>${esc(q.txt)}</p><p class="mut">Étage ${q.f} · ${q.k==='mini'?(q.c?'1/1':'0/1'):qProgress(q)+'/'+q.n} · Récompense : ${q.gold} or, ${q.xp} XP</p></div></div>`).join('')||'<p class="mut">Aucune quête acceptée. Consulte le tableau dans un camp.</p>'}</section>
   <section class="pn"><h3>Défis légendaires</h3>${rev.map(k=>{const u=UNIQ[k],ok=SV.items[k];return `<div class="q ${ok?'ok':''}"><img src="${icon(u.ic,ok?UCOL[k]:'#6a5a4a')}" alt=""><div><b>${esc(u.n)}</b> ${ok?'<em>Obtenu</em>':'<em class="go">En cours</em>'}<p>${u.how}</p><p class="mut">Récompense : ${u.fx} · ${ok?'Terminé':prog[k]}</p></div></div>`}).join('')}
   ${hid?`<div class="q lock"><div><b>??? × ${hid}</b><p class="mut">D'autres défis restent cachés. Continue de gravir la Tour et d'écouter les habitants.</p></div></div>`:''}</section>`}
  if(UI.tab==='carte'){title=tr('Carte');
   const pct=Math.round(LV.seen.reduce((a,b)=>a+b,0)/LV.seen.length*100);
   h+=`<section class="pn"><h3>${esc(LV.name)} <small>${pct} % exploré</small></h3><canvas id="mapc" width="${LV.W*12}" height="${LV.H*12}"></canvas>
   <p class="mut leg"><i style="background:#ffe066"></i>Toi <i style="background:#7fd3ff"></i>Habitants <i style="background:#f2c14e"></i>Marchand <i style="background:#b8c0c8"></i>Forge <i style="background:#e8dcb8"></i>Quêtes <i style="background:#7af0ff;border-radius:0;transform:rotate(45deg)"></i>Téléporteur <i style="background:#c8803a;border-radius:0"></i>Camp <i style="background:#2a2028;border:1px solid #e8b04a"></i>Donjon <i style="background:#a8302c"></i>Gardien <i style="background:#8a5a2a;border-radius:0"></i>Coffre <i style="background:#e0483a"></i>Monstres proches</p></section>
   <section class="pn"><h3>La Tour aux Cent Étages</h3><div class="tower">${BIO.map((B,i)=>{const seen=SV.top>i*10;return `<div class="${seen?'':'lock'}"><span>${i*10+1}–${i*10+10}</span><b>${seen?esc(B.n):'??? — inexploré'}</b>${SV.best>=i*10+10?'<em>Grand Gardien vaincu</em>':''}</div>`}).reverse().join('')}</div></section>`}
  if(UI.tab==='param'){title=tr('Paramètres');const c=CLASSES[SV.cls],v=Object.assign({m:70,s:100,a:100,mu:55},SV.vol);
   const sl=(k,l)=>`<label class="vol"><span>${tr(l)}</span><input type="range" min="0" max="100" value="${v[k]}" data-vol="${k}" aria-label="${tr(l)}"><b>${v[k]}</b></label>`;
   h+=`<section class="pn"><h3>${tr('Langue')}</h3><div class="chips">${LANGS.map(([k,l])=>`<button class="chip${(SV.lang||'fr')===k?' on':''}" data-a="lang" data-v="${k}">${l}</button>`).join('')}</div><p class="mut">${tr('Les dialogues et les noms d’objets restent en français pour le moment.')}</p></section>
   <section class="pn"><h3>${tr('Son')}</h3>${sl('m','Volume général')}${sl('s','Effets')}${sl('a','Ambiance')}${sl('mu','Musique')}<div class="row"><button data-a="snd">${SV.snd===0?tr('Activer le son'):tr('Couper le son')}</button></div></section>
   <section class="pn"><h3>${tr('Graphismes')}</h3><div class="chips">${[['3d','3D haute qualité'],['3dl','3D légère'],['2d','2D classique']].map(([k,l])=>`<button class="chip${(SV.gfx||'3d')===k?' on':''}" data-a="gfx" data-v="${k}" ${k!=='2d'&&!G3.ok?'disabled':''}>${tr(l)}</button>`).join('')}</div>${G3.ok?'':'<p class="mut">La 3D n\'est pas disponible sur cet appareil.</p>'}</section>
   <section class="pn"><h3>${tr('Héros')}</h3><p>${esc(SV.name||'Sans nom')} — ${esc(c.n)}${SV.hard?' · <b class="dn">Mode extrême</b>':''}</p>${inTown()?`<div class="row"><button data-a="mode" data-v="class">${tr('Changer de classe')}</button></div>`:'<p class="mut">La classe se change dans un camp.</p>'}</section>
   ${LV.kind==='field'||LV.kind==='dungeon'?`<section class="pn"><h3>${tr('Expédition')}</h3><div class="row"><button data-a="home">${tr('Rentrer au camp')}</button></div><p class="mut">Ton butin sera mis à l'abri.</p></section>`:''}
   <section class="pn"><h3>${tr('Partie')}</h3><p class="mut">La partie est sauvegardée automatiquement dans ce navigateur.</p><div class="row"><button class="danger" data-a="newgame">${UI.confirm?tr('Confirmer : tout effacer ?'):tr('Nouvelle partie')}</button></div></section>
   <section class="pn"><h3>${tr('Commandes clavier')}</h3><p class="mut">Flèches ou ZQSD : bouger · Espace : attaquer, parler, ouvrir · E : compétence · P : potion · J : journal · I : sac · M : carte · C : personnage · Échap : fermer</p></section>`}
 }else if(UI.mode==='shop'){const s=stock(UI.arg);title=UI.arg==='alch'?'Étal de l’alchimiste':UI.arg==='weap'?'Armes et armures':tr(UI.arg==='lina'?'Échoppe de Lina':'Échoppe du marchand');
  const sel=UI.sel&&!UI.sel.eq?gearDetail(UI.sel.it,'bag'):'';
  h+=`<section class="pn"><h3>À vendre <small>${SV.gold} or</small></h3>${s.items.map((o,i)=>o.sold?'':`<div class="mat">${o.k==='pot'?`<img src="${potIcon('hp')}" alt=""><span>Potion de soin<br><small>Rend 40 % de la santé</small></span>`:o.k==='mpot'?`<img src="${potIcon('mp')}" alt=""><span>Potion de mana<br><small>Rend 50 % de la mana</small></span>`:o.k==='anti'?`<img src="${icon('potion','#8ac83a')}" alt=""><span>Antidote<br><small>Soigne poison et saignement</small></span>`:o.k==='scroll'?`<img src="${icon('mat','#b36bff')}" alt=""><span>Parchemin de téléportation<br><small>Retour immédiat au camp de l'étage</small></span>`:`<img src="${gIcon(o.it)}" alt=""><span><b style="color:${RTXT[o.it.r]}">${esc(o.it.n)}</b><br><small>${gStats(o.it).join(' · ')}</small></span>`}<button class="pri" data-a="${o.k==='gear'?'pv':'buy'}" data-v="${i}" ${SV.gold<o.price?'disabled':''}>${o.price} or</button></div>${UI.pv===i&&o.k==='gear'?cmpPanel(o.it,'buy',i,'Acheter '+o.price+' or'):''}`).join('')}</section>
  <section class="pn"><h3>Vendre ton équipement</h3>${sel}<div class="grid">${SV.bag.map(it=>slotBtn(it,'','sel',it.u,UI.sel&&UI.sel.it===it)).join('')||'<p class="mut">Rien à vendre.</p>'}</div></section>
  <section class="pn"><h3>Vendre des matériaux</h3>${Object.keys(MATS).filter(k=>SV.mats[k]).map(k=>`<div class="mat"><img src="${matIcon(k)}" alt=""><span>${MATS[k][0]} x${SV.mats[k]}</span><button data-a="sellmat" data-v="${k}">${matPrice(k)} or</button></div>`).join('')||'<p class="mut">Aucun matériau.</p>'}</section>`}
 else if(UI.mode==='forge'){title=tr('La forge');const top=Math.min(9,Math.floor(SV.best/10));
  const upRow=(it,where)=>{const c=upCost(it),ok=canUp(it),mx=(it.up||0)>=5;return `<div class="mat"><img src="${gIcon(it)}" alt=""><span><b style="color:${RTXT[it.r]}">${esc(it.n)}</b><br><small>${mx?'Amélioration maximale (+5)':`${c.req.map(([k,n])=>`<span class="${(SV.mats[k]||0)>=n?'up':'dn'}">${MATS[k][0]} ${SV.mats[k]||0}/${n}</span>`).join(' · ')} · <span class="${SV.gold>=c.gold?'up':'dn'}">${c.gold} or</span>${c.cris?` · <span class="${(SV.cris||0)>=c.cris?'up':'dn'}">◆ ${c.cris}</span>`:''}`}</small></span>${mx?'':`<button class="pri" data-a="upg" data-v="${where}" ${ok?'':'disabled'}>+${(it.up||0)+1}</button>`}</div>`};
  h+=`<section class="pn"><h3>${tr('Améliorer')} <small>◆ ${SV.cris||0} cristaux</small></h3><p class="mut">Renforce ton équipement porté (+1 à +5) avec les matériaux des monstres, au lieu de le jeter à chaque palier. Chaque niveau ajoute environ 15 % aux stats de l'objet.</p>${SLOTS.filter(sl=>SV.eq[sl]).map(sl=>upRow(SV.eq[sl],'eq:'+sl)).join('')}</section>`;
  h+=`<p class="mut">Ton or : ${SV.gold}. Les objets forgés sont épiques et adaptés à ta classe (${esc(CLASSES[SV.cls].n)}). Chaque palier de dix étages vaincu débloque des recettes plus puissantes.</p>`;
  for(let t=top;t>=0;t--){const B=BIO[t];h+=`<section class="pn"><h3>${esc(B.n)}</h3>${FSLOTS.map(sl=>{const r=recipe(t,sl),ok=canForge(r);
   return `<div class="mat"><img src="${r.icon}" alt=""><span><b style="color:${RTXT[2]}">${esc(r.name)}</b><br><small>${r.req.map(([k,n])=>`<span class="${(SV.mats[k]||0)>=n?'up':'dn'}">${MATS[k][0]} ${SV.mats[k]||0}/${n}</span>`).join(' · ')} · <span class="${SV.gold>=r.gold?'up':'dn'}">${r.gold} or</span></small></span><span class="col"><button class="pri" data-a="fpv" data-v="${t}:${sl}:0" ${ok?'':'disabled'}>Forger</button><button data-a="fpv" data-v="${t}:${sl}:1" ${ok&&(SV.cris||0)>=10+t*5?'':'disabled'} title="Version légendaire">Légendaire ◆${10+t*5}</button></span></div>${UI.fpv&&UI.fpv.k===t+':'+sl?cmpPanel(UI.fpv.it,UI.fpv.L?'forgeL':'forge',t+':'+sl,UI.fpv.L?'Forger (légendaire)':'Forger'):''}`}).join('')}</section>`}}
 else if(UI.mode==='board'){title=tr('Tableau des quêtes');const f=curF(),of=offers(f).filter(q=>!SV.qtaken[q.id]);
  h+=`<section class="pn"><h3>Avis de l'étage ${f}</h3>${of.map(q=>`<div class="q"><div><b>${esc(q.title)}</b><p>${esc(q.txt)}</p><p class="mut">Récompense : ${q.gold} or, ${q.xp} XP</p><div class="row"><button class="pri" data-a="qtake" data-v="${q.id}" ${SV.quests.length>=4?'disabled':''}>Accepter</button></div></div></div>`).join('')||'<p class="mut">Tous les avis de cet étage ont été pris.</p>'}${SV.quests.length>=4?'<p class="mut">Tu as déjà 4 quêtes en cours.</p>':''}</section>
  <section class="pn"><h3>Tes quêtes</h3>${SV.quests.map(q=>`<div class="q ${qDone(q)?'ok':''}"><div><b>${esc(q.title)}</b><p class="mut">Étage ${q.f} · ${q.k==='mini'?(q.c?'1/1':'0/1'):qProgress(q)+'/'+q.n}</p><div class="row">${qDone(q)?`<button class="pri" data-a="qclaim" data-v="${q.id}">Réclamer ${q.gold} or</button>`:''}<button data-a="qdrop" data-v="${q.id}">Abandonner</button></div></div></div>`).join('')||'<p class="mut">Aucune quête en cours.</p>'}</section>`}
 else if(UI.mode==='tp'){title=tr('Obélisque de téléportation');
  h+=`<section class="pn"><h3>Voyager vers un camp</h3>${Array.from({length:SV.top},(_,i)=>i+1).reverse().map(f=>`<div class="mat"><span><b>Étage ${f}</b><br><small>${esc(bioOf(f).n)}${SV.best>=f?' · gardien vaincu':''}</small></span>${f===curF()?'<em class="here">Ici</em>':`<button class="pri" data-a="tp" data-v="${f}">Voyager</button>`}</div>`).join('')}</section>`}
 else if(UI.mode==='class'){title=tr(UI.first?'Choisis ta classe':'Changer de classe');
  h+=`<p class="mut c">Tu commences en tenue simple. Voici la tenue de légende de chaque classe, que tu pourras forger au fil de la Tour.</p><div class="cls">${Object.keys(CLASSES).map(k=>{const c=CLASSES[k];const bars=[['Santé',c.hp/16],['Attaque',(c.atk*(1/c.as))/7],['Défense',c.def/4],['Vitesse',c.spd/76]];
   return `<div class="cc${SV.cls===k?' on':''}"><img src="${(SPR['cls_'+k+'_f0']&&sprURL('cls_'+k+'_f0',.9))||dollURL(signLook(k),4)}" alt=""><b>${c.n}</b><em>${c.role}</em><p>${esc(c.desc)}</p>${bars.map(([l,v])=>`<div class="mini"><span>${l}</span><i style="width:${Math.min(100,v*100)}%"></i></div>`).join('')}<button class="pri" data-a="cls" data-v="${k}">${tr('Choisir')}</button></div>`}).join('')}</div>`}
 else if(UI.mode==='library'){title='Bibliothèque · Romain, gardien des connaissances';const c=CLASSES[SV.cls],list=c.sk.filter(k=>k.learn);
  const prog=q=>q.k==='kills'?Math.min(q.n,(SV.kills||{})[q.t]||0):q.k==='mats'?Math.min(q.n,SV.mats[q.m]||0):Math.min(q.n,SV.best);
  h+=`<section class="pn"><h3>Grimoires du ${esc(c.n)} <small>${SV.gold} or</small></h3><p class="mut">Les techniques s'achètent avec de l'or ou se gagnent en relevant une épreuve. Atteins d'abord l'étage indiqué.</p><div class="erows">${list.map(k=>{const L=k.learn,own=hasSk(k.id),open=SV.top>=L.floor;
   const req=L.gold?`${L.gold} or`:`Épreuve : ${L.qd} (${prog(L.quest)}/${L.quest.n})`,ok=open&&!own&&(L.gold?SV.gold>=L.gold:prog(L.quest)>=L.quest.n);
   return`<div class="erow skr${open?'':' locked'}"><span class="sl">${k.t}</span><span class="nm"><b>${esc(k.n)}</b><small>${esc(k.d)}</small><small class="mut">${open?req:'Atteins l’étage '+L.floor+' pour la découvrir'}</small></span>${own?'<em class="tag up">Apprise</em>':`<button class="pri" data-a="learn" data-v="${k.id}" ${ok?'':'disabled'}>${L.gold?'Acheter':'Apprendre'}</button>`}</div>`}).join('')}</div></section>`}
 else if(UI.mode==='look'){title=tr(UI.first?'Crée ton héros':'Héros');const A=SV.app;
  const chips=(k,lab)=>`<div class="opt"><span>${lab}</span><div class="chips">${LOOK_OPTS[k].map(o=>`<button class="chip${A[k]===o[0]?' on':''}" data-a="look" data-v="${k}:${o[0]}">${o[2]&&typeof o[2]==='string'?`<i style="background:${o[2]}"></i>`:Array.isArray(o[2])?`<i style="background:${o[2][1]}"></i>`:''}${o[1]}</button>`).join('')}</div></div>`;
  h+=`<div class="look"><div class="lp"><img src="${heroPortrait()}" alt="Aperçu"><small>${esc(CLASSES[SV.cls].n)}</small></div><div class="lo">
  <div class="opt"><span>${tr('Nom')}</span><input id="hname" maxlength="16" value="${esc(SV.name||'')}" placeholder="Aymeric, Elwyn…" autocomplete="off"></div>
  ${UI.first?`<div class="opt"><span>Difficulté</span><div class="chips"><button class="chip${!SV.hard?' on':''}" data-a="hard" data-v="0">Normale</button><button class="chip${SV.hard?' on':''}" data-a="hard" data-v="1">Extrême : mort définitive</button></div></div><p class="mut">${SV.hard?'Si ton héros tombe, la partie est effacée.':'Si tu tombes, tu reviens au camp mais tu perds le butin porté sur toi.'}</p>`:''}
  <div class="row"><button class="pri big" data-a="lookok">${tr(UI.first?'Commencer l’aventure':'Valider')}</button></div></div></div>`}
 $('mt').textContent=title;b.innerHTML=h;
 if(UI.mode==='tab'&&UI.tab==='carte')drawBigMap();
 const hn=$('hname');if(hn)hn.addEventListener('input',()=>{SV.name=hn.value.trim().slice(0,16)});
}
function drawBigMap(){const c=$('mapc');if(!c)return;const L=LV,s=16,W=L.W,H=L.H;c.width=W*s;c.height=H*s;const q=c.getContext('2d');
 const R=rng(L.W*131+L.H*7+(L.f||0));const sn=(tx,ty)=>tx>=0&&ty>=0&&tx<W&&ty<H&&L.seen[ty*W+tx];
 // fond parchemin (zones inconnues)
 const pg=q.createLinearGradient(0,0,c.width,c.height);pg.addColorStop(0,'#d8c08a');pg.addColorStop(1,'#b89a62');q.fillStyle=pg;q.fillRect(0,0,c.width,c.height);
 for(let i=0;i<W*H/3;i++){q.fillStyle=`rgba(${R()<.5?'110,80,40':'255,240,200'},${.06+R()*.08})`;q.fillRect(R()*c.width,R()*c.height,2+R()*6,1+R()*3)}
 // terrain détaillé
 const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const g=t.getContext('2d');
 const dark=L.B&&L.B.dark>.4,col=k=>{switch(k){case'water':case'shallow':return k==='water'?'#3f8fd8':'#5ab8d8';case'bog':return'#4a6a44';case'lava':return'#e0501a';case'ice':return'#bfe0f4';case'qsand':return'#c8a868';
  case'void':return L.kind==='dungeon'||L.kind==='boss'||dark?'#0c0a12':'#9cc4e8';case'forest':return'#2f6a2a';case'rockg':return'#6a645c';case'dwall':return'#2a2430';case'floor':return'#6a6258';default:try{return G3.baseCol(k,L)}catch(_){return'#6aa84a'}}};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=G3.kindAt(L,x,y),px=x*s,py=y*s,b=col(k);g.fillStyle=b;g.fillRect(px,py,s,s);
  if(k==='cobble'||k==='floor'){g.fillStyle=shade(b,-.22);for(let a=0;a<3;a++)g.fillRect(px,py+a*4+3,s,1);for(let a=0;a<3;a++)g.fillRect(px+((a+y)%2)*6+2,py+a*4,1,4)}
  else if(k==='path'||k==='dirt'||k==='sand'||k==='qsand'){for(let a=0;a<4;a++){g.fillStyle=shade(b,R()<.5?.12:-.12);g.fillRect(px+R()*s,py+R()*s,2,1)}}
  else if(k==='water'||k==='shallow'||k==='bog'||k==='lava'){g.fillStyle=shade(b,.25);g.fillRect(px+((x*7+y*3)%8),py+4+((x+y)%3)*3,4,1)}
  else if(k==='dwall'){g.fillStyle='#4a4250';g.fillRect(px,py,s,3);g.fillStyle='#16121c';g.fillRect(px,py+s-2,s,2)}
  else if(k==='void'){if(!dark&&L.kind!=='dungeon'&&L.kind!=='boss'&&R()<.15){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(px+R()*6,py+R()*8,6,2)}}
  else{for(let a=0;a<3;a++){g.fillStyle=shade(b,R()<.5?.14:-.14);g.fillRect(px+R()*s,py+R()*s,1,2)}if(k==='flowers'){g.fillStyle=['#ff7a9a','#fff27a','#ffffff'][(x+y)%3];g.fillRect(px+4,py+5,2,2)}}
  // bord des falaises
  if(k!=='void'&&y<H-1&&G3.kindAt(L,x,y+1)==='void'){g.fillStyle='#6a4a2a';g.fillRect(px,py+s-3,s,3)}}
 // maisons
 (L.houses||[]).forEach(h=>{const [X,Y,w,hh,rc]=h;const px=X*s,py=Y*s;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(px+3,py+3,w*s,hh*s);g.fillStyle=rc||'#a33f3f';g.fillRect(px,py,w*s,hh*s);
  g.fillStyle=shade(rc||'#a33f3f',.25);g.fillRect(px,py,w*s,hh*s/2);g.strokeStyle='#2a1a10';g.lineWidth=1.5;g.strokeRect(px+.5,py+.5,w*s-1,hh*s-1);g.fillStyle='#3a2416';g.fillRect(px+w*s/2-3,py+hh*s-5,6,5)});
 if(L.castle){g.fillStyle='#8a8478';for(let y=0;y<H;y++)for(let x=0;x<W;x++){const tt=L.map[y*W+x];if(tt===14||tt===15){g.fillRect(x*s,y*s,s,s);g.fillStyle='#5a5448';g.fillRect(x*s,y*s,s,2);g.fillStyle='#8a8478'}}}
 // décors : arbres, rochers, lampes…
 for(const o of (L.objs||[])){if(!o.n)continue;const x=o.x/T*s,y=(o.y-6)/T*s,n=o.n;
  if(/pine/.test(n)){g.fillStyle='#1e4a2a';g.beginPath();g.moveTo(x,y-6);g.lineTo(x+5,y+4);g.lineTo(x-5,y+4);g.fill()}
  else if(/tree|palm|dead|weed|reed|coral|cactus|bush|hedge/.test(n)){const tc=/dead/.test(n)?'#6a5a40':/cactus/.test(n)?'#4a8a3a':/coral/.test(n)?'#e8706a':/palm/.test(n)?'#5aa040':'#2f7a32';g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+1,y+2,4.5,0,7);g.fill();g.fillStyle=tc;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.fillStyle=shade(tc,.3);g.beginPath();g.arc(x-1.2,y-1.2,2,0,7);g.fill()}
  else if(/rock|tomb|skull|statue|column/.test(n)){g.fillStyle=/column|statue/.test(n)?'#e8e0d0':'#8a8478';g.beginPath();g.arc(x,y,3,0,7);g.fill();g.strokeStyle='#3a3430';g.lineWidth=1;g.stroke()}
  else if(/lamp/.test(n)){g.fillStyle='#ffe07a';g.fillRect(x-1.5,y-1.5,3,3)}
  else if(/crystal/.test(n)){g.fillStyle='#9fe6ff';g.fillRect(x-2,y-3,4,6)}
  else if(/stall|barrel/.test(n)){g.fillStyle=/stallR/.test(n)?'#c84a3a':/stallB/.test(n)?'#3a6ac8':/stallG/.test(n)?'#4aa84a':'#8a5a2a';g.fillRect(x-4,y-3,8,6);g.strokeStyle='#2a1a10';g.strokeRect(x-4,y-3,8,6)}}
 // brouillard : seules les zones explorées apparaissent, avec un bord adouci
 const m=document.createElement('canvas');m.width=W;m.height=H;const mq=m.getContext('2d'),id=mq.createImageData(W,H);for(let i=0;i<W*H;i++)if(L.seen[i])id.data[i*4+3]=255;mq.putImageData(id,0,0);
 g.globalCompositeOperation='destination-in';g.imageSmoothingEnabled=true;g.filter='blur(3px)';g.drawImage(m,0,0,c.width,c.height);g.filter='none';g.drawImage(m,0,0,c.width,c.height);g.globalCompositeOperation='source-over';
 q.drawImage(t,0,0);
 // repères
 const tx=x=>x/T*s,ty=y=>y/T*s,see=p=>p&&sn(p.x/T|0,p.y/T|0);
 const label=(x,y,txt)=>{q.font='bold 12px Cinzel,serif';q.textAlign='center';q.lineWidth=3.5;q.strokeStyle='rgba(20,10,4,.9)';q.strokeText(txt,x,y);q.fillStyle='#fff3d0';q.fillText(txt,x,y)};
 const disc=(x,y,r,f,st)=>{q.fillStyle=f;q.beginPath();q.arc(x,y,r,0,7);q.fill();q.lineWidth=1.5;q.strokeStyle=st||'#1a0e06';q.stroke()};
 const place=(p,kind,txt)=>{if(!see(p))return;const x=tx(p.x),y=ty(p.y);
  if(kind==='tp'){q.fillStyle='#7af0ff';q.beginPath();q.moveTo(x,y-8);q.lineTo(x+5,y);q.lineTo(x,y+8);q.lineTo(x-5,y);q.closePath();q.fill();q.strokeStyle='#103040';q.lineWidth=1.5;q.stroke()}
  else if(kind==='boss'){disc(x,y,7,'#a8302c','#2a0a08');q.fillStyle='#f4efe0';q.beginPath();q.arc(x,y-1,3.2,0,7);q.fill();q.fillRect(x-2,y+1,4,2.5);q.fillStyle='#2a0a08';q.fillRect(x-2,y-2,1.5,1.5);q.fillRect(x+.5,y-2,1.5,1.5)}
  else if(kind==='dun'){q.fillStyle='#2a2028';q.beginPath();q.moveTo(x-7,y+6);q.lineTo(x-7,y-1);q.arc(x,y-1,7,Math.PI,0);q.lineTo(x+7,y+6);q.closePath();q.fill();q.strokeStyle='#e8b04a';q.lineWidth=1.5;q.stroke()}
  else if(kind==='camp'){q.fillStyle='#c8803a';q.beginPath();q.moveTo(x-7,y+5);q.lineTo(x,y-6);q.lineTo(x+7,y+5);q.closePath();q.fill();q.strokeStyle='#3a1e0a';q.lineWidth=1.5;q.stroke()}
  else{q.fillStyle='#e8c060';q.fillRect(x-5,y-5,10,10);q.strokeStyle='#3a2410';q.lineWidth=1.5;q.strokeRect(x-5,y-5,10,10);q.fillStyle='#3a2410';q.beginPath();q.moveTo(x,y-3);q.lineTo(x+3,y+1);q.lineTo(x-3,y+1);q.fill()}
  if(txt)label(x,y-11,txt)};
 if(L.kind==='hub'){place(L.gate,'exit','Château');place(L.tp,'tp','Téléporteur')}
 if(L.kind==='town'){place(L.exit,'exit','Vers les terres');place(L.tp,'tp','Obélisque')}
 if(L.kind==='field'){place(L.start,'camp','Camp');place(L.portal,'dun','Donjon')}
 if(L.kind==='dungeon'){place(L.start,'exit','Sortie');place(L.door,'boss','Gardien')}
 if(L.kind==='boss'&&L.open)place(L.portal,'tp','Escalier');
 for(const ch of (L.chests||[]))if(see(ch)){const x=tx(ch.x),y=ty(ch.y);q.globalAlpha=ch.open?.4:1;q.fillStyle='#8a5a2a';q.fillRect(x-4,y-3,8,6);q.fillStyle='#e8c060';q.fillRect(x-4,y-1,8,1.5);q.strokeStyle='#2a1408';q.lineWidth=1;q.strokeRect(x-4,y-3,8,6);q.globalAlpha=1}
 for(const o of LOOT)if(o.k==='shard'&&see(o)){const x=tx(o.x),y=ty(o.y);q.fillStyle='#f2c14e';q.beginPath();q.arc(x,y,3,0,7);q.fill()}
 for(const mb of mobs){if(!see(mb)||Math.hypot(mb.x-P.x,mb.y-P.y)>T*10)continue;disc(tx(mb.x),ty(mb.y),mb.boss?6:2.6,mb.boss?'#ff3a2a':'#e0483a','#2a0806')}
 (L.npcs||[]).forEach(n=>{if(!see(n))return;const x=tx(n.x),y=ty(n.y);disc(x,y,5,n.role==='shop'?'#f2c14e':n.role==='forge'?'#b8c0c8':n.role==='board'?'#e8dcb8':'#7fd3ff');
  q.fillStyle='#1a0e06';q.font='bold 8px sans-serif';q.textAlign='center';q.fillText(n.role==='shop'?'$':n.role==='forge'?'⚒':n.role==='board'?'!':'',x,y+3);if(!n.wander)label(x,y-9,n.name)});
 // toi : flèche dans la direction du regard
 const px=tx(P.x),py=ty(P.y),a=Math.atan2(P.dir.y,P.dir.x);q.save();q.translate(px,py);q.rotate(a);q.fillStyle='#ffe066';q.strokeStyle='#1a0e06';q.lineWidth=2;q.beginPath();q.moveTo(9,0);q.lineTo(-6,-6);q.lineTo(-3,0);q.lineTo(-6,6);q.closePath();q.stroke();q.fill();q.restore();
 // rose des vents
 const cx0=c.width-26,cy0=26;q.globalAlpha=.85;disc(cx0,cy0,16,'rgba(244,230,192,.9)','#6a4424');q.fillStyle='#6a2a1a';q.beginPath();q.moveTo(cx0,cy0-13);q.lineTo(cx0+4,cy0);q.lineTo(cx0-4,cy0);q.fill();q.fillStyle='#3a2416';q.beginPath();q.moveTo(cx0,cy0+13);q.lineTo(cx0+4,cy0);q.lineTo(cx0-4,cy0);q.fill();q.font='bold 9px Cinzel,serif';q.textAlign='center';q.fillText('N',cx0,cy0-16+2);q.globalAlpha=1}
function matPrice(k){const i=['bois','sable','givre','fer','mousse','obsi','perle','plume','ombre','orr'].indexOf(k);return i<0?3:5+i*2}
function stock(key){const f=key==='lina'?Math.max(1,SV.best):Math.max(1,curF()),id=key+':'+f+':'+SV.shop+':'+SV.cls;
 if(SHOP.id!==id){SHOP={id,items:key==='weap'?[]:[{k:'pot',price:key==='lina'?10:10+(f/3|0)},{k:'mpot',price:12+(f/3|0)},{k:'anti',price:8+(f/4|0)},{k:'scroll',price:25+f}]};const SL=key==='weap'?['arme','tete','corps','off','jambes','pieds','arme','cape','bague','talis']:DROPSL,n=key==='alch'?0:key==='weap'?8:4;
  for(let i=0;i<n;i++){// bas étages : du matériel usé ; plus haut : du solide, plus cher
   const p=Math.min(1,f/80);let r=0;if(key==='lina')r=RND()<.25?1:0;else{if(RND()<.12+p*.7)r=1;if(RND()<p*.55)r=2;if(f>=40&&RND()<p*.18)r=3}
   const it=genGear(key==='weap'?SL[i%SL.length]:SL[(RND()*SL.length)|0],Math.max(1,f-(r?0:2)),r,SV.cls);SHOP.items.push({k:'gear',it,price:Math.round(it.val*2.6*(1+f/200))})}}return SHOP}
// comparaison avant achat ou forge : l'objet proposé face à celui que tu portes
function cmpPanel(it,okA,okV,okL){const eq=eqOf(it),K=[['atk','Attaque',''],['hp','PV',''],['def','Défense',''],['crit','Critique',' %'],['spd','Vitesse',''],['dodge','Esquive',' %']];
 const rows=K.filter(([k])=>(it[k]||0)||(eq&&eq[k])).map(([k,l,u])=>{const a=it[k]||0,b=eq?eq[k]||0:0,d=a-b;return`<tr><td>${l}</td><td>${a}${u}</td><td>${eq?b+u:'—'}</td><td class="${d>0?'up':d<0?'dn':''}">${d>0?'▲ +'+d:d<0?'▼ '+d:'='}</td></tr>`}).join('');
 return`<div class="det cmp"><div class="cmpc"><img src="${gIcon(it)}" alt=""><b style="color:${RTXT[it.r]}">${esc(it.n)}</b><small>${RAR[it.r]}</small></div>
  <div class="cmpc"><img src="${eq?gIcon(eq):icon('mat','#4a5a7a')}" alt=""><b style="color:${eq?RTXT[eq.r]:'#c8c0b0'}">${eq?esc(eq.n):'Rien d’équipé'}</b><small>${esc(slotN(eqSlot(it)))} porté</small></div>
  <table class="cmpt"><tr><th></th><th>Proposé</th><th>Porté</th><th></th></tr>${rows}</table>
  <div class="row"><button class="pri" data-a="${okA}" data-v="${okV}">${okL}</button><button data-a="cmpx">Refuser</button></div></div>`}
function recipe(t,sl){const B=BIO[t],e=pickCat(sl,SV.cls,Math.min(6,Math.round(t*.6)+1),1);const name=e?e.n:SLOTN[sl],ic=(e&&SPR['ic_'+e.id]&&sprURL('ic_'+e.id))||icon(sl==='arme'?WIC[SV.cls]:'mat',RCOL[2]);
 return{t,sl,name,icon:ic,force:{k:e&&e.id,t:2},gold:40+t*70,req:[[B.mat,3+t],[SECMAT[sl],3+t]]}}
const canForge=r=>SV.gold>=r.gold&&r.req.every(([k,n])=>(SV.mats[k]||0)>=n)&&SV.bag.length<30;
function refreshHero(){recalc();HEROF=null;lastH=''}
$('menu').addEventListener('click',e=>{const bt=e.target.closest('[data-a]');if(!bt||bt.disabled)return;const a=bt.dataset.a,v=bt.dataset.v;
 const byU=u=>SV.bag.find(it=>String(it.u)===String(u));
 switch(a){
 case'close':closeMenu();return;
 case'tab':UI.tab=v;UI.sel=null;UI.acc=null;UI.confirm=false;break;
 case'mode':openMode(v);return;
 case'slot':UI.acc=null;UI.cons=null;UI.sel=SV.eq[v]?{eq:1,it:SV.eq[v],sl:v}:null;break;
 case'sel':UI.cons=null;UI.acc=null;UI.sel={it:byU(v)};break;
 case'cons':UI.sel=null;UI.acc=null;UI.cons=UI.cons===v?null:v;break;
 case'equip':{const it=byU(v);if(!it)break;const es=eqSlot(it),old=SV.eq[es];SV.bag.splice(SV.bag.indexOf(it),1);if(old)SV.bag.push(old);SV.eq[es]=it;UI.sel=null;refreshHero();P.hp=Math.min(P.hp,STC.mhp);SFX.pick();save();break}
 case'unequip':if(SV.bag.length>=30){banner('Sac plein','Libère de la place','#ff9a8a');break}SV.bag.push(SV.eq[v]);SV.eq[v]=null;UI.sel=null;refreshHero();P.hp=Math.min(P.hp,STC.mhp);save();break;
 case'drop':{const it=byU(v);if(it)SV.bag.splice(SV.bag.indexOf(it),1);UI.sel=null;save();break}
 case'sell':{const it=byU(v);if(it){SV.bag.splice(SV.bag.indexOf(it),1);SV.gold+=it.val;SFX.coin()}UI.sel=null;save();break}
 case'sellmat':if(SV.mats[v]>0){SV.mats[v]--;SV.gold+=matPrice(v);if(!SV.mats[v])delete SV.mats[v];SFX.coin();save()}break;
 case'buy':{UI.pv=null;const o=SHOP.items[+v];if(!o||o.sold||SV.gold<o.price)break;if(o.k==='gear'&&SV.bag.length>=30){banner('Sac plein','Libère de la place','#ff9a8a');break}SV.gold-=o.price;SFX.coin();if(o.k==='pot')SV.pot++;else if(o.k==='mpot')SV.mpot=(SV.mpot||0)+1;else if(o.k==='anti')SV.anti++;else if(o.k==='scroll')SV.scroll++;else{SV.bag.push(o.it);o.sold=1}save();break}
 case'pv':UI.pv=UI.pv===+v?null:+v;break;
 case'cmpx':UI.pv=null;UI.fpv=null;break;
 case'fpv':{const [t,sl,L]=v.split(':');const r=recipe(+t,sl);const it=genGear(sl,+t*10+9,L==='1'?3:2,SV.cls,r.force);it.n=r.name+(L==='1'?' légendaire':'');it.fg=1;UI.fpv={k:t+':'+sl,L:L==='1',it};break}
 case'forge':{const [t,sl]=v.split(':');const r=recipe(+t,sl);if(!canForge(r))break;SV.gold-=r.gold;r.req.forEach(([k,n])=>{SV.mats[k]-=n;if(!SV.mats[k])delete SV.mats[k]});
  const it=(UI.fpv&&UI.fpv.it)||genGear(sl,+t*10+9,2,SV.cls,r.force);if(!UI.fpv)it.n=r.name;it.fg=1;UI.fpv=null;SV.bag.push(it);banner('Forgé !',it.n,RCOL[2]);SFX.level();save();break}
 case'forgeL':{const [t,sl]=v.split(':');const r=recipe(+t,sl),cc=10+(+t)*5;if(!canForge(r)||(SV.cris||0)<cc)break;SV.gold-=r.gold;SV.cris-=cc;r.req.forEach(([k,n])=>{SV.mats[k]-=n;if(!SV.mats[k])delete SV.mats[k]});
  const it=(UI.fpv&&UI.fpv.it)||genGear(sl,+t*10+9,3,SV.cls,r.force);if(!UI.fpv)it.n=r.name+' légendaire';it.fg=1;UI.fpv=null;SV.bag.push(it);banner('Forge légendaire !',it.n,RCOL[3]);SFX.level();save();break}
 case'upg':{const sl=v.split(':')[1],it=SV.eq[sl];if(it&&upgrade(it)){refreshHero();banner('Amélioration réussie',it.n,RCOL[it.r]);SFX.level();save()}break}
 case'attr':if(SV.pts>0&&SV.attr[v]!=null){SV.pts--;SV.attr[v]++;const oh=STC.mhp;refreshHero();P.hp+=STC.mhp-oh;SFX.pick();save()}break;
 case'use':if(v==='mpot'){if((SV.mpot||0)>0&&P.mp<STC.mmp){SV.mpot--;P.mp=Math.min(STC.mmp,P.mp+Math.round(STC.mmp*.5));SFX.potion();float(P.x,P.y-30,'+mana','#7ab8ff');save()}if(!SV.mpot)UI.cons=null;break}if(v==='anti'){closeMenu();cure()}else if(v==='scroll'){closeMenu();useScroll()}return;
 case'acc':UI.sel=null;UI.acc=UI.acc===+v?null:+v;break;
 case'setacc':SV.acc[UI.acc]=v;UI.acc=null;refreshHero();save();break;
 case'remacc':SV.acc[+v]=null;UI.acc=null;refreshHero();P.hp=Math.min(P.hp,STC.mhp);save();break;
 case'qtake':{const q=offers(curF()).find(x=>x.id===+v);if(q&&SV.quests.length<4){SV.quests.push(q);SV.qtaken[q.id]=1;SFX.pick();save()}break}
 case'qdrop':SV.quests=SV.quests.filter(q=>q.id!==+v);save();break;
 case'qclaim':{const q=SV.quests.find(x=>x.id===+v);if(q&&qDone(q)){if(q.k==='mat'){SV.mats[q.m]-=q.n;if(!SV.mats[q.m])delete SV.mats[q.m]}SV.gold+=q.gold;gainXP(q.xp);SV.pot++;SV.quests=SV.quests.filter(x=>x!==q);banner('Récompense',`${q.gold} or, ${q.xp} XP et une potion`,'#f2c14e');SFX.coin();save()}break}
 case'tp':SV.shop++;UI.open=false;$('menu').hidden=true;SFX.portal();goTown(+v);return;
 case'home':UI.open=false;$('menu').hidden=true;goTown(curF());return;
 case'snd':setMute(SV.snd!==0);break;
 case'lang':SV.lang=v;applyLang();lastH='';save();break;
 case'art':SV.art=v;refreshHero();save();break;
 case'pick':UI.pick=UI.pick===+v?null:+v;break;
 case'assign':if(UI.pick!=null){const k=SKD(v);if(k&&hasSk(v)&&!k.passive&&(UI.pick===3?!!k.ult:!k.ult)){SV.load=SV.load.map(x=>x===v?null:x);SV.load[UI.pick]=v;P.cds[UI.pick]=0;UI.pick=null;lastH='';SFX.pick();save()}}break;
 case'learn':{const k=SKD(v),L=k&&k.learn;if(!L||hasSk(v)||SV.top<L.floor)break;
  if(L.gold){if(SV.gold<L.gold)break;SV.gold-=L.gold}else{const q=L.quest;if(q.k==='mats'){if((SV.mats[q.m]||0)<q.n)break;SV.mats[q.m]-=q.n;if(!SV.mats[q.m])delete SV.mats[q.m]}else if(q.k==='kills'){if(((SV.kills||{})[q.t]||0)<q.n)break}else if(SV.best<q.n)break}
  SV.skills.push(v);const fr=k.passive?-1:k.ult?(SV.load[3]?-1:3):SV.load.findIndex((x,i)=>i<3&&!x);if(fr>=0)SV.load[fr]=v;recalc();lastH='';banner('Compétence apprise',k.n,'#9fe6ff');SFX.level();save();break}
 case'gfx':SV.gfx=v;G3.q=v==='3d'?1:0;$('gl').style.display=v==='2d'?'none':'';G3.lv=null;save();break;
 case'filter':UI.filter=v;UI.sel=null;break;
 case'newgame':if(!UI.confirm){UI.confirm=true;break}try{localStorage.removeItem(KEY)}catch(_){}location.reload();return;
 case'cls':{if(SV.eq.arme&&SV.eq.arme.w!==v){if(SV.bag.length<30&&SV.eq.arme.t)SV.bag.push(SV.eq.arme);SV.eq.arme=null}
  const first=UI.first;SV.cls=v;if(first){const k=starter(v);SV.eq.arme=k.arme;SV.eq.corps=k.corps;SV.eq.pieds=k.pieds;SV.eq.off=k.off;SV.app=SV.app||Object.assign({},LOOK_DEF)}
  if(!SV.eq.arme)SV.eq.arme=starter(v).arme;refreshHero();P.hp=STC.mhp;P.mp=STC.mmp;
  if(first){UI.mode='look';break}UI.open=false;$('menu').hidden=true;save();return}
 case'look':{const [k,val]=v.split(':');SV.app=Object.assign({},SV.app,{[k]:val});if(k==='sex'){if(val==='f'){if(['court','herisse','chauve'].includes(SV.app.hair))SV.app.hair='long';SV.app.beard='none'}else if(SV.app.hair==='long')SV.app.hair='court'}refreshHero();break}
 case'hard':SV.hard=v==='1';break;
 case'lookok':{const first=UI.first;UI.first=false;UI.open=false;$('menu').hidden=true;refreshHero();if(first){P.hp=STC.mhp;goTown(1);banner('Bienvenue, '+(SV.name||CLASSES[SV.cls].n),"Parle au vieux sage Michel",'#ffe7a0')}save();return}
 }
 renderMenu()});
$('mclose').addEventListener('click',closeMenu);
$('menu').addEventListener('input',e=>{const r=e.target.closest('[data-vol]');if(!r)return;SV.vol=Object.assign({m:70,s:100,a:100,mu:55},SV.vol);SV.vol[r.dataset.vol]=+r.value;r.nextElementSibling.textContent=r.value;setVol();save()});

// ---------- démarrage ----------
applyLang();HUB=buildHub();prepSeen(HUB,SV.hubSeen);HUB.tp={x:21*T+8,y:9*T+14};HUB.objs.push({x:HUB.tp.x,y:HUB.tp.y,img:obelisk(),n:'obelisk',li:'rgba(140,220,255,',ly:-20});
LV=HUB;SV.app=SV.app||Object.assign({},LOOK_DEF);if(SV.q==null)SV.q=0;recalc();P.x=HUB.start.x;P.y=HUB.start.y;P.hp=STC.mhp;P.mp=STC.mmp;snapCam();
G3.q=(SV.gfx||'3d')==='3d'?1:0;if(SV.gfx==='2d')$('gl').style.display='none';
if(SV.cls&&SV.eq.arme){spawnLife();spawnHubMobs()}else{UI.first=true;SV.cls=null;openMode('class')}
requestAnimationFrame(loop);

function heroPortrait(){const k='cls_'+(SV.cls||'tank')+'_f0';return (SPR[k]&&sprURL(k,.9))||dollURL(heroLook(),4)}
