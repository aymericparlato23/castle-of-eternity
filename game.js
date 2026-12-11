'use strict';
// ===== moteur du jeu =====
const cv=document.getElementById('cv');cv.width=VW*2;cv.height=VH*2;const cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
function fitScreen(){const W=SCW(),H=SCH(),a=VW/VH;let w=W,h=W/a;if(h>H){h=H;w=H*a}for(const id of['gl','cv']){const e=document.getElementById(id);Object.assign(e.style,{width:w+'px',height:h+'px',left:(W-w)/2+'px',top:(H-h)/2+'px',right:'auto',bottom:'auto'})}}
addEventListener('resize',fitScreen);fitScreen();
function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function fsTip(html){let t=document.getElementById('fstip');if(!t){t=document.createElement('div');t.id='fstip';document.body.appendChild(t)}t.innerHTML=html+'<button>OK</button>';t.hidden=false;t.querySelector('button').onclick=()=>t.hidden=true;clearTimeout(fsTip.t);fsTip.t=setTimeout(()=>t.hidden=true,9000)}
// plein écran : cache les barres du navigateur, puis verrouille le paysage quand le téléphone le permet
function goFull(manual){const d=document.documentElement,rq=d.requestFullscreen||d.webkitRequestFullscreen;
 const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(_){}setTimeout(()=>{try{updLand();dispatchEvent(new Event('resize'))}catch(_){}},300)};
 const fail=()=>{if(!manual)return;const inFrame=(()=>{try{return window.top!==window}catch(_){return true}})(),ios=/iP(hone|od|ad)/.test(navigator.userAgent);
  if(inFrame){fsTip(`Le plein écran est bloqué dans cette fenêtre. <a href="${location.href}" target="_blank" rel="noopener">Ouvrir le jeu seul</a>, puis appuie à nouveau sur ⛶.`+(ios?'<br>Sur iPhone : dans Safari, Partager → « Sur l’écran d’accueil » pour jouer sans aucune barre.':''))}
  else if(ios)fsTip('Sur iPhone, Safari ne permet pas le plein écran d’une page. Appuie sur Partager → « Sur l’écran d’accueil » : lancé depuis l’icône, le jeu prend tout l’écran, sans barre.');
  else fsTip('Ton navigateur refuse le plein écran. Ajoute le jeu à l’écran d’accueil (menu ⋮ → « Ajouter à l’écran d’accueil ») pour jouer sans barre.')};
 if(!rq)return fail();try{const p=rq.call(d,{navigationUI:'hide'});if(p&&p.then)p.then(lock).catch(fail);else setTimeout(()=>isFull()?lock():fail(),400)}catch(_){fail()}}
