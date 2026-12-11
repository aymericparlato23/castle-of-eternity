'use strict';
// ===== sons synthétisés (aucun fichier) =====
const AU={ctx:null,master:null,noise:null,amb:null,ambKey:''};
function auInit(){
 if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AU.ctx=new C();
  AU.master=AU.ctx.createGain();AU.master.connect(AU.ctx.destination);AU.sfx=AU.ctx.createGain();AU.sfx.connect(AU.master);AU.amb2=AU.ctx.createGain();AU.amb2.connect(AU.master);setVol();
  const c=AU.ctx,b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b;
  if(LV)setAmbience()}catch(_){AU.ctx=null}}
addEventListener('pointerdown',auInit,{passive:true});addEventListener('keydown',auInit);
const auOK=()=>AU.ctx&&AU.ctx.state==='running'&&SV.snd!==0;
function setVol(){const v=SV.vol||{m:70,s:100,a:100};if(!AU.master)return;AU.master.gain.value=SV.snd===0?0:v.m/100;AU.sfx.gain.value=v.s/100;AU.amb2.gain.value=v.a/100;if(typeof musVol==='function')musVol()}
function setMute(off){SV.snd=off?0:1;setVol();save()}
function env(g,t0,a,dur,v){g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+dur)}
function nz(dur,o,dl){if(!auOK())return;o=o||{};const c=AU.ctx,t0=c.currentTime+(dl||0),s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;
 const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t0);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t0+dur);f.Q.value=o.q||1;
 const g=c.createGain();env(g,t0,o.a||.005,dur,(o.g||.2)*(o.v==null?1:o.v));s.connect(f);f.connect(g);g.connect(o.dest||AU.sfx);s.start(t0,Math.random()*1.5);s.stop(t0+dur+.05)}
function tone(dur,o,dl){if(!auOK())return;o=o||{};const c=AU.ctx,t0=c.currentTime+(dl||0),os=c.createOscillator();os.type=o.type||'sine';
 os.frequency.setValueAtTime(o.f||440,t0);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t0+dur);
 const g=c.createGain();env(g,t0,o.a||.01,dur,(o.g||.15)*(o.v==null?1:o.v));
 if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=(o.f||440)*.04;l.connect(lg);lg.connect(os.frequency);l.start(t0);l.stop(t0+dur+.05)}
 let out=g;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;g.connect(f);out=f}
 os.connect(g);out.connect(AU.sfx);os.start(t0);os.stop(t0+dur+.05)}
