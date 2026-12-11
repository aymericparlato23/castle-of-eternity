'use strict';
// ===== catalogue des objets (tirés de tes planches) : seuls ceux-ci existent en jeu =====
// [icône, emplacement(s), classes (T gardien, R voleur, H chasseur, D dresseur), palier 0-6, nom]
const CATRAW=[
 // tête
 ['b_0_0','tete','RHD',0,'Capuche de cuir'],['b_0_1','tete','HD',1,'Capuche verte'],['b_0_2','tete','R',2,'Capuche écarlate'],['b_0_3','tete','RHD',4,"Capuche d'arcaniste"],
 ['b_0_4','tete','R',3,'Capuche nocturne'],['b_0_5','tete','HD',3,'Capuche de pèlerin'],['b_0_6','tete','R',6,'Capuche du spectre'],
 ['b_1_0','tete','T',0,'Casque à nasal'],['b_1_3','tete','T',1,'Heaume de chevalier'],['b_1_4','tete','T',1,'Casque du nord'],['b_1_1','tete','T',2,'Heaume cornu'],
 ['b_1_5','tete','T',3,'Grand heaume'],['b_1_2','tete','T',4,'Heaume ailé'],['b_1_6','tete','T',6,'Heaume royal'],
 ['b_2_0','tete','RD',0,'Bandeau rouge'],['b_2_1','tete','R',0,'Bandana bleu'],['b_2_2','tete','HD',1,'Bandeau à plume'],['b_2_4','tete','HD',1,'Bandeau vert'],
 ['b_2_5','tete','RD',2,'Bandeau clouté'],['b_2_3','tete','HD',4,"Diadème d'or"],['b_2_6','tete','RHD',5,'Bandeau spectral'],
 ['a_0_1','tete','T',3,'Heaume à panache'],['a_0_0','tete','T',5,'Heaume du Lion'],['a_1_0','tete','H',2,'Capuche du forestier'],['a_1_1','tete','H',3,'Chapeau de chasseur'],
 ['a_2_1','tete','R',2,"Bandana d'ombre"],['a_2_0','tete','R',4,"Capuche d'assassin"],['a_3_1','tete','D',2,'Bandeau tribal'],['a_3_0','tete','D',3,'Capuche de fourrure'],
 // torse
 ['b_7_0','corps','TRHD',0,'Gilet de cuir'],['b_7_1','corps','RHD',1,'Tunique verte'],['b_7_2','corps','TH',2,'Cotte de mailles'],['b_7_3','corps','T',3,'Armure de plates'],
 ['b_7_5','corps','TR',4,'Armure noire'],['b_7_4','corps','T',5,'Armure dorée'],['b_7_6','corps','TRHD',6,'Écailles de dragon'],
 ['a_1_6','corps','H',2,'Tunique du forestier'],['a_2_6','corps','R',3,"Cuir d'assassin"],['a_3_6','corps','D',3,'Armure de fourrure'],['a_0_6','corps','T',4,'Armure du Lion'],
 // jambes
 ['b_8_0','jambes','TRHD',0,'Braies de cuir'],['b_8_1','jambes','HD',1,'Pantalon vert'],['b_8_2','jambes','RHD',2,'Pantalon clouté'],['b_8_4','jambes','TH',3,'Jambières de mailles'],
 ['b_8_3','jambes','T',4,'Jambières de plates'],['b_8_6','jambes','RD',4,'Pantalon nocturne'],['b_8_5','jambes','TRHD',5,'Pantalon écarlate'],['a_0_7','jambes','T',6,'Grèves du Lion'],
 // pieds
 ['b_9_0','pieds','TRHD',0,'Bottes de cuir'],['b_9_1','pieds','HD',1,'Bottes de forestier'],['b_9_2','pieds','T',2,"Solerets d'acier"],['b_9_5','pieds','HD',2,'Bottes fourrées'],
 ['b_9_4','pieds','R',3,'Bottes nocturnes'],['a_1_7','pieds','H',3,'Bottes de chasseur'],['a_2_7','pieds','R',4,'Bottes feutrées'],['a_3_7','pieds','D',4,'Bottes de trappeur'],
 ['b_9_3','pieds','T',5,'Solerets dorés'],['b_9_6','pieds','TRHD',6,'Bottes écarlates'],
 // capes
 ['c_0_6','cape','TRHD',0,'Cape rapiécée'],['c_0_2','cape','TRHD',1,'Cape de forestier'],['c_1_0','cape','RD',1,'Cape en lambeaux'],['c_0_0','cape','TRHD',2,'Cape écarlate'],
 ['c_1_2','cape','HD',2,'Cape de loup'],['c_1_6','cape','HD',2,"Cape d'automne"],['c_0_3','cape','TRHD',3,"Cape d'émeraude"],['c_0_4','cape','TRHD',3,'Cape de nuit'],
 ['c_1_5','cape','TRHD',3,'Cape de pèlerin'],['c_0_1','cape','T',4,'Cape fleurdelisée'],['c_1_1','cape','R',4,"Cape d'ombre"],['c_1_3','cape','D',4,"Cape d'ours"],
 ['c_0_5','cape','T',5,'Cape sacrée'],['c_1_4','cape','TRHD',5,'Cape étoilée'],['c_0_7','cape','TRHD',6,"Cape d'écailles"],['c_1_7','cape','TRHD',6,'Manteau royal'],
 // armes : gardien
 ['b_3_0','arme','T',0,'Épée rouillée'],['b_3_1','arme','T',1,"Épée d'acier"],['b_3_5','arme','T',2,'Cimeterre'],['a_0_4','arme','T',2,'Épée longue'],['b_3_2','arme','T',3,'Épée dorée'],
 ['a_0_5','arme','T',4,"Masse d'armes"],['b_3_3','arme','T',5,'Lame de givre'],['b_3_4','arme','T',5,'Lame de feu'],['b_3_6','arme','T',6,'Épée des ténèbres'],
 // voleur (les dagues vont dans les deux mains)
 ['b_6_0','arme off','R',0,'Couteau courbe'],['a_1_5','arme off','R',1,'Couteau de chasse'],['b_6_3','arme off','R',2,'Dagues jumelles'],['b_6_1','arme off','R',3,'Dague dorée'],
 ['a_2_2','arme off','R',3,'Lames jumelles'],['b_6_2','arme off','R',4,'Dague venimeuse'],['b_6_4','arme off','R',5,'Dague maudite'],['b_6_5','arme off','R',5,'Dague de givre'],
 ['a_2_3','arme off','R',5,'Croc venimeux'],['b_6_6','arme off','R',6,'Dague dentelée'],['a_2_4','off','R',3,'Ceinture de lames'],
 // chasseur
 ['b_5_0','arme','H',0,'Arc court'],['b_5_1','arme','H',1,'Arc long'],['b_5_3','arme','H',2,'Arc de chasse'],['a_1_2','arme','H',2,'Arc du forestier'],['b_5_2','arme','H',3,'Arc sylvestre'],
 ['b_5_4','arme','H',4,'Arc sombre'],['a_1_3','arme','H',4,'Arc enchanté'],['b_5_5','arme','H',5,'Arc de givre'],['b_5_6','arme','H',6,'Arc du néant'],
 ['a_1_4','off','H',0,'Carquois'],
 // dresseur
 ['b_4_0','arme','D',0,'Corde'],['b_4_1','arme','D',1,'Fouet de cuir'],['b_4_5','arme','D',2,'Lasso de chanvre'],['a_3_2','arme','D',2,'Fouet tressé'],['b_4_2','arme','D',3,'Fouet clouté'],
 ['a_3_3','arme','D',3,'Lasso du trappeur'],['b_4_4','arme','D',4,'Fouet à crochet'],['a_3_5','arme','D',4,'Lance tribale'],['b_4_3','arme','D',5,'Lasso doré'],['b_4_6','arme','D',6,'Fouet de liane'],
 ['a_3_8','off','D',0,'Sifflet et collier'],['a_3_4','off','D',3,'Cor de chasse'],
 // bouclier du gardien
 ['a_0_3','off','T',0,"Bouclier d'acier"],['a_0_2','off','T',4,'Écu du Lion'],
 // bagues
 ['c_3_5','bague','TRHD',0,"Anneau d'os"],['c_3_1','bague','TRHD',2,'Anneau de rubis'],['c_3_2','bague','TRHD',2,'Anneau de saphir'],['c_3_3','bague','TRHD',3,"Anneau d'émeraude"],
 ['c_3_4','bague','TRHD',3,'Anneau à pointes'],['c_3_0','bague','TRHD',4,'Chevalière du lion'],['c_3_7','bague','TRHD',5,'Anneau de jade ancien'],
 // talismans
 ['c_2_7','talis','TRHD',0,"Médaillon d'or"],['c_2_4','talis','HD',1,'Collier de crocs'],['c_2_2','talis','TRHD',2,'Amulette de rubis'],['c_2_3','talis','TRHD',2,"Pendentif d'émeraude"],
 ['a_2_5','talis','R',2,"Ceinture d'outils"],['c_2_1','talis','TRHD',3,'Pendentif de saphir'],['c_2_5','talis','TRHD',3,"Croix d'argent"],['a_2_8','talis','R',3,'Bourse et crochet'],
 ['c_2_0','talis','T',4,'Médaillon du lion'],['a_1_8','talis','H',4,'Gant de fauconnier'],['c_2_6','talis','TRHD',5,'Pierre runique'],['a_0_8','talis','T',6,'Médaillon royal']];
const CLK={tank:'T',rogue:'R',hunter:'H',tamer:'D'};
const CAT=CATRAW.map(([id,s,c,t,n])=>({id,s:s.split(' '),c,t,n})),CATI={};CAT.forEach(e=>CATI[e.id]=e);
// icônes des objets uniques
const UICON={aube:'b_3_4',vent:'b_9_3',givre:'c_3_6',ombre:'c_1_1',fortune:'c_3_0',phenix:'c_2_2',ecu:'a_0_2'};
const tierFor=(f,rar)=>Math.min(6,Math.floor((Math.max(1,f)-1)/15)+(rar>=2?1:0)+(rar>=3?1:0));
function pickCat(slot,cls,target,det){const k=CLK[cls]||'T';const L=CAT.filter(e=>e.s.includes(slot)&&e.c.includes(k));if(!L.length)return null;
 let ok=L.filter(e=>e.t<=target);if(!ok.length)ok=[L.reduce((a,b)=>a.t<=b.t?a:b)];const top=Math.max(...ok.map(e=>e.t));
 if(det)return ok.filter(e=>e.t===top)[0];const pool=ok.filter(e=>e.t>=top-1);return pool[(Math.random()*pool.length)|0]}