let FSTRY=false;document.querySelector('.screen').addEventListener('pointerdown',()=>{if(!FSTRY&&matchMedia('(pointer:coarse)').matches){FSTRY=true;goFull()}},{passive:true});
document.getElementById('bFS').addEventListener('click',()=>{if(isFull()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else goFull(true)});
document.getElementById('rotok').addEventListener('click',()=>document.body.classList.add('rotok'));
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- données ----------
// matériaux de monstres (dessins de ta planche) : [nom, couleur du texte, icône]
const MATS={
 bois:['Bûche','#a8743a','0_0'],planche:['Planche','#c8945a','0_1'],ecorce:['Écorce','#8a5a2a','0_2'],branche:['Branche morte','#8a6a4a','0_4'],epine:['Ronce épineuse','#7a8a4a','0_5'],fagot:['Fagot','#9a6a3a','0_6'],
 champ_b:['Champignon bleu','#5aa8f0','0_7'],champ_r:['Amanite rouge','#e45a4a','0_8'],seve:['Ambre de sève','#f2a83a','0_9'],mousse:['Champignons des brumes','#e8d0a0','0_10'],
 peau_loup:['Peau de loup','#a8b0b8','1_0'],peau_ours:["Peau d'ours",'#9a6a3a','1_1'],fourrure:['Fourrure blanche','#e8eef4','1_2'],peau_sang:['Peau de sanglier','#8a5a3a','1_3'],peau_fauve:['Peau tachetée','#e8b860','1_4'],
 sable:['Bandelettes anciennes','#c8b890','1_5'],cuir:['Cuir tanné','#9a6a3a','1_6'],soie:['Cocon de soie','#e8e4dc','1_7'],ecto:['Linceul spectral','#d8ccb0','1_8'],fil:['Bobine de fil','#e0d8c0','1_9'],crins:['Crins sombres','#6a4a2a','1_10'],
 croc:['Croc','#efe8d0','2_0'],griffe:["Griffe d'ours",'#8a6a4a','2_1'],crochets:['Crochets venimeux','#b07ad0','2_2'],croc_g:['Grand croc','#efe8d0','2_3'],crochet_ara:["Crochets d'araignée",'#8a6aa0','2_4'],
 defense:['Défense de sanglier','#efe0c0','2_5'],griffe_t:['Serre touffue','#a89070','2_6'],patte:['Patte de loup','#b89a70','2_7'],dent:['Dent de troll','#efe8d0','2_8'],corne:['Corne','#e8dcc0','2_9'],perle:['Pince des abysses','#7a5a4a','2_10'],
 aile:['Aile de chauve-souris','#8a5a6a','3_0'],aile_ins:["Aile d'insecte",'#c8e0f0','3_1'],miel:['Rayon de miel','#f2b840','3_2'],dard:['Dard de guêpe','#e8c040','3_3'],pot_miel:['Pot de miel','#f2c050','3_4'],
 araignee:['Araignée séchée','#8a6aa0','3_5'],carapace:['Carapace','#a8603a','3_6'],queue_scorp:['Queue de scorpion','#c8603a','3_7'],plume:['Plume','#d8d8d0','3_8'],orr:['Plume royale','#b080f0','3_9'],corne_n:['Corne noire','#6a4a3a','3_10'],
 gelee:['Gelée bleue','#5ab8f0','4_0'],gelee_v:['Gelée acide','#8ad84a','4_1'],venin:['Poche de venin','#9a5ad0','4_2'],os:['Os','#e8e0cc','4_3'],cotes:['Côtes','#e8e0cc','4_4'],crane:['Crâne','#efe8d8','4_5'],crane_c:['Crâne cornu','#e8dcc0','4_6'],
 tissu_z:['Haillons de zombie','#7a9a6a','4_7'],arcane:['Pierre runique','#9fb0c0','4_8'],pierre:['Bloc de pierre','#b0a890','4_9'],givre:['Cristal de givre','#a9d4f0','4_10'],
 ecaille:['Écaille verte','#5aaa5a','5_0'],braise:['Écailles ardentes','#ff7a2a','5_1'],peau_serp:['Peau de serpent','#c8b080','5_2'],patte_lez:['Patte de lézard','#6ac85a','5_3'],ombre:["Griffe d'ombre",'#a05ad0','5_4'],
 obsi:['Œil de lave','#ff8a3a','5_5'],butin:['Sac de butin','#a88a5a','5_6'],fer:['Lame rouillée','#9aa4b0','5_7']};
const matIcon=k=>{const m=MATS[k];return (m&&sprGet('lt_'+m[2])&&sprURL('lt_'+m[2]))||icon('mat',m?m[1]:'#888')};
const goldIcon=v=>sprGet(v>=15?'lt_5_9':v>=10?'lt_5_8':'lt_5_10');
const MOB={
 slime:{n:'Gluant',col:['#4fc7a3','#2e8f75'],tint:1,ai:'hop',sp:24,hp:1,dm:1,r:6,mat:['gelee'],boss:['Roi Gluant','Gluant Colossal','Gluant Ancestral']},
 goblin:{n:'Gobelin',col:['#7ab04a','#4a7a2a'],ai:'chase',sp:38,hp:.8,dm:.9,r:5,mat:['butin','croc'],boss:['Chef Gobelin','Grand Pillard Gobelin','Gobelin Sorcier-Roi']},
 orc:{n:'Orque',col:['#6a9a4a','#3a6a2a'],ai:'dash',sp:26,hp:1.4,dm:1.4,r:6,mat:['dent','croc'],boss:['Chef de Guerre Orque','Orque Berserker',"Brise-Crânes l'Orque"]},
 troll:{n:'Troll',col:['#7a9aa0','#4a6a70'],ai:'slam',sp:17,hp:2,dm:1.7,r:8,mat:['dent','pierre'],boss:['Troll des Collines','Troll Mange-Pierre','Vieux Troll Grognon']},
 zombie:{n:'Zombie',col:['#8aa07a','#5a7050'],ai:'chase',sp:16,hp:1.3,dm:1.1,r:5,mat:['tissu_z','cotes'],boss:['Goule Affamée','Zombie Colossal','Seigneur des Goules']},
 knight:{n:'Squelette',col:['#5a6270','#3c424c'],tint:1,ai:'dash',sp:24,hp:1.2,dm:1.2,r:6,mat:['os','crane'],boss:['Chevalier Squelette',"Capitaine d'Os",'Champion Mort-Vivant']},
 plant:{n:'Plante carnivore',col:['#c83a5a','#8a1a3a'],ai:'turret',sp:0,hp:1,dm:1,r:6,mat:['epine','venin'],boss:['Mâchoire-Ronce','Fleur Dévoreuse','Reine des Épines']},
 wolf:{n:'Loup',col:['#8a8a92','#5a5a64'],ai:'chase',sp:46,hp:.8,dm:1,r:6,mat:['peau_loup','croc','patte'],quad:1,boss:['Loup Alpha','Croc-Blanc','Loup Fantôme']},
 boar:{n:'Sanglier',col:['#7a5234','#4a3020'],ai:'charge',sp:22,hp:1.2,dm:1.3,r:6,mat:['peau_sang','defense'],quad:1,boss:['Sanglier Furieux','Grand Solitaire','Défense-de-Fer']},
 bear:{n:'Ours',col:['#7a4a2a','#4a2a14'],ai:'slam',sp:20,hp:2,dm:1.6,r:9,mat:['peau_ours','griffe','pot_miel'],quad:1,boss:['Ours Brun Géant','Griffe-de-Pierre','Ours Ancestral']},
 bat:{n:'Chauve-souris',col:['#4a2b5e','#2e1a3c'],tint:1,ai:'fly',sp:42,hp:.6,dm:.8,r:4,mat:['aile'],boss:['Seigneur Chauve-souris','Vampire Ailé','Nuée Faite Bête']},
 golem:{n:'Golem',col:['#7d7468','#5a5248'],tint:1,ai:'slam',sp:14,hp:2.2,dm:1.5,r:8,mat:['pierre','arcane'],boss:['Golem Ancien','Golem Colosse','Titan de Pierre']},
 mage:{n:'Mage noir',col:['#2b3f8c','#1c2a60'],tint:1,ai:'kite',sp:24,hp:.9,dm:1.1,r:5,mat:['arcane','crane'],boss:['Mage des Brumes','Nécromancien','Archimage Déchu']},
 spider:{n:'Araignée géante',col:['#3a3238','#241e24'],ai:'chase',sp:40,hp:.9,dm:1,r:6,mat:['soie','crochet_ara','araignee'],quad:1,boss:['Tisseuse des Bois','Reine Araignée','Mère des Toiles']},
 scorpion:{n:'Scorpion géant',col:['#b8803a','#7a5020'],ai:'dash',sp:28,hp:1.2,dm:1.3,r:7,mat:['queue_scorp','carapace'],quad:1,boss:['Scorpion Empereur','Dard-de-Feu','Scorpion des Dunes']},
 mummy:{n:'Momie',col:['#d8c8a0','#a89870'],ai:'chase',sp:15,hp:1.4,dm:1.2,r:5,mat:['sable','os'],boss:['Pharaon Maudit','Grand Prêtre Momifié','Reine des Sables']},
 snake:{n:'Vipère des sables',col:['#a89048','#6a5a28'],ai:'dash',sp:30,hp:.7,dm:1.1,r:5,mat:['peau_serp','crochets'],quad:1,boss:['Serpent Géant','Basilic','Vipère Reine']},
 yeti:{n:'Yéti',col:['#eef2f6','#b8c4d0'],ai:'slam',sp:18,hp:2.1,dm:1.7,r:8,mat:['fourrure','griffe'],boss:['Yéti Hurleur','Grand Yéti','Yéti Ancestral']},
 bandit:{n:'Bandit',col:['#4a3a5a','#2a2034'],ai:'chase',sp:36,hp:1,dm:1.1,r:5,mat:['butin','cuir','fer'],boss:['Chef des Bandits','Main Noire','Roi des Voleurs']},
 rat:{n:'Rat géant',col:['#6a5e58','#463c38'],ai:'chase',sp:44,hp:.5,dm:.7,r:4,mat:['croc','crins'],quad:1,boss:['Rat-Roi','Grand Rat des Égouts','Mère Vermine']},
 guard:{n:'Garde corrompu',col:['#8a2a2a','#5a1414'],ai:'dash',sp:24,hp:1.5,dm:1.3,r:6,mat:['fer','fil'],boss:['Capitaine Félon','Sergent Renégat','Commandant Déchu']},
 toad:{n:'Crapaud géant',col:['#6a8a3a','#3e5a22'],ai:'hop',sp:26,hp:1.1,dm:1,r:6,mat:['gelee_v','venin'],boss:['Crapaud-Roi','Gueule des Marais','Grand Crapaud']},
 salamander:{n:'Salamandre de feu',col:['#d84a1a','#8a2410'],ai:'kite',sp:30,hp:1,dm:1.2,r:6,mat:['braise','patte_lez'],quad:1,boss:['Salamandre Ardente','Dragonnet de Lave','Mère des Flammes']},
 imp:{n:'Diablotin',col:['#c83a2a','#7a1a14'],ai:'fly',sp:34,hp:.7,dm:1,r:4,mat:['braise','corne'],fly:1,boss:['Diablotin Rieur','Démon des Braises','Prince Cornu']},
 crab:{n:'Crabe géant',col:['#d0603a','#8a3018'],ai:'dash',sp:22,hp:1.6,dm:1.2,r:7,mat:['perle','carapace'],boss:['Crabe Titan','Pince-Écrasante','Crabe des Abysses']},
 harpy:{n:'Harpie',col:['#8a6a9a','#5a4068'],ai:'fly',sp:44,hp:.8,dm:1,r:5,mat:['plume','griffe_t'],fly:1,boss:['Reine Harpie','Hurle-Vent','Harpie Aînée']},
 ghost:{n:'Spectre',col:['#c8dce8','#7a94a8'],ai:'fly',sp:26,hp:1,dm:1.2,r:5,mat:['ecto'],fly:1,boss:['Spectre Hurlant','Dame Blanche','Roi des Âmes']}};
MOB.bat.fly=1;
Object.assign(MOB,{
 dwarf:{n:'Nain berserker',col:['#a86a3a','#6a3a1a'],ai:'charge',sp:30,hp:1.4,dm:1.3,r:6,mat:['fer','cuir','planche'],boss:['Thane Barbe-de-Fer','Berserker Ivre-de-Sang','Roi sous la Forge']},
 ogre:{n:'Ogre',col:['#a87a5a','#6a4a2a'],ai:'slam',sp:18,hp:2.2,dm:1.7,r:9,mat:['dent','crane_c','cuir'],boss:['Ogre Mangeur d’Hommes','Grand Ogre','Ogre des Collines']},
 skelarcher:{n:'Archer squelette',col:['#d8d2c0','#a89c88'],ai:'kite',sp:24,hp:.8,dm:1.1,r:5,mat:['os','cotes'],boss:['Archer de la Crypte','Tireur d’Os','Œil-Mort']},
 lizard:{n:'Guerrier lézard',col:['#5a9a3a','#2a5a1a'],ai:'dash',sp:30,hp:1.3,dm:1.3,r:6,mat:['ecaille','patte_lez'],boss:['Chef Lézard','Croc-de-Lance','Champion Écailleux']},
 lizard_a:{n:'Archer lézard',col:['#5a9a3a','#2a5a1a'],ai:'kite',sp:28,hp:.9,dm:1.1,r:5,mat:['ecaille','plume'],boss:['Chasseur Écailleux','Œil-Vert','Archer des Marais']},
 polarbear:{n:'Ours polaire',col:['#f2f2ea','#c0c0b4'],ai:'charge',sp:30,hp:2,dm:1.6,r:9,mat:['fourrure','griffe'],boss:['Ours des Neiges','Croc-Blanc','Grand Ours Polaire']},
 goblin_shaman:{n:'Chaman gobelin',col:['#6aa83a','#3a6a1a'],ai:'kite',sp:24,hp:.9,dm:1.2,r:5,mat:['arcane','champ_b'],boss:['Chaman Crâne-Fendu','Grand Sorcier Gobelin','Prophète des Ronces']},
 orc_chief:{n:'Chef orc',col:['#5a8a3a','#2a5a1a'],ai:'slam',sp:22,hp:2.2,dm:1.6,r:8,mat:['fer','dent'],boss:['Chef de Guerre Gorvak','Seigneur Orc','Brise-Crânes']},
 shadow_wolf:{n:'Loup des ombres',col:['#3a3448','#221c30'],ai:'dash',sp:48,hp:1,dm:1.3,r:6,mat:['crins','croc','ombre'],quad:1,boss:['Croc-d’Ombre','Loup Spectral','Alpha des Ténèbres']},
 armored_boar:{n:'Sanglier cuirassé',col:['#6a5a4a','#3a2a20'],ai:'charge',sp:34,hp:1.8,dm:1.4,r:8,mat:['peau_sang','defense','corne_n'],quad:1,boss:['Sanglier de Guerre','Défense-d’Acier','Bélier Vivant']},
 cursed_knight:{n:'Chevalier maudit',col:['#4a3a6a','#221a34'],ai:'dash',sp:26,hp:1.8,dm:1.5,r:7,mat:['fer','crane','ombre'],boss:['Chevalier Noir','Paladin Déchu','Lame Maudite']},
 lich:{n:'Liche',col:['#5a3a8a','#2a1a4a'],ai:'kite',sp:22,hp:1.3,dm:1.5,r:6,mat:['crane','arcane'],boss:['Liche Ancienne','Nécromancien','Archimage Déchu']},
 wasp:{n:'Guêpe tueuse',col:['#e8c040','#3a2a10'],ai:'fly',sp:50,hp:.6,dm:1,r:4,fly:1,mat:['dard','aile_ins','miel'],boss:['Reine des Guêpes','Dard-Rouge','Essaim Vivant']},
 mushroom:{n:'Champignon toxique',col:['#6ab83a','#e8e0c0'],ai:'hop',sp:20,hp:1,dm:1,r:6,mat:['champ_r','champ_b'],boss:['Vieux Mycélium','Champignon-Roi','Spore Géante']},
 treant:{n:'Homme-arbre',col:['#6a8a3a','#5a3a1a'],ai:'slam',sp:14,hp:2.6,dm:1.6,r:10,mat:['bois','ecorce','branche','fagot'],boss:['Vieil Homme-Arbre','Cœur de Chêne','Gardien Sylvestre']},
 horned_snake:{n:'Serpent cornu',col:['#4a8a3a','#2a4a1a'],ai:'dash',sp:32,hp:1,dm:1.3,r:6,mat:['peau_serp','corne'],boss:['Serpent Cornu Géant','Basilic','Vipère Reine']},
 turtle:{n:'Tortue à pointes',col:['#7a8a4a','#4a5a2a'],ai:'chase',sp:12,hp:2.4,dm:1.2,r:8,mat:['carapace'],quad:1,boss:['Tortue Millénaire','Carapace-de-Fer','Vieille Épineuse']},
 dragonling:{n:'Dragonnet',col:['#d84a2a','#8a2410'],ai:'kite',sp:34,hp:1.1,dm:1.3,r:6,fly:1,mat:['braise','croc_g'],boss:['Dragonnet Ardent','Jeune Dragon','Souffle-de-Braise']},
 iron_golem:{n:'Golem de fer',col:['#9aa2ac','#5a626c'],ai:'slam',sp:16,hp:2.6,dm:1.7,r:9,mat:['fer','pierre'],boss:['Golem de Fer Ancien','Sentinelle d’Acier','Colosse Riveté']},
 fire_golem:{n:'Golem de feu',col:['#d85a2a','#6a2010'],ai:'slam',sp:18,hp:2.2,dm:1.8,r:9,mat:['braise','obsi'],boss:['Golem Incandescent','Cœur de Lave','Colosse Ardent']},
 ice_golem:{n:'Golem de glace',col:['#a8d0f0','#6a94b8'],ai:'slam',sp:16,hp:2.4,dm:1.6,r:9,mat:['givre','pierre'],boss:['Golem de Givre','Colosse Gelé','Sentinelle de Glace']},
 wind_elem:{n:'Élémentaire de vent',col:['#c8dce8','#7a94a8'],ai:'fly',sp:42,hp:1,dm:1.2,r:6,fly:1,mat:['plume','arcane'],boss:['Tempête Vivante','Seigneur des Vents','Cyclone']},
 gargoyle:{n:'Gargouille',col:['#8a8a8a','#4a4a4a'],ai:'fly',sp:36,hp:1.6,dm:1.4,r:7,fly:1,mat:['pierre','griffe_t'],boss:['Gargouille Ancienne','Veilleur de Pierre','Gardien des Toits']},
 chimera:{n:'Chimère',col:['#c8903a','#7a5020'],ai:'charge',sp:34,hp:2.4,dm:1.7,r:12,mat:['peau_fauve','croc_g'],boss:['Chimère de Palier','Chimère','Chimère']},
 spiderqueen:{n:'Reine Araignée',col:['#4a2a5a','#221030'],ai:'dash',big:1,sp:30,hp:1.6,dm:1.4,r:16,mat:['soie','venin','crochet_ara']},
 lichking:{n:'Roi-Liche',col:['#5a3a8a','#2a1a4a'],ai:'kite',big:1,sp:24,hp:1.6,dm:1.5,r:11,mat:['crane','arcane'],boss:['Roi-Liche','Liche Couronnée','Souverain des Os']},
 icegiant:{n:'Géant des Glaces',col:['#a8d0f0','#6a94b8'],ai:'slam',big:1,sp:20,hp:1.8,dm:1.6,r:14,mat:['givre','fourrure']},
 dragon_g:{n:'Dragon vert',col:['#5a8a2a','#2a4a10'],ai:'charge',big:1,sp:30,hp:1.8,dm:1.6,r:18,mat:['ecaille','gelee_v']},
 magmagolem:{n:'Golem de magma',col:['#d85a2a','#4a2010'],ai:'slam',big:1,sp:18,hp:1.9,dm:1.7,r:15,mat:['braise','obsi']},
 kraken:{n:'Kraken cuirassé',col:['#3a7a8a','#1a3a4a'],ai:'charge',big:1,sp:24,hp:1.9,dm:1.6,r:17,mat:['perle','carapace']},
 demon:{n:'Seigneur démon',col:['#8a1a1a','#3a0a0a'],ai:'charge',big:1,sp:30,hp:2,dm:1.8,r:15,mat:['ombre','crane_c','obsi']},
 bwolf:{n:'Loup cuirassé',col:['#5a6070','#2a3040'],ai:'chase',big:1,sp:44,hp:1.2,dm:1.2,r:12,mat:['peau_loup','croc_g','fer'],boss:['Croc-de-Fer','Loup Cuirassé','Fléau des Meutes']},
 bbear:{n:'Ours de guerre',col:['#7a4a2a','#4a2a14'],ai:'slam',big:1,sp:22,hp:1.5,dm:1.5,r:13,mat:['peau_ours','griffe','fer'],boss:['Ours de Guerre','Griffe-d’Acier','Ours Ancestral']},
 bboar:{n:'Sanglier caparaçonné',col:['#6a5040','#3a2a20'],ai:'charge',big:1,sp:30,hp:1.4,dm:1.4,r:13,mat:['peau_sang','defense','fer'],boss:['Défense-de-Fer','Sanglier Caparaçonné','Grand Solitaire']},
 centaur:{n:'Centaure',col:['#8a5a3a','#4a2a1a'],ai:'charge',big:1,sp:40,hp:1.4,dm:1.5,r:12,mat:['crins','fer','cuir'],boss:['Centaure Guerrier','Seigneur des Steppes','Lame des Plaines']},
 minotaur:{n:'Minotaure',col:['#7a4a2a','#3a2010'],ai:'slam',big:1,sp:26,hp:1.6,dm:1.7,r:13,mat:['corne','cuir','fer'],boss:['Minotaure','Gardien du Labyrinthe','Brise-Murailles']},
 dknight:{n:'Roi déchu',col:['#4a3a5a','#8a1a2a'],ai:'chase',big:1,sp:30,hp:1.5,dm:1.6,r:11,mat:['os','crane','ombre'],boss:['Roi Déchu','Chevalier de la Mort','Seigneur sans Repos']},
 cyclops:{n:'Cyclope',col:['#b8885a','#6a4a2a'],ai:'slam',big:1,sp:22,hp:1.7,dm:1.7,r:13,mat:['dent','cuir','crane_c'],boss:['Cyclope','Œil-Unique','Fracasseur des Cimes']},
 ogrek:{n:'Roi ogre',col:['#b8885a','#6a4a2a'],ai:'slam',big:1,sp:20,hp:1.9,dm:1.8,r:14,mat:['dent','crane_c','os'],boss:['Roi Ogre','Mangeur de Rois','Seigneur des Collines']},
 kingf:{n:'Aymeric le Terrible',col:['#3a2040','#a8302c'],ai:'charge',big:1,sp:30,hp:2.8,dm:2.2,r:15,mat:['orr','ombre','crane_c'],boss:['Aymeric le Terrible','Aymeric le Terrible','Aymeric le Terrible']},
 dragon_b:{n:'Dragon noir',col:['#2a2a30','#8a1a1a'],ai:'charge',big:1,sp:32,hp:2.2,dm:1.9,r:19,mat:['croc_g','ombre','orr']}});
// sprite tiré des planches pour chaque monstre
const MSP={dragon_g:'bs_dragon_g',lichking:'bs_lichking',spiderqueen:'bs_spiderqueen',magmagolem:'bs_magmagolem',icegiant:'bs_icegiant',kraken:'bs_kraken',demon:'bs_demon',dragon_b:'bs_dragon_b',bwolf:'bs_bwolf',bbear:'bs_bbear',bboar:'bs_bboar',centaur:'bs_centaur',minotaur:'bs_minotaur',dknight:'bs_dknight',cyclops:'bs_cyclops',ogrek:'bs_ogrek',knight:'skeleton',golem:'stonegolem',mage:'lich',bear:'bear',ghost:'b_ghost',mummy:'b_mummy',goblin:'b_goblin',imp:'b_imp',scorpion:'b_scorpion',crab:'b_crab',harpy:'b_harpy',plant:'b_plant',
 goblin_shaman:'b_goblin_shaman',orc_chief:'b_orc_chief',shadow_wolf:'b_shadow_wolf',armored_boar:'b_armored_boar',cursed_knight:'b_cursed_knight',lich:'b_lich',wasp:'b_wasp',mushroom:'p_mushroom',treant:'p_treant',
 lizard_a:'b_lizard_a',horned_snake:'b_horned_snake',turtle:'b_turtle',dragonling:'b_dragonling',iron_golem:'b_golem_iron',fire_golem:'b_golem_fire',ice_golem:'b_golem_ice',wind_elem:'b_wind_elem',gargoyle:'b_gargoyle',chimera:'b_chimera'};
// m : terres de l'étage · d : grottes et donjons · b : chefs (sous-boss et gardiens d'étage) · g : grand gardien du palier
const BM=[
 {m:['wolf','boar','bear','wasp','slime','mushroom','mushroom','plant','treant'],d:['spider','bat','slime','mushroom'],b:['bwolf','bbear','bboar'],g:['spiderqueen','Reine Araignée']},
 {m:['scorpion','snake','horned_snake','lizard','lizard_a','mummy'],d:['mummy','knight','skelarcher','bat','spider'],b:['centaur','dknight','bboar'],g:['lichking','Roi-Liche des Sables']},
 {m:['polarbear','ice_golem','wind_elem','troll'],d:['ice_golem','troll','bat','spider'],b:['bbear','bwolf','ogrek'],g:['icegiant','Géant des Glaces']},
 {m:['bandit','goblin','goblin_shaman','orc','dwarf','ogre'],d:['goblin','goblin_shaman','orc','bat','spider'],b:['minotaur','ogrek','centaur'],g:['dknight','Roi Déchu d’Aurelia']},
 {m:['zombie','lizard','lizard_a','horned_snake','turtle','plant','slime'],d:['zombie','bat','spider','slime'],b:['bboar','ogrek','bwolf'],g:['dragon_g','Dragon des Marais']},
 {m:['fire_golem','imp','dragonling','orc','dwarf'],d:['fire_golem','imp','goblin','bat'],b:['minotaur','cyclops','ogrek'],g:['magmagolem','Seigneur de Magma']},
 {m:['crab','turtle','slime','snake'],d:['knight','ghost','crab','bat'],b:['dknight','centaur','minotaur'],g:['kraken','Kraken Cuirassé']},
 {m:['harpy','gargoyle','wind_elem','golem'],d:['iron_golem','gargoyle','golem'],b:['centaur','minotaur','dknight'],g:['cyclops','Cyclope Titan']},
 {m:['ghost','knight','skelarcher','zombie','cursed_knight'],d:['ghost','knight','zombie','bat','spider'],b:['dknight','lichking','bwolf'],g:['demon','Seigneur Démon']},
 {m:['cursed_knight','iron_golem','gargoyle','ogre','troll','lich'],d:['cursed_knight','iron_golem','lich','gargoyle'],b:['cyclops','minotaur','dknight'],g:['dragon_b','Dragon Noir']}];
const COLOVR={};
const UNIQ={
 aube:{n:"Lame de l'Aube",ic:'epee',fx:'Dégâts +50 %',how:"Vaincre le Gardien de l'étage 10 sans boire de potion et en étant touché 3 fois au plus."},
 vent:{n:'Bottes du Vent',ic:'bottes',fx:'Vitesse +30 %',how:"Vaincre le gardien d'un étage 20 ou plus moins de 25 secondes après être entré dans sa salle."},
 givre:{n:'Couronne de Givre',ic:'couronne',fx:'PV max +30 %, tes coups ralentissent',how:'Trouver 7 Éclats de givre cachés dans les terres des étages 21 à 30.'},
 ombre:{n:'Cape des Ombres',ic:'cape',fx:'15 % d’esquive, invincibilité prolongée',how:"Trouver le Marchand masqué caché dans une ruelle de la cité d'Aurelia (étages 31 à 40) et lui payer 600 or."},
 fortune:{n:'Anneau de Fortune',ic:'anneau',fx:'Or ramassé x2',how:'Vaincre 3 Gluants dorés, rares et très rapides.'},
 phenix:{n:'Amulette du Phénix',ic:'amulette',fx:'Te relève une fois par expédition',how:"Vaincre 5 gardiens d'affilée sans être touché une seule fois dans leur salle."},
 ecu:{n:'Écu du Roi',ic:'bouclier',fx:'Dégâts subis −30 %',how:'Vaincre le Roi de la Tour, au 100e étage.'}};
const UCOL={aube:'#f2c14e',vent:'#9fe6ff',givre:'#a9d4f0',ombre:'#5a4a7a',fortune:'#f2c14e',phenix:'#ff7a3a',ecu:'#c9a24a'};
const WIC={tank:'epee',hunter:'arc',rogue:'dague',tamer:'baton'};
const SLOTS=['tete','corps','jambes','pieds','cape','arme','off','bague1','bague2','talis'],DROPSL=['tete','corps','jambes','pieds','cape','arme','off','bague','talis'],FSLOTS=['tete','corps','jambes','pieds','cape','arme','off'],SLOTN={arme:'Arme',tete:'Casque',corps:'Cuirasse',jambes:'Pantalon',cape:'Cape',pieds:'Chaussures',off:'Main gauche',bague:'Anneau',bague1:'Anneau 1',bague2:'Anneau 2',talis:'Collier'};
const eqSlot=it=>it.s==='bague'?(!SV.eq.bague1?'bague1':!SV.eq.bague2?'bague2':'bague1'):it.s;
const eqOf=it=>it.s==='bague'?(SV.eq.bague1&&SV.eq.bague2?(SV.eq.bague1.val<SV.eq.bague2.val?SV.eq.bague1:SV.eq.bague2):null):SV.eq[it.s];
const OFFN={tank:'Bouclier',rogue:'Dague gauche',hunter:'Carquois',tamer:'Compagnon'},OFFW={tank:['Bouclier de bois','Bouclier de fer','Écu du lion'],rogue:['Dague courbe','Dague effilée',"Croc d'ombre"],hunter:['Carquois de cuir','Carquois renforcé','Carquois des vents'],tamer:['Collier de cuir','Collier clouté',"Collier de l'alpha"]};
const slotN=sl=>sl==='off'?OFFN[SV.cls]||SLOTN.off:sl==='arme'?({tank:'Épée',rogue:'Dague droite',hunter:'Arc',tamer:'Fouet'}[SV.cls]||'Arme'):SLOTN[sl];
const clsLocked=it=>it.s==='arme'||it.s==='off';
const RAR=['Commun','Rare','Épique','Légendaire'],RCOL=['#a8b0b8','#4aa0ff','#b36bff','#f2c14e'],RTXT=['#5a5a5a','#1a56b0','#7a2ab0','#9a6a00'];
const SECMAT={arme:'croc',tete:'os',corps:'peau_loup',cape:'soie',pieds:'cuir',jambes:'fil',off:'os',bague:'seve',talis:'aile'};

// ---------- sauvegarde ----------
const KEY='valGluants.v5';
let SV={cls:null,app:null,hard:false,name:'',lvl:1,xp:0,gold:30,pot:3,top:1,best:0,mats:{},bag:[],eq:{tete:null,corps:null,jambes:null,pieds:null,cape:null,arme:null,off:null,bague1:null,bague2:null,talis:null},acc:[null,null,null,null],items:{},rev:{},shards:[],golden:0,streak:0,seed:(Math.random()*1e9)|0,uid:1,hubSeen:'',shop:1,quests:[],qtaken:{},carry:{gold:0,mats:{}},snd:1,deaths:0,skills:[],load:null,kills:{},pts:null,attr:{atk:0,def:0,vit:0,pv:0,crit:0},anti:1,scroll:1,cris:0};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')SV=Object.assign(SV,s)}catch(_){}
SV.eq=Object.assign({tete:null,corps:null,jambes:null,pieds:null,cape:null,arme:null,off:null,bague1:null,bague2:null,talis:null},SV.eq);
// ancien équipement : on le rattache au catalogue de tes planches
[...SV.bag,...Object.values(SV.eq)].forEach(it=>{if(it&&!it.k){const e=pickCat(it.s,it.w||SV.cls||'tank',tierFor(it.lv||1,it.r||0),1);if(e){it.k=e.id;it.n=e.n}}});
SV.mf=SV.mf||31+(Math.abs(SV.seed)%10);
if(SV.pts==null)SV.pts=Math.max(0,SV.lvl-1);
if(!SV.v6){[...SV.bag,...Object.values(SV.eq)].forEach(it=>{if(it&&it.def)it.def*=3});SV.v6=1}
function save(){try{if(HUB&&HUB.seen)SV.hubSeen=Array.from(HUB.seen).join('');localStorage.setItem(KEY,JSON.stringify(SV))}catch(_){}}

// ---------- statistiques ----------
const has=id=>SV.acc.includes(id);
const gsum=k=>SLOTS.reduce((s,sl)=>s+((SV.eq[sl]&&SV.eq[sl][k])||0),0);
let STC=null,HEROF=null;
const VITB={tank:8,rogue:22,hunter:15,tamer:12};
const SKD=id=>SV.cls&&CLASSES[SV.cls].sk.find(k=>k.id===id);
const hasSk=id=>(SV.skills||[]).includes(id);
function skillsInit(){if(!SV.cls)return;SV.skills=SV.skills||[];const c=CLASSES[SV.cls];
 c.sk.forEach(k=>{if(!k.learn&&SV.lvl>=k.lv&&!SV.skills.includes(k.id))SV.skills.push(k.id)});
 if(!SV.load||SV.load.length!==4||SV.load.some(id=>id&&!c.sk.some(k=>k.id===id)))SV.load=[c.sk[0].id,c.sk[1].id,null,c.sk[3].id]}
function recalc(){skillsInit();const c=CLASSES[SV.cls||'tank'],L=SV.lvl-1,A=SV.attr,pv=SV.lvl>=10,vb=VITB[SV.cls||'tank'];
 const def=Math.round((c.def*5+L*(c.def*.6+.4)+gsum('def')+A.def*3)*(hasSk('tank_skin')?1.25:1));
 const vit=vb+gsum('spd')+A.vit*2;
 STC={mhp:Math.round((c.hp+c.hpL*L+gsum('hp')+A.pv*5)*(has('givre')?1.3:1)),atk:(c.atk+c.atkL*L+gsum('atk')+A.atk)*(has('aube')?1.5:1),def,red:def/(def+100),
  crit:Math.min(90,c.crit+gsum('crit')+A.crit),cd:150,vit,as:c.as/(1+(vit-vb)/120)*(hasSk('rogue_reflex')?.75:1),spd:c.spd*(1+(vit-vb)/100)*(has('vent')?1.3:1)*(hasSk('hunter_wind')?1.15:1),
  dodge:Math.round(vit*.3)+(has('ombre')?15:0)+gsum('dodge')+(hasSk('hunter_wind')?8:0),mmp:100};HEROF=null}
const need=()=>Math.round(15+10*Math.pow(SV.lvl,1.35));
function gainXP(n){SV.xp+=Math.round(n);while(SV.xp>=need()){SV.xp-=need();SV.lvl++;SV.pts++;recalc();P.hp=STC.mhp;P.mp=STC.mmp;float(P.x,P.y-30,'NIVEAU '+SV.lvl+' !','#f2c14e',1);banner('Niveau '+SV.lvl,'+1 point d’attribut à répartir (onglet Perso)','#f2c14e');SFX.level()}}

// ---------- objets ----------
const plural=s=>s==='pieds';
function adjFor(c,fem,pl){let a=colAdj(c,fem);if(pl&&!/s$/.test(a)&&!/^d/.test(a))a+='s';return a}
function genGear(slot,f,rar,cls,force){f=Math.max(1,f|0);const B=bioOf(f),p=f*(1+rar*.45)+2;
 const it={u:SV.uid++,s:slot,r:rar,lv:f,atk:0,def:0,hp:0,crit:0,spd:0,dodge:0};
 if(slot==='off'){it.w=cls;it.t=force&&force.t!=null?force.t:rar>=2?2:rar;it.n=OFFW[cls][it.t]+' '+B.sfx;
  if(cls==='tank'){it.def=Math.round(2+p*.5);it.hp=Math.round(p*.3)}else if(cls==='rogue'){it.atk=Math.round(1+p*.24);it.crit=2+rar*2}else if(cls==='hunter'){it.atk=Math.round(p*.2);it.crit=1+rar*2}else{it.atk=Math.round(1+p*.3);it.hp=Math.round(p*.2)}}
 else if(slot==='bague'){it.atk=Math.round(p*.15);it.crit=1+rar*2}
 else if(slot==='talis'){it.hp=Math.round(1+p*.3);it.def=Math.round(p*.15)}
 else if(slot==='jambes'){const L=[['Braies',0],['Pantalon de cuir',1],['Jambières de mailles',1],['Cuissards de plates',2]].filter(x=>x[1]<=rar);const w=L[(RND()*L.length)|0];it.lk=w[0];it.n=w[0]+' '+B.sfx;it.def=Math.round(1+p*.5);it.hp=Math.round(p*.2)}
 else if(slot==='arme'){it.w=cls;it.t=force&&force.t!=null?force.t:rar>=2?2:1;it.n=WEAP[cls][it.t]+' '+B.sfx;it.atk=Math.round(1+p*.42);if(cls==='rogue')it.crit=3+rar*3;if(cls==='hunter')it.crit=rar*2}
 else{let lk,c;if(force&&force.lk){lk=force.lk;c=force.c}else{const opts=Object.keys(WEAR[slot]).filter(k=>WEAR[slot][k][2]<=rar&&k!=='robe');const pref=opts.filter(k=>WEAR[slot][k][2]===rar);const LL=pref.length&&RND()<.7?pref:opts;lk=LL[(RND()*LL.length)|0];
   const metal=['casque','heaume','plates','mailles','greves'].includes(lk);const cols=metal?(rar>=2?['acier','or','noir']:['acier','gris']):['noir','rouge','bleu','vert','brun','violet','blanc','gris'];c=cols[(RND()*cols.length)|0]}
  const w=WEAR[slot][lk];it.lk=lk;it.c=c;it.n=`${w[0]} ${adjFor(c,w[1]==='f',plural(slot))} ${B.sfx}`;
  if(slot==='tete'){it.hp=Math.round(2+p*.45);it.def=Math.round(p*.36)}if(slot==='corps'){it.def=Math.round(3+p*.84);it.hp=Math.round(p*.3)}
  if(slot==='cape'){it.hp=Math.round(1+p*.25);it.dodge=2+rar*2}if(slot==='pieds'){it.spd=2+rar*2+Math.min(6,p*.03|0);it.def=Math.round(p*.24)}}
 it.val=Math.round(p*1.6*(1+rar));const ce=(force&&force.k&&CATI[force.k])||pickCat(slot,cls,tierFor(f,rar));if(ce){it.k=ce.id;it.n=ce.n}return it}
function starter(cls){return{off:Object.assign(genGear('off',1,0,cls,{t:0}),{atk:cls==='tank'?0:1,def:cls==='tank'?1:0,hp:0,crit:0,val:2}),arme:Object.assign(genGear('arme',1,0,cls,{t:0}),{atk:1,val:2}),corps:Object.assign(genGear('corps',1,0,cls,{lk:'tunique',c:'lin'}),{def:0,hp:0,val:2}),pieds:Object.assign(genGear('pieds',1,0,cls,{lk:'sandales',c:'brun'}),{spd:0,def:0,val:1})}}
const gCol=it=>it.s==='arme'?RCOL[it.r]:(COLORS[it.c]?COLORS[it.c][1]:'#a8b0b8');
const gIcon=it=>{const k=SPROK&&itemIconKey(it);return (k&&SPR[k]&&sprURL(k))||gIcon0(it)};
const gIcon0=it=>it.s==='bague'?icon('anneau',RCOL[it.r]):it.s==='talis'?icon('amulette',RCOL[it.r]):it.s==='off'?icon({tank:'bouclier',rogue:'dague',hunter:'carquois',tamer:'collier'}[it.w]||'bouclier',RCOL[it.r]):it.s==='jambes'?icon('jambes',RCOL[it.r]):it.s==='arme'?icon(WIC[it.w]||'epee',RCOL[it.r]):icon(it.s==='cape'?'cape':it.s,gCol(it));
function gStats(it){const a=[];if(it.atk)a.push('Attaque +'+it.atk);if(it.hp)a.push('PV +'+it.hp);if(it.def)a.push('Défense +'+it.def);if(it.crit)a.push('Critique +'+it.crit+' %');if(it.spd)a.push('VIT +'+it.spd);if(it.dodge)a.push('Esquive +'+it.dodge+' %');return a.length?a:['Aucun bonus']}
function upCost(it){const u=it.up||0;return{gold:Math.round((20+it.lv*6)*(u+1)),cris:u>=2?u-1:0,req:[[bioOf(it.lv).mat,2+u],[SECMAT[it.s],1+u]]}}
const canUp=it=>{if((it.up||0)>=5)return false;const c=upCost(it);return SV.gold>=c.gold&&(SV.cris||0)>=c.cris&&c.req.every(([k,n])=>(SV.mats[k]||0)>=n)};
function upgrade(it){if(!canUp(it))return false;const c=upCost(it);SV.gold-=c.gold;SV.cris-=c.cris;c.req.forEach(([k,n])=>{SV.mats[k]-=n;if(!SV.mats[k])delete SV.mats[k]});
 if(!it.b)it.b={atk:it.atk||0,def:it.def||0,hp:it.hp||0,crit:it.crit||0,spd:it.spd||0,dodge:it.dodge||0};it.up=(it.up||0)+1;
 const main=it.s==='arme'?'atk':it.s==='pieds'?'spd':it.s==='cape'?'hp':'def';
 for(const k in it.b){const nv=Math.round(it.b[k]*(1+.15*it.up));if(it.b[k]||k===main)it[k]=Math.max(nv,(k===main?(it.b[k]+it.up):nv))}
 it.n=it.n.replace(/ \+\d+$/,'')+' +'+it.up;it.val=Math.round(it.val*1.25);return true}
function addMat(k,n,carry){SV.mats[k]=(SV.mats[k]||0)+n;if(carry&&LV.kind!=='town'&&LV.kind!=='hub')SV.carry.mats[k]=(SV.carry.mats[k]||0)+n}

// ---------- état ----------
const P={twin:0,pack:0,packT:0,spirit:0,nextCrit:0,ult:0,combo:0,lastAtk:-9,hold:false,roll:0,dodgeCd:0,st:{psn:0,bld:0,stn:0,slw:0},stk:0,cds:[0,0,0,0],wall:0,bastion:null,poisonT:0,dance:null,rally:0,lastHit:0,x:0,y:0,dir:{x:0,y:1},face:1,hp:10,mp:100,inv:0,cd:0,sw:0,an:0,mv:false,vx:0,vy:0,shield:0,dash:0,hitSet:null,phx:false,ps:0};
const pet={x:0,y:0,cd:0,rage:0,an:0,face:1,alpha:0};let HTRAPS=[];
let HUB=null,LV=null,mobs=[],PROJ=[],ARR=[],LOOT=[],FX=[],fl=[],F=null,time=0,BAN=null,FADE=0,QUEUE=[],TRAPS=[];
const cam={x:0,y:0};
function float(x,y,s,c,big){fl.push({x,y,s,c,t:big?1.4:.9,big})}
function banner(a,b,c){QUEUE.push({a,b,c:c||'#f2c14e'})}
function reveal(id){if(SV.rev[id])return;SV.rev[id]=1;banner('Nouveau défi dans ton journal',UNIQ[id].n,'#9fe6ff');save()}
function unlock(id){if(SV.items[id])return;SV.items[id]=1;const i=SV.acc.indexOf(null);if(i>=0)SV.acc[i]=id;SV.rev[id]=1;recalc();banner('OBJET UNIQUE OBTENU',UNIQ[id].n,'#f2c14e');SFX.level();save()}

// ---------- lieux ----------
const tAt=(x,y)=>(x<0||y<0||x>=LV.W||y>=LV.H)?-1:LV.map[y*LV.W+x];
const solidAt=(px,py)=>{const t=tAt(Math.floor(px/T),Math.floor(py/T));return t<0||LV.sol.has(t)};
function prepSeen(L,str){L.seen=new Uint8Array(L.W*L.H);if(str&&str.length===L.W*L.H)for(let i=0;i<str.length;i++)L.seen[i]=str.charCodeAt(i)===49?1:0;
 L.mm=cnv(L.W,L.H);const q=L.mm.getContext('2d');for(let i=0;i<L.seen.length;i++)if(L.seen[i])paintMM(L,q,i)}
function paintMM(L,q,i){const c=L.col[L.map[i]];q.fillStyle=c||((L.kind==='hub'||(L.B&&L.B.edge.k==='void'&&!L.B.edge.dark))?'#8fb0d8':'#100c18');q.fillRect(i%L.W,(i/L.W)|0,1,1)}
function revealAround(){const q=LV.mm.getContext('2d'),tx=P.x/T|0,ty=P.y/T|0,R=LV.kind==='dungeon'?5:7;
 for(let y=ty-R;y<=ty+R;y++)for(let x=tx-R;x<=tx+R;x++){if(x<0||y<0||x>=LV.W||y>=LV.H||(x-tx)**2+(y-ty)**2>R*R)continue;const i=y*LV.W+x;if(!LV.seen[i]){LV.seen[i]=1;paintMM(LV,q,i)}}}
function freeSpot(minD,filter){for(let i=0;i<400;i++){const tx=1+RND()*(LV.W-2)|0,ty=1+RND()*(LV.H-2)|0;const x=tx*T+8,y=ty*T+12;
 if(solidAt(x,y)||solidAt(x-6,y-4)||solidAt(x+6,y-4))continue;if(LV.liquid[tAt(tx,ty)]==='lava'||tAt(tx,ty)===9&&LV.kind==='dungeon')continue;if(Math.hypot(x-P.x,y-P.y)<minD)continue;if(filter&&!filter(tx,ty))continue;return{x,y}}return null}
const bIdx=f=>Math.min(9,Math.max(0,(f-1)/10|0));
function mkMob(type,f,o){o=o||{};const M=MOB[type],bi=f?bIdx(f):-1;
 let col=M.col;if(bi>=0&&COLOVR[bi]&&COLOVR[bi][type])col=COLOVR[bi][type];else if(bi>=0&&M.tint&&(o.boss||o.mini))col=BIO[bi].pal;if(o.gold)col=['#f2c14e','#b8862a'];
 const sc=M.big?1:o.boss?(o.guard?1.8:1.5)*(['troll','ogre','treant','iron_golem','fire_golem','ice_golem','orc_chief','polarbear','chimera'].includes(type)?.8:1):o.mini?1.3:1;
 // équilibrage : les premiers étages sont très durs (surtout les boss), puis l'écart se resserre à mesure que le héros progresse
 const ER=f>0?Math.max(0,1-(f-1)/30):0,EB=1+.7*ER,EM=1+.35*ER;
 const hp=Math.round((o.boss?(34+f*15)*M.hp*(o.guard?3:1)*EB:o.mini?(10+f*4)*M.hp*EB:o.gold?8+f:(3+f*1.3)*M.hp*EM));
 const dm=(o.boss?((1+f/6)*M.dm+(o.guard?1.5:0))*1.35*(1+.55*ER):o.mini?(1+f/9)*M.dm*(1+.45*ER):(1+f/12)*M.dm*(1+.4*ER));
 const mdef=f?Math.round(f*.3*(o.boss?1.6:o.mini?1.3:1)):0;
 return{def:mdef,type,x:o.x,y:o.y,boss:!!o.boss,guard:!!o.guard,mini:!!o.mini,gold:!!o.gold,hp,max:hp,dmg:Math.max(1,Math.round(dm)),r:M.r*sc,sc,sp:M.sp*(o.gold?2.2:1),col,
  ai:o.gold?'flee':M.ai,vx:0,vy:0,kx:0,ky:0,t:RND()*2,at:1+RND()*2,st:'',f:0,ph:RND()*6,slow:0,face:1,an:0,name:o.name||(o.mini?'Sous-gardien : '+M.n:M.n),wx:0,wy:0,heard:false,cryT:3+RND()*6,phase:1,pt:2.5}}
function enter(L,pos,b1,b2,c){LV=L;if(!L.seen)prepSeen(L);mobs=[];PROJ=[];ARR=[];LOOT=[];FX=[];TRAPS=L.traps||[];
 P.x=pos.x;P.y=pos.y;P.vx=P.vy=0;placePet();snapCam();FADE=1;F=null;spawnLife();setAmbience();if(b1)banner(b1,b2,c);save()}
function safeArrive(){SV.carry={gold:0,mats:{}};P.phx=false}
function goTown(f,pos){safeArrive();if(f<=1){enter(HUB,pos||HUB.start,"Île d'Aube",'Camp de l’étage 1','#ffe7a0');spawnHubMobs()}
 else{const L=buildTown(f,SV.seed);enter(L,pos||L.start,'Étage '+f+' · Camp',bioOf(f).n,'#ffe7a0')}
 const f2=Math.max(1,f);if(f2>=5)reveal('aube');if(f2>=15)reveal('vent');if(f2>=21)reveal('givre');if(f2>=25)reveal('phenix');if(f2>=31)reveal('ombre');if(f2>=50)reveal('ecu');refreshShop()}
function goField(f){const L=buildTower(f,SV.seed);enter(L,{x:L.start.x,y:L.start.y-6},'Étage '+f+' · Les terres',L.name,'#ffe7a0');LV.open=true;
 const bm=BM[bIdx(f)];const n=22+Math.min(14,f/5|0);for(let i=0;i<n;i++){const s=freeSpot(130);if(s)mobs.push(mkMob(bm.m[(RND()*bm.m.length)|0],f,s))}
 if(f>=3&&RND()<.08){const s=freeSpot(160);if(s){mobs.push(mkMob('slime',f,Object.assign({gold:1},s)));reveal('fortune');float(P.x,P.y-30,'Un Gluant doré rôde…','#f2c14e',1)}}

 if(LV.city&&f===SV.mf&&!SV.items.ombre){let best=null,bd=0;for(let y=3;y<LV.H-3;y++)for(let x=3;x<LV.W-3;x++){if(tAt(x,y)!==0)continue;const d=Math.hypot(x-LV.W/2,y-LV.H/2);if(d>bd){bd=d;best={x,y}}}
  if(best)LV.npcs.push({id:'masque',name:'Marchand masqué',x:best.x*T+8,y:best.y*T+12})}
 }
function goDungeon(f){const L=buildDungeon(f,SV.seed);enter(L,L.start,'Étage '+f+' · Donjon','Trouve la porte du gardien','#ff9a7a');
 const bm=BM[bIdx(f)];for(let i=0;i<13+Math.min(10,f/6|0);i++){const s=freeSpot(120);if(s)mobs.push(mkMob(bm.d[(RND()*bm.d.length)|0],f,s))}
 mobs.push(mkMob(bm.b[(f+1)%bm.b.length],f,{mini:1,x:L.mini.x,y:L.mini.y}))}
function goBoss(f){const L=buildBossRoom(f,SV.seed);const bm=BM[bIdx(f)],guard=f%10===0,fin=f>=100,bt=fin?'kingf':guard?bm.g[0]:bm.b[f%bm.b.length],name=fin?'Aymeric le Terrible':guard?bm.g[1]:MOB[bt].boss[(f/bm.b.length|0)%3];
 enter(L,L.start,name,guard?'Grand Gardien du palier':'Gardien de l’étage '+f,guard?'#ff8a6a':'#ffe7a0');LV.open=false;
 const b=mkMob(bt,f,{boss:1,guard,name,x:L.arena.x,y:L.arena.y});b.ai='boss';b.base=MOB[bt].ai;
 if(fin){const k=1+Math.min(1.5,(SV.kpow||0)/4000);b.max=b.hp=Math.round(b.hp*k);b.dmg=Math.round(b.dmg*(1+(k-1)*.5));b.sc=(b.sc||1)*1.15;
  setTimeout(()=>show('Aymeric le Terrible',["Te voilà enfin, champion. Approche… n'aie pas peur de ton roi.","Chaque gardien que tu as terrassé, chaque créature abattue… leur essence est montée jusqu'à moi, palier après palier.","Je n'avais nul besoin de me battre. Il me suffisait d'attendre que mes champions récoltent pour moi.",`${SV.kpow||0} âmes ont nourri ma couronne. Tu m'as rendu éternel.`,"Aymeric le Paisible ? Ce nom n'était qu'un masque. Ici, au sommet, je suis Aymeric le Terrible !","Viens. Montre-moi ce que vaut le dernier de mes serviteurs !"]),600)}
 mobs.push(b);F={f,t:0,pot:false,hits:0,boss:b};SFX.portal();setTimeout(()=>monCry(b),500)}
function spawnHubMobs(){['slime','slime','slime','slime','wolf','boar','boar','slime'].forEach(t=>{const s=freeSpot(140,(x,y)=>!LV.inVil(x,y));if(s)mobs.push(mkMob(t,0,s))})}
function placePet(){pet.x=P.x-14;pet.y=P.y+4}
function snapCam(){cam.x=Math.max(0,Math.min(LV.W*T-VW,P.x-VW/2));cam.y=Math.max(0,Math.min(LV.H*T-VH,P.y-10-VH/2))}
const curF=()=>LV.kind==='hub'?1:LV.f;

// ---------- quêtes du tableau ----------
function offers(f){const r=rng(SV.seed+f*53),bm=BM[bIdx(f)],B=bioOf(f);const t=bm.m[(r()*bm.m.length)|0];
 return[{id:f*10+1,f,k:'kill',t,n:5+(f/5|0),title:`Chasse : ${MOB[t].n}`,txt:`Élimine ${5+(f/5|0)} × ${MOB[t].n} (n'importe où).`},
  {id:f*10+2,f,k:'mat',m:B.mat,n:4+(f/10|0),title:`Collecte : ${MATS[B.mat][0]}`,txt:`Rapporte ${4+(f/10|0)} × ${MATS[B.mat][0]} au tableau.`},
  {id:f*10+3,f,k:'mini',title:'Le sous-gardien',txt:`Vaincs le sous-gardien du donjon de l'étage ${f}.`}].map(q=>Object.assign(q,{gold:25+f*10,xp:20+f*10,c:0}))}
function qProgress(q){if(q.k==='mat')return Math.min(q.n,SV.mats[q.m]||0);if(q.k==='mini')return q.c?1:0;return Math.min(q.n,q.c)}
function qDone(q){return q.k==='mini'?q.c>=1:qProgress(q)>=q.n}
function onKill(m){for(const q of SV.quests){if(q.k==='kill'&&q.t===m.type&&q.c<q.n){q.c++;if(q.c===q.n)banner('Quête accomplie',q.title+' — retourne au tableau','#9fe6ff')}
 if(q.k==='mini'&&m.mini&&LV.f===q.f&&!q.c){q.c=1;banner('Quête accomplie',q.title,'#9fe6ff')}}}

// ---------- dialogues ----------
const DLG={open:false,lines:[],i:0,done:null};
// dialogues : lettre sur parchemin, texte qui s'écrit, et voix « charabia » propre à chaque personnage
const VOICES={aldebert:{p:98,s:.85},orin:{p:105,s:.9},king:{p:92,s:.85},queen:{p:235,s:1},lina:{p:225,s:1.1},garrick:{p:100,s:.95},weap:{p:120,s:1},alch:{p:112,s:.9},brann:{p:118,s:1},pip:{p:165,s:1.2},masque:{p:135,s:.8,w:1},c1:{p:160,s:1.1},c2:{p:205,s:1},c3:{p:128,s:1},champi:{p:340,s:1.3},alch:{p:200,s:1.1},weap:{p:110,s:.9},ecorce:{p:70,s:.65},c4:{p:300,s:1.3}};
function voiceOf(who){const n=(LV&&LV.npcs||[]).find(n=>n.name===who);if(n&&VOICES[n.id])return VOICES[n.id];const h=[...who].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7)>>>0;return{p:110+h%140,s:.9+(h%5)*.08}}
function typeLine(){const t=DLG.lines[DLG.i];DLG.full=t;DLG.n=0;DLG.typing=true;$('dt').textContent='';$('dlg').classList.remove('done');clearInterval(DLG.tm);let k=0;
 DLG.tm=setInterval(()=>{if(!DLG.typing)return clearInterval(DLG.tm);DLG.n=Math.min(t.length,DLG.n+1);$('dt').textContent=t.slice(0,DLG.n);const ch=t[DLG.n-1]||'';
  if(/[a-zà-ÿ]/i.test(ch)&&(k++%2===0)){const nx=t.slice(DLG.n-1,DLG.n+3).match(/[aeiouyàâéèêëîïôûù]/i);babble(DLG.voice,nx?nx[0]:'a')}
  if(DLG.n>=t.length){DLG.typing=false;clearInterval(DLG.tm);$('dlg').classList.add('done')}},Math.round(30/((DLG.voice&&DLG.voice.s)||1)))}