// volume selon la distance au héros
const dv=(x,y,r)=>Math.max(0,1-Math.hypot(x-P.x,y-P.y)/(r||220));
const SFX={
 step(k){const v=.9+Math.random()*.2;
  if(k==='stone')nz(.045,{f:1800+Math.random()*600,q:2.5,g:.1*v});
  else if(k==='snow')nz(.1,{f:2600,q:.6,g:.11*v,f2:1600});
  else if(k==='sand')nz(.09,{type:'lowpass',f:1400,g:.07*v});
  else if(k==='water'){nz(.14,{f:900,q:1,g:.13*v,f2:350});tone(.06,{f:500+Math.random()*300,f2:900,g:.03})}
  else if(k==='wood')nz(.05,{f:600,q:3,g:.12*v});
  else nz(.06,{type:'lowpass',f:700+Math.random()*300,g:.1*v})},
 swing(){nz(.14,{f:500,f2:2600,q:1.4,g:.16})},
 bow(){tone(.08,{f:140,f2:60,type:'triangle',g:.2});nz(.06,{type:'highpass',f:3000,g:.06},.02)},
 hit(c){tone(.09,{f:190,f2:70,type:'triangle',g:.28});nz(.05,{type:'lowpass',f:1400,g:.18});if(c)tone(.14,{f:1100,f2:1650,g:.09},.01)},
 hurt(){tone(.16,{f:320,f2:120,type:'sawtooth',g:.08,lp:1500});nz(.08,{type:'lowpass',f:900,g:.12})},
 coin(){tone(.06,{f:988,type:'square',g:.04});tone(.14,{f:1319,type:'square',g:.04},.06)},
 pick(){tone(.1,{f:520,f2:880,type:'triangle',g:.1})},
 level(){[523,659,784,1047].forEach((f,i)=>tone(.22,{f,type:'triangle',g:.12},i*.09))},
 portal(){tone(.7,{f:180,f2:900,g:.1,vib:5});nz(.7,{f:400,f2:3000,q:.8,g:.08})},
 potion(){[0,.12,.24].forEach(d=>tone(.08,{f:330,f2:220,g:.12},d))},
 shield(){tone(.4,{f:420,f2:980,g:.1,vib:9});tone(.4,{f:630,f2:1470,g:.05})},
 dash(){nz(.22,{f:2200,f2:300,q:1.2,g:.18})},
 howl(v){tone(1.4,{f:380,f2:520,type:'sawtooth',g:.06*v,lp:900,vib:5,a:.3})},
 bird(v){const n=2+(Math.random()*3|0),b=2300+Math.random()*900;for(let i=0;i<n;i++)tone(.07,{f:b,f2:b*1.45,g:.05*v},i*.1)},
 flap(v){for(let i=0;i<5;i++)nz(.04,{f:1100,q:1,g:.09*v},i*.06)},
 frog(v){[0,.14].forEach(d=>tone(.09,{f:140,f2:115,type:'square',g:.05*v,lp:700},d))},
 bell(v){tone(1.6,{f:660,g:.06*v,a:.005});tone(1.2,{f:1320,g:.025*v,a:.005})},
 chime(v){const f=[523,587,659,784,880,1047][Math.random()*6|0];tone(1.4,{f,g:.04*v,a:.005});tone(1,{f:f*2,g:.015*v,a:.005})},
 crackle(v){nz(.03,{type:'highpass',f:2500,g:.08*v})},
 bubble(v){tone(.08,{f:500,f2:1100,g:.04*v})},
 rustle(){nz(.28,{f:2600,f2:1400,q:.8,g:.13});nz(.18,{f:4200,q:1.2,g:.06},.08)},
 whip(){nz(.16,{f:900,f2:3200,q:1.2,g:.1});nz(.035,{type:'highpass',f:4500,g:.42},.15);nz(.06,{f:2600,q:2,g:.2},.155);tone(.03,{f:2400,f2:900,type:'square',g:.06,lp:6000},.15)},
 sword(heavy){nz(heavy?.2:.13,{f:heavy?380:700,f2:heavy?2000:3600,q:1.6,g:heavy?.2:.15});const b=heavy?1:1.5;[1580,2390,3170].forEach((f,i)=>tone(.22-i*.04,{f:f*b,type:'triangle',g:.03,a:.004},.05+i*.006));nz(.08,{f:5200*b,q:8,g:.05},.05)},
 shoot(){tone(.18,{f:210,f2:110,type:'triangle',g:.18,a:.002});tone(.09,{f:420,f2:220,type:'square',g:.04,lp:1600});nz(.03,{f:1200,q:3,g:.1});nz(.22,{f:2600,f2:900,q:1.5,g:.07},.03)},
 trapClick(v){tone(.05,{f:900,f2:500,type:'square',g:.08*v,lp:2400});nz(.04,{f:3200,q:4,g:.07*v},.05);tone(.04,{f:620,type:'square',g:.06*v,lp:2000},.09)},
 spikesUp(v){if(v<=0)return;nz(.09,{type:'lowpass',f:500,g:.25*v});nz(.28,{f:2600,f2:5200,q:6,g:.16*v},.02);nz(.22,{f:4200,f2:2400,q:9,g:.1*v},.06);[1310,1880,2470,3120].forEach((f,i)=>tone(.5-i*.06,{f,type:i%2?'square':'triangle',g:.035*v,lp:5000},.04+i*.01))},
 spikesDown(v){if(v<=0)return;nz(.32,{f:3600,f2:1500,q:7,g:.1*v});nz(.12,{type:'lowpass',f:380,g:.18*v},.26);tone(.25,{f:1740,f2:1500,type:'triangle',g:.025*v},.05)},
 dartLoad(v){if(v<=0)return;tone(.05,{f:300,f2:180,type:'square',g:.07*v,lp:1500});nz(.05,{f:2200,q:3,g:.08*v},.03)},
 creak(){if(!auOK())return;const c=AU.ctx,t=c.currentTime;
  [[0,.55,150,260],[.3,.35,240,420]].forEach(([d0,len,f0,f1])=>{const o=c.createOscillator(),o2=c.createOscillator(),b=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o2.type='square';
   o.frequency.setValueAtTime(f0,t+d0);o.frequency.linearRampToValueAtTime(f1,t+d0+len*.6);o.frequency.linearRampToValueAtTime(f0*1.2,t+d0+len);o2.frequency.setValueAtTime(f0*1.51,t+d0);o2.frequency.linearRampToValueAtTime(f1*1.48,t+d0+len);
   lfo.frequency.value=28;lg.gain.value=f0*.08;lfo.connect(lg);lg.connect(o.frequency);b.type='bandpass';b.frequency.value=900;b.Q.value=4;g.gain.setValueAtTime(0,t+d0);g.gain.linearRampToValueAtTime(.12,t+d0+.04);g.gain.setValueAtTime(.1,t+d0+len*.8);g.gain.linearRampToValueAtTime(0,t+d0+len);
   o.connect(b);o2.connect(b);b.connect(g);g.connect(AU.sfx);[o,o2,lfo].forEach(x=>{x.start(t+d0);x.stop(t+d0+len+.05)})});
  nz(.12,{f:220,q:1,g:.25},.62)},
 whisper(v){nz(.6,{f:2200,q:6,g:.04*v,a:.2})},
 drip(v){tone(.12,{f:1400+Math.random()*600,f2:500,g:.05*v})},
 squeak(v){tone(.05,{f:2600,f2:3400,g:.04*v})}
};
const MONSFX={
 slime(v){tone(.2,{f:240,f2:90,g:.12*v,vib:12});nz(.08,{type:'lowpass',f:600,g:.08*v})},
 goblin(v){for(let i=0;i<4;i++)tone(.05,{f:650+Math.random()*350,type:'square',g:.035*v,lp:2500},i*.07)},
 orc(v){tone(.38,{f:115,f2:78,type:'sawtooth',g:.09*v,lp:700});nz(.3,{type:'lowpass',f:350,g:.1*v})},
 troll(v){tone(.65,{f:72,f2:52,type:'sawtooth',g:.12*v,lp:500});nz(.55,{type:'lowpass',f:220,g:.16*v})},
 zombie(v){tone(1,{f:165,f2:128,g:.1*v,vib:6,a:.2,type:'triangle'})},
 knight(v){for(let i=0;i<5;i++)nz(.02,{f:3200,q:5,g:.12*v},i*.05)},
 plant(v){nz(.05,{type:'lowpass',f:900,g:.15*v});tone(.07,{f:160,f2:60,type:'square',g:.06*v,lp:900})},
 wolf(v){Math.random()<.4?SFX.howl(v):tone(.45,{f:95,f2:80,type:'sawtooth',g:.07*v,lp:500,vib:22})},
 boar(v){nz(.16,{f:320,q:2,g:.15*v});tone(.13,{f:125,f2:90,type:'square',g:.06*v,lp:600})},
 bear(v){nz(.75,{type:'lowpass',f:480,g:.25*v,a:.08});tone(.75,{f:92,f2:60,type:'sawtooth',g:.1*v,lp:600,a:.08})},
 bat(v){[0,.1].forEach(d=>tone(.07,{f:3100,f2:4300,g:.04*v},d))},
 golem(v){nz(.7,{type:'lowpass',f:150,g:.35*v,a:.1})},
 mage(v){tone(.45,{f:300,f2:620,type:'triangle',g:.06*v,vib:7});nz(.4,{f:1800,q:3,g:.04*v})}
};
const MALIAS={dwarf:'orc',ogre:'troll',skelarcher:'knight',lizard:'goblin',lizard_a:'goblin',polarbear:'bear',goblin_shaman:'goblin',orc_chief:'orc',shadow_wolf:'wolf',armored_boar:'boar',cursed_knight:'knight',lich:'mage',wasp:'bat',mushroom:'slime',treant:'golem',horned_snake:'plant',turtle:'golem',dragonling:'bat',iron_golem:'golem',fire_golem:'golem',ice_golem:'golem',wind_elem:'mage',gargoyle:'bat',chimera:'bear',spiderqueen:'plant',lichking:'mage',icegiant:'troll',dragon_g:'bear',magmagolem:'golem',kraken:'troll',demon:'orc',dragon_b:'bear',spider:'plant',scorpion:'goblin',mummy:'zombie',snake:'plant',yeti:'bear',bandit:'goblin',rat:'bat',guard:'knight',toad:'slime',salamander:'boar',imp:'goblin',crab:'knight',harpy:'bat',ghost:'mage'};
function monCry(m){if(!auOK())return;const v=dv(m.x,m.y,m.boss?320:220)*(m.boss?1.4:1);if(v<.05)return;(MONSFX[m.type]||MONSFX[MALIAS[m.type]]||MONSFX.slime)(v)}
// ambiances par monde
const AMBCFG={
 hub:{f:420,q:.4,g:.025,ev:[['bird',2.5],['bird',4]]},
 0:{f:420,q:.4,g:.025,ev:[['bird',2],['bird',3.5]]},
 1:{f:650,q:.6,g:.05,lfo:.15,ev:[]},
 2:{f:900,q:3,g:.05,lfo:.2,ev:[]},
 3:{f:520,q:.9,g:.045,ev:[['bell',14],['bird',6]]},
 4:{f:260,q:.5,g:.04,ev:[['frog',1.5],['frog',2.3]]},
 5:{f:110,type:'lowpass',g:.12,ev:[['crackle',.4],['crackle',.7]]},
 6:{f:650,type:'lowpass',g:.05,lfo:.3,ev:[['bubble',1.2]]},
 7:{f:1100,q:.7,g:.025,lfo:.1,ev:[['chime',2.2],['bird',5]]},
 8:{f:90,type:'lowpass',g:.08,ev:[['whisper',5],['squeak',4]]},
 9:{f:420,q:.4,g:.025,ev:[['bird',2.2],['chime',6]]},
 dun:{f:140,type:'lowpass',g:.07,ev:[['drip',2.5],['whisper',9],['squeak',7]]}};
