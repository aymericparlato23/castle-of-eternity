'use strict';
// ===== musiques médiévales composées et jouées en direct =====
// village : gigue au luth et à la flûte · donjon : chœur sombre, bourdon et glas · gardien : tambours de guerre, cordes et cuivres
const MUS={mode:null,g:null,timer:null,next:0,step:0,song:0,drone:null};
const SCALES={maj:[0,2,4,5,7,9,11],mix:[0,2,4,5,7,9,10],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],hm:[0,2,3,5,7,8,11]};
const nf=m=>440*Math.pow(2,(m-69)/12);
const deg=(root,d,sc)=>{const S=SCALES[sc||'dor'],o=Math.floor(d/7),k=((d%7)+7)%7;return root+S[k]+12*o};
// mélodies originales en degrés de la gamme (-9 = silence, -8 = note tenue)
const MPH={A:[4,3,2,1,2,3,4,-8,2,0,-8,-8],B:[2,3,4,5,4,3,2,1,0,1,-8,-8],C:[4,5,6,7,6,4,5,4,3,4,-8,-8],D:[7,-8,6,5,-8,4,3,4,5,4,-8,-8],
 E:[0,1,2,4,3,2,1,-8,-1,0,-8,-8],F:[4,4,5,4,3,2,3,3,4,2,-8,-8],G:[0,2,4,7,-8,6,5,4,3,2,-8,-8],H:[3,-8,2,1,-8,0,-1,0,1,0,-8,-9],
 // village (douce)
 I:[4,-8,-8,3,2,-8,1,-8,2,-8,-8,-8],J:[2,-8,4,-8,5,-8,4,3,2,-8,-8,-8],K:[7,-8,-8,6,5,-8,4,-8,5,-8,-8,-8],L:[4,-8,3,-8,2,-8,1,-8,0,-8,-8,-9],
 M:[-9,-9,-9,-9,-9,-9,4,-8,5,-8,7,-8],N:[0,-8,2,-8,4,-8,-8,-8,2,-8,-8,-9],O:[9,-8,-8,7,-8,-8,5,-8,4,-8,-8,-8],Q:[5,-8,4,-8,2,-8,4,-8,-8,-8,-8,-9],
 // donjon
 a:[0,-8,-8,1,-8,-8,0,-8,-8,-9,-9,-9],b:[3,-8,-8,2,-8,1,0,-8,-8,-9,-9,-9],c:[5,-8,-8,4,-8,-8,3,-8,1,0,-8,-8],d:[-1,-8,-8,0,-8,-8,1,-8,-8,0,-8,-8],
 // gardien
 p:[0,-8,0,2,3,-8,2,0,4,-8,3,2,1,-8,0,-8],q:[4,-8,4,5,6,-8,5,4,7,-8,6,5,4,-8,-8,-8],r:[7,-8,6,-8,5,-8,4,-8,3,4,5,-8,4,-8,2,-8],s:[0,0,2,-8,3,3,4,-8,5,4,3,2,1,-8,0,-8]};
const SONGS={
 town:[{root:62,bpm:78,sc:'maj',len:12,form:'IJKLMJKN',ch:[0,3,5,4,0,3,4,0],lead:'soft',bass:'harp',drum:null},
  {root:60,bpm:72,sc:'maj',len:12,form:'NIOQMJIL',ch:[0,5,3,4,0,3,5,0],lead:'soft',bass:'harp',drum:null},
  {root:65,bpm:84,sc:'mix',len:12,form:'IKJLNOQL',ch:[0,4,3,0,5,3,4,0],lead:'soft',bass:'harp',drum:null}],
 dun:[{root:50,bpm:54,sc:'phr',len:12,form:'abacdbcd',ch:[0,1,0,-2,0,1,3,0],lead:'choir',bass:'none',drum:'heart',bell:4},
  {root:48,bpm:50,sc:'phr',len:12,form:'acbdabdc',ch:[0,-2,0,1,0,3,1,0],lead:'choir',bass:'none',drum:'heart',bell:3}],
 boss:[{root:57,bpm:138,sc:'hm',len:16,form:'pqprspsr',ch:[0,5,3,4,0,5,4,0],lead:'brass',bass:'strings',drum:'war'},
  {root:55,bpm:146,sc:'hm',len:16,form:'sprqspqr',ch:[0,3,5,4,0,3,4,0],lead:'brass',bass:'strings',drum:'war'}]};