function show(who,lines,done){DLG.open=true;DLG.lines=lines;DLG.i=0;DLG.done=done||null;DLG.voice=voiceOf(who);$('dw').textContent=who;$('dseal').textContent=(who.replace(/^(Ancien|Maître|Roi|Reine|Pip le|Marchand)\s+/,'')[0]||'?').toUpperCase();
 const d=$('dlg');d.style.display='block';d.classList.remove('unfold');void d.offsetWidth;d.classList.add('unfold');typeLine()}
function adv(){if(DLG.typing){DLG.typing=false;clearInterval(DLG.tm);$('dt').textContent=DLG.full;$('dlg').classList.add('done');return}
 DLG.i++;if(DLG.i>=DLG.lines.length){DLG.open=false;$('dlg').style.display='none';const f=DLG.done;DLG.done=null;if(f)f()}else{SFX.pick&&SFX.pick();typeLine()}}
$('dlg').addEventListener('pointerdown',e=>{e.preventDefault();adv()});
const RUMORS=["On raconte qu'un marchand masqué attend dans une ruelle sombre de la cité d'Aurelia. Il ne vend qu'une seule chose…","Chaque étage a son donjon. Au fond, la porte du gardien. Personne ne passe sans le vaincre.","Les Gluants dorés filent plus vite que le vent. Qui en attrape trois devient riche, dit-on.","Le forgeron transforme les matériaux des monstres en armures dignes des légendes.","Range ton butin en ville : ce que tu portes sur toi, tu peux le perdre en tombant.","Au-dessus de la cité, il paraît que le sol est fait de nuages."];
function talk(n){
 switch(n.id){
 case'aldebert':show('Romain',SV.q===1&&SV.best>=20&&!SV.loreM?(SV.loreM=1,["Attends, aventurier. J'ai trouvé quelque chose dans les anciens registres.","Il y a deux siècles déjà, un roi nommé Aymeric envoyait ses chevaliers dans la tour… et le portrait de ce roi ressemble trait pour trait au nôtre.","On raconte que chaque créature tuée dans la tour libère une essence qui monte vers le sommet. Je me demande qui la recueille…","Je note tout dans ta chronique. Va, et reviens me voir quand tu veux apprendre une technique."]):SV.q!==1?["Chut… Ceci est une bibliothèque. Va d'abord voir le vieux sage Michel."]:["Je suis Romain, gardien des connaissances. Bienvenue dans ma bibliothèque, aventurier.","Ces grimoires renferment des techniques oubliées.","Certaines s'achètent avec de l'or. D'autres ne se transmettent qu'à ceux qui ont fait leurs preuves.","Une fois apprises, assigne-les à tes emplacements depuis l'onglet Perso."],()=>{if(SV.q===1)openMode('library')});break;
 case'king':show('Roi Aymeric le Paisible',SV.best>=80?["Si haut… si proche…","Je sens chacune de tes victoires, champion. Comme un vin chaud dans mes veines.","Monte. Monte encore. Le sommet t'attend… je t'attends."]:SV.best>=50?[`Le ${SV.best}e étage ! Tu es mon meilleur champion.`,"Ne t'inquiète pas de ces lueurs violettes qui montent de la tour. Ce n'est que… la gloire qui s'élève."]:SV.best<10?["Aventurier… Mon royaume flotte à l'ombre de cette tour depuis trop longtemps.","Chaque palier vaincu rapproche notre peuple du sommet. Le premier Grand Gardien règne au 10e étage.","Reviens couvert de gloire, et la couronne saura s'en souvenir."]:[`Le ${SV.best}e étage est tombé ! Les bardes chantent déjà ton nom.`,"Ne relâche pas ta garde : plus haut, les gardiens sont plus anciens… et plus cruels."]);break;
 case'queen':show('Reine Elya',SV.best>=70?["Aymeric ne dort plus. Ses yeux brillent de violet, comme les lueurs qui montent de la tour.","Chaque fois qu'un gardien tombe, il sourit… avant même qu'on lui annonce la nouvelle.","Méfie-toi de ce que tu nourris là-haut, champion."]:SV.best>=30?["Aymeric a changé depuis que tu gravis la tour… il ne quitte plus la plus haute fenêtre du donjon.","Il dit sentir l'avancée de ses champions. Comment le pourrait-il ?"]:["Les marchands disent que les monstres changent d'un étage à l'autre : forêts, sables, glaces, ruines englouties…","Étudie-les. Un gardien qui frappe fort reste immobile un instant après son attaque : c'est là qu'il faut frapper.",SV.cris?`Tu portes ${SV.cris} cristaux de gardien. Garrick saura en tirer une arme légendaire.`:"Les cristaux des gardiens permettent de forger des armes légendaires."]);break;
 case'orin':
  if(SV.q!==1)show('Michel le Sage',[`Te voilà, ${SV.name||'jeune aventurier'}. Bienvenue sur l'Île d'Aube, le camp du premier étage.`,"Au-dessus de nous flotte la Tour aux Cent Étages. Chaque étage est un monde : une ville-camp, des terres sauvages, et un donjon.","Au fond de chaque donjon veille un gardien. Seule sa défaite ouvre l'étage suivant.","Prépare-toi ici : Lina vend des potions, Garrick forge avec les matériaux des monstres, et le tableau de Maître Brann propose des quêtes.",SV.hard?"Tu as choisi le mode extrême… Si tu tombes, ton aventure s'arrête pour de bon.":"Si tu tombes, tu reviens au camp, mais tu perds le butin rapporté depuis ta dernière visite en ville.","La porte du château mène aux terres. Bonne chance."],()=>{SV.q=1;save()});
  else show('Michel le Sage',[SV.best<10?"Le premier Grand Gardien t'attend à l'étage 10.":`Étage ${SV.best} vaincu… Continue de grimper.`,"Les obélisques des camps te ramènent vers n'importe quel étage déjà atteint."]);break;
 case'lina':show('Lina',["Bonjour ! Potions fraîches et quelques pièces d'équipement, regarde !"],()=>openMode('shop','lina'));break;
 case'weap':show(n.name,['Armes et armures, tout est là. Plus tu montes, plus mes pièces sont belles… et chères.'],()=>openMode('shop','weap'));break;
 case'alch':show(n.name,['Potions de vie, de mana, antidotes, parchemins… Mes fioles ne mentent jamais.'],()=>openMode('shop','alch'));break;
 case'pip':show(n.name||'Marchand',["Bienvenue ! Jette un œil à ma marchandise."],()=>openMode('shop','pip'));break;
 case'garrick':show(n.name||'Forgeron',["Rapporte-moi des matériaux de monstres et de l'or, et je te forge du solide.","Les tenues de légende de ta classe se forgent ici, palier après palier."],()=>openMode('forge'));break;
 case'brann':show('Maître Brann',["Le tableau des quêtes est à côté de moi. Et je garde la mémoire des grands défis de la Tour."],()=>openMode('board'));break;
 case'c2':if(LV.kind==='town'){show(n.name,["Voici les avis du tableau pour cet étage."],()=>openMode('board'));break}
 case'masque':if(n.id==='masque'){
  if(SV.items.ombre)show('Marchand masqué',["…"]);
  else if(SV.gold>=600)show('Marchand masqué',["Tu m'as trouvé. Peu y parviennent.","La Cape des Ombres. 600 pièces d'or. Marché conclu."],()=>{SV.gold-=600;unlock('ombre')});
  else show('Marchand masqué',["Tu m'as trouvé… mais ta bourse est trop légère.","600 pièces d'or. Pas une de moins. Je resterai ici."]);reveal('ombre');break}
 case'champi':show('Champi',["Pouic ! Ne m'écrase pas, je suis un champignon gentil, moi !","Mes cousins dans les bois sont moins aimables… Ceux-là mordent.","Les araignées et les chauves-souris, elles, ne sortent que dans les grottes et les donjons."]);break;
 case'ecorce':show('Vieille-Écorce',["Hmmm… Encore un petit humain pressé…","J'ai vu pousser cette forêt bien avant qu'on bâtisse la tour.","Certains de mes frères ont été corrompus. Si tu en croises un en gardien d'étage… libère-le."]);break;
 default:{const r=RUMORS[(n.line||0)%RUMORS.length];show(n.name,[r]);if(/masqué/.test(r))reveal('ombre')}}}