let AMBEV=[];
function setAmbience(){if(!AU.ctx||!LV)return;if(typeof setMusic==='function')setMusic(LV.kind==='hub'||LV.kind==='town'||LV.kind==='library'?'town':LV.kind==='dungeon'?'dun':LV.kind==='boss'&&!LV.open?'boss':null);const key=LV.kind==='hub'||LV.kind==='library'?'hub':(LV.kind==='dungeon'||LV.kind==='boss')?'dun':Math.min(9,(LV.f-1)/10|0);if(AU.ambKey===key&&AU.amb)return;AU.ambKey=key;
 const c=AU.ctx,cfg=AMBCFG[key],t=c.currentTime;
 if(AU.amb){const o=AU.amb;o.g.gain.setTargetAtTime(0,t,.4);setTimeout(()=>{try{o.s.stop();o.l&&o.l.stop()}catch(_){}},2500)}
 const s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type=cfg.type||'bandpass';f.frequency.value=cfg.f;f.Q.value=cfg.q||1;
 const g=c.createGain();g.gain.value=0;g.gain.setTargetAtTime(cfg.g,t,.8);s.connect(f);f.connect(g);g.connect(AU.amb2);s.start();let l=null;
 if(cfg.lfo){l=c.createOscillator();const lg=c.createGain();l.frequency.value=cfg.lfo;lg.gain.value=cfg.f*.45;l.connect(lg);lg.connect(f.frequency);l.start()}
 if(key===8){const o=c.createOscillator(),og=c.createGain();o.frequency.value=55;og.gain.value=.025;o.connect(og);og.connect(g);o.start();s.addEventListener('ended',()=>{try{o.stop()}catch(_){}})}
 AU.amb={s,g,l};AMBEV=cfg.ev.map(([k,p])=>({k,p,t:p*Math.random()}))}