function musGain(){if(!AU.ctx)return null;if(!AU.mus){AU.mus=AU.ctx.createGain();AU.mus.connect(AU.master);const v=(SV.vol&&SV.vol.mu!=null)?SV.vol.mu:55;AU.mus.gain.value=v/100*.55}return AU.mus}
function musVol(){if(AU.mus){const v=(SV.vol&&SV.vol.mu!=null)?SV.vol.mu:55;AU.mus.gain.setTargetAtTime(v/100*.55,AU.ctx.currentTime,.1)}}
const OUT=()=>MUS.g;
function menv(g,t,a,v,len,rel){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,len-rel));g.gain.linearRampToValueAtTime(0,t+len)}
function pluck(t,m,len,vol){const c=AU.ctx,o=c.createOscillator(),o2=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
 o.type='triangle';o2.type='sawtooth';o.frequency.value=nf(m);o2.frequency.value=nf(m)*1.003;f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+len*.8);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+Math.max(.4,len*1.6));
 const g2=c.createGain();g2.gain.value=.35;o.connect(f);o2.connect(g2);g2.connect(f);f.connect(g);g.connect(OUT());o.start(t);o2.start(t);o.stop(t+len*1.7+.5);o2.stop(t+len*1.7+.5)}
function flute(t,m,len,vol){const c=AU.ctx,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),g=c.createGain(),f=c.createBiquadFilter();
 o.type='sine';o.frequency.value=nf(m);lfo.frequency.value=5.2;lg.gain.value=nf(m)*.006;lfo.connect(lg);lg.connect(o.frequency);f.type='lowpass';f.frequency.value=3200;menv(g,t,.05,vol,len*.98,.1);
 const n=c.createBufferSource();n.buffer=AU.noise;const nb=c.createBiquadFilter();nb.type='bandpass';nb.frequency.value=nf(m)*2;nb.Q.value=4;const ng=c.createGain();ng.gain.value=vol*.12;n.connect(nb);nb.connect(ng);ng.connect(g);
 o.connect(f);f.connect(g);g.connect(OUT());o.start(t);lfo.start(t);n.start(t);o.stop(t+len+.05);lfo.stop(t+len+.05);n.stop(t+len+.05)}
// chœur : voix « ah » sombre, attaque lente
function choir(t,m,len,vol){const c=AU.ctx,g=c.createGain();menv(g,t,.35,vol,len+.6,.5);g.connect(OUT());
 [0,7,-12].forEach((iv,j)=>{[-.08,.08].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=nf(m+iv)*Math.pow(2,dt/12);
  [700,1150].forEach((fr,k)=>{const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=fr;b.Q.value=7;const bg=c.createGain();bg.gain.value=(k?.5:1)*(j?.45:1)*.5;o.connect(b);b.connect(bg);bg.connect(g)});o.start(t);o.stop(t+len+.7)})})}
// cuivres : attaque franche, filtre qui s'ouvre
function brass(t,m,len,vol){const c=AU.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(2600,t+.06);f.frequency.exponentialRampToValueAtTime(1300,t+len);
 menv(g,t,.03,vol,len*.95,.06);[0,.06].forEach(dt=>{const o=c.createOscillator();o.type=dt?'square':'sawtooth';o.frequency.value=nf(m)*Math.pow(2,dt/12);const og=c.createGain();og.gain.value=dt?.35:1;o.connect(og);og.connect(f);o.start(t);o.stop(t+len+.05)});
 const o2=c.createOscillator();o2.type='sawtooth';o2.frequency.value=nf(m-12);const g2=c.createGain();g2.gain.value=.4;o2.connect(g2);g2.connect(f);o2.start(t);o2.stop(t+len+.05);f.connect(g);g.connect(OUT())}
// cordes graves en ostinato
function strings(t,m,len,vol){const c=AU.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;menv(g,t,.008,vol,len*.8,.05);
 [-.1,.1].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=nf(m)*Math.pow(2,dt/12);o.connect(f);o.start(t);o.stop(t+len)});f.connect(g);g.connect(OUT())}
function drum(t,acc,low){const c=AU.ctx,o=c.createOscillator(),g=c.createGain(),f0=low?62:(acc?110:90);o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(low?36:48,t+(low?.35:.18));
 g.gain.setValueAtTime(low?.85:(acc?.5:.28),t);g.gain.exponentialRampToValueAtTime(.001,t+(low?.6:.3));o.connect(g);g.connect(OUT());o.start(t);o.stop(t+.65);noiseHit(t,low?500:900,low?.16:(acc?.12:.06),.08)}