// ---------- combat ----------
function roll(mult,cb,cmul){const d=STC.atk*(.85+RND()*.3)*(mult||1)*(P.spirit>0?1.35:1);const crit=RND()*100<STC.crit+(cb||0);let cdm=cmul||STC.cd;if(P.nextCrit>0&&!cmul){P.nextCrit=0;return{d:d*(P.spirit>0?1.35:1),crit:true,cm:3}}if(hasSk('hunter_hawk')){let nd=1e9;for(const m of mobs)nd=Math.min(nd,Math.hypot(m.x-P.x,m.y-P.y));if(nd>70)cdm+=40}return{d,crit,cm:crit?cdm/100:1}}
function hitMob(m,r,kx,ky,kb){if(r.cm!==undefined){const armor=(m.vuln>0||m.vulnT>0)?0:(m.def||0)*.5;r={d:Math.max(1,Math.round((r.d-armor)*r.cm)),crit:r.crit,bleed:r.bleed};
  P.ult=Math.min(100,P.ult+(r.crit?5:3));if(r.crit&&SV.cls==='rogue')m.bleed={t:4,k:.5,d:Math.max(1,Math.round(STC.atk*.2))}}
 if(m.vulnT>0&&!r.dot)r={d:Math.round(r.d*1.3),crit:r.crit,pet:r.pet};
 if(!r.dot&&!r.pet){if(hasSk('rogue_vampire'))P.hp=Math.min(STC.mhp,P.hp+r.d*.06);if(P.spirit>0)P.hp=Math.min(STC.mhp,P.hp+STC.mhp*.02);if(P.twin>0&&!r.twin){const rr={d:r.d,crit:r.crit,twin:1};setTimeout(()=>{if(mobs.includes(m)){hitMob(m,rr,0,0,30);FX.push({k:'ring',x:m.x,y:m.y-6,r:2,max:12,c:'#8a6aff',t:.5})}},90)}}
 if(!r.dot){const mul=(m.vuln>0?1.25:1)*(m.mark>0&&!r.pet?1.4:1);if(mul>1)r={d:Math.round(r.d*mul),crit:r.crit,pet:r.pet};if(P.poisonT>0&&!r.pet)m.poison={t:3,k:.5,d:Math.max(1,Math.round(STC.atk*.3))};if(pet.alpha>0&&!r.pet&&SV.cls==='tamer'&&m.hp-r.d>0){pet.x=m.x-8;pet.y=m.y+4;setTimeout(()=>{if(mobs.includes(m))hitMob(m,{d:petDmg()*2,crit:false,pet:1},0,0,40)},90)}}
 m.hp-=r.d;m.f=.15;const k=(kb||140)*(m.boss?.15:m.mini?.4:1);m.kx=kx*k;m.ky=ky*k;if(has('givre'))m.slow=1.5;if(!r.dot)SFX.hit(r.crit);
 float(m.x+(RND()-.5)*8,m.y-14*m.sc-6,r.crit?r.d+' !':''+r.d,r.dot?'#9ae05a':r.crit?'#ffd84a':'#fff',r.crit);if(!m.heard){m.heard=true;monCry(m)}if(m.hp<=0)kill(m)}