function ambTick(dt){if(!auOK())return;
 for(const e of AMBEV){e.t-=dt;if(e.t<0){e.t=e.p*(.5+Math.random());
  if(e.k==='bird'){if(!CRIT.some(c=>c.k==='gbird'||c.k==='flock'))continue;const b=CRIT.find(c=>c.k==='gbird')||{x:P.x,y:P.y};SFX.bird(Math.max(.25,dv(b.x,b.y,260)))}
  else SFX[e.k](1)}}}

// voix des PNJ : syllabes inventées, à la manière des Sims, avec une hauteur propre à chaque personnage
const VOW={a:[800,1200],e:[420,2000],i:[300,2300],o:[480,820],u:[330,700],y:[300,2100]};
function babble(v,ch){if(!auOK())return;const c=AU.ctx,t=c.currentTime,d=.07+Math.random()*.04,base=(v&&v.p)||160,f0=base*Math.pow(2,(Math.random()*5-2)/12);
 const k=ch.normalize('NFD').replace(/[^a-z]/gi,'').toLowerCase()||'a',F=VOW[k]||VOW.a,o=c.createOscillator();o.type=v&&v.w?'triangle':'sawtooth';o.frequency.setValueAtTime(f0*1.06,t);o.frequency.exponentialRampToValueAtTime(f0*(Math.random()<.5?.92:1.08),t+d);
 const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v&&v.w?.05:.09,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);
 F.forEach((fr,i)=>{const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=fr*(.92+Math.random()*.16);b.Q.value=i?9:6;const bg=c.createGain();bg.gain.value=i?.6:1;o.connect(b);b.connect(bg);bg.connect(g)});
 if(Math.random()<.55){const n=c.createBufferSource();n.buffer=AU.noise;const nf=c.createBiquadFilter();nf.type='highpass';nf.frequency.value=2500+Math.random()*2500;const ng=c.createGain();ng.gain.setValueAtTime(.05,t);ng.gain.exponentialRampToValueAtTime(.001,t+.025);n.connect(nf);nf.connect(ng);ng.connect(AU.sfx);n.start(t,Math.random());n.stop(t+.03)}
 g.connect(AU.sfx);o.start(t);o.stop(t+d+.02)}