function noiseHit(t,fr,v,d,hp){const c=AU.ctx,n=c.createBufferSource();n.buffer=AU.noise;const f=c.createBiquadFilter();f.type=hp?'highpass':'lowpass';f.frequency.value=fr;const ng=c.createGain();ng.gain.setValueAtTime(v,t);ng.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f);f.connect(ng);ng.connect(OUT());n.start(t,Math.random());n.stop(t+d+.02)}
function bell(t,m){const c=AU.ctx;[[1,.3],[2.76,.12],[5.4,.06],[.5,.18]].forEach(([r,v])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=nf(m)*r;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+4.5);o.connect(g);g.connect(OUT());o.start(t);o.stop(t+4.6)})}
function startDrone(S){const c=AU.ctx,t=c.currentTime,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=S.drum==='war'?300:520;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(S.drum==='heart'?.07:.04,t+2.5);
 const ivs=S.drum==='heart'?[-24,-17,-23]:[-24,-17];const os=ivs.map((iv,i)=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=nf(S.root+iv);const og=c.createGain();og.gain.value=i===2?.35:1;o.connect(og);og.connect(f);o.start(t);return o});
 f.connect(g);g.connect(OUT());MUS.drone={g,os}}
function stopDrone(){if(!MUS.drone)return;const d=MUS.drone,t=AU.ctx.currentTime;d.g.gain.setTargetAtTime(0,t,.5);setTimeout(()=>d.os.forEach(o=>{try{o.stop()}catch(_){}}),3000);MUS.drone=null}
function curSong(){const L=SONGS[MUS.mode];return L[MUS.song%L.length]}
function schedule(){if(!MUS.mode||!AU.ctx)return;if(MUS.mode==='boss'&&LV&&LV.open){setMusic(null);return}
 const c=AU.ctx,S=curSong(),e=60/S.bpm/2,N=S.len;
 while(MUS.next<c.currentTime+.35){const t=MUS.next,st=MUS.step,bar=(st/N|0)%S.form.length,i=st%N,ph=MPH[S.form[bar]],d=ph[i],chd=S.ch[bar];
  if(d>-8){let len=e;for(let k=i+1;k<N&&ph[k]===-8;k++)len+=e;const m=deg(S.root+12,d,S.sc);
   if(S.lead==='soft'){flute(t,m,len,.075);flute(t+e*3,m,len*.8,.022)}else if(S.lead==='flute')flute(t,m,len,.16);else if(S.lead==='choir')choir(t,m-12,len,.05);else brass(t,m,len,.075)}
  if(S.bass==='harp')pluck(t,deg(S.root-12+(i%6>2?12:0),chd+[0,2,4,7,4,2][i%6],S.sc),e*2.2,.045);
  if(S.bass==='lute'&&(i%2===0||S.bpm<100))pluck(t,deg(S.root-12,chd+[0,2,4,7,4,2][i%6],S.sc),e*1.6,.1);
  if(S.bass==='strings')strings(t,deg(S.root-12,chd+([0,0,4,0,0,4,7,4][i%8]),S.sc),e*.9,.07);
  if(S.drum==='frame'&&(i%6===0||i%6===3||(i%6===5&&Math.random()<.4)))drum(t,i%6===0);
  if(S.drum==='heart'&&(i===0||i===1))drum(t,i===0,1);
  if(S.drum==='heart'&&i===6&&Math.random()<.3)noiseHit(t,3000,.03,.6,1);
  if(S.drum==='war'){if(i%8===0||i%8===3||(i%8===5&&bar%2))drum(t,1,1);if(i%4===2)noiseHit(t,1800,.16,.12,1);if(i%2===1)noiseHit(t,7000,.03,.04,1);if(i===0&&bar%2===0)noiseHit(t,5000,.09,1.2,1);if(bar%4===3&&i>=12)drum(t,i%2===0)}
  if(S.bell&&i===0&&bar%S.bell===0)bell(t,S.root);
  MUS.next+=e;MUS.step++;if(MUS.step>=S.form.length*N*2){MUS.step=0;MUS.song++;stopDrone();startDrone(curSong());MUS.next+=e*4}}}
function setMusic(mode){if(mode===true)mode='town';if(!mode)mode=null;if(!AU.ctx||mode===MUS.mode)return;const c=AU.ctx,was=MUS.mode;MUS.mode=mode;
 if(was){const old=MUS.g;if(old){old.gain.setTargetAtTime(0,c.currentTime,.5);setTimeout(()=>{try{old.disconnect()}catch(_){}},3000)}stopDrone()}
 if(mode){MUS.g=c.createGain();MUS.g.connect(musGain());MUS.g.gain.setValueAtTime(0,c.currentTime);MUS.g.gain.linearRampToValueAtTime(mode==='town'?.42:1,c.currentTime+(mode==='boss'?.8:4));
  MUS.song=(Math.random()*SONGS[mode].length)|0;MUS.next=c.currentTime+.3;MUS.step=0;startDrone(curSong());clearInterval(MUS.timer);MUS.timer=setInterval(schedule,90)}
 else setTimeout(()=>{if(!MUS.mode)clearInterval(MUS.timer)},2500)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&MUS.mode&&AU.ctx)MUS.next=AU.ctx.currentTime+.3});