function kill(m){const i=mobs.indexOf(m);if(i<0)return;mobs.splice(i,1);
 // la machination : chaque victoire envoie une essence au roi, au sommet de la tour
 if(m.type!=='kingf'&&(LV.f||0)>0){SV.kpow=(SV.kpow||0)+(m.guard?100:m.boss?25:m.mini?5:1);for(let k=0;k<(m.boss?14:2);k++)FX.push({k:'ess',x:m.x+(RND()-.5)*12,y:m.y,h:8+RND()*10,vh:30+RND()*30,vx:(RND()-.5)*10,t:1.4+RND()*.8,l:2.2,r:1.5+RND()*1.5});
  if(m.boss)setTimeout(()=>float(P.x,P.y-40,"L'essence du gardien s'élève vers le sommet…",'#c89aff',1),900)}
 if(m.type==='kingf')setTimeout(()=>{banner('Aymeric le Terrible est tombé','La tour est libérée de sa couronne','#f2d27a');show('Reine Elya',["C'est fini… Aymeric s'est nourri de chaque victoire, de chaque âme tombée dans la tour.","Tu as gravi les cent étages pour lui… et c'est toi qui l'as fait tomber. Le royaume te doit sa liberté."])},1500);SV.kills=SV.kills||{};SV.kills[m.type]=(SV.kills[m.type]||0)+1;
 const f=LV.kind==='hub'?0:LV.f,M=MOB[m.type],bi=bIdx(f||1);
 for(let k=0;k<12;k++)FX.push({k:'pt',x:m.x,y:m.y-6*m.sc,vx:(RND()-.5)*90,vy:-RND()*80,t:.6,c:m.col[0]});
 onKill(m);
 if(m.gold){SV.golden++;float(m.x,m.y-20,'Gluant doré vaincu ! '+SV.golden+'/3','#f2c14e',1);if(SV.golden>=3)unlock('fortune');LOOT.push({k:'gold',x:m.x,y:m.y,v:50+f*3});save();return}
 gainXP(m.boss?30+f*8:m.mini?12+f*3:f?3+f*.9:3);
 if(f&&(m.boss||m.mini)){const n=m.guard?5:m.boss?2:1;SV.cris=(SV.cris||0)+n;float(m.x,m.y-34,'+'+n+' cristal'+(n>1?'s':''),'#9fe6ff',1)}
 const gm=has('fortune')?2:1;
 if(f>=21&&f<=30&&!SV.shards.includes(f)&&!LV.shardDrop&&(m.mini||m.boss||RND()<.06)){LV.shardDrop=1;LOOT.push({k:'shard',x:m.x-6,y:m.y+2});float(m.x,m.y-26,'Un éclat brille…','#e6f6ff',1)}
 LOOT.push({k:'gold',x:m.x+4,y:m.y,v:Math.round((m.boss?15+f*3:m.mini?8+f:1+RND()*2+f/4)*gm)});
 if(m.boss||m.mini){addDrop(m,'mat',BIO[bi].mat,m.boss?3+(RND()*3|0):2);addDrop(m,'mat',M.mat[0],2);if(RND()<.4)LOOT.push({k:'heal',x:m.x-8,y:m.y+4})}
 else{// chaque objet du monstre a environ 1 chance sur 5 de tomber
  for(const id of M.mat)if(RND()<.2)addDrop(m,'mat',id,1);if(f&&RND()<.1)addDrop(m,'mat',BIO[bi].mat,1)}
 const gch=m.guard?.35:m.boss?.08:m.mini?.04:.006;
 if(RND()<gch){const r=m.guard?(RND()<.25?3:2):m.boss?(RND()<.04?3:RND()<.3?2:1):(RND()<.15?1:0);LOOT.push({k:'gear',x:m.x,y:m.y+6,item:genGear(DROPSL[(RND()*DROPSL.length)|0],Math.max(1,f),r,SV.cls)})}
 if(m.boss&&F){LV.open=true;F.done=true;SFX.portal();
  float(LV.portal.x,LV.portal.y-20,"L'escalier vers l'étage suivant s'ouvre !",'#9fe6ff',1);
  if(f===10&&!F.pot&&F.hits<=3)unlock('aube');if(f>=20&&F.t<25)unlock('vent');
  if(F.hits===0){SV.streak++;if(SV.streak>=5)unlock('phenix')}else SV.streak=0;if(f===100)unlock('ecu');
  SV.best=Math.max(SV.best,f);SV.top=Math.max(SV.top,Math.min(100,f+1));save()}}
function addDrop(m,k,id,n){LOOT.push({k,id,n,x:m.x+(RND()-.5)*20,y:m.y+(RND()-.5)*12})}
const STF={wasp:'psn',mushroom:'psn',horned_snake:'psn',lich:'slw',goblin_shaman:'psn',shadow_wolf:'bld',armored_boar:'bld',lizard:'bld',dwarf:'bld',cursed_knight:'bld',ogre:'stn',treant:'stn',iron_golem:'stn',fire_golem:'bld',ice_golem:'slw',polarbear:'bld',spiderqueen:'psn',lichking:'slw',icegiant:'slw',dragon_g:'psn',magmagolem:'bld',kraken:'stn',demon:'bld',dragon_b:'bld',chimera:'bld',plant:'psn',zombie:'psn',bat:'psn',mage:'psn',spider:'psn',scorpion:'psn',snake:'psn',toad:'psn',rat:'psn',mummy:'psn',wolf:'bld',boar:'bld',bear:'bld',orc:'bld',goblin:'bld',knight:'bld',bandit:'bld',guard:'bld',crab:'bld',harpy:'bld',troll:'stn',golem:'stn',yeti:'stn',ghost:'slw',imp:'bld',salamander:'bld'};
const STN={psn:'Empoisonné',bld:'Saignement',stn:'Étourdi',slw:'Ralenti'},STC2={psn:'#9ae05a',bld:'#ff5a5a',stn:'#f2d27a',slw:'#9fd0ff'};
function inflict(k,t){if(P.hp<=0)return;const was=P.st[k]>0;P.st[k]=Math.max(P.st[k],t);if(!was)float(P.x,P.y-34,STN[k],STC2[k])}
function cure(){if(SV.anti<=0||(P.st.psn<=0&&P.st.bld<=0)){float(P.x,P.y-28,SV.anti<=0?'Plus d’antidote':'Rien à soigner','#c8b8a0');return}SV.anti--;P.st.psn=P.st.bld=0;float(P.x,P.y-28,'Antidote','#9ae05a');SFX.potion();save()}
function useScroll(){if(SV.scroll<=0)return;if(LV.kind==='hub'||LV.kind==='town'){float(P.x,P.y-28,'Tu es déjà en ville','#c8b8a0');return}if(LV.kind==='boss'&&!LV.open){float(P.x,P.y-28,'Impossible face au gardien','#ff9a8a');return}SV.scroll--;SFX.portal();goTown(curF())}
function hurt(d,aoe,src){if(P.inv>0||P.dash>0||P.roll>0||P.hp<=0||P.dance)return;
 if(aoe&&hasSk('rogue_reflex')&&RND()<.3){float(P.x,P.y-26,'Esquive','#d0c0ff');P.inv=.3;return}
 if(P.shield>0){float(P.x,P.y-26,'Bloqué','#9fd0ff');P.inv=.25;return}
 if(RND()*100<STC.dodge){float(P.x,P.y-26,'Esquive','#d0c0ff');P.inv=.4;return}
 d=d*(P.wall>0?.3:1)*(P.bastion&&Math.hypot(P.x-P.bastion.x,P.y-P.bastion.y)<50?.5:1)*(hasSk('tamer_link')&&SV.cls==='tamer'?.75:1);P.lastHit=time;if(hasSk('tank_thorns')&&src&&mobs.includes(src))setTimeout(()=>{if(mobs.includes(src))hitMob(src,{d:Math.max(1,Math.round(d*.25)),crit:false,dot:1},0,0,0)},0);
 d=Math.max(1,Math.round(d*(1-STC.red)*(has('ecu')?.7:1)));P.hp-=d;P.ult=Math.min(100,P.ult+4);P.inv=has('ombre')?1.5:1;
 if(src&&src.type){const k=STF[src.type];if(k&&RND()<(k==='stn'?.25:.35))inflict(k,k==='psn'?6:k==='bld'?4:.7)}if(src==='slam'&&RND()<.5)inflict('stn',.6);if(LV.B&&LV.B.hz.t==='ice'&&RND()<.3)inflict('slw',3);if(F)F.hits++;float(P.x,P.y-26,'-'+d,'#ff6a5e');SFX.hurt();
 if(P.hp<=0)die()}
// écran de mort : fondu rouge, crâne casqué de chevalier, « MORT »
let DEATH=false;
function skullHelm(){const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 // crâne
 R(13,20,22,16,'#e8e0c8');R(11,23,26,10,'#e8e0c8');R(15,36,18,5,'#d8ceb2');R(13,33,2,3,'#b8ae94');R(33,33,2,3,'#b8ae94');
 R(15,26,7,6,'#1a0a0a');R(26,26,7,6,'#1a0a0a');R(17,28,2,2,'#ff3a2a');R(28,28,2,2,'#ff3a2a');
 R(23,32,2,3,'#2a1414');R(16,37,16,1,'#5a4a3a');for(let x=17;x<32;x+=3)R(x,36,1,5,'#5a4a3a');R(15,41,18,1,'#8a7e66');
 R(12,32,1,2,'#c8bea4');R(35,32,1,2,'#c8bea4');
 // casque de chevalier
 R(10,8,28,14,'#8a92a0');R(12,6,24,3,'#8a92a0');R(15,4,18,3,'#9aa2b0');R(10,20,28,4,'#6a7280');R(9,21,30,2,'#5a606c');
 R(14,6,6,10,'#b8c0cc');R(15,5,3,3,'#d8dee6');R(23,4,2,18,'#c9a24a');R(10,22,28,1,'#c9a24a');
 for(const x of[12,18,30,35])R(x,15,1,1,'#3a3e48');
 // cornes
 R(5,6,4,4,'#e8d8b0');R(3,2,3,5,'#e8d8b0');R(2,0,2,3,'#f4ead0');R(39,6,4,4,'#e8d8b0');R(42,2,3,5,'#e8d8b0');R(44,0,2,3,'#f4ead0');R(8,9,3,4,'#c8b890');R(37,9,3,4,'#c8b890');
 // joues du casque
 R(9,23,3,9,'#6a7280');R(36,23,3,9,'#6a7280');
 // contours
 const d=g.getImageData(0,0,48,48),p=d.data,o=new Uint8ClampedArray(p);for(let y=0;y<48;y++)for(let x=0;x<48;x++){const i=(y*48+x)*4;if(p[i+3])continue;
  for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>47||Y>47)continue;if(p[(Y*48+X)*4+3]){o[i]=20;o[i+1]=8;o[i+2]=8;o[i+3]=255;break}}}
 d.data.set(o);g.putImageData(d,0,0);return c}
function deathScreen(cb){DEATH=true;P.mv=false;P.atkA=0;P.deadT=time;const o=document.createElement('div');o.id='death';const sk=skullHelm();sk.className='dsk';o.appendChild(sk);
 const t=document.createElement('div');t.className='dtx';t.textContent='MORT';o.appendChild(t);document.getElementById('wrap')?document.getElementById('wrap').appendChild(o):document.body.appendChild(o);
 try{SFX.hit&&SFX.hit(true)}catch(_){}
 setTimeout(()=>{o.classList.add('out');cb&&cb();setTimeout(()=>{o.remove();DEATH=false},900)},3800)}
function die(){if(DEATH)return;
 if(LV.kind!=='hub'&&LV.kind!=='town'&&has('phenix')&&!P.phx){P.phx=true;P.hp=Math.round(STC.mhp*.5);P.inv=2;float(P.x,P.y-30,'Le Phénix te relève !','#ff9a4a',1);for(let k=0;k<30;k++)FX.push({k:'pt',x:P.x,y:P.y-10,vx:(RND()-.5)*140,vy:-RND()*140,t:.9,c:'#ffb04a'});return}
 P.hp=0;SV.streak=0;SV.deaths++;const f=curF();
 if(SV.hard){deathScreen(()=>show('Fin de l’aventure',[`Tu es tombé à l'étage ${f}, niveau ${SV.lvl}.`,'En mode extrême, la mort est définitive. Ton héros entre dans la légende…'],()=>{try{localStorage.removeItem(KEY)}catch(_){}location.reload()}));return}
 const lostG=Math.min(SV.gold,SV.carry.gold);P.st={psn:0,bld:0,stn:0,slw:0};let lostM=0;for(const k in SV.carry.mats){const n=Math.min(SV.mats[k]||0,SV.carry.mats[k]);SV.mats[k]-=n;lostM+=n;if(!SV.mats[k])delete SV.mats[k]}
 deathScreen(()=>show('…',[`Tu es tombé ${LV.kind==='boss'?'face au gardien':'en chemin'}…`,`Tu te réveilles au camp de l'étage ${f}. Ton niveau est intact.`,lostG||lostM?`Perdu : le butin non sécurisé du trajet (${lostG} or${lostM?` et ${lostM} matériaux`:''}).`:'Tu ne portais aucun butin non sécurisé.'],
  ()=>{SV.gold-=lostG;recalc();P.hp=STC.mhp;P.mp=STC.mmp;P.inv=1.5;goTown(f)}))}
function shoot(m,ux,uy,n,sp){n=n||(m.boss?(LV.f<30?3:LV.f<60?5:7):1);const base=Math.atan2(uy,ux);
 for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*.24;PROJ.push({x:m.x,y:m.y-8*m.sc,vx:Math.cos(a)*(sp||85),vy:Math.sin(a)*(sp||85),t:3,dmg:m.dmg,src:{type:m.type},c:{plant:'#a8e04a',skelarcher:'#e8e0c8',lizard_a:'#c8e070',goblin_shaman:'#9ae05a',dragonling:'#ff8a2a',lichking:'#7af0ff',lich:'#7af0ff',demon:'#ff6a2a',dragon_b:'#ff5a2a',dragon_g:'#9ae04a'}[m.type]||'#b88cff'})}}

// ---------- actions ----------
function nearNPC(){return LV.npcs&&LV.npcs.find(n=>Math.hypot(P.x-n.x,P.y-n.y)<24)}
function nearSpot(){
 if((LV.kind==='hub'||LV.kind==='town')&&LV.lib&&Math.hypot(P.x-LV.lib.x,P.y-LV.lib.y)<20)return{k:'lib',t:'Bibliothèque'};
 if((LV.kind==='hub'||LV.kind==='town')&&LV.forge&&Math.hypot(P.x-LV.forge.x,P.y-LV.forge.y)<20)return{k:'forgein',t:'Forge'};
 if(LV.kind==='library'&&Math.hypot(P.x-LV.exit.x,P.y-LV.exit.y)<18)return{k:'libout',t:'Sortir'};
 if(LV.kind==='hub'&&Math.abs(P.x-LV.gate.x)<22&&P.y<LV.gate.y+26)return{k:'field',t:'Sortir'};
 if(LV.kind==='hub'&&Math.hypot(P.x-23*T,P.y-8*T)<20)return{k:'board',t:'Tableau'};
 if(LV.kind==='town'){if(Math.hypot(P.x-LV.exit.x,P.y-LV.exit.y)<22)return{k:'field',t:'Sortir'};if(Math.hypot(P.x-LV.tp.x,P.y-LV.tp.y)<22)return{k:'tp',t:'Téléporter'}}
 if(LV.kind==='hub'&&Math.hypot(P.x-HUB.tp.x,P.y-HUB.tp.y)<22)return{k:'tp',t:'Téléporter'};
 if(LV.kind==='field'){if(Math.hypot(P.x-LV.portal.x,P.y-LV.portal.y)<20)return{k:'dungeon',t:'Entrer'};if(Math.hypot(P.x-LV.start.x,P.y-(LV.start.y+8))<22)return{k:'town',t:'Camp'}}
 if(LV.kind==='dungeon'){if(Math.hypot(P.x-LV.door.x,P.y-LV.door.y)<20)return{k:'boss',t:'Affronter'};if(Math.hypot(P.x-LV.start.x,P.y-LV.start.y)<18)return{k:'out',t:'Sortir'}}
 if(LV.kind==='boss'&&LV.open&&Math.hypot(P.x-LV.portal.x,P.y-LV.portal.y)<20)return{k:'up',t:'Monter'};
 return null}
function useSpot(s){const f=curF();
 switch(s.k){
 case'field':if(SV.q===0&&LV.kind==='hub'){show('Porte du château',["Parle d'abord au vieux sage Michel, près de la maison aux toits turquoise."]);return}goField(f);break;
 case'board':openMode('board');break;
 case'lib':{const back={f:LV.kind==='hub'?1:f,x:LV.lib.x,y:LV.lib.y+14};const L=buildLibrary(back.f);L.back=back;enter(L,L.start,'Bibliothèque','Romain, gardien des connaissances','#9fe6ff');SFX.portal();break}
 case'forgein':{const back={f:LV.kind==='hub'?1:f,x:LV.forge.x,y:LV.forge.y+14};const L=buildForge(back.f);L.back=back;enter(L,L.start,'Forge','Tim le forgeron','#ffb070');SFX.portal();break}
 case'libout':{const b=LV.back||{f:1};goTown(b.f,b.x?{x:b.x,y:b.y}:null);break}
 case'tp':openMode('tp');break;
 case'town':goTown(f);break;
 case'dungeon':goDungeon(f);break;
 case'out':goField(f);break;
 case'boss':show('Porte du gardien',['Derrière cette porte veille le gardien de l’étage. Une fois entré, pas de retour avant la victoire… ou la chute.','Entrer ?'],()=>goBoss(f));break;
 case'up':if(f>=100){show('Sommet de la Tour',["Aymeric le Terrible est tombé. Tu as gravi les Cent Étages !","Ton nom restera dans la mémoire de Maître Brann."],()=>goTown(1));return}
  banner('Étage '+(f+1)+' débloqué',bioOf(f+1).n,'#9fe6ff');goTown(f+1);break}}
function act(){
 if(UI.open)return 1;if(DLG.open){adv();return 1}
 const n=nearNPC();if(n){talk(n);return 1}
 const s=nearSpot();if(s){useSpot(s);return 1}
 for(const c of (LV.chests||[]))if(!c.open&&Math.hypot(P.x-c.x,P.y-c.y)<18){openChest(c);return 1}
 for(const o of LOOT)if(o.k==='node'&&Math.hypot(P.x-o.x,P.y-o.y)<18){o.take=1;return 1}
 attack();return 0}
function leaves(x,y,n){for(let i=0;i<n;i++)FX.push({k:'leaf',x:x+(RND()-.5)*14,y:y+(RND()-.5)*6,z:6+RND()*12,vx:(RND()-.5)*40,vy:(RND()-.5)*14,vz:10+RND()*25,t:.9+RND()*.5,r:RND()*6,c:RND()<.3?'#8ac85a':RND()<.5?'#3f8a35':'#5aaa48'})}
function attack(){if(DEATH)return;P.hidden=false;
 if(P.cd>0||P.dance||P.st.stn>0||UI.open||DLG.open)return;if(time-P.lastAtk>.9)P.combo=0;P.combo=P.combo%4+1;P.lastAtk=time;const fin=P.combo===4,mul=fin?1.6:1;
 P.cd=STC.as*(P.rally>0?.77:1)*(fin?1.35:1);P.sw=.18;const c=SV.cls,dx=P.dir.x,dy=P.dir.y;P.atkD=Math.min((CLSANIM[c]||{d:.4}).d,Math.max(.26,P.cd*.95));P.atkA=P.atkD;
 if(fin)FX.push({k:'ring',x:P.x+dx*10,y:P.y+dy*6,r:2,max:18,c:'#ffe7a0',t:1});
 if(c==='tamer'){const a=Math.atan2(dy,dx);let tg=null,bd=170;for(const m of mobs){const mx=m.x-P.x,my=m.y-P.y,dd=Math.hypot(mx,my);if(dd<bd&&(mx*dx+my*dy)/(dd||1)>.35){bd=dd;tg=m}}if(!tg){bd=130;for(const m of mobs){const dd=Math.hypot(m.x-P.x,m.y-P.y);if(dd<bd){bd=dd;tg=m}}}if(tg){pet.ch=pet.order===tg?Math.min(3,(pet.ch||0)+1):1;pet.order=tg;float(tg.x,tg.y-20*tg.sc,'Attaque !','#9affa8')}
  setTimeout(()=>SFX.whip(),Math.round(P.atkD*400));return}
 if(c==='hunter'){const n=fin?3:1,L0=LV;setTimeout(()=>{if(LV!==L0||P.hp<=0)return;for(let i=0;i<n;i++){const a=Math.atan2(dy,dx)+(i-(n-1)/2)*.18;ARR.push({x:P.x+dx*6,y:P.y-9+dy*6,vx:Math.cos(a)*220,vy:Math.sin(a)*220,t:.7,r:roll(mul)})}SFX.shoot()},Math.round(P.atkD*4/6*1000));return}
 SFX.sword(c==='tank');const range=c==='tank'?17:c==='rogue'?13:14,arc=c==='tank'?1.4:1.05,a0=Math.atan2(dy,dx);
 for(const m of mobs.slice()){const mx=m.x-P.x,my=m.y-5*m.sc-(P.y-9),d=Math.hypot(mx,my);let da=Math.abs(Math.atan2(my,mx)-a0);if(da>Math.PI)da=2*Math.PI-da;
  if(d<range+(fin?4:0)+m.r&&(da<arc||d<m.r+4))hitMob(m,roll(mul),dx,dy,(c==='tank'?200:120)*(fin?1.8:1))}
 PROJ=PROJ.filter(p=>Math.hypot(p.x-(P.x+dx*10),p.y-(P.y-9+dy*10))>14)}
function openChest(c){c.open=true;c.openT=time;const f=LV.f;SFX.creak&&SFX.creak();setTimeout(()=>{SFX.coin();SFX.pick()},380);LOOT.push({k:'gold',x:c.x,y:c.y+8,v:(10+f*3)*(has('fortune')?2:1)});addDrop(c,'mat',bioOf(f).mat,2+(RND()*2|0));if(RND()<.15)LOOT.push({k:'gear',x:c.x+8,y:c.y+8,item:genGear(DROPSL[(RND()*DROPSL.length)|0],f,RND()<.3?2:1,SV.cls)});if(RND()<.4)LOOT.push({k:'pot',x:c.x-8,y:c.y+8});if(RND()<.3)LOOT.push({k:'mpot',x:c.x+10,y:c.y+10});float(c.x,c.y-14,'Coffre ouvert !','#f2c14e')}
function dodge(){if(UI.open||DLG.open||DEATH||P.dodgeCd>0||P.st.stn>0||P.hp<=0)return;const mv=Math.hypot(P.vx||0,P.vy||0);P.roll=.1;P.dinv=.3;P.inv=Math.max(P.inv,.3);P.dodgeCd=.9;TRAIL.length=0;SFX.dash();for(let k=0;k<4;k++)FX.push({k:'dust',x:P.x,y:P.y,vx:(RND()-.5)*30,vy:-RND()*10,t:.3})}
const TRAIL=[];
function petDmg(){return Math.max(1,Math.round((2+SV.lvl*1.05+gsum('atk')*.8)*(pet.rage>0||pet.alpha>0?2.2:1)*(hasSk('tamer_bond')?1.4:1)))}

function nearestMob(r){let b=null,bd=r||140;for(const m of mobs){const d=Math.hypot(m.x-P.x,m.y-P.y);if(d<bd){bd=d;b=m}}return b}
function useSkill(i){if(UI.open||DLG.open||DEATH)return;const id=SV.load&&SV.load[i],sk=id&&SKD(id);
 if(!sk||!hasSk(id)){float(P.x,P.y-28,i===3?'Aucun ultime équipé':'Emplacement vide : choisis une compétence (Perso)','#c8b8a0');return}
 if(P.cds[i]>0){float(P.x,P.y-28,'Pas encore prêt','#c8b8a0');return}
 const ult=!!sk.ult,refund=()=>{if(ult)P.ult=100;else P.mp+=sk.cost;P.cds[i]=0};
 if(P.st.stn>0)return;
 if(ult&&P.ult<100){float(P.x,P.y-28,'Jauge d’ultime : '+(P.ult|0)+' %','#f2d27a');return}
 if(!ult&&P.mp<sk.cost){float(P.x,P.y-28,'Pas assez de mana','#7ab8ff');return}
 if(ult)P.ult=0;else P.mp-=sk.cost;P.cds[i]=ult?1:sk.cd;const dx=P.dir.x,dy=P.dir.y;
 switch(id){
 case'tank_bash':{SFX.swing();let tg=null,bd=26;for(const m of mobs){const mx=m.x-P.x,my=m.y-P.y,d=Math.hypot(mx,my);if(d<bd+m.r&&(mx*dx+my*dy)>-4){bd=d;tg=m}}
  FX.push({k:'ring',x:P.x+dx*12,y:P.y+dy*8,r:2,max:16,c:'#f2d27a',t:1});if(tg){tg.stun=tg.boss?.9:1.4;if(tg.st==='wind'||tg.st==='charge')tg.st='';FX.forEach(f=>{if(f.k==='line')f.t=0});hitMob(tg,roll(1.3),dx,dy,220);float(tg.x,tg.y-30,'Étourdi !','#f2d27a')}break}
 case'tank_wall':P.wall=4;SFX.shield();float(P.x,P.y-30,'Mur de fer','#9fd0ff');break;
 case'tank_bastion':P.bastion={x:P.x,y:P.y,t:6};SFX.shield();MONSFX.golem(1);FX.push({k:'ring',x:P.x,y:P.y,r:4,max:60,c:'#f2d27a',t:1});for(const m of mobs.slice()){const d=Math.hypot(m.x-P.x,m.y-P.y);if(d<56+m.r)hitMob(m,roll(2),(m.x-P.x)/(d||1),(m.y-P.y)/(d||1),300)}break;
 case'rogue_step':{const tg=nearestMob(130);SFX.dash();if(!tg){P.dash=.22;P.hitSet=new Set();P.inv=Math.max(P.inv,.35);break}
  const L=Math.hypot(tg.x-P.x,tg.y-P.y)||1,ux=(tg.x-P.x)/L,uy=(tg.y-P.y)/L;for(let k=0;k<6;k++)FX.push({k:'dust',x:P.x+(RND()-.5)*8,y:P.y,vx:0,vy:-6,t:.4,c:'#6a5a8a'});
  const nx=tg.x+ux*(tg.r+9),ny=tg.y+uy*(tg.r+9);if(!solidAt(nx,ny)){P.x=nx;P.y=ny}P.dir={x:-ux,y:-uy};P.inv=.35;P.sw=.18;tg.bleed={t:4,k:.5,d:Math.max(1,Math.round(STC.atk*.25))};hitMob(tg,roll(1,30,200),-ux,-uy,60);setTimeout(()=>{if(mobs.includes(tg)){P.sw=.18;hitMob(tg,roll(1,30,200),-ux,-uy,120)}},140);break}
 case'rogue_poison':P.poisonT=8;float(P.x,P.y-30,'Lames empoisonnées','#9ae05a');SFX.pick();break;
 case'rogue_dance':{const tg=nearestMob(160);if(!tg){refund();float(P.x,P.y-28,'Aucune cible','#c8b8a0');break}P.dance={tg,t:1.6,k:0,ox:P.x,oy:P.y};P.inv=1.9;SFX.dash();break}
 case'hunter_pierce':ARR.push({x:P.x+dx*6,y:P.y-9+dy*6,vx:dx*260,vy:dy*260,t:.9,r:roll(1.7),pierce:new Set(),big:1});SFX.bow();break;
 case'hunter_trap':if(HTRAPS.length>=2)HTRAPS.shift();HTRAPS.push({x:P.x+dx*12,y:P.y+dy*10,t:40});SFX.pick();break;
 case'hunter_rain':{const tg=nearestMob(200);const x=tg?tg.x:P.x+dx*60,y=tg?tg.y:P.y+dy*60;FX.push({k:'rain',x,y,r:44,t:3,max:3,tick:0});SFX.bow();break}
 case'tamer_bite':{const tg=nearestMob(150);if(!tg){refund();float(P.x,P.y-28,'Aucune cible','#c8b8a0');break}pet.x=tg.x-8;pet.y=tg.y+4;tg.mark=6;hitMob(tg,{d:Math.round(petDmg()*1.5),crit:false,pet:1},0,0,60);MONSFX.wolf(.8);float(tg.x,tg.y-30,'Marqué !','#ff9a5a');break}
 case'tamer_rally':P.rally=6;P.hp=Math.min(STC.mhp,P.hp+Math.round(STC.mhp*.15));SFX.bird(1);float(P.x,P.y-30,'Ralliement !','#9fe6ff');break;
 default:useSkill2(id,sk,dx,dy,refund);break;
 case'tamer_alpha':pet.alpha=10;pet.rage=10;MONSFX.wolf(1.2);for(let k=0;k<20;k++)FX.push({k:'pt',x:pet.x,y:pet.y-6,vx:(RND()-.5)*90,vy:-RND()*90,t:.7,c:'#ff7a3a'});break}}
function skill(){useSkill(0)}
function useSkill2(id,sk,dx,dy,refund){const near=(r)=>mobs.filter(m=>Math.hypot(m.x-P.x,m.y-P.y)<r+m.r);
 switch(id){
 case'tank_taunt':for(const m of near(90)){m.vuln=5;m.stun=Math.max(m.stun||0,.4);m.mark=5}FX.push({k:'ring',x:P.x,y:P.y,r:4,max:80,c:'#ff8a5a',t:1});float(P.x,P.y-30,'Provocation !','#ff8a5a');MONSFX.orc&&MONSFX.orc(.7);break;
 case'tank_charge':P.dash=.2;P.hitSet=new Set();P.inv=Math.max(P.inv,.25);SFX.dash();setTimeout(()=>{for(const m of P.hitSet||[])if(mobs.includes(m))m.stun=Math.max(m.stun||0,.8)},220);break;
 case'tank_quake':FX.push({k:'ring',x:P.x,y:P.y,r:4,max:58,c:'#c8a060',t:1});SFX.shield();for(const m of near(56)){hitMob(m,roll(1.6),(m.x-P.x)/40,(m.y-P.y)/40,200);m.slow=3}break;
 case'tank_judgment':FX.push({k:'ring',x:P.x,y:P.y,r:4,max:90,c:'#ffe7a0',t:1});FX.push({k:'ring',x:P.x,y:P.y,r:2,max:60,c:'#ffffff',t:1});for(const m of near(86)){hitMob(m,roll(3),(m.x-P.x)/40,(m.y-P.y)/40,300);m.stun=2}P.hp=Math.min(STC.mhp,P.hp+STC.mhp*.25);float(P.x,P.y-34,'Jugement !','#ffe7a0',1);break;
 case'rogue_fan':for(let k=-2;k<=2;k++){const a=Math.atan2(dy,dx)+k*.22;ARR.push({x:P.x+Math.cos(a)*6,y:P.y-9+Math.sin(a)*6,vx:Math.cos(a)*240,vy:Math.sin(a)*240,t:.6,r:roll(1)})}SFX.swing();break;
 case'rogue_smoke':P.inv=Math.max(P.inv,1.5);P.dinv=1.5;for(let k=0;k<26;k++)FX.push({k:'dust',x:P.x+(RND()-.5)*40,y:P.y+(RND()-.5)*20,vx:(RND()-.5)*30,vy:-RND()*20,t:1.2});for(const m of near(64))m.stun=Math.max(m.stun||0,1);SFX.dash();break;
 case'rogue_backstab':P.nextCrit=4;float(P.x,P.y-30,'Prochain coup : critique ×3','#d0c0ff');break;
 case'rogue_twins':P.twin=8;float(P.x,P.y-34,'Ombres jumelles !','#b08aff',1);break;
 case'hunter_volley':{const shot=()=>{for(let k=-1;k<=1;k++){const a=Math.atan2(P.dir.y,P.dir.x)+k*.16;ARR.push({x:P.x+Math.cos(a)*6,y:P.y-9+Math.sin(a)*6,vx:Math.cos(a)*240,vy:Math.sin(a)*240,t:.7,r:roll(.9)})}SFX.bow()};shot();setTimeout(shot,160);break}
 case'hunter_mark':{const tg=nearestMob(200);if(!tg){refund();float(P.x,P.y-28,'Aucune cible','#c8b8a0');break}tg.mark=8;float(tg.x,tg.y-30,'Marqué !','#ff9a5a');break}
 case'hunter_net':{const tg=nearestMob(150),x=tg?tg.x:P.x+dx*50,y=tg?tg.y:P.y+dy*50;FX.push({k:'ring',x,y,r:4,max:42,c:'#a8885a',t:1});for(const m of mobs)if(Math.hypot(m.x-x,m.y-y)<42+m.r){m.root=3;m.slow=5}break}
 case'hunter_storm':ARR.push({x:P.x+dx*6,y:P.y-9+dy*6,vx:dx*300,vy:dy*300,t:1.2,r:roll(5),pierce:new Set(),big:1});SFX.bow();float(P.x,P.y-34,'Flèche tempête !','#9fe6ff',1);break;
 case'tamer_howl':MONSFX.wolf(1.1);FX.push({k:'ring',x:pet.x,y:pet.y,r:4,max:90,c:'#bfe8ff',t:1});for(const m of near(92)){m.stun=Math.max(m.stun||0,1.2);m.slow=3}break;
 case'tamer_heal':P.hp=Math.min(STC.mhp,P.hp+STC.mhp*.25);float(P.x,P.y-30,'+'+Math.round(STC.mhp*.25),'#7ae08a');SFX.potion();break;
 case'tamer_pack':P.pack=8;P.packT=0;MONSFX.wolf(.9);float(P.x,P.y-30,'La meute arrive !','#bfe8ff');break;
 case'tamer_spirit':P.spirit=10;MONSFX.wolf(1.3);float(P.x,P.y-34,'Esprit-loup !','#9fe6ff',1);break}}
function potion(){if(UI.open)return;if(DLG.open){adv();return}if(SV.pot>0&&P.hp<STC.mhp){SV.pot--;const h=Math.max(6,Math.round(STC.mhp*.4));P.hp=Math.min(STC.mhp,P.hp+h);if(F)F.pot=true;float(P.x,P.y-26,'+'+h,'#7ef29a');SFX.potion()}}

// ---------- entrées ----------
const keys={},joy={x:0,y:0};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.target&&e.target.tagName==='INPUT')return;
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&!UI.open)e.preventDefault();
 if(!keys[k]){if(k===' '||k==='enter')P.hold=!act();if(k==='shift'||k==='x')dodge();if(k==='u')cure();if(k==='e')useSkill(0);if(k==='r')useSkill(1);if(k==='t')useSkill(2);if(k==='f')useSkill(3);if(k==='p')potion();if(k==='escape'&&UI.open)closeMenu();
  if(k==='j')openMenu('journal');if(k==='i')openMenu('sac');if(k==='m')openMenu('carte');if(k==='c')openMenu('perso')}keys[k]=true});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k===' '||k==='enter')P.hold=false});
const pad=$('pad'),knob=$('knob');let pid=null;
function upd(e){const r=pad.getBoundingClientRect(),R2=Math.min(r.width,r.height)/2-14;let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;if(LAND){const t=dx;dx=dy;dy=-t}const l=Math.hypot(dx,dy);if(l>R2){dx*=R2/l;dy*=R2/l}
 joy.x=dx/R2;joy.y=dy/R2;knob.style.transform=`translate(${dx}px,${dy}px)`}
pad.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{pad.setPointerCapture(pid)}catch(_){}upd(e)});
pad.addEventListener('pointermove',e=>{if(e.pointerId===pid)upd(e)});
const rel=e=>{if(e.pointerId===pid){pid=null;joy.x=joy.y=0;knob.style.transform=''}};
pad.addEventListener('pointerup',rel);pad.addEventListener('pointercancel',rel);
$('bA').addEventListener('pointerdown',e=>{e.preventDefault();P.hold=!act()});['pointerup','pointercancel','pointerleave'].forEach(ev=>$('bA').addEventListener(ev,()=>{P.hold=false}));
$('bD').addEventListener('pointerdown',e=>{e.preventDefault();dodge()});$('bU').addEventListener('pointerdown',e=>{e.preventDefault();cure()});
['bS1','bS2','bS4','bS3'].forEach((id,i)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();useSkill(i)}));
$('bC').addEventListener('pointerdown',e=>{e.preventDefault();potion()});
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openMenu(b.dataset.open)));

// ---------- mise à jour ----------
function moveE(e,dx,dy,r){const ok=(x,y)=>!solidAt(x-r,y-6)&&!solidAt(x+r,y-6)&&!solidAt(x-r,y)&&!solidAt(x+r,y)&&!solidAt(x,y-8);if(ok(e.x+dx,e.y))e.x+=dx;if(ok(e.x,e.y+dy))e.y+=dy}
function stepKind(){const tx=P.x/T|0,ty=(P.y-2)/T|0,t=tAt(tx,ty),lq=LV.liquid[t];
 if(lq==='water'||lq==='bog'||lq==='shallow')return'water';if(lq==='quicksand')return'sand';
 if(LV.kind==='dungeon'||LV.kind==='boss')return'stone';
 if(LV.kind==='hub'){if(t===4||t===11)return'stone';if(t===9)return'wood';if(t===6)return'sand';return'grass'}
 const B=LV.B;if(t===2||t===6)return B.pa.k==='cobble'||LV.kind==='town'?'stone':'sand';
 if(B.det==='snow'||(B.hz.t==='ice'&&t===3))return'snow';if(B.det==='ripples'||B.det==='shells')return'sand';if(LV.city||B.det==='marble'||B.det==='cracks'||B.det==='runes')return'stone';return'grass'}
let seenT=0,saveT=0;
function openWindow(m,t){if(!mobs.includes(m))return;m.vulnT=t;m.st='';float(m.x,m.y-30*m.sc,'Vulnérable !','#ffe066',1)}
// fumée légère et transparente autour de l'impact d'une attaque de boss
function bossPuff(x,y,R,n){n=n||Math.round(8+R/6);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+RND()*.5,d=R*(.45+RND()*.5),sp=10+RND()*14;FX.push({k:'puff',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.7,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7,h:2+RND()*4,r:5+RND()*4+R*.06,l:1+RND()*.6});FX[FX.length-1].t=FX[FX.length-1].l}}
function bossAI(m,dt,d,ux,uy){
 const ph=m.hp>m.max*.66?1:m.hp>m.max*.33?2:3;
 if(ph>m.phase){m.phase=ph;banner('Phase '+ph+' !',m.name+(ph===3?' entre en furie':' change de tactique'),'#ff8a6a');monCry(m);
  if(ph===3){m.enr=1;float(m.x,m.y-34*m.sc,'ENRAGÉ !','#ff5a3a',1)}
  for(let i=0;i<ph+(m.guard?2:0);i++){const s=freeSpot(60);if(s)mobs.push(mkMob(BM[bIdx(LV.f)].d[(RND()*BM[bIdx(LV.f)].d.length)|0],LV.f,s))}}
 if(m.anim)m.anim.t-=dt;if(m.vulnT>0){m.vulnT-=dt;return[0,0]}
 m.pt-=dt*(m.enr?1.35:1);let vx=0,vy=0;const sp=m.sp*(.75+ph*.17)*(m.enr?1.2:1);
 if(m.st==='charge'){vx=m.dx*260;vy=m.dy*260;m.at-=dt;if(m.at<0||solidAt(m.x+m.dx*m.r,m.y+m.dy*4)){m.st='';SFX.hit(false);bossPuff(m.x,m.y,26);openWindow(m,1.8)}return[vx,vy]}
 if(m.st==='wind'){m.at-=dt;if(m.at<0){m.st='charge';m.at=.6;if(m.type==='kingf')m.anim={f:4,t:.6}}return[0,0]}
 if(d>30){vx=ux*sp;vy=uy*sp}
 if(m.pt<0){const PAT={1:['zones','slam','charge'],2:['zones','charge','volley'],3:['slam','volley','charge']},opts=PAT[ph];const a=opts[(RND()*3)|0];m.pt=Math.max(1.15,2.5-ph*.35)*(m.guard?.85:1);
  if(a==='zones'){const n=2+ph;for(let i=0;i<n;i++){const ox=i?(RND()-.5)*90:0,oy=i?(RND()-.5)*70:0;FX.push({k:'tele',x:P.x+ox,y:P.y+oy,r:16+ph*2,t:1.4-ph*.1,max:1.4-ph*.1,dmg:m.dmg})}}
  if(a==='slam'){FX.push({k:'tele',x:m.x,y:m.y,r:52+ph*10,t:1.3,max:1.3,dmg:m.dmg+1,big:1,boss:m});m.st='slamw';m.at=1.3}
  if(a==='volley'){const n=10+ph*3;for(let i=0;i<n;i++){const an=i/n*Math.PI*2+time;PROJ.push({x:m.x,y:m.y-10,vx:Math.cos(an)*70,vy:Math.sin(an)*70,t:4,dmg:m.dmg,c:'#ff9a5a'})}bossPuff(m.x,m.y,20,8);monCry(m)}
  if(a==='charge'){m.st='wind';m.at=1.1;m.dx=ux;m.dy=uy;FX.push({k:'line',x:m.x,y:m.y,dx:ux,dy:uy,len:200,t:1.1,max:1.1})}}
 if(m.st==='slamw'){m.at-=dt;if(m.at<0)m.st='';return[0,0]}
 return[vx,vy]}
function step(dt){
 time+=dt;
 fl.forEach(f=>{f.t-=dt;f.y-=dt*16});fl=fl.filter(f=>f.t>0);
 if(typeof G3!=='undefined'&&G3.ok&&G3.smoke&&G3.smoke.length&&RND()<dt*7)for(const [sx,sz,sh] of G3.smoke)FX.push({k:'smoke',x:sx*T+(RND()-.5)*6,y:sz*T,h:sh*T,r:3+RND()*2,t:2.6+RND(),l:3.4,c:55+(RND()*35|0),vx:5+RND()*5,vh:11+RND()*5});
FX.forEach(f=>{f.t-=dt;if(f.k==='puff'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.96;f.vy*=.96;f.h+=4*dt;f.r+=dt*7}if(f.k==='ess'){f.vh+=60*dt;f.h+=f.vh*dt;f.x+=f.vx*dt}if(f.k==='smoke'){f.h+=f.vh*dt;f.x+=f.vx*dt;f.r+=dt*2.6;f.vh*=.995}if(f.k==='leaf'){f.x+=f.vx*dt+Math.sin(f.t*8+f.r)*8*dt;f.y+=f.vy*dt;f.vz-=40*dt;f.z=Math.max(0,f.z+f.vz*dt);f.r+=dt*6;f.vx*=.97}if(f.k==='pt'||f.k==='dust'){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.k==='pt')f.vy+=160*dt}});
 if(FADE>0)FADE=Math.max(0,FADE-dt*1.6);
 if(BAN){BAN.t-=dt;if(BAN.t<=0)BAN=null}else if(QUEUE.length){BAN=Object.assign(QUEUE.shift(),{t:2.6})}
 ambTick(dt);
 if(DLG.open||UI.open||DEATH){P.mv=false;P.vx=P.vy=0;return}
 lifeStep(dt);
 P.cd-=dt;P.sw-=dt;P.atkA=Math.max(0,(P.atkA||0)-dt);P.inv-=dt;P.shield-=dt;P.mp=Math.min(STC.mmp,P.mp+dt*(SV.cls==='tank'?5:6)*(hasSk('tamer_link')?1.5:1));
 for(let i=0;i<4;i++)P.cds[i]=Math.max(0,P.cds[i]-dt);P.twin-=dt;P.spirit-=dt;P.nextCrit-=dt;if(P.pack>0){P.pack-=dt;P.packT-=dt;if(P.packT<=0){P.packT=.45;let tg=null,bd=75;for(const m of mobs){const dd=Math.hypot(m.x-P.x,m.y-P.y);if(dd<bd){bd=dd;tg=m}}if(tg){hitMob(tg,{d:petDmg(),crit:false,pet:1},0,0,40);for(let k=0;k<5;k++)FX.push({k:'pt',x:tg.x,y:tg.y-6,vx:(RND()-.5)*50,vy:-RND()*50,t:.35,c:'#bfe8ff'})}}}P.dinv=Math.max(0,(P.dinv||0)-dt);while(TRAIL.length&&time-TRAIL[0].t>.28)TRAIL.shift();P.dodgeCd=Math.max(0,P.dodgeCd-dt);
 for(const k in P.st)P.st[k]=Math.max(0,P.st[k]-dt);
 if((P.st.psn>0||P.st.bld>0)&&P.hp>0){P.stk-=dt;if(P.stk<=0){P.stk=P.st.bld>0?.5:1;const dd=Math.max(1,Math.round(STC.mhp*(P.st.bld>0?.01:.015)));P.hp-=dd;float(P.x,P.y-24,'-'+dd,P.st.bld>0?'#ff5a5a':'#9ae05a');if(P.hp<=0)die()}}
 if(P.hold&&P.cd<=0)attack();P.wall-=dt;P.poisonT-=dt;P.rally-=dt;pet.alpha-=dt;
 if(P.bastion){P.bastion.t-=dt;if(P.bastion.t<=0)P.bastion=null}
 if(hasSk('tank_skin')&&time-P.lastHit>3&&P.hp>0)P.hp=Math.min(STC.mhp,P.hp+STC.mhp*.012*dt);
 if(P.dance){const d=P.dance,tg=d.tg;d.t-=dt;d.k-=dt;if(!mobs.includes(tg)||d.t<=0){P.x=d.ox;P.y=d.oy;P.dance=null;P.inv=.4}else if(d.k<=0){d.k=.18;const a=RND()*7;const nx=tg.x+Math.cos(a)*(tg.r+8),ny=tg.y+Math.sin(a)*(tg.r+6);if(!solidAt(nx,ny)){P.x=nx;P.y=ny}P.dir={x:-Math.cos(a),y:-Math.sin(a)};P.sw=.18;hitMob(tg,roll(1.2,20,200),-Math.cos(a),-Math.sin(a),20);SFX.swing()}}
 HTRAPS=HTRAPS.filter(t=>{t.t-=dt;for(const m of mobs)if(Math.hypot(m.x-t.x,m.y-t.y)<10+m.r){m.root=3;m.slow=6;hitMob(m,roll(1),0,0,0);return false}return t.t>0});
 for(const f of FX)if(f.k==='rain'){f.tick-=dt;if(f.tick<=0){f.tick=.3;for(const m of mobs.slice())if(Math.hypot(m.x-f.x,m.y-f.y)<f.r+m.r){m.root=Math.max(m.root||0,.4);hitMob(m,roll(.6),0,0,0)}}}

 if(F&&!F.done)F.t+=dt;
 const tile=tAt(P.x/T|0,(P.y-2)/T|0),lq=LV.liquid&&LV.liquid[tile];
 let mx=joy.x+((keys.arrowright||keys.d)?1:0)-((keys.arrowleft||keys.q||keys.a)?1:0);
 let my=joy.y+((keys.arrowdown||keys.s)?1:0)-((keys.arrowup||keys.z||keys.w)?1:0);
 const l=Math.hypot(mx,my);P.mv=l>.15;if(l>1){mx/=l;my/=l}
 {const b=(LV.objs||[]).find(o=>o.n==='bush'&&Math.abs(o.x-P.x)<12&&Math.abs(o.y-5-P.y)<9);
  if(b&&!P.inBush){P.inBush=b;leaves(P.x,P.y,10);SFX.rustle&&SFX.rustle();const seen=mobs.some(m=>m.engaged&&Math.hypot(m.x-P.x,m.y-P.y)<260);P.hidden=!seen;float(P.x,P.y-28,seen?'Repéré !':'Caché','#9affa8')}
  else if(!b&&P.inBush){P.inBush=null;P.hidden=false;leaves(P.x,P.y,6);SFX.rustle&&SFX.rustle()}
  else if(b&&P.mv&&RND()<dt*5)leaves(P.x,P.y,1)}
 if(P.mv){const n=Math.hypot(mx,my);P.dir={x:mx/n,y:my/n};if(Math.abs(P.dir.x)>.3)P.face=P.dir.x<0?-1:1;P.an+=dt*(P.run?13:9)*Math.min(1,n+.3)}
 if(P.run&&RND()<dt*6)FX.push({k:'dust',x:P.x-P.dir.x*6,y:P.y,vx:-P.dir.x*12,vy:-4,t:.4});
 const run=!(LV.kind==='hub'||LV.kind==='town'||LV.kind==='library');P.run=run&&P.mv;
 const sp=STC.spd*(run?1.45:1)*((lq==='quicksand'||lq==='bog'||lq==='shallow')?.55:1)*(P.rally>0?1.3:1)*(P.st.slw>0?.6:1)*(P.st.stn>0?0:1)*(P.spirit>0?1.3:1);
 const icy=LV.B&&LV.B.hz.t==='ice'&&tile===3&&LV.kind==='field';
 const tvx=P.mv?mx*sp:0,tvy=P.mv?my*sp:0,k=icy?Math.min(1,dt*1.6):1;P.vx+=(tvx-P.vx)*k;P.vy+=(tvy-P.vy)*k;
 if(P.dance){P.vx=P.vy=0}if(P.roll>0){P.roll-=dt;P.vx=P.dir.x*240;P.vy=P.dir.y*240;TRAIL.push({x:P.x,y:P.y,t:time})}if(P.dash>0){P.dash-=dt;P.vx=P.dir.x*330;P.vy=P.dir.y*330;if(RND()<.6)FX.push({k:'dust',x:P.x,y:P.y,vx:(RND()-.5)*20,vy:-RND()*10,t:.4});for(const m of mobs.slice())if(!P.hitSet.has(m)&&Math.hypot(m.x-P.x,m.y-P.y)<14+m.r){P.hitSet.add(m);hitMob(m,roll(2),P.dir.x,P.dir.y,180)}}
 moveE(P,P.vx*dt,P.vy*dt,5);
 // pas : son et poussière
 const ss=Math.sin(P.an*1.6);if(P.mv&&Math.sign(ss)!==Math.sign(P.ps)){SFX.step(stepKind());for(let i=0;i<3;i++)FX.push({k:'dust',x:P.x+(RND()-.5)*6,y:P.y,vx:-P.dir.x*12+(RND()-.5)*14,vy:-4-RND()*8,t:.45,c:stepKind()==='snow'?'#ffffff':stepKind()==='water'?'#c8e8ff':'#d8c8a0'})}P.ps=ss;
 if(lq==='lava')hurt(1+(LV.f/15|0));
 // pièges
 for(const t of TRAPS){if(t.k==='spike'){const p=(time+t.ph)%3,st=p<1.65?0:p<2.08?1:p<2.85?2:3;if(st!==t.st){const v=dv(t.x*T+8,t.y*T+8,170);if(st===1)SFX.trapClick(v*.8);if(st===2)SFX.spikesUp(v);if(st===3)SFX.spikesDown(v*.8);t.st=st}const on=p>2.12&&p<2.82;t.on=on;if(on&&(P.x/T|0)===t.x&&((P.y-3)/T|0)===t.y)hurt(1+(LV.f/8|0))}
  if(t.k==='arrow'){const pt=t.t;t.t-=dt;t.fire=Math.max(0,(t.fire||0)-dt);if(pt>=.35&&t.t<.35){const v=dv(t.x*T+8,t.y*T+8,180);SFX.dartLoad(v*.7)}if(t.t<0){t.t=2.4;t.fire=.25;FX.push({k:'dust',x:t.x*T+8+t.dx*11,y:t.y*T+8+t.dy*11,vx:t.dx*20,vy:t.dy*20-6,t:.35,c:'#cfc4b0'});const x=t.x*T+8+t.dx*10,y=t.y*T+8+t.dy*10;if(Math.hypot(x-P.x,y-P.y)<220){PROJ.push({x,y,vx:t.dx*150,vy:t.dy*150,t:2,dmg:1+(LV.f/10|0),c:'#d8d0c0',arrow:1});if(dv(x,y,180)>.1)SFX.bow()}}}}
 // compagnon
 if(SV.cls==='tamer'){pet.rage-=dt;pet.cd-=dt;const rg=pet.rage>0;let tg=pet.order&&mobs.includes(pet.order)&&Math.hypot(pet.order.x-P.x,pet.order.y-P.y)<220?pet.order:null,bd=150;if(!tg){pet.order=null;if(rg)for(const m of mobs){const d=Math.hypot(m.x-P.x,m.y-P.y);if(d<bd){bd=d;tg=m}}}
  const ox=pet.x,oy=pet.y;let gx,gy,sp2;if(tg){gx=tg.x;gy=tg.y;sp2=rg?135:105}else{gx=P.x-P.dir.x*16;gy=P.y-P.dir.y*10+2;sp2=Math.hypot(gx-pet.x,gy-pet.y)>40?110:70}
  const dx=gx-pet.x,dy=gy-pet.y,d=Math.hypot(dx,dy);if(d>(tg?8+tg.r:6)){pet.x+=dx/d*sp2*dt;pet.y+=dy/d*sp2*dt;pet.an+=dt*10;if(Math.abs(dx)>1)pet.face=dx<0?-1:1}
  if(tg&&d<12+tg.r&&pet.cd<=0){pet.cd=rg?.3:.55;if(!rg&&pet.order===tg&&--pet.ch<=0)pet.order=null;const dmg=petDmg();hitMob(tg,{d:dmg,crit:RND()<.15,pet:1},dx/(d||1),dy/(d||1),90);pet.x+=dx/(d||1)*4;pet.y+=dy/(d||1)*4;if(RND()<.3)MONSFX.wolf&&MONSFX.wolf(dv(pet.x,pet.y,180)*.4)}
  pet.vx=(pet.x-ox)/Math.max(dt,.001);pet.vy=(pet.y-oy)/Math.max(dt,.001);pet.mv=Math.hypot(pet.vx,pet.vy)>8;if(!pet.mv&&tg){pet.vx=tg.x-pet.x;pet.vy=tg.y-pet.y}
  if(Math.hypot(P.x-pet.x,P.y-pet.y)>170)placePet()}
 // monstres
 for(const m of mobs.slice()){
  m.f-=dt;m.t-=dt;m.at-=dt;m.slow-=dt;m.vuln-=dt;m.mark-=dt;const sl=m.slow>0?.5:1;
  if(m.poison){m.poison.t-=dt;m.poison.k-=dt;if(m.poison.k<=0){m.poison.k=.5;hitMob(m,{d:m.poison.d,crit:false,dot:1},0,0,0);if(!mobs.includes(m))continue}if(m.poison&&m.poison.t<=0)m.poison=null}
  if(m.bleed){m.bleed.t-=dt;m.bleed.k-=dt;if(m.bleed.k<=0){m.bleed.k=.5;hitMob(m,{d:m.bleed.d,crit:false,dot:1},0,0,0);if(!mobs.includes(m))continue}if(m.bleed&&m.bleed.t<=0)m.bleed=null}
  if(m.stun>0){m.stun-=dt;m.kx*=.84;m.ky*=.84;moveE(m,m.kx*dt,m.ky*dt,Math.min(m.r,m.boss?12:8));continue}
  const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;let ag=m.boss?400:m.mini?150:95,vx=0,vy=0;
  if(P.hidden&&!m.engaged&&!m.boss)ag=0;else{if(d<ag)m.engaged=true;if(d>ag*1.7)m.engaged=false}

  if(d<ag&&!m.heard){m.heard=true;monCry(m)}m.cryT-=dt;if(m.cryT<0){m.cryT=5+RND()*8;if(d<200)monCry(m)}
  const wander=()=>{if(m.t<0){const a=RND()*7;m.wx=Math.cos(a)*12;m.wy=Math.sin(a)*12;if(RND()<.4)m.wx=m.wy=0;m.t=1+RND()*2}vx=m.wx;vy=m.wy};
  switch(m.ai){
  case'boss':[vx,vy]=bossAI(m,dt,d,ux,uy);break;
  case'hop':if(d<ag){const h=Math.max(0,Math.sin(time*6+m.ph));vx=ux*m.sp*(.3+h*1.3);vy=uy*m.sp*(.3+h*1.3)}else wander();break;
  case'chase':if(d<ag){vx=ux*m.sp;vy=uy*m.sp}else wander();break;
  case'fly':if(d<ag*1.2){const a=Math.atan2(dy,dx)+Math.sin(time*3+m.ph)*1.1;vx=Math.cos(a)*m.sp;vy=Math.sin(a)*m.sp}else wander();break;
  case'dash':case'charge':{const trig=m.ai==='charge'?150:110;
   if(m.st==='wind'){if(m.at<0){m.st='dash';m.at=m.ai==='charge'?.55:.38;m.dx=ux;m.dy=uy}}
   else if(m.st==='dash'){vx=m.dx*m.sp*(m.ai==='charge'?5.5:4.5);vy=m.dy*m.sp*(m.ai==='charge'?5.5:4.5);if(m.at<0){m.st='';m.at=1.8+RND()*1.5}}
   else if(d<ag){if(m.ai==='dash'){vx=ux*m.sp;vy=uy*m.sp}else{vx=ux*m.sp*.4;vy=uy*m.sp*.4}if(m.at<0&&d<trig){m.st='wind';m.at=.5}}else wander();break}
  case'slam':if(m.st==='wind'){if(m.at<0){m.st='';m.at=2.8+RND();FX.push({k:'wave',x:m.x,y:m.y,r:2,max:m.mini?60:46,dmg:m.dmg,hit:false,t:9});MONSFX.golem(dv(m.x,m.y)*.7)}}
   else if(d<ag){vx=ux*m.sp;vy=uy*m.sp;if(m.at<0&&d<52){m.st='wind';m.at=.65}}else wander();break;
  case'kite':if(d<ag*1.3){if(d<60){vx=-ux*m.sp;vy=-uy*m.sp}else if(d>105){vx=ux*m.sp;vy=uy*m.sp}else{vx=-uy*m.sp*.6;vy=ux*m.sp*.6}if(m.at<0){shoot(m,ux,uy,m.mini?3:1);m.at=2.3}}else wander();break;
  case'turret':if(d<(m.mini?170:125)&&m.at<0){shoot(m,ux,uy,m.mini?3:1);m.at=2.4}break;
  case'flee':if(d<150){vx=-ux*m.sp;vy=-uy*m.sp}else wander();break}
  if(m.st==='wind'&&m.ai!=='boss'){vx=vy=0}
  if(m.root>0){m.root-=dt;vx=vy=0}
  moveE(m,(vx*sl+m.kx)*dt,(vy*sl+m.ky)*dt,Math.min(m.r,m.boss?12:8));m.kx*=.84;m.ky*=.84;
  if(Math.abs(vx)>2){m.face=vx<0?-1:1}if(Math.abs(vx)+Math.abs(vy)>3)m.an+=dt*8;
  if(m.ai!=='flee'&&m.ai!=='turret'&&d<m.r+6&&!(m.vulnT>0))hurt(m.dmg,0,m)}
 // effets, projectiles
 for(const f of FX){if(f.k==='wave'){f.r+=150*dt;if(!f.hit&&Math.abs(Math.hypot(P.x-f.x,P.y-f.y)-f.r)<7){f.hit=true;hurt(f.dmg,1)}if(f.r>f.max)f.t=0}if(f.k==='ring'){f.r+=200*dt;if(f.r>f.max)f.t=0}
  if(f.k==='tele'&&f.t<=0&&!f.boom){f.boom=1;if(Math.hypot(P.x-f.x,P.y-f.y)<f.r)hurt(f.dmg,1,f.big?'slam':null);if(f.big&&f.boss)openWindow(f.boss,1.6);bossPuff(f.x,f.y,f.r,f.big?16:7);for(let k=0;k<10;k++)FX.push({k:'pt',x:f.x,y:f.y,vx:(RND()-.5)*120,vy:-RND()*90,t:.5,c:'#ff9a5a'});if(f.big||RND()<.5)MONSFX.golem(dv(f.x,f.y)*.6)}
  if(f.k==='splash'){f.r+=14*dt}}
 FX=FX.filter(f=>f.t>0);
 PROJ=PROJ.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;const tt=tAt(p.x/T|0,(p.y+6)/T|0),t2=tAt(p.x/T|0,p.y/T|0);if(((LV.sol.has(tt)&&tt!==3)||(LV.sol.has(t2)&&t2!==3))&&!(p.arrow&&p.t>1.85)){FX.push({k:'ring',x:p.x,y:p.y+6,r:1,max:6,c:'#e8dcc0',t:.5});return false}
  if(Math.hypot(p.x-P.x,p.y-(P.y-9))<7){if(P.wall>0){float(P.x,P.y-26,'Bloqué','#9fd0ff');return false}hurt(p.dmg,0,p.src);return false}return p.t>0});
 ARR=ARR.filter(a=>{a.x+=a.vx*dt;a.y+=a.vy*dt;a.t-=dt;if(solidAt(a.x,a.y+4)&&tAt(a.x/T|0,(a.y+4)/T|0)!==3)return false;
  for(const m of mobs)if(Math.hypot(m.x-a.x,m.y-5*m.sc-a.y)<m.r+4){if(a.pierce){if(a.pierce.has(m))continue;a.pierce.add(m);m.vuln=5;hitMob(m,a.r,a.vx/260,a.vy/260,120);continue}hitMob(m,a.r,a.vx/220,a.vy/220,90);return false}return a.t>0});
 // butin
 LOOT=LOOT.filter(o=>{if(o.k==='node'){if(!o.take)return true;const n=1+(RND()*2|0);addMat(o.id,n,1);float(o.x,o.y-12,'+'+n+' '+MATS[o.id][0],MATS[o.id][1]);SFX.pick();return false}
  if(Math.hypot(o.x-P.x,o.y-P.y)>13)return true;
  if(o.k==='gold'){SV.gold+=o.v;if(LV.kind!=='town'&&LV.kind!=='hub')SV.carry.gold+=o.v;float(o.x,o.y-12,'+'+o.v+' or','#f2c14e');SFX.coin()}
  else if(o.k==='mat'){addMat(o.id,o.n,1);float(o.x,o.y-12,'+'+o.n+' '+MATS[o.id][0],MATS[o.id][1]);SFX.pick()}
  else if(o.k==='heal'){P.hp=Math.min(STC.mhp,P.hp+Math.round(STC.mhp*.3));float(o.x,o.y-12,'Cœur !','#ff7a8a');SFX.pick()}
  else if(o.k==='pot'){SV.pot++;float(o.x,o.y-12,'+1 potion','#7ef29a');SFX.pick()}
  else if(o.k==='mpot'){SV.mpot=(SV.mpot||0)+1;float(o.x,o.y-12,'+1 potion de mana','#7ab8ff');SFX.pick()}
  else if(o.k==='gear'){if(SV.bag.length>=30){float(o.x,o.y-12,'Sac plein','#ff9a8a');return true}SV.bag.push(o.item);banner('Équipement trouvé !',o.item.n,RCOL[o.item.r]);SFX.level();save()}
  else if(o.k==='shard'){SV.shards.push(LV.f);banner('Éclat de givre',SV.shards.length+' / 7','#a9d4f0');SFX.chime(1);if(SV.shards.length>=7)unlock('givre');save()}
  return false});
 if(LV.npcs)for(const n of LV.npcs)if(n.wander){n.t=(n.t||0)-dt;if(n.t<0){const a=RND()*7;n.vx=RND()<.5?0:Math.cos(a)*14;n.vy=RND()<.5?0:Math.sin(a)*14;n.t=1+RND()*2}
  if(Math.hypot(n.x+n.vx*dt-n.home.x,n.y+n.vy*dt-n.home.y)<40)moveE(n,n.vx*dt,n.vy*dt,5);n.an=(n.an||0)+(n.vx||n.vy?dt*8:0)}
 if((LV.kind==='hub'||LV.kind==='field')&&mobs.length<(LV.kind==='hub'?6:10)&&RND()<dt*.15){const s=freeSpot(200,LV.kind==='hub'?(x,y)=>!LV.inVil(x,y):null);if(s){const f=LV.kind==='hub'?0:LV.f,bm=BM[bIdx(f||1)];mobs.push(mkMob(LV.kind==='hub'?(RND()<.6?'slime':RND()<.5?'boar':'wolf'):bm.m[(RND()*bm.m.length)|0],f,s))}}
 seenT-=dt;if(seenT<0){seenT=.2;revealAround()}
 saveT-=dt;if(saveT<0){saveT=20;save()}
 const tx=Math.max(0,Math.min(LV.W*T-VW,P.x-VW/2)),ty=Math.max(0,Math.min(LV.H*T-VH,P.y-10-VH/2)),kk=Math.min(1,dt*7);cam.x+=(tx-cam.x)*kk;cam.y+=(ty-cam.y)*kk;
}
