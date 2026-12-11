'use strict';
// ===== moteur HD-2D : décor en 3D (WebGL2), personnages en pixel art =====
const G3={ok:false,q:1,lv:null};
(function(){
const cvs=document.getElementById('gl');let gl=null;
try{gl=cvs.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false,powerPreference:'high-performance'})}catch(_){}
if(!gl)return;
G3.gl=gl;
// ---------- maths ----------
function persp(fy,a,n,f){const t=1/Math.tan(fy/2),nf=1/(n-f);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0])}
function lookAt(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2];let l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;
 let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;
 const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
 return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
const hx=c=>{const n=parseInt(c.slice(1,7),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sc3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
// ---------- shaders ----------
const VS=`#version 300 es
precision highp float;
in vec3 a_pos;in vec3 a_nrm;in vec3 a_col;in vec2 a_uv;in float a_sway;in float a_emi;
uniform mat4 u_vp;uniform float u_time,u_wave;uniform vec4 u_pp;
out vec3 v_pos;out vec3 v_nrm;out vec3 v_col;out vec2 v_uv;out float v_emi;
void main(){vec3 p=a_pos;if(u_wave>0.)p.y+=(sin(p.x*1.6+u_time*1.1)+sin(p.z*1.9-u_time*.85))*u_wave;if(a_sway>0.){p.x+=sin(u_time*1.7+p.x*.9+p.z*.6)*a_sway;p.z+=cos(u_time*1.3+p.x*.7)*a_sway*.5;
 if(p.y<.95){for(int i=0;i<2;i++){vec2 c=i==0?u_pp.xy:u_pp.zw;vec2 d=p.xz-c;float l=length(d);float k=1.-smoothstep(.12,.78,l);d=l>.001?d/l:vec2(0.,1.);p.xz+=d*k*.34;p.y-=k*.6*p.y;p.x+=sin(u_time*14.+p.z*9.)*k*.025;}}}
v_pos=p;v_nrm=a_nrm;v_col=a_col;v_uv=a_uv;v_emi=a_emi;gl_Position=u_vp*vec4(p,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 v_pos;in vec3 v_nrm;in vec3 v_col;in vec2 v_uv;in float v_emi;
uniform sampler2D u_tex;uniform vec3 u_sunDir,u_sunCol,u_sky,u_gnd,u_fogCol,u_eye;uniform vec2 u_fog;
uniform vec4 u_lp[8];uniform vec3 u_lc[8];uniform int u_nl;uniform float u_at,u_unlit,u_aout,u_occ;uniform vec4 u_sil;uniform vec3 u_pl;uniform vec3 u_pls[6];uniform int u_npl;
out vec4 o;
void main(){vec4 t=texture(u_tex,v_uv);if(t.a<u_at)discard;
if(u_sil.a>0.){o=vec4(u_sil.rgb,u_sil.a);return;}
if(u_occ>0.&&v_pos.y>.2){for(int i=0;i<6;i++){if(i>u_npl)break;vec3 pp=i==0?u_pl:u_pls[i-1];vec3 ep=pp-u_eye;float L=length(ep);vec3 dr=ep/L;float tt=dot(v_pos-u_eye,dr);float dl=length(v_pos-(u_eye+dr*tt));if(tt<L-.7&&dl<(i==0?1.45:1.15)){vec2 g=mod(gl_FragCoord.xy,2.);if(g.x<1.||g.y<1.)discard;}}}
vec3 n=normalize(v_nrm);vec3 alb=t.rgb*v_col;
float dif=max(dot(n,u_sunDir),0.);dif=mix(dif,floor(dif*3.+.55)/3.,.55);vec3 L=mix(u_gnd,u_sky,n.y*.5+.5)+u_sunCol*dif;
for(int i=0;i<8;i++){if(i>=u_nl)break;vec3 d=u_lp[i].xyz-v_pos;float dist=length(d);float a=clamp(1.-dist/u_lp[i].w,0.,1.);a*=a;L+=u_lc[i]*a*(.45+.55*max(dot(n,d/max(dist,.001)),0.));}
vec3 c=mix(alb*L,alb*max(L,vec3(.55)),u_unlit)+alb*v_emi*1.8;
float fd=length(v_pos-u_eye);c=mix(c,u_fogCol,smoothstep(u_fog.x,u_fog.y,fd));
o=vec4(c,mix(1.,t.a,u_aout));}`;
const FSW=`#version 300 es
precision highp float;
in vec3 v_pos;in vec3 v_nrm;in vec3 v_col;in vec2 v_uv;in float v_emi;
uniform float u_time,u_mode;uniform vec3 u_sunCol,u_sky,u_fogCol,u_eye;uniform vec2 u_fog;
out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=v_pos.xz;float w=sin(p.x*2.3+u_time*1.4)*.5+sin(p.y*3.1-u_time*1.1)*.5+sin((p.x+p.y)*1.7+u_time*.8)*.5;
vec3 c;float a;
if(u_mode<.5){float k=.5+.5*w;c=mix(v_col*.62,v_col*1.45+vec3(.04,.12,.16),k*k)*(u_sunCol*.55+u_sky*.85);float s=step(.978,h(floor(p*9.)+floor(u_time*3.)));float s2=step(.992,h(floor(p*5.+3.)+floor(u_time*2.)));c+=vec3(1.)*(s*1.6+s2*2.4)*smoothstep(.2,.9,k)+vec3(.7,.85,1.)*pow(max(w,0.),3.)*.32;float rip=smoothstep(.9,1.,sin((p.x*.8+p.y*1.3)*5.+u_time*1.3+sin(p.x*1.3+u_time*.5)*1.6));c+=vec3(.6,.75,.85)*rip*.1*(.6+.4*k);a=.86;}
else{float k=.5+.5*sin(p.x*1.7+u_time*.9)*sin(p.y*1.3-u_time*.7);c=mix(vec3(.6,.08,.02),vec3(1.4,.55,.08),k)+vec3(1.2,.8,.2)*step(.993,h(floor(p*5.)+floor(u_time*3.)));a=1.;}
float fd=length(v_pos-u_eye);c=mix(c,u_fogCol,smoothstep(u_fog.x,u_fog.y,fd));o=vec4(c,a);}`;
const FVS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const F_BRIGHT=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t;uniform float thr;out vec4 o;
void main(){vec3 c=texture(t,uv).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(thr,thr+.25,l),1.);}`;
const F_BLUR=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t;uniform vec2 d;out vec4 o;
void main(){vec3 c=texture(t,uv).rgb*.2270;c+=(texture(t,uv+d*1.3846).rgb+texture(t,uv-d*1.3846).rgb)*.3162;c+=(texture(t,uv+d*3.2308).rgb+texture(t,uv-d*3.2308).rgb)*.0703;o=vec4(c,1.);}`;
const F_COMP=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D tc,td,tb,tf;uniform float near,far,focus,range,bloom,dof,tm,rays,sat;uniform vec2 px;out vec4 o;
float LD(vec2 p){float d=texture(td,p).r*2.-1.;return 2.*near*far/(far+near-d*(far-near));}
void main(){vec3 c=texture(tc,uv).rgb;float d=texture(td,uv).r*2.-1.;float lin=2.*near*far/(far+near-d*(far-near));
float e=0.;for(int k=0;k<4;k++){vec2 of=k==0?vec2(1.5,0.):k==1?vec2(-1.5,0.):k==2?vec2(0.,1.5):vec2(0.,-1.5);e=max(e,(LD(uv+of*px)-lin)/lin);}
c=mix(c,c*vec3(.22,.18,.2),smoothstep(.04,.09,e)*.9);
float coc=clamp((abs(lin-focus)-3.)/range,0.,1.)*dof*.7;float band=smoothstep(.2,.5,abs(uv.y-.47))*(uv.y>.47?1.:.85);coc=max(coc,band*dof);
c=mix(c,texture(tf,uv).rgb,coc);c+=texture(tb,uv).rgb*bloom;
float s=uv.x*.75+uv.y*.66;float sh=pow(.5+.5*sin(s*21.+sin(s*8.+tm*.17)*2.6),6.)*.8+pow(.5+.5*sin(s*7.3-tm*.09),9.)*.6;
c+=vec3(1.,.88,.62)*sh*smoothstep(.15,1.,uv.y)*smoothstep(1.1,.2,uv.x)*rays*.2;
c+=vec3(1.,.92,.7)*rays*.06*smoothstep(.55,0.,length(uv-vec2(.05,1.05)));
c*=vec3(1.06,1.0,.91);float g=dot(c,vec3(.299,.587,.114));c=mix(vec3(g),c,sat);c=(c-.5)*1.07+.5;
c+=vec3(.035,.025,-.03)*smoothstep(.45,1.,g)+vec3(-.015,.0,.035)*(1.-smoothstep(.0,.42,g));
float v=smoothstep(.45,1.05,length((uv-.5)*vec2(1.1,1.)));c*=1.-v*.38;o=vec4(c,1.);}`;
function prog(vs,fs){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 ['a_pos','a_nrm','a_col','a_uv','a_sway','a_emi'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}}
let PW,PWA,PB,PBL,PC;
try{PW=prog(VS,FS);PWA=prog(VS,FSW);PB=prog(FVS,F_BRIGHT);PBL=prog(FVS,F_BLUR);PC=prog(FVS,F_COMP)}catch(e){console.warn(e);return}
// ---------- textures ----------
function tex(src,o){o=o||{};const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 const near=o.near,rep=o.rep!==false;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
const C=(w,h,f)=>cnv(w,h,f);
const TX={white:tex(C(4,4,q=>{q.fillStyle='#fff';q.fillRect(0,0,4,4)}))};
TX.shadow=tex(C(64,64,q=>{const g=q.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}),{rep:false});
// textures en pixel art, dans le style des sprites : contours sombres, 3 tons d'ombrage, filtrage net
const PXP=(q,x,y,c,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w||1,h||1)};
const gv=v=>`rgb(${v},${v},${v})`;
TX.roof=tex(C(32,32,q=>{PXP(q,0,0,gv(70),32,32);for(let r=0;r<4;r++)for(let k=-1;k<4;k++){const x=k*8+(r%2?4:0),y=r*8,v=150+((k*7+r*3)%4)*14;
  PXP(q,x+1,y,gv(v),7,6);PXP(q,x+2,y+6,gv(v),5,1);PXP(q,x+1,y,gv(v+40),7,1);PXP(q,x+1,y+1,gv(v+22),1,4);PXP(q,x+7,y+1,gv(v-35),1,5);PXP(q,x+2,y+5,gv(v-30),5,1);PXP(q,x+3,y+7,gv(60),3,1)}}),{near:1});
TX.plaster=tex(C(64,64,q=>{PXP(q,0,0,'#ece2cc',64,64);for(let i=0;i<160;i++)PXP(q,(i*37)%64,(i*53)%64,(i%3)?'#ddd0b4':'#f6eedc');
  const beam=(x,y,w,h)=>{PXP(q,x,y,'#2a1a10',w,h);PXP(q,x+1,y+1,'#6a4428',w-2,h-2);PXP(q,x+1,y+1,'#8a5a34',w-2,1)};
  beam(0,0,64,5);beam(0,59,64,5);beam(0,0,5,64);beam(31,0,5,64);beam(0,30,64,4);
  for(let k=0;k<26;k++){PXP(q,6+k,29-k,'#2a1a10',3,2);PXP(q,7+k,29-k,'#6a4428',2,1);PXP(q,37+k,5+k,'#2a1a10',3,2);PXP(q,38+k,5+k,'#6a4428',2,1)}
  PXP(q,5,57,'#cfc0a0',26,2);PXP(q,36,57,'#cfc0a0',23,2)}),{near:1});
TX.stone=tex(C(64,64,q=>{PXP(q,0,0,'#2e2a28',64,64);const R=rng(77);let y=0;
  while(y<64){const h=6+((R()*3)|0)*2;let x=-((R()*10)|0);while(x<64){const w=8+((R()*4)|0)*3,v=118+((R()*5)|0)*10,c0=`rgb(${v},${v-6},${v-16})`;
   PXP(q,x+1,y+1,c0,w-1,h-1);PXP(q,x+1,y+1,`rgb(${v+28},${v+22},${v+10})`,w-1,1);PXP(q,x+1,y+2,`rgb(${v+14},${v+8},${v-2})`,1,h-3);PXP(q,x+1,y+h-1,`rgb(${v-34},${v-38},${v-44})`,w-1,1);PXP(q,x+w-1,y+2,`rgb(${v-22},${v-26},${v-32})`,1,h-3);
   if(R()<.2)PXP(q,x+2+((R()*(w-4))|0),y+h-2,'#5a7a3a',2,1);if(R()<.15)PXP(q,x+3,y+3,`rgb(${v-20},${v-24},${v-30})`,2,1);x+=w}y+=h}}),{near:1});
TX.books=tex(C(64,32,q=>{PXP(q,0,0,'#2a1810',64,32);let x=1;const cols=['#8a2a24','#2a4a7a','#3a6a3a','#7a5a2a','#5a2a6a','#a87a2a','#2a5a5a'];
  while(x<63){const w=3+((x*7)%3),h=24+((x*13)%7),c=cols[(x*5)%cols.length];PXP(q,x,32-h,c,w,h);PXP(q,x,32-h,shade(c,.3),1,h);PXP(q,x,32-h+4,'#e8c860',w,1);PXP(q,x,32-h+h-6,'#e8c860',w,1);x+=w+1}}),{near:1});
TX.wood=tex(C(32,32,q=>{for(let x=0;x<32;x+=8){const v=112+((x/8)%3)*12;PXP(q,x,0,`rgb(${v},${v*.64|0},${v*.38|0})`,8,32);PXP(q,x,0,'#2a1810',1,32);PXP(q,x+1,0,`rgb(${v+24},${(v+24)*.64|0},${(v+24)*.38|0})`,1,32);
  for(let k=0;k<4;k++)PXP(q,x+3+(k%3),3+k*8,`rgb(${v-30},${(v-30)*.64|0},${(v-30)*.38|0})`,1,4);PXP(q,x+4,1,'#9aa0a8');PXP(q,x+4,30,'#9aa0a8')}}),{near:1});
TX.door=tex(C(64,64,q=>{PXP(q,0,0,'#2a1810',32,64);for(let x=3;x<29;x+=5){PXP(q,x,8,'#7a4a28',4,54);PXP(q,x,8,'#9a6236',1,54);PXP(q,x+4,8,'#4a2c18',1,54)}
  for(let a=0;a<8;a++)PXP(q,3+a,8-a*.9|0,'#2a1810',26-a*2,1);PXP(q,3,22,'#6a707a',26,2);PXP(q,3,46,'#6a707a',26,2);PXP(q,3,22,'#9aa4b0',26,1);PXP(q,3,46,'#9aa4b0',26,1);PXP(q,22,34,'#e7b84c',2,2);
  PXP(q,32,0,'#2a1810',32,64);PXP(q,35,6,'#4a2c18',26,40);PXP(q,37,8,'#ffcf7a',22,36);PXP(q,37,8,'#ffe7b0',10,16);PXP(q,47,8,'#2a1810',2,36);PXP(q,37,25,'#2a1810',22,2);PXP(q,34,45,'#6a4428',28,4);PXP(q,34,45,'#8a5a34',28,1)}),{near:1,rep:false});
const GT=C(256,128,q=>{const bl=[];for(let i=0;i<30;i++){const x=10+i*3.6+RND()*4,mid=1-Math.abs(x-64)/60,h=30+mid*70+RND()*24;bl.push([x,h])}bl.sort((a,b)=>b[1]-a[1]);
 for(const [x,h] of bl){const b=x+(x-64)*.45+(RND()-.5)*16,w=3+RND()*3,g=q.createLinearGradient(0,128,0,128-h),v=150+RND()*50|0;g.addColorStop(0,`rgb(${v-15},${v-15},${v-15})`);g.addColorStop(.5,`rgb(${v+45},${v+45},${v+45})`);g.addColorStop(1,'rgb(255,255,250)');
  q.fillStyle=g;q.beginPath();q.moveTo(x-w/2,128);q.quadraticCurveTo(x-w*.3+(b-x)*.35,128-h*.55,b,128-h);q.quadraticCurveTo(x+w*.3+(b-x)*.35,128-h*.55,x+w/2,128);q.closePath();q.fill()}
 for(let i=0;i<10;i++){const x=136+RND()*110,h=40+RND()*60;q.strokeStyle='#4a8a3a';q.lineWidth=2;q.beginPath();q.moveTo(x,128);q.lineTo(x+(RND()-.5)*10,128-h);q.stroke();const c=['#f2d24a','#f28fb1','#ffffff','#b58cf0','#ff7a5a'][(RND()*5)|0];q.fillStyle=c;for(let k=0;k<5;k++){q.beginPath();q.arc(x+Math.cos(k*1.26)*5,128-h+Math.sin(k*1.26)*5,4,0,7);q.fill()}q.fillStyle='#ffe08a';q.beginPath();q.arc(x,128-h,3,0,7);q.fill()}});
outline(GT);TX.grass=tex(GT,{rep:false,near:1});
TX.leaf=tex((c=>{outline(c);return c})(C(128,128,q=>{for(let i=0;i<150;i++){const a=RND()*7,r=Math.sqrt(RND())*52,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r*.9,l=150+((64-y)/64*60+RND()*45)|0;
 q.save();q.translate(x,y);q.rotate(RND()*7);q.fillStyle=`rgb(${l},${l},${l})`;q.beginPath();q.ellipse(0,0,4.5+RND()*3,2.2+RND()*1.4,0,0,7);q.fill();q.fillStyle='rgba(255,255,255,.35)';q.fillRect(-2,-1,4,1);q.restore()}})),{rep:false,near:1});
// ---------- géométrie ----------
class MB{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.s=[];this.e=[]}
 v(p,n,c,u,s,e){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2]);this.u.push(u[0],u[1]);this.s.push(s||0);this.e.push(e||0)}
 tri(a,b,c,col,ua,ub,uc,o){o=o||{};const n=o.n||nrm(a,b,c);const ca=o.ca||col,cb=o.cb||col,cc=o.cc||col;this.v(a,o.na||n,ca,ua||[0,0],o.sa,o.e);this.v(b,o.nb||n,cb,ub||[1,0],o.sb,o.e);this.v(c,o.nc||n,cc,uc||[1,1],o.sc,o.e)}
 quad(a,b,c,d,col,o){o=o||{};const uv=o.uv||[[0,0],[1,0],[1,1],[0,1]];const n=o.n||nrm(a,b,c);const cs=o.cs||[col,col,col,col],ss=o.ss||[0,0,0,0];
  this.v(a,n,cs[0],uv[0],ss[0],o.e);this.v(b,n,cs[1],uv[1],ss[1],o.e);this.v(c,n,cs[2],uv[2],ss[2],o.e);this.v(a,n,cs[0],uv[0],ss[0],o.e);this.v(c,n,cs[2],uv[2],ss[2],o.e);this.v(d,n,cs[3],uv[3],ss[3],o.e)}
 box(x0,y0,z0,x1,y1,z1,col,o){o=o||{};const r=o.rep||1,top=o.top||col,sd=o.side||col,e=o.e||0,skip=o.skip||'';
  const W=(x1-x0)*r,H=(y1-y0)*r,Dp=(z1-z0)*r;const dk=sc3(sd,.78);
  if(!skip.includes('f'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],sd,{uv:[[0,H],[W,H],[W,0],[0,0]],n:[0,0,1],e});
  if(!skip.includes('b'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],dk,{uv:[[0,H],[W,H],[W,0],[0,0]],n:[0,0,-1],e});
  if(!skip.includes('l'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],sc3(sd,.85),{uv:[[0,H],[Dp,H],[Dp,0],[0,0]],n:[-1,0,0],e});
  if(!skip.includes('r'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],sc3(sd,.92),{uv:[[0,H],[Dp,H],[Dp,0],[0,0]],n:[1,0,0],e});
  if(!skip.includes('t'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],top,{uv:[[0,Dp],[W,Dp],[W,0],[0,0]],n:[0,1,0],e})}
 blob(cx,cy,cz,rx,ry,rz,col,o){o=o||{};const jit=o.jit==null?.18:o.jit,top=o.top||sc3(col,1.25),bot=o.bot||sc3(col,.55),rnd=o.rnd||RND,e=o.e||0;
  const T=ICO,cache=new Map();const P=i=>{if(cache.has(i))return cache.get(i);const v=T.v[i];const k=1+(rnd()-.5)*jit*2;const r=[v[0]*rx*k,v[1]*ry*k,v[2]*rz*k];const yy=(v[1]+1)/2;const c=lerp3(bot,top,yy);const n=[v[0]/rx,v[1]/ry,v[2]/rz];const l=Math.hypot(...n);const res={p:[cx+r[0],cy+r[1],cz+r[2]],n:[n[0]/l,n[1]/l,n[2]/l],c:lerp3(c,sc3(c,.85+rnd()*.3),.5)};cache.set(i,res);return res};
  for(const [a,b,c] of T.f){const A=P(a),B=P(b),Cc=P(c);if(o.half&&A.p[1]<cy-ry*.1&&B.p[1]<cy-ry*.1&&Cc.p[1]<cy-ry*.1)continue;this.v(A.p,A.n,A.c,[0,0],0,e);this.v(B.p,B.n,B.c,[0,0],0,e);this.v(Cc.p,Cc.n,Cc.c,[0,0],0,e)}}
 cyl(x,z,y0,y1,r0,r1,seg,col,o){o=o||{};const top=o.top,c0=o.c0||sc3(col,.75),e=o.e||0;
  for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;const p=(a,r,y)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];const nn=a=>[Math.cos(a),(r0-r1)/(y1-y0)*.5,Math.sin(a)];
   const u0=i/seg*(o.rep||1),u1=(i+1)/seg*(o.rep||1),vh=(y1-y0)*(o.repv||1);
   this.v(p(a0,r0,y0),nn(a0),c0,[u0,vh],0,e);this.v(p(a1,r0,y0),nn(a1),c0,[u1,vh],0,e);this.v(p(a1,r1,y1),nn(a1),col,[u1,0],0,e);
   this.v(p(a0,r0,y0),nn(a0),c0,[u0,vh],0,e);this.v(p(a1,r1,y1),nn(a1),col,[u1,0],0,e);this.v(p(a0,r1,y1),nn(a0),col,[u0,0],0,e);
   if(top&&r1>0)this.v([x,y1,z],[0,1,0],top,[.5,.5],0,e),this.v(p(a1,r1,y1),[0,1,0],top,[0,0],0,e),this.v(p(a0,r1,y1),[0,1,0],top,[0,0],0,e)}}
 cylAB(a,b,r0,r1,seg,col){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d),k=[d[0]/L,d[1]/L,d[2]/L];let t=Math.abs(k[1])<.9?[0,1,0]:[1,0,0];
  let u=[k[1]*t[2]-k[2]*t[1],k[2]*t[0]-k[0]*t[2],k[0]*t[1]-k[1]*t[0]];const ul=Math.hypot(...u);u=u.map(x=>x/ul);const w=[k[1]*u[2]-k[2]*u[1],k[2]*u[0]-k[0]*u[2],k[0]*u[1]-k[1]*u[0]];
  for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;const P=(c,ang,r)=>[c[0]+(u[0]*Math.cos(ang)+w[0]*Math.sin(ang))*r,c[1]+(u[1]*Math.cos(ang)+w[1]*Math.sin(ang))*r,c[2]+(u[2]*Math.cos(ang)+w[2]*Math.sin(ang))*r];
   const N=ang=>[u[0]*Math.cos(ang)+w[0]*Math.sin(ang),u[1]*Math.cos(ang)+w[1]*Math.sin(ang),u[2]*Math.cos(ang)+w[2]*Math.sin(ang)];
   this.v(P(a,a0,r0),N(a0),sc3(col,.8),[0,0]);this.v(P(a,a1,r0),N(a1),sc3(col,.8),[0,0]);this.v(P(b,a1,r1),N(a1),col,[0,0]);this.v(P(a,a0,r0),N(a0),sc3(col,.8),[0,0]);this.v(P(b,a1,r1),N(a1),col,[0,0]);this.v(P(b,a0,r1),N(a0),col,[0,0])}}
 leaf(x,y,z,s,ang,col,n,sway){const ca=Math.cos(ang),sa=Math.sin(ang),U=UPV,Rr=[ca,sa*U[1]*0,0];const rx=[ca*s/2,0,0],ux=[0,0,0];
  const P=(a,b)=>{const px=a*ca-b*sa,py=a*sa+b*ca;return[x+px*s/2,y+U[1]*py*s/2,z+U[2]*py*s/2]};
  this.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),col,{uv:[[0,1],[1,1],[1,0],[0,0]],n,ss:[sway,sway,sway,sway]})}
 tuft(x,z,w,h,ang,col,uv,sway){const U=UPV,ca=Math.cos(ang)*w/2,sa=Math.sin(ang)*w/2*.4;
  this.quad([x-ca,0,z-sa],[x+ca,0,z+sa],[x+ca,U[1]*h,z+sa+U[2]*h],[x-ca,U[1]*h,z-sa+U[2]*h],col,{uv:[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],n:[0,1,0],ss:[0,0,sway,sway],cs:[sc3(col,.72),sc3(col,.72),col,col]})}
 card(x,z,w,h,ang,col,uv,sway){for(let k=0;k<2;k++){const a=ang+k*Math.PI/2,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;
  this.quad([x-dx,0,z-dz],[x+dx,0,z+dz],[x+dx,h,z+dz],[x-dx,h,z-dz],col,{uv:[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],n:[0,1,0],ss:[0,0,sway,sway],cs:[sc3(col,.55),sc3(col,.55),col,col]})}}
 up(){if(!this.p.length)return null;const vao=gl.createVertexArray();gl.bindVertexArray(vao);const bufs=[];
  [[this.p,3],[this.n,3],[this.c,3],[this.u,2],[this.s,1],[this.e,1]].forEach(([a,s],i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,0,0);bufs.push(b)});
  gl.bindVertexArray(null);return{vao,n:this.p.length/3,bufs}}}
function nrm(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l]}
const ICO=(()=>{const t=(1+Math.sqrt(5))/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(x=>x/l)});
 let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 const mid={};const m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(mid[k]!=null)return mid[k];const p=[(v[a][0]+v[b][0])/2,(v[a][1]+v[b][1])/2,(v[a][2]+v[b][2])/2];const l=Math.hypot(...p);v.push(p.map(x=>x/l));return mid[k]=v.length-1};
 const nf=[];for(const [a,b,c] of f){const ab=m(a,b),bc=m(b,c),ca=m(c,a);nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}return{v,f:nf}})();
// ---------- peinture du sol ----------
const GP=32;
function kindAt(L,x,y){if(x<0||y<0||x>=L.W||y>=L.H)return'void';const t=L.map[y*L.W+x];
 if(L.kind==='hub')return({0:'grass',1:'flowers',10:'tall',2:'grass',8:'grass',12:'grass',4:'cobble',11:'cobble',6:'dirt',7:'grass',9:'water',3:'water',5:'grass',13:'void',14:'cobble',15:'cobble'})[t]||'grass';
 if(L.kind==='dungeon'||L.kind==='boss')return t===4?'dwall':'floor';
 if(L.kind==='library')return t===4?'dwall':L.inside==='forge'?'ffloor':t===6?'carpet':'wood';
 const B=L.B,g0={flowers:'grass',reeds:'swamp',ripples:'sand',snow:'snow',none:'cobble',cracks:'ash',shells:'sand',marble:'marble',runes:'dark'}[B.det]||'grass';
 if(L.kind==='town')return t===2||t===6||t===15?'cobble':t===4?'cobble':g0;
 switch(t){case 0:case 5:return g0;case 1:return g0==='grass'?'flowers':g0;case 2:return B.pa.k==='cobble'?'cobble':'path';case 6:case 8:return'cobble';case 7:return'cobble';
  case 3:return({water:'water',quicksand:'qsand',ice:'ice',bog:'bog',lava:'lava',shallow:'shallow',void:'void',abyss:'void'})[B.hz.t];
  case 4:return({foliage:'forest',rock:'rockg',wall:'cobble',deep:'water',hedge:'grass',void:'void'})[B.edge.k]}return g0}
function baseCol(k,L){const B=L.B,bi=L.kind==='hub'?0:Math.min(9,((L.f||1)-1)/10|0);
 switch(k){case'grass':case'flowers':case'tall':return B?B.gr[1]:'#5aa83a';case'forest':return B?shade(B.gr[0],-.35):'#2a5a22';case'swamp':return'#56683a';case'snow':return'#d6e0ec';case'sand':return B?B.gr[0]:'#e0c080';case'ash':return'#4a3c38';case'dark':return'#2e2838';
  case'marble':return'#ece6da';case'cobble':return'#a89a80';case'path':return shade(B?B.pa.c[0]:'#c09050',-.14);case'dirt':return'#b88a50';case'rockg':return B?B.edge.c[1]:'#6a6050';case'water':case'shallow':return'#2a4a5a';case'bog':return'#34402a';case'lava':return'#3a1a10';case'ice':return'#bcdcf0';case'qsand':return'#b89a5e';
  case'wood':return'#8a5a34';case'ffloor':return'#4a3e32';case'carpet':return'#8a2a24';case'floor':return dunCol(L.f||1)[1];case'dwall':return shade(dunCol(L.f||1)[1],-.5);default:return'#000'}}
function paintGround(L){
 const W=L.W,H=L.H,c=cnv(W*GP,H*GP),q=c.getContext('2d');const R=rng(L.W*131+(L.f||0)*7+L.H);
 const K=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)K.push(kindAt(L,x,y));const ka=(x,y)=>(x<0||y<0||x>=W||y>=H)?'void':K[y*W+x];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y);if(k==='void')continue;q.fillStyle=shade(baseCol(k,L),(hh(x,y)-.5)*.12);q.fillRect(x*GP,y*GP,GP,GP)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y);if(k==='void')continue;const g=q.createRadialGradient(x*GP+16,y*GP+16,2,x*GP+16,y*GP+16,26);const col=baseCol(k,L);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');q.fillStyle=g;q.fillRect(x*GP-12,y*GP-12,56,56)}
 const hexA=(h,a)=>{const n=parseInt(h.slice(1,7),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
 for(let i=0;i<W*H*.7;i++){const fx=R()*W,fy=R()*H,k=ka(fx|0,fy|0);if(!['grass','flowers','tall','forest','swamp','snow','sand'].includes(k))continue;const col=shade(baseCol(k,L),R()<.5?.14:-.26),r=GP*(.8+R()*2.4),g2=q.createRadialGradient(fx*GP,fy*GP,0,fx*GP,fy*GP,r);g2.addColorStop(0,hexA(col,.5));g2.addColorStop(1,hexA(col,0));q.fillStyle=g2;q.fillRect(fx*GP-r,fy*GP-r,r*2,r*2)}
 // pavés naturels : pierres irrégulières posées dans la terre, contour sombre, mousse et herbe sur les bords
 const cob=(x,y,cols,o)=>{o=o||{};const px=x*GP,py=y*GP,dirt=o.dirt||['#7a6a52','#6e5f48','#86765c'];
  for(let j=0;j<GP;j+=2)for(let i=0;i<GP;i+=2){q.fillStyle=dirt[(R()*dirt.length)|0];q.fillRect(px+i,py+j,2,2)}
  const n=o.n||5+(R()*3|0);for(let k=0;k<n;k++){const cx0=px+3+R()*(GP-6),cy0=py+3+R()*(GP-6),r=(o.big?7:4.5)+R()*(o.big?4:3.5),base=cols[(R()*cols.length)|0],pts=[];
   for(let a=0;a<8;a++){const an=a/8*Math.PI*2+R()*.4,rr=r*(.78+R()*.3);pts.push([cx0+Math.cos(an)*rr,cy0+Math.sin(an)*rr*.82])}
   const path=(dx,dy)=>{q.beginPath();pts.forEach(([a,b],i)=>i?q.lineTo(a+dx,b+dy):q.moveTo(a+dx,b+dy));q.closePath()};
   q.fillStyle='rgba(30,22,14,.55)';path(.8,1.4);q.fill();q.fillStyle=shade(base,-.32);path(0,0);q.fill();q.fillStyle=base;path(-.6,-.7);q.fill();
   q.fillStyle=shade(base,.25);q.fillRect(cx0-r*.45,cy0-r*.5,r*.5,1.2);q.fillRect(cx0-r*.55,cy0-r*.35,1.2,r*.3);
   if(o.soot&&R()<.5){q.fillStyle='rgba(20,14,10,.35)';q.fillRect(cx0-1,cy0,3,2)}
   if(!o.soot&&R()<.2){q.fillStyle='rgba(96,140,64,.8)';q.fillRect(cx0+r*.5,cy0+r*.3,2,1);q.fillRect(cx0+r*.6,cy0+r*.2,1,1)}}
  if(o.soot){for(let k=0;k<4;k++){q.fillStyle=R()<.3&&o.soot===1?'#ff8a3a':'#2a1e16';q.fillRect(px+R()*GP,py+R()*GP,1.5,1.5)}}
  if(!o.soot)[[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy])=>{const kk=ka(x+dx,y+dy);if(kk!=='grass'&&kk!=='flowers'&&kk!=='tall')return;
   for(let k=0;k<9;k++){const bx=dx?px+(dx>0?GP-1-R()*4:R()*4):px+R()*GP,by=dy?py+(dy>0?GP-R()*4:1+R()*4):py+R()*GP;q.strokeStyle=shade('#5aa040',(R()-.5)*.4);q.lineWidth=1.2;q.beginPath();q.moveTo(bx,by);q.lineTo(bx+(R()-.5)*2,by-2-R()*3);q.stroke()}})};
 const flag=(x,y,cols,big)=>{const n=big?1:2;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const s=GP/n,cx0=x*GP+i*s+s/2+(R()-.5)*3,cy0=y*GP+j*s+s/2+(R()-.5)*3,rx=s*.44,ry=s*.4;q.fillStyle='rgba(0,0,0,.35)';q.beginPath();q.ellipse(cx0,cy0+1,rx+1,ry+1,0,0,7);q.fill();
  q.fillStyle=cols[(R()*cols.length)|0];q.beginPath();for(let a=0;a<6;a++){const an=a/6*Math.PI*2+R()*.3,rr=1-R()*.15;q.lineTo(cx0+Math.cos(an)*rx*rr,cy0+Math.sin(an)*ry*rr)}q.fill();q.fillStyle='rgba(255,255,255,.22)';q.beginPath();q.ellipse(cx0-rx*.2,cy0-ry*.35,rx*.6,ry*.25,0,0,7);q.fill()}};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y),px=x*GP,py=y*GP,col=baseCol(k,L);
  switch(k){
  case'grass':case'flowers':case'tall':case'forest':case'swamp':for(let i=0;i<22;i++){const bx=px+R()*GP,by=py+R()*GP;q.strokeStyle=shade(col,(R()-.5)*.45);q.lineWidth=1.5;q.beginPath();q.moveTo(bx,by);q.lineTo(bx+(R()-.5)*3,by-3-R()*4);q.stroke()}
   if(k==='flowers')for(let i=0;i<5;i++){q.fillStyle=['#f6e27a','#f28fb1','#ffffff','#c49af2'][(R()*4)|0];q.beginPath();q.arc(px+R()*GP,py+R()*GP,1.6,0,7);q.fill()}break;
  case'cobble':cob(x,y,['#b8ac90','#a89c80','#c4b89c','#9a8e76','#b0a48a','#a0a098']);break;
  case'ffloor':cob(x,y,['#7a7064','#6a6258','#857a6c','#5e564c'],{dirt:['#3e342a','#463a2e','#38302a'],n:3+(R()*2|0),big:1,soot:1});break;
  case'marble':q.fillStyle='rgba(0,0,0,.1)';q.fillRect(px,py,GP,1);q.fillRect(px,py,1,GP);q.strokeStyle='rgba(150,140,130,.25)';q.beginPath();q.moveTo(px+R()*GP,py);q.quadraticCurveTo(px+R()*GP,py+16,px+R()*GP,py+GP);q.stroke();break;
  case'floor':{const d=dunCol(L.f||1);cob(x,y,[shade(d[1],.08),d[1],shade(d[2],-.05),shade(d[1],-.12)],{dirt:[shade(d[0],-.35),shade(d[0],-.45),shade(d[0],-.3)],n:6+(R()*3|0),soot:2});if(R()<.18){q.fillStyle='rgba(60,90,50,.35)';q.fillRect(x*GP+R()*GP,y*GP+R()*GP,3,2)}if(R()<.12){q.fillStyle='rgba(20,30,40,.25)';q.beginPath();q.ellipse(x*GP+16,y*GP+16,9,5,0,0,7);q.fill()}break}
  case'wood':{for(let k=0;k<4;k++){const v=(R()*20|0);q.fillStyle=`rgb(${128+v},${84+v*.6|0},${48+v*.3|0})`;q.fillRect(px,py+k*8,GP,8);q.fillStyle='#3a2414';q.fillRect(px,py+k*8+7,GP,1);q.fillRect(px+((k*11+y*7)%GP),py+k*8,1,8)}break}
  case'carpet':{q.fillStyle='#8a2a24';q.fillRect(px,py,GP,GP);q.fillStyle='#c8a040';if(x===7)q.fillRect(px+3,py,2,GP);else q.fillRect(px+GP-5,py,2,GP);q.fillStyle='rgba(255,220,160,.12)';for(let k=0;k<6;k++)q.fillRect(px+R()*GP,py+R()*GP,2,2);break}
  case'path':case'dirt':case'qsand':for(let i=0;i<10;i++){q.fillStyle=shade(col,(R()-.5)*.3);q.beginPath();q.ellipse(px+R()*GP,py+R()*GP,1+R()*2,1+R()*1.4,0,0,7);q.fill()}break;
  case'sand':q.strokeStyle=shade(col,-.12);q.lineWidth=1;for(let i=0;i<3;i++){q.beginPath();const yy=py+5+i*10+R()*3;q.moveTo(px,yy);q.quadraticCurveTo(px+16,yy-3,px+GP,yy);q.stroke()}break;
  case'snow':for(let i=0;i<4;i++){q.fillStyle='rgba(150,180,220,.18)';q.beginPath();q.ellipse(px+R()*GP,py+R()*GP,4+R()*6,2+R()*3,0,0,7);q.fill()}break;
  case'ash':case'dark':case'rockg':for(let i=0;i<8;i++){q.fillStyle=shade(col,(R()-.5)*.35);q.fillRect(px+R()*GP,py+R()*GP,2+R()*3,2)}if(k==='ash'&&R()<.3){q.strokeStyle='rgba(255,110,40,.6)';q.beginPath();q.moveTo(px+4,py+R()*GP);q.lineTo(px+16,py+16);q.lineTo(px+28,py+R()*GP);q.stroke()}break}}
 // bordures de terre autour des chemins
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y);if(k!=='grass'&&k!=='flowers'&&k!=='tall')continue;
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const n=ka(x+dx,y+dy);if(n==='cobble'||n==='path'||n==='dirt'){for(let i=0;i<5;i++){const ex=x*GP+16+dx*14+(dy?(R()-.5)*30:0),ey=y*GP+16+dy*14+(dx?(R()-.5)*30:0);q.fillStyle='rgba(120,92,56,.32)';q.beginPath();q.ellipse(ex,ey,3+R()*4,2+R()*2.4,0,0,7);q.fill()}}})}
 // ombres portées et halos lumineux
 const sh=(x,y,rx,ry,a)=>{const g=q.createRadialGradient(x,y,1,x,y,rx);g.addColorStop(0,`rgba(0,10,0,${a})`);g.addColorStop(1,'rgba(0,10,0,0)');q.save();q.translate(x,y);q.scale(1,ry/rx);q.translate(-x,-y);q.fillStyle=g;q.fillRect(x-rx,y-rx,rx*2,rx*2);q.restore()};
 for(const o of L.objs){const x=o.x/T*GP,y=o.y/T*GP;if(TREEN[o.n])sh(x+10,y-6,30,20,.45);else if(o.n&&!SMALL[o.n])sh(x+4,y-2,14,9,.35);if(o.li){const g=q.createRadialGradient(x,y-4,1,x,y-4,46);g.addColorStop(0,'rgba(255,200,120,.32)');g.addColorStop(1,'rgba(255,200,120,0)');q.fillStyle=g;q.fillRect(x-46,y-50,92,92)}}
 (L.houses||[]).forEach(([X,Y,w,h])=>{q.fillStyle='rgba(0,10,0,.3)';q.fillRect((X+.3)*GP,(Y+h-.3)*GP,w*GP,10)});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y);if(k==='void'){q.clearRect(x*GP,y*GP,GP,GP)}}
 try{const id=q.getImageData(0,0,c.width,c.height),d=id.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const dz=((i>>2)%2+((i>>2)/c.width|0)%2)*3;for(let k=0;k<3;k++)d[i+k]=Math.min(255,Math.round((d[i+k]+dz)/14)*14)}q.putImageData(id,0,0)}catch(_){}
 return c}
// ---------- construction de la scène ----------
const TREEN={tree:['#2f7d3a','#4aa547'],tree2:['#3a8a34','#5cb848','#f2c0d8'],treeD:['#2c4224','#3e5a30'],treeS:['#3a7a34','#5aa04a','#e88ab0'],pine:1,palm:1,dead:1,deadC:1,deadS:1};
const SMALL={mush:1,skull:1,reed:1,weed:1,coral:1,coral2:1,board:1};
const MESH=[];
function clearScene(){for(const m of MESH){m.bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(m.vao)}MESH.length=0;if(G3.gt){gl.deleteTexture(G3.gt);G3.gt=null}if(G3.bt){gl.deleteTexture(G3.bt);G3.bt=null}}
// ===== arbres et buissons en pixel art (même patte que les sprites) =====
const PT=(()=>{const CW=56,CH=76,SC=2,KINDS=[['tree','#2f7d3a','#5aac48'],['tree2','#3a8a34','#66c04e','#f2c0d8'],['treeD','#2c4a26','#467036'],['treeS','#3a7a34','#62a84e','#ee90b4'],['pine','#24563e','#3e7e52'],['pineS','#24563e','#3e7e52','snow'],['bush','#2f7d32','#62b04a'],['bushF','#2f7d32','#62b04a','#f6d84a'],['rock','#4d4540','#a49a8f','#7f756c'],['rockD','#7a4a24','#d8a868','#b07a44'],['rockS','#5a6d82','#c4d4e4','#8ea2b8'],['rockV','#141010','#5a4642','#3a2c2a'],['rockR','#4a6a60','#a8c0b4','#7a9a90'],['cactus','#2f6a2e','#6ab85a'],['palm','#2f7a34','#6ac050'],['dead','#5a4a3a','#8a7460']];
 const V=3,cv=document.createElement('canvas');cv.width=CW*V*SC;cv.height=CH*KINDS.length*SC;const Q=cv.getContext('2d');
 const rgb=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16,n>>8&255,n&255]},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dk=(c,k)=>c.map(v=>v*k),lt=(c,k)=>c.map(v=>v+(255-v)*k);
 const B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
 KINDS.forEach(([kind,c1h,c2h,ex],ki)=>{for(let vi=0;vi<V;vi++){let seed=ki*97+vi*31+7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const W=CW,H=CH,px=new Array(W*H).fill(null);const set=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)px[y*W+x]=c};
  const c1=rgb(c1h),c2=rgb(c2h),band=[dk(c1,.55),c1,mix(c1,c2,.55),c2,lt(c2,.28)],bark=[[58,36,22],[92,60,36],[122,84,50],[150,108,66]];
  const bush=kind.startsWith('bush'),pine=kind.startsWith('pine'),rock=kind.startsWith('rock'),cac=kind==='cactus',palm=kind==='palm',dead=kind==='dead';
  if(rock){const m=rgb(ex);band.splice(0,5,dk(c1,.7),c1,m,c2,lt(c2,.25))}
  const sp=rock||cac||palm||dead;
  if(rock){const n=3+vi;for(let i=0;i<n;i++){const bx=W/2+(R()-.5)*22,br=8+R()*7,by=H-2-br*.75;for(let y=-br;y<=br*.75;y++)for(let x=-br*1.15;x<=br*1.15;x++){if((x/1.15)**2+y*y>br*br)continue;const X=(bx+x)|0,Y=(by+y)|0;const l=(-x*.5-y*.85)/br*.5+.45,b=(B4[Y&3][X&3]/16-.5)*.25;const old=px[Y*W+X];set(X,Y,{f:1,t:Math.max(old&&old.f?old.t:-9,l+b)})}}
   for(let k=0;k<4;k++){let x=W/2+(R()-.5)*20,y=H-6-R()*10;for(let j=0;j<5;j++){const p=px[(y|0)*W+(x|0)];if(p&&p.f)p.t=0;x+=R()-.5;y+=.8}}}
  if(cac){const col=(x0,y0,y1,r)=>{for(let y=y0;y<y1;y++)for(let x=-r;x<=r;x++){const t=.55-x/r*.35+((x+r)%3===0?-.18:0);set(x0+x,y,{f:1,t})}for(let x=-r+1;x<r;x++)set(x0+x,y0-1,{f:1,t:.75})};
   col(W/2,H-50+vi*4,H-1,4);const ay=H-34+vi*3;col(W/2-11,ay-12,ay+2,3);for(let x=W/2-11;x<W/2;x++)for(let y=ay-1;y<ay+3;y++)set(x,y,{f:1,t:.5});col(W/2+11,ay-6-vi*2,ay+6,3);for(let x=W/2;x<W/2+11;x++)for(let y=ay+3;y<ay+7;y++)set(x,y,{f:1,t:.5});
   for(let i=0;i<5;i++){const yy=H-48+vi*4+R()*10|0,xx=W/2+(R()-.5)*6|0;px[yy*W+xx]&&(px[yy*W+xx].t=1)}}
  if(palm||dead){let x=W/2,y=H-1,lean=(vi-1)*.25+(palm?.18:0);const seg=palm?44:30;for(let i=0;i<seg;i++){const w=palm?3:Math.max(2,4-i/10);for(let k=-w/2;k<w/2;k++)set(x+k,y,palm&&i%4===0?bark[0]:bark[k<-w/4?1:k<w/4?2:1]);x+=lean*(palm?1:.4)*(i/seg+.3);y-=1}
   if(dead){for(let b=0;b<5;b++){let bx=W/2+lean*8*(1-b/5),by=H-8-b*5,d=b%2?1:-1;for(let k=0;k<8+b;k++){bx+=d*.9;by-=.5+R()*.4;set(bx,by,bark[1]);if(k%3===0)set(bx,by-1,bark[2])}}}
   if(palm){const cx=x,cy=y;for(let f=0;f<7;f++){const a=-Math.PI/2+(f-3)*.5+(R()-.5)*.2;let fx=cx,fy=cy;for(let k=0;k<20;k++){fx+=Math.cos(a)*1.1;fy+=Math.sin(a)*1.1+k*.06;const t=.3+.5*(1-k/20);set(fx,fy,{f:1,t:t+.2});set(fx,fy+1,{f:1,t});if(k%2)set(fx+Math.sin(a),fy+1.5,{f:1,t:t-.15})}}
    for(let k=0;k<3;k++)set(cx-2+k*2,cy+2,bark[0])}}
  // tronc
  if(!bush&&!sp){const tw=pine?3:4+(vi%2),tx=W/2,top=pine?H-30:H-30;for(let y=top;y<H-1;y++){const fl=y>H-5?(y-(H-5))*.8:0;for(let x=-tw/2-fl;x<tw/2+fl;x++){const t=(x+tw/2+fl)/(tw+2*fl);set(tx+x,y,bark[t<.2?0:t<.45?1:t<.8?2:1])}}
   if(!pine){for(let b=0;b<2;b++){const dir=b?1:-1;let x=tx,y=H-22-b*4;for(let k=0;k<7;k++){x+=dir*.9;y-=.6;set(x,y,bark[1]);set(x,y+1,bark[0])}}}}
  // feuillage : amas de boules ou étages de sapin
  const inF=(x,y)=>px[y*W+x]&&px[y*W+x].f;
  const blobs=[];
  if(sp){}else if(pine){const lv=4+(vi%2);for(let i=0;i<lv;i++){const yb=H-14-i*(46/lv),w=(lv-i)*5.2+4,h=46/lv+5;for(let y=0;y<h;y++){const hw=w*(y/h)+(R()-.5)*1.4;for(let x=-hw;x<=hw;x++){const X=W/2+x,Y=yb-h+y;const nx=x/(w+1),ny=y/h;const l=.55-nx*.55+ny*.15*-1+.25;const b=(B4[(Y|0)&3][(X|0)&3]/16-.5)*.35;let t=l+b+(R()-.5)*.1;set(X,Y,{f:1,t})}}}}
  else{const n=bush?4:7+(vi%3),cy=bush?H-12:H-44,sx=bush?18:20,sy=bush?6:16;for(let i=0;i<n;i++){const a=R()*6.28,r=R();blobs.push([W/2+Math.cos(a)*sx*r,cy+Math.sin(a)*sy*r*.8+(bush?0:-4*(1-r)),(bush?7:9)+R()*(bush?4:6)])}
   if(!bush)blobs.push([W/2,cy-6,12+vi]);
   for(const [bx,by,br] of blobs)for(let y=-br;y<=br;y++)for(let x=-br;x<=br;x++){if(x*x+y*y>br*br)continue;const X=(bx+x)|0,Y=(by+y)|0;
    const l=(-x*.55-y*.75)/br*.5+.5+(by<(bush?H-12:H-44)?.12:-.05),b=(B4[Y&3][X&3]/16-.5)*.3;const old=px[Y*W+X];const t=Math.max(old&&old.f?old.t:-9,l+b+(R()-.5)*.08);set(X,Y,{f:1,t})}}
  // petites touffes de feuilles sur le bord
  if(!sp)for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=px[y*W+x];if(!p||!p.f)continue;if(!px[(y-1)*W+x]&&R()<.25)set(x,y-1,{f:1,t:p.t+.15})}
  // couleur, fleurs, neige
  const img=Q.createImageData(W,H);const put=(x,y,c)=>{const i=(y*W+x)*4;img.data[i]=c[0];img.data[i+1]=c[1];img.data[i+2]=c[2];img.data[i+3]=255};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=px[y*W+x];if(!p)continue;if(!p.f){put(x,y,p);continue}
   const t=p.t;let c=band[t<.22?0:t<.45?1:t<.68?2:t<.86?3:4];if(ex==='snow'&&t>.6)c=t>.8?[244,248,255]:[208,224,240];put(x,y,c)}
  if(ex&&ex!=='snow'&&!rock){const fc=rgb(ex);for(let i=0;i<(bush?6:14);i++){for(let tr=0;tr<30;tr++){const x=(R()*W)|0,y=(R()*H)|0;const p=px[y*W+x];if(p&&p.f&&p.t>.35){put(x,y,fc);if(x+1<W&&px[y*W+x+1])put(x+1,y,lt(fc,.4));break}}}}
  // contour sombre (comme les sprites)
  const oc=dk(c1,.3).map(v=>v|0),ob=[34,22,14];const has=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&px[y*W+x];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(px[y*W+x])continue;const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>has(x+a,y+b)).find(Boolean);if(n)put(x,y,n.f?oc:ob)}
  const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').putImageData(img,0,0);
  Q.imageSmoothingEnabled=false;Q.drawImage(tmp,vi*CW*SC,ki*CH*SC,CW*SC,CH*SC)}});
 const idx={};KINDS.forEach(([k],i)=>idx[k]=i);
 return{cv,uv:(kind,v)=>{const i=idx[kind]!=null?idx[kind]:0,u0=(v%V)*CW*SC/cv.width,u1=u0+CW*SC/cv.width,v0=i*CH*SC/cv.height,v1=v0+CH*SC/cv.height;return[u0,v0,u1,v1]},has:k=>idx[k]!=null}})();
TX.ptree=tex(PT.cv,{rep:false,near:1});
// arbre ou buisson en carte face caméra
function ptree(mb,x,z0,kind,s,R){const [z,U]=houseFix(x,z0),uv=PT.uv(kind,(R()*3)|0),bush=kind.startsWith('bush')||kind.startsWith('rock'),h=(kind.startsWith('rock')?1.5:bush?(kind.startsWith('bush')?1.9:1.05):kind==='cactus'?2:kind==='dead'?2.8:3.4)*s,w=h*56/76,sw=bush?.01:.03;
 mb.quad([x-w/2,0,z],[x+w/2,0,z],[x+w/2,U[1]*h,z+U[2]*h],[x-w/2,U[1]*h,z+U[2]*h],[1,1,1],{uv:[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],n:[0,.55,.83],ss:[0,0,sw,sw]})}
// ===== objets du décor en pixel art (lampadaire, tonneau, enclume, forge, brasero…) =====
const PP=(()=>{const CW=64,CH=80,SC=2,KEYS=['lamp','barrel','anvil','furnace','brazier','tomb','coal','wtub','torch','crystal','crystalR','crystalP'];
 const cv=document.createElement('canvas');cv.width=CW*6*SC;cv.height=CH*2*SC;const Q=cv.getContext('2d');
 KEYS.forEach((key,ki)=>{const px=new Array(CW*CH).fill(null);let seed=ki*131+17;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<CW&&y<CH)px[y*CW+x]=c};
  const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i,y+j,typeof c==='function'?c(i,j):c)};
  const ell=(cx,cy,rx,ry,c)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if((i/rx)**2+(j/ry)**2<=1)P(cx+i,cy+j,typeof c==='function'?c(i,j):c)};
  const B=79,M=32;
  if(key==='lamp'){rect(M-4,B-3,9,3,'#2a2a32');rect(M-3,B-5,7,2,'#3a3a44');rect(M-1,B-58,3,54,(i)=>i===0?'#4a4a56':i===1?'#2e2e36':'#22222a');
   for(let i=0;i<4;i++)P(M-1+i,B-46+i*12,'#5a5a66');rect(M+2,B-58,10,2,'#2e2e36');P(M+11,B-56,'#2e2e36');
   rect(M+6,B-56,9,2,'#2a2a32');rect(M+5,B-54,11,1,'#3a3a44');rect(M+6,B-53,9,11,(i,j)=>i===0||i===8||j===10?'#2a2a32':i===4?'#3a3a44':j<3?'#fff4c0':'#ffd070');rect(M+7,B-42,7,2,'#2a2a32');P(M+10,B-40,'#2a2a32')}
  if(key==='barrel'){for(let j=0;j<20;j++){const w=Math.round(8+Math.sin(j/19*Math.PI)*2);for(let i=-w;i<=w;i++){const st=((i+w)%4===0);let c=st?'#5a3418':i<-w*.4?'#8a5428':i<w*.3?'#a8683a':'#6e4020';if(j===4||j===5||j===14||j===15)c=i<0?'#6a6a74':'#4a4a54';P(M+i,B-j,c)}}
   ell(M,B-20,8,2,(i,j)=>j<0?'#c08050':'#8a5428');for(let i=-6;i<=6;i+=3)P(M+i,B-20,'#6a3e1e')}
  if(key==='anvil'){rect(M-6,B-3,13,3,'#2e2e36');rect(M-4,B-6,9,3,'#3a3a44');rect(M-3,B-11,7,5,'#2a2a32');rect(M-10,B-15,19,4,(i,j)=>j===0?'#9a9aa8':'#4e4e5a');
   for(let i=0;i<6;i++){P(M+9+i,B-14+(i>3?1:0),i<4?'#4e4e5a':'#3a3a44');P(M+9+i,B-15+(i>3?1:0),i<4?'#9a9aa8':'#7a7a88')}rect(M-12,B-15,2,3,'#4e4e5a');P(M-2,B-17,'#6a4a2a');rect(M-1,B-21,2,6,'#6a4a2a');rect(M-3,B-23,6,3,'#5a5a66')}
  if(key==='furnace'){const st=(i,j)=>{const row=(j/4|0),off=row%2?4:0;return((i+off)%8===0||j%4===0)?'#4a4038':['#8a8074','#7a7064','#948a7c'][(row*3+((i+off)/8|0))%3]};
   rect(M-26,B-34,52,34,st);rect(M-12,B-74,24,40,st);rect(M-14,B-76,28,3,'#5a5048');rect(M-10,B-79,20,3,'#2a2420');
   for(let j=0;j<22;j++){const w=Math.round(Math.sqrt(Math.max(0,1-((j-14)/14)**2))*14);if(j<14)rect(M-14,B-4-j,28,1,(i)=>'#1a0c06');else rect(M-w,B-4-j,2*w,1,'#1a0c06')}
   for(let j=0;j<16;j++)for(let i=-12;i<=12;i++){const t=1-j/16-Math.abs(i)/14+R()*.25;if(t>.15&&px[(B-5-j)*CW+M+i]==='#1a0c06')P(M+i,B-5-j,t>.75?'#fff2b0':t>.5?'#ffc040':t>.3?'#ff7a20':'#b83a10')}
   rect(M-28,B-4,56,4,'#5a5048');for(let i=0;i<5;i++)rect(M-18+i*8,B-38,2,4,'#3a302a')}
  if(key==='brazier'){for(let k=-1;k<=1;k+=2){for(let j=0;j<16;j++)P(M+k*(2+j*.35),B-j,'#2e2620')}P(M,B-6,'#2e2620');rect(M,B-16,1,10,'#2e2620');
   for(let j=0;j<6;j++){const w=6+j;rect(M-w,B-17-j,2*w+1,1,j===5?'#7a6a5a':'#4a3e34')}
   for(let j=0;j<16;j++)for(let i=-9;i<=9;i++){const t=1-j/16-Math.abs(i)/10+(R()-.3)*.4;if(t>.2)P(M+i,B-23-j,t>.8?'#fff4c0':t>.55?'#ffc040':t>.35?'#ff7a20':'#c03a10')}}
  if(key==='tomb'){rect(M-9,B-2,19,2,'#3a3444');for(let j=0;j<22;j++){const w=j>17?Math.round(Math.sqrt(1-((j-17)/6)**2)*8):8;rect(M-w,B-2-j,2*w+1,1,(i)=>i<3?'#8a84a0':i>2*w-2?'#4a4458':'#6a6480')}
   rect(M-1,B-18,2,10,'#3a3448');rect(M-4,B-15,8,2,'#3a3448');for(let i=0;i<5;i++)P(M-8+((R()*16)|0),B-3-((R()*4)|0),'#5a8a4a')}
  if(key==='coal'){for(let k=0;k<14;k++){const x=M+(R()-.5)*22,y=B-2-R()*7*(1-Math.abs(x-M)/14);ell(x,y,2+R()*2,2,(i,j)=>j<0?'#4a443e':'#1e1a18')}for(let k=0;k<6;k++)P(M+(R()-.5)*16,B-2-R()*5,R()<.5?'#ff7a2a':'#ffc060')}
  if(key==='wtub'){for(let j=0;j<11;j++){const w=11-j*.15;for(let i=-w;i<=w;i++)P(M+i,B-j,(j===2||j===8)?'#3a2a1a':((Math.round(i+w))%5===0)?'#5a3418':i<0?'#8a5428':'#6e4020')}ell(M,B-11,11,3,(i,j)=>Math.abs(i)>9||Math.abs(j)>=2?'#6e4020':(i+j*2)%7===0?'#9ad0f0':'#3a7aa8')}
  if(key==='torch'){rect(M-2,B-14,4,2,'#3a3a44');rect(M-1,B-26,2,14,(i)=>i?'#5a3a22':'#7a5030');rect(M-2,B-27,4,2,'#3a3a44');for(let j=0;j<10;j++)for(let i=-3;i<=3;i++){const t=1-j/10-Math.abs(i)/4+(R()-.3)*.4;if(t>.2)P(M+i,B-28-j,t>.75?'#fff4c0':t>.5?'#ffc040':'#ff7a20')}}
  if(key.startsWith('crystal')){const C={crystal:['#2a4a8a','#5a9ae0','#a8d8ff','#ffffff'],crystalR:['#7a1a10','#d0401a','#ff9a5a','#fff0c0'],crystalP:['#3a1a6a','#7a4ad0','#c09aff','#ffffff']}[key];
   [[0,30,6],[-9,20,4],[8,22,5],[-4,14,3],[13,12,3]].forEach(([dx,h,w])=>{for(let j=0;j<h;j++){const ww=j>h-w?Math.round(w*(h-j)/w):w;for(let i=-ww;i<=ww;i++)P(M+dx+i,B-j,i<-ww/2?C[1]:i<ww/3?C[2]:C[0])}for(let j=2;j<h-3;j+=3)P(M+dx-1,B-j,C[3])})}
  // contour sombre
  const img=Q.createImageData(CW,CH);const put=(x,y,c)=>{const n=parseInt(c.slice(1),16),i=(y*CW+x)*4;img.data[i]=n>>16;img.data[i+1]=n>>8&255;img.data[i+2]=n&255;img.data[i+3]=255};
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const c=px[y*CW+x];if(c)put(x,y,c);else if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>px[(y+b)*CW+x+a]&&x+a>=0&&x+a<CW&&y+b>=0&&y+b<CH))put(x,y,'#16100c')}
  const t=document.createElement('canvas');t.width=CW;t.height=CH;t.getContext('2d').putImageData(img,0,0);Q.imageSmoothingEnabled=false;Q.drawImage(t,(ki%6)*CW*SC,(ki/6|0)*CH*SC,CW*SC,CH*SC)});
 const idx={};KEYS.forEach((k,i)=>idx[k]=i);
 return{cv,has:k=>idx[k]!=null,uv:k=>{const i=idx[k],u0=(i%6)/6,v0=(i/6|0)/2;return[u0,v0,u0+1/6,v0+.5]}}})();
TX.pprop=tex(PP.cv,{rep:false,near:1});
// pas d'objet du décor qui rentre dans une maison : près d'un bâtiment, la carte se tient droite et se décale devant la façade
function houseFix(x,z){for(const [X,Y,w,h] of ((G3.cur&&G3.cur.L)||LV||{}).houses||[]){if(x>X-.7&&x<X+w+.7&&z>Y-.3&&z<Y+h+1.8){if(z<Y+h+.45&&x>X-.2&&x<X+w+.2)z=Y+h+.45;return[z,[0,1,0]]}}return[z,UPV]}
// marchandises exposées sur les étals : les dessins de tes planches d'objets
const GOODS=['pot_hp','pot_mp','b_1_3','b_7_2','b_9_2','a_0_3','b_8_4','c_0_0','b_3_1','a_0_5','b_5_1','b_6_1','b_4_1','a_0_4','b_3_4','c_2_2'];
function goodsTex(){if(TX.goods)return TX.goods;if(typeof SPROK==='undefined'||!SPROK)return null;const c=cnv(48*GOODS.length,48,q=>{q.imageSmoothingEnabled=false;GOODS.forEach((k,i)=>{const im=sprGet(k.startsWith('pot_')?k:'ic_'+k);if(im)q.drawImage(im,i*48,0,48,48)})});TX.goods=tex(c,{rep:false,near:1});return TX.goods}
function good(mb,k,x,y,z,s,flat){const i=GOODS.indexOf(k);if(i<0||!mb)return;const u0=i/GOODS.length,u1=(i+1)/GOODS.length,h=s;
 if(flat)mb.quad([x-h/2,y,z],[x+h/2,y,z],[x+h/2,y+h,z],[x-h/2,y+h,z],[1,1,1],{uv:[[u0,1],[u1,1],[u1,0],[u0,0]],n:[0,0,1]});
 else{const U=UPV;mb.quad([x-h/2,y,z],[x+h/2,y,z],[x+h/2,y+U[1]*h,z+U[2]*h],[x-h/2,y+U[1]*h,z+U[2]*h],[1,1,1],{uv:[[u0,1],[u1,1],[u1,0],[u0,0]],n:[0,.55,.83]})}}
function pprop(x,z0,key,e){const mb=G3.cur&&G3.cur.mbq;if(!mb)return false;let [z,U]=houseFix(x,z0);if(key==='torch')U=[0,1,0];const uv=PP.uv(key),h=80/24,w=64/24;
 mb.quad([x-w/2,0,z],[x+w/2,0,z],[x+w/2,U[1]*h,z+U[2]*h],[x-w/2,U[1]*h,z+U[2]*h],[1,1,1],{uv:[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],n:[0,.55,.83],e:e||0});return true}
function leafy(cx,cy,cz,rx,ry,rz,c1,c2,R,dens){const mf=G3.cur&&G3.cur.mbf;if(!mf)return;const n=Math.round((rx*rz*16+6)*(dens||1)*(G3.q?1:.5));
 for(let i=0;i<n;i++){let v=[R()*2-1,R()*1.6-.5,R()*2-1];const l=Math.hypot(...v)||1;v=v.map(a=>a/l);if(v[2]<-.35&&R()<.7)continue;const k=.82+R()*.28;
  const p=[cx+v[0]*rx*k,cy+v[1]*ry*k,cz+v[2]*rz*k],t=(v[1]+1)/2,col=sc3(lerp3(sc3(c1,.62),sc3(c2,1.22),t*t*.8+R()*.25),.9+R()*.2);
  const nn=[v[0]*.8,v[1]*.8+.45,v[2]*.8+.2],nl=Math.hypot(...nn);mf.leaf(p[0],p[1],p[2],(.42+R()*.3)*Math.min(1.1,(rx+ry)*.55+.18),R()*7,col,nn.map(a=>a/nl),.025)}}
function tree(mb,x,z,n,R){const s=(.68+R()*.26)*(z>((LV&&LV.H)||99)-2.5?.7:1);
 if(G3.cur&&G3.cur.mbt&&(n==='pine'||n==='palm'||n.startsWith('dead')||TREEN[n])){ptree(G3.cur.mbt,x,z,n==='pine'?(G3.env.snow?'pineS':'pine'):n.startsWith('dead')?'dead':PT.has(n)?n:'tree',s*1.05,R);return}
 if(n==='pine'){mb.cyl(x,z,0,.5*s,.13,.1,6,hx('#5a3a22'));const snow=G3.env.snow;for(let i=0;i<4;i++){const y=.4+i*.55*s,r=(1.05-i*.22)*s;mb.cyl(x,z,y,y+.95*s,r,0,9,hx(snow&&i>1?'#d8e8f4':'#2e6a48'),{c0:hx('#1a4630')});if(snow)mb.cyl(x,z,y+.55*s,y+.95*s,r*.42,0,9,hx('#f4f8ff'),{c0:hx('#dce8f4')})}return}
 if(n==='palm'){let p=[x,0,z];for(let i=0;i<6;i++){const q2=[x+i*.06+.04,(i+1)*.42*s,z-i*.03];mb.cylAB(p,q2,.12-i*.01,.11-i*.01,6,hx(i%2?'#8a6a3a':'#a07a4a'));p=q2}
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2,t=[p[0]+Math.cos(a)*1.3*s,p[1]-.5,p[2]+Math.sin(a)*1.3*s],m=[p[0]+Math.cos(a)*.6*s,p[1]+.25,p[2]+Math.sin(a)*.6*s];const w=[-Math.sin(a)*.22,0,Math.cos(a)*.22];
   mb.quad([p[0]-w[0],p[1],p[2]-w[2]],[p[0]+w[0],p[1],p[2]+w[2]],[m[0]+w[0],m[1],m[2]+w[2]],[m[0]-w[0],m[1],m[2]-w[2]],hx('#3f8a35'),{n:[0,1,0]});mb.quad([m[0]-w[0],m[1],m[2]-w[2]],[m[0]+w[0],m[1],m[2]+w[2]],t,t,hx('#5aa848'),{n:[0,1,0]})}return}
 if(n.startsWith('dead')){const c=hx(n==='deadC'?'#2a1e1a':n==='deadS'?'#3a2e4a':'#5a4a3a');mb.cylAB([x,0,z],[x,1.6*s,z],.15,.08,6,c);mb.cylAB([x,1*s,z],[x+.6,1.7*s,z+.1],.07,.03,5,c);mb.cylAB([x,1.3*s,z],[x-.5,2*s,z-.1],.06,.03,5,c);mb.cylAB([x,.7*s,z],[x+.4,1.1*s,z-.3],.05,.02,5,c);return}
 const C0=TREEN[n]||TREEN.tree,c1=hx(C0[0]),c2=hx(C0[1]);
 mb.cyl(x,z,0,1.2*s,.17,.11,7,hx('#6a4426'),{c0:hx('#3a2414')});mb.cylAB([x,.9*s,z],[x+.35,1.4*s,z+.1],.07,.04,5,hx('#6a4426'));
 const bl=[[0,1.95,0,.95],[.55,1.6,.15,.62],[-.55,1.65,-.1,.6],[.1,1.65,.5,.58],[-.1,1.75,-.5,.58],[.05,2.5,.05,.6]];
 bl.forEach(([dx,dy,dz,r],i)=>{mb.blob(x+dx*s,dy*s,z+dz*s,r*s*.92,r*s*.8,r*s*.92,i===5?c2:c1,{top:sc3(c2,1.2),bot:sc3(c1,.45),jit:.22,rnd:R});leafy(x+dx*s,dy*s,z+dz*s,r*s,r*s*.86,r*s,c1,c2,R)});
 if(C0[2])for(let i=0;i<5;i++)mb.blob(x+(R()-.5)*1.4*s,(1.7+R()*.9)*s,z+(R()-.5)*1.2*s,.16,.16,.16,hx(C0[2]),{rnd:R,e:.15})}
function forgeHouse(mb,mr,mp,md,X,Y,w,h,roof,wall){const S=G3.cur.mbs,x0=X+.08,x1=X+w-.08,z0=Y+.35,z1=Y+h-.05,wh=1.6,rc=hx(roof),dx=(x0+x1)/2;
 S.box(x0-.06,0,z0-.03,x1+.06,.5,z1+.06,[1,1,1],{rep:2});mp.box(x0,.5,z0,x1,wh,z1,hx('#b8a890'),{rep:.5,skip:'t'});[[x0-.04,z1-.04],[x1-.08,z1-.04]].forEach(([px,pz])=>mb.box(px,.5,pz,px+.12,wh,pz+.12,hx('#3a2416')));
 const ry=wh,rh=Math.min(1.4,(z1-z0)*.6),zm=(z0+z1)/2,ov=.26;mb.box(x0-ov,ry-.14,z1+ov-.02,x1+ov,ry-.03,z1+ov+.05,sc3(rc,.45));
 mr.quad([x0-ov,ry-.05,z1+ov],[x1+ov,ry-.05,z1+ov],[x1+ov,ry+rh,zm],[x0-ov,ry+rh,zm],rc,{uv:[[0,(z1-z0)*.7],[w*1.2,(z1-z0)*.7],[w*1.2,0],[0,0]],n:[0,.8,.6]});mr.quad([x1+ov,ry-.05,z0-ov],[x0-ov,ry-.05,z0-ov],[x0-ov,ry+rh,zm],[x1+ov,ry+rh,zm],sc3(rc,.8),{uv:[[0,(z1-z0)*.7],[w*1.2,(z1-z0)*.7],[w*1.2,0],[0,0]],n:[0,.8,-.6]});
 mp.tri([x0,ry,z1],[x0,ry,z0],[x0,ry+rh-.1,zm],hx('#b8a890'),[0,0],[1,0],[.5,1]);mp.tri([x1,ry,z0],[x1,ry,z1],[x1,ry+rh-.1,zm],hx('#b8a890'),[0,0],[1,0],[.5,1]);
 {const cx0=x1-.75,ct=ry+rh+2.1;S.box(cx0-.75,0,zm-.6,cx0+.75,ry+.4,zm+.75,[1,1,1],{rep:2});S.box(cx0-.62,ry+.4,zm-.48,cx0+.62,ry+rh+.6,zm+.6,[1,1,1],{rep:2});S.box(cx0-.5,ry+rh+.6,zm-.38,cx0+.5,ct,zm+.48,[.95,.95,.95],{rep:2});
  S.box(cx0-.64,ry+.36,zm-.5,cx0+.64,ry+.46,zm+.62,[.8,.8,.8]);S.box(cx0-.56,ct,zm-.44,cx0+.56,ct+.14,zm+.54,[.75,.75,.75]);
  for(const [a,b] of[[-.56,-.44],[.44,.56]])for(const [c,d] of[[-.44,-.32],[.42,.54]])S.box(cx0+a,ct+.14,zm+c,cx0+b,ct+.34,zm+d,[.75,.75,.75]);
  mb.box(cx0-.4,ct+.1,zm-.3,cx0+.4,ct+.13,zm+.4,hx('#1a0c06'));mb.box(cx0-.3,ct+.12,zm-.2,cx0+.3,ct+.15,zm+.3,hx('#ff7a2a'),{e:1.6});
  // foyer ouvert au pied de la cheminée
  mb.box(cx0-.5,.3,zm+.75,cx0+.5,1.05,zm+.78,hx('#1a0c06'));for(let k=0;k<5;k++)mb.box(cx0-.4+k*.16,.32,zm+.78,cx0-.28+k*.16,.5+((k*7)%3)*.06,zm+.8,hx(k%2?'#ffb040':'#ff6a1a'),{e:1.5});
  for(let a=0;a<6;a++){const t0=a/6*Math.PI,t1=(a+1)/6*Math.PI;mb.quad([cx0-Math.cos(t0)*.5,1.05+Math.sin(t0)*.22,zm+.785],[cx0-Math.cos(t1)*.5,1.05+Math.sin(t1)*.22,zm+.785],[cx0-Math.cos(t1)*.64,1.05+Math.sin(t1)*.32,zm+.79],[cx0-Math.cos(t0)*.64,1.05+Math.sin(t0)*.32,zm+.79],hx('#8a8074'),{n:[0,0,1]})}
  G3.lights.push({x:cx0,y:.8,z:zm+1.2,r:3.6,c:[1,.55,.25]});(G3.smoke=G3.smoke||[]).push([cx0,zm+.05,ct+.3])}
 // auvent de l'atelier
 {const ax0=x0-.1,ax1=dx-.75,az=z1+1.15;[ax0+.08,ax1-.08].forEach(px=>mb.box(px-.06,0,az-.06,px+.06,1.3,az+.06,hx('#4a2e18')));mb.quad([ax0-.1,1.3,az+.2],[ax1+.1,1.3,az+.2],[ax1+.1,wh+.1,z1+.02],[ax0-.1,wh+.1,z1+.02],sc3(rc,.9),{n:[0,.7,.7]});mb.box(ax0-.1,1.24,az-.04,ax1+.1,1.32,az+.04,hx('#3a2416'))}
 S.box(dx-.62,0,z1,dx-.48,1.4,z1+.12,[1,1,1]);S.box(dx+.48,0,z1,dx+.62,1.4,z1+.12,[1,1,1]);S.box(dx-.66,1.35,z1,dx+.66,1.5,z1+.13,[1,1,1]);md.quad([dx-.48,0,z1+.01],[dx+.48,0,z1+.01],[dx+.48,1.35,z1+.01],[dx-.48,1.35,z1+.01],[1,1,1],{uv:[[0,1],[.5,1],[.5,0],[0,0]],n:[0,0,1]});
 mb.box(dx-.05,1.6,z1+.05,dx+.05,1.65,z1+.5,hx('#2a2a30'));mb.box(dx-.3,1.28,z1+.42,dx+.3,1.6,z1+.46,hx('#6a4428'));mb.box(dx-.2,1.36,z1+.46,dx+.16,1.44,z1+.48,hx('#3a3a44'));mb.box(dx-.08,1.3,z1+.46,dx+.04,1.36,z1+.48,hx('#3a3a44'));mb.box(dx+.08,1.44,z1+.46,dx+.22,1.52,z1+.48,hx('#c8c8d0'));
 mb.box(x0+.15,0,z1+.15,x0+.55,.42,z1+.5,hx('#3a3a42'),{top:hx('#6a6a76')});mb.cyl(x0+.9,z1+.35,0,.42,.22,.22,10,hx('#6a4426'),{top:hx('#3a6a8a')})}
function prop(mb,o,R){const x=o.x/T,z=o.y/T-.35,n=o.n;
 if(TREEN[n])return tree(mb,x,z,n,R);
 const rk=(c,s)=>{mb.blob(x,.25*s,z,.55*s,.42*s,.5*s,hx(c[1]),{top:hx(c[2]),bot:hx(c[0]),jit:.28,rnd:R});if(G3.env.snow||n==='rockS')mb.blob(x,.55*s,z,.4*s,.12,.36*s,hx('#f4f8ff'),{jit:.2,rnd:R})};
  const WD=G3.cur.mbwd,BK=G3.cur.mbk;
 switch(n){

  case'shelf':case'shelfs':{const z0=n==='shelf'?z-.05:z,hgt=n==='shelf'?2.2:1.5;WD.box(x-.5,0,z0-.3,x+.5,hgt,z0+.12,[.75,.7,.65]);for(let k=0;k<(n==='shelf'?4:3);k++){BK.quad([x-.44,.1+k*.52,z0+.13],[x+.44,.1+k*.52,z0+.13],[x+.44,.5+k*.52,z0+.13],[x-.44,.5+k*.52,z0+.13],[1,1,1],{uv:[[(k%2)*.5,1],[(k%2)*.5+.5,1],[(k%2)*.5+.5,0],[(k%2)*.5,0]],n:[0,0,1]});WD.box(x-.5,.08+k*.52,z0-.3,x+.5,.12+k*.52,z0+.14,[.6,.55,.5])}break}
  case'rtable':WD.box(x-.9,.62,z-.35,x+.9,.72,z+.35,[.85,.8,.75]);[[-.8,-.28],[.72,-.28],[-.8,.2],[.72,.2]].forEach(([a,b])=>WD.box(x+a,0,z+b,x+a+.08,.62,z+b+.08,[.6,.55,.5]));mb.box(x-.5,.72,z-.1,x-.1,.76,z+.18,hx('#e8dcc0'));mb.box(x+.2,.72,z-.15,x+.55,.8,z+.12,hx('#7a2a24'));mb.cyl(x+.7,z,.72,.92,.04,.04,6,hx('#f4efe0'));mb.box(x+.68,.92,z-.02,x+.72,1,z+.02,hx('#ffd060'),{e:1.6});break;
  case'furnace':if(pprop(x,z+.2,'furnace',.35))break;G3.cur.mbs.box(x-1,0,z-.55,x+1,1.5,z+.35,[.85,.8,.75],{rep:2});G3.cur.mbs.box(x-.6,1.5,z-.45,x+.6,3.2,z+.1,[.8,.75,.7],{rep:2});mb.box(x-.55,.25,z+.35,x+.55,.95,z+.37,hx('#1a0c06'));mb.box(x-.45,.3,z+.36,x+.45,.85,z+.38,hx('#ff7a2a'),{e:2.2});mb.box(x-.35,.3,z+.37,x+.35,.55,z+.39,hx('#ffd060'),{e:2.4});break;
  case'anvil':if(pprop(x,z+.1,'anvil'))break;mb.box(x-.22,0,z-.18,x+.22,.18,z+.18,hx('#3a3a42'));mb.box(x-.12,.18,z-.1,x+.12,.48,z+.1,hx('#2a2a30'));mb.box(x-.4,.48,z-.16,x+.32,.62,z+.16,hx('#4a4a54'),{top:hx('#8a8a96')});mb.cyl(x+.32,z,.5,.6,.12,0,6,hx('#4a4a54'));mb.box(x-.1,.62,z-.03,x+.2,.66,z+.03,hx('#7a5a3a'));mb.box(x+.15,.62,z-.06,x+.25,.72,z+.06,hx('#5a5a66'));break;
  case'rack':WD.box(x-.48,0,z-.12,x-.4,1.6,z+.02,[.7,.65,.6]);WD.box(x+.4,0,z-.12,x+.48,1.6,z+.02,[.7,.65,.6]);WD.box(x-.48,1.45,z-.12,x+.48,1.52,z+.02,[.7,.65,.6]);WD.box(x-.48,.25,z-.12,x+.48,.32,z+.02,[.7,.65,.6]);
   for(let k=0;k<3;k++){const bx=x-.25+k*.25;mb.box(bx-.03,.35,z-.04,bx+.03,1.35,z,hx('#c8ccd4'),{top:hx('#e8ecf4')});mb.box(bx-.1,1.18,z-.05,bx+.1,1.22,z+.01,hx('#6a4a2a'))}break;
  case'coal':if(pprop(x,z+.1,'coal',.2))break;mb.blob(x,.15,z,.42,.2,.36,hx('#2a2622'),{top:hx('#3a3430'),rnd:R});mb.box(x-.08,.3,z-.05,x+.02,.34,z+.05,hx('#ff7a2a'),{e:1.5});break;
  case'wtub':if(pprop(x,z+.1,'wtub'))break;mb.cyl(x,z,0,.45,.36,.34,12,hx('#6a4426'),{top:hx('#3a6a8a')});mb.cyl(x,z,.08,.12,.37,.37,12,hx('#3a2a1a'));mb.cyl(x,z,.34,.38,.37,.37,12,hx('#3a2a1a'));break;
  case'lectern':WD.box(x-.15,0,z-.15,x+.15,.9,z+.15,[.7,.65,.6]);WD.box(x-.45,.9,z-.3,x+.45,1.02,z+.3,[.85,.8,.75]);mb.box(x-.38,1.02,z-.22,x+.38,1.08,z+.22,hx('#f4ead0'));mb.box(x-.02,1.02,z-.22,x+.02,1.1,z+.22,hx('#6a3a1a'));mb.box(x-.3,1.09,z-.15,x+.3,1.1,z+.15,hx('#9fe6ff'),{e:.9});break;
 case'bush':ptree(G3.cur.mbt,x,z+.25,R()<.3?'bushF':'bush',1.5+R()*.25,R);break;
 case'hedge':mb.box(x-.48,0,z-.4,x+.48,.85,z+.4,hx('#3f8a35'),{top:hx('#5aa848')});leafy(x,.6,z,.5,.3,.42,hx('#3f8a35'),hx('#7cc85a'),R,1.2);break;
 case'rock':case'rockD':case'rockS':case'rockV':case'rockR':ptree(G3.cur.mbt,x,z+.15,n,.9+R()*.35,R);break;
 case'crystal':case'crystalR':case'crystalP':{if(pprop(x,z+.1,n,.45))break;const c=hx({crystal:'#7ab8f0',crystalR:'#e0502a',crystalP:'#9a6ad8'}[n]);[[0,0,1.3,.22],[.25,.1,.8,.15],[-.22,-.05,.9,.14]].forEach(([dx,dz,h,r])=>{mb.cyl(x+dx,z+dz,0,h*.75,r,r*.9,6,c,{e:.6});mb.cyl(x+dx,z+dz,h*.75,h,r*.9,0,6,sc3(c,1.3),{e:.8})});break}
 case'column':case'columnG':case'columnM':{const c=hx({column:'#b8b0a0',columnG:'#e8c870',columnM:'#f0ece4'}[n]),bk=n==='column'&&o.edge==null&&LV&&LV.kind!=='boss';mb.box(x-.4,0,z-.4,x+.4,.18,z+.4,sc3(c,.85));mb.cyl(x,z,.18,bk?1.2:2.2,.26,.24,10,c);if(!bk)mb.box(x-.4,2.2,z-.4,x+.4,2.42,z+.4,sc3(c,1.05));break}
 case'cactus':ptree(G3.cur.mbt,x,z+.1,'cactus',.9+R()*.3,R);break;
 case'cloud':mb.blob(x,.4,z,.6,.35,.5,hx('#ffffff'),{top:hx('#ffffff'),bot:hx('#c8d8f0'),rnd:R,e:.25});mb.blob(x+.45,.32,z,.4,.28,.35,hx('#ffffff'),{bot:hx('#c8d8f0'),rnd:R,e:.25});break;
 case'statue':case'statueG':{const c=hx(n==='statue'?'#a8a8b0':'#d8b860');mb.box(x-.4,0,z-.35,x+.4,.5,z+.35,sc3(c,.8));mb.cyl(x,z,.5,1.4,.2,.16,8,c);mb.blob(x,1.6,z,.17,.19,.17,c,{rnd:R,jit:.05});mb.cylAB([x+.15,1.3,z],[x+.4,1.9,z],.06,.05,6,c);break}
 case'tomb':if(pprop(x,z+.1,'tomb'))break;mb.box(x-.3,0,z-.15,x+.3,.7,z+.15,hx('#5a5468'));mb.cyl(x,z,.7,.72,.3,.3,10,hx('#5a5468'),{top:hx('#6a6480')});break;
 case'lamp':if(pprop(x,z+.1,'lamp',.25))break;mb.cyl(x,z,0,.18,.14,.1,8,hx('#2b2b33'));mb.cyl(x,z,.18,1.32,.045,.04,8,hx('#2b2b33'));mb.box(x-.03,1.28,z-.03,x+.28,1.33,z+.03,hx('#2b2b33'));mb.box(x+.14,1.0,z-.1,x+.34,1.28,z+.1,hx('#ffd88a'),{e:1.3});[[.14,-.1],[.32,-.1],[.14,.08],[.32,.08]].forEach(([a,b])=>mb.box(x+a,1.0,z+b,x+a+.02,1.28,z+b+.02,hx('#1e1e24')));mb.cyl(x+.24,z,1.28,1.42,.14,0,4,hx('#2b2b33'));break;
 case'barrel':if(pprop(x,z+.1,'barrel'))break;mb.cyl(x,z,0,.6,.26,.26,10,hx('#7a4a24'),{top:hx('#9a6a3a')});mb.cyl(x,z,.12,.16,.27,.27,10,hx('#3a2a1a'));mb.cyl(x,z,.44,.48,.27,.27,10,hx('#3a2a1a'));break;
 case'stallA':case'stallW':case'stallP':{const W=n==='stallW',PO=n==='stallP',c=hx(PO?'#3a8a4a':W?'#a8302c':'#2a5fa8'),c2=hx(PO?'#1a4a24':W?'#6a1a18':'#1a3a6a'),wd=hx('#5a3a22'),wl=hx('#8a5a34'),gd=G3.cur.mbG;
  [[-.92,-.42],[.92,-.42],[-.92,.62],[.92,.62]].forEach(([dx,dz])=>{mb.box(x+dx-.06,0,z+dz-.06,x+dx+.06,1.75,z+dz+.06,wd);mb.box(x+dx-.09,1.7,z+dz-.09,x+dx+.09,1.8,z+dz+.09,hx('#3a2416'))});
  mb.box(x-.95,0,z-.05,x+.95,.72,z+.5,wl,{top:hx('#b07a48')});for(let k=0;k<6;k++)mb.box(x-.95+k*.38,.02,z+.5,x-.93+k*.38,.7,z+.52,wd);
  mb.quad([x-.97,.74,z+.53],[x+.97,.74,z+.53],[x+.97,.42,z+.53],[x-.97,.42,z+.53],c,{n:[0,0,1]});for(let k=0;k<8;k++){const a=x-.97+k*.2425;mb.tri([a,.42,z+.531],[a+.2425,.42,z+.531],[a+.121,.3,z+.531],c)}
  mb.quad([x-.97,.66,z+.535],[x+.97,.66,z+.535],[x+.97,.6,z+.535],[x-.97,.6,z+.535],hx('#e7c46a'),{n:[0,0,1]});
  mb.box(x-.95,.72,z-.46,x+.95,1.62,z-.38,wl);mb.box(x-.97,1.58,z-.48,x+.97,1.66,z-.36,wd);
  for(let i=0;i<9;i++){const x0=x-1.08+i*.24;mb.quad([x0,1.72,z+.78],[x0+.24,1.72,z+.78],[x0+.24,2.02,z-.52],[x0,2.02,z-.52],i%2?hx('#f2ead2'):c,{n:[0,.9,.4]});mb.tri([x0,1.72,z+.78],[x0+.24,1.72,z+.78],[x0+.12,1.58,z+.8],i%2?hx('#f2ead2'):c)}
  mb.box(x-.5,2.02,z-.08,x+.5,2.5,z+.0,wd);mb.box(x-.45,2.06,z+.0,x+.45,2.46,z+.03,hx('#d8c098'));mb.box(x-.04,1.9,z-.06,x+.04,2.06,z-.02,hx('#2a2a30'));
  if(PO){mb.cyl(x,z+.05,2.12,2.32,.15,.15,10,hx('#5ac86a'),{top:hx('#8ae89a')});mb.box(x-.04,2.32,z+.02,x+.04,2.44,z+.08,hx('#c8e0d0'));mb.box(x-.06,2.44,z+.01,x+.06,2.47,z+.09,hx('#7a4a24'))}
  else if(W){mb.quad([x-.25,2.1,z+.04],[x-.19,2.1,z+.04],[x+.25,2.42,z+.04],[x+.19,2.42,z+.04],hx('#c8ccd8'),{n:[0,0,1]});mb.quad([x+.19,2.1,z+.045],[x+.25,2.1,z+.045],[x-.19,2.42,z+.045],[x-.25,2.42,z+.045],hx('#c8ccd8'),{n:[0,0,1]});mb.box(x-.12,2.16,z+.04,x+.12,2.19,z+.05,hx('#7a4a24'))}
  else{mb.quad([x-.16,2.4,z+.04],[x+.16,2.4,z+.04],[x+.16,2.22,z+.04],[x-.16,2.22,z+.04],c2,{n:[0,0,1]});mb.tri([x-.16,2.22,z+.04],[x+.16,2.22,z+.04],[x,2.1,z+.04],c2);mb.box(x-.02,2.14,z+.045,x+.02,2.38,z+.05,hx('#e7c46a'));mb.box(x-.12,2.29,z+.045,x+.12,2.32,z+.05,hx('#e7c46a'))}
  mb.box(x+.86,1.3,z+.66,x+.98,1.48,z+.78,hx('#ffd88a'),{e:1.3});mb.box(x+.9,1.48,z+.7,x+.94,1.72,z+.74,hx('#2a2a30'));
  const back=PO?['pot_hp','pot_mp','pot_hp']:W?['b_3_1','b_7_2','a_0_3']:['b_7_2','a_0_3','c_0_0'],front=PO?['pot_mp','pot_hp','pot_mp','pot_hp']:W?['b_1_3','b_5_1','b_9_2','b_6_1']:['b_1_3','b_9_2','b_8_4','c_2_2'];
  back.forEach((k,i)=>good(gd,k,x-.6+i*.6,.82,z-.35,.62,1));front.forEach((k,i)=>good(gd,k,x-.66+i*.44,.72,z+.25,.36));break}
 case'stallR':case'stallB':case'stallG':{const c=hx({stallR:'#c8322f',stallB:'#2a6fbf',stallG:'#3a8a3a'}[n]);[[-.8,-.35],[.8,-.35],[-.8,.35],[.8,.35]].forEach(([dx,dz])=>mb.cyl(x+dx,z+dz,0,1.4,.05,.05,5,hx('#6b4226')));mb.box(x-.85,0,z-.1,x+.85,.65,z+.45,hx('#8a5a34'),{top:hx('#a06a40')});
  for(let i=0;i<8;i++){const x0=x-.95+i*.24;mb.quad([x0,1.25,z+.6],[x0+.24,1.25,z+.6],[x0+.24,1.55,z-.45],[x0,1.55,z-.45],i%2?hx('#f6f2e4'):c,{n:[0,.9,.4]})}
  ['#d23a33','#f2c14e','#4fc7a3','#9a6ad0'].forEach((k,i)=>mb.blob(x-.5+i*.33,.72,z+.15,.1,.08,.1,hx(k),{rnd:R}));break}
 case'obelisk':G3.cur.mbs.box(x-.6,0,z-.6,x+.6,.12,z+.6,[1,1,1]);G3.cur.mbs.box(x-.45,.12,z-.45,x+.45,.24,z+.45,[.9,.9,.9]);for(let k=0;k<3;k++)mb.box(x-.05,.6+k*.45,z+.2-k*.02,x+.05,.78+k*.45,z+.23-k*.02,hx('#9fe6ff'),{e:1.2});mb.cyl(x,z,.2,2.1,.32,.14,4,hx('#5a5a6a'),{top:hx('#5a5a6a')});mb.cyl(x,z,2.25,2.6,.18,0,4,hx('#9fe6ff'),{e:1.4});mb.cyl(x,z,1.9,2.25,0,.18,4,hx('#9fe6ff'),{e:1.4});break;
 case'brazier':if(pprop(x,z+.1,'brazier',.6))break;mb.cyl(x,z,0,.7,.08,.08,6,hx('#3a3030'));mb.cyl(x,z,.7,.85,.18,.34,10,hx('#5a4a40'),{top:hx('#2a1a10')});mb.blob(x,.95,z,.2,.25,.2,hx('#ff9a3a'),{e:1.6,rnd:R,top:hx('#ffe08a')});break;
 case'torch':if(pprop(x,o.wall?Math.floor(o.y/T)+.04:z-.38,'torch',.6))break;mb.box(x-.05,1.1,z-.5,x+.05,1.5,z-.38,hx('#4a3a2a'));mb.blob(x,1.6,z-.42,.08,.13,.08,hx('#ffb04a'),{e:1.8,rnd:R,top:hx('#fff0a0')});break}}
function house(mb,mr,mp,md,X,Y,w,h,roof,wall,lib){if(lib===2){forgeHouse(mb,mr,mp,md,X,Y,w,h,roof,wall);return}if(lib){const S=G3.cur.mbs,x0=X+.08,x1=X+w-.08,z0=Y+.35,z1=Y+h-.05,wh=2.1,rc=hx(roof),dx=(x0+x1)/2;
  S.box(x0,0,z0,x1,wh,z1,[1,1,1],{rep:2});S.box(x0-.08,wh,z0-.08,x1+.08,wh+.14,z1+.08,[.85,.85,.85]);
  const ry=wh+.14,rh=Math.min(1.7,(z1-z0)*.65),zm=(z0+z1)/2,ov=.24;mr.quad([x0-ov,ry,z1+ov],[x1+ov,ry,z1+ov],[x1+ov,ry+rh,zm],[x0-ov,ry+rh,zm],rc,{uv:[[0,(z1-z0)*.7],[w*1.2,(z1-z0)*.7],[w*1.2,0],[0,0]],n:[0,.8,.6]});mr.quad([x1+ov,ry,z0-ov],[x0-ov,ry,z0-ov],[x0-ov,ry+rh,zm],[x1+ov,ry+rh,zm],sc3(rc,.8),{uv:[[0,(z1-z0)*.7],[w*1.2,(z1-z0)*.7],[w*1.2,0],[0,0]],n:[0,.8,-.6]});
  S.tri&&0;mb.tri([x0,ry,z1],[x0,ry,z0],[x0,ry+rh,zm],hx('#9a948a'),[0,0],[1,0],[.5,1]);mb.tri([x1,ry,z0],[x1,ry,z1],[x1,ry+rh,zm],hx('#9a948a'),[0,0],[1,0],[.5,1]);
  S.cyl(x0+.1,z1-.1,0,ry+rh+.3,.42,.42,12,[1,1,1],{rep:2});mb.cyl(x0+.1,z1-.1,ry+rh+.3,ry+rh+1.4,.55,0,12,rc,{c0:sc3(rc,.7)});mb.cyl(x0+.1,z1-.1,ry+rh+1.4,ry+rh+1.8,.03,.03,4,hx('#2a2a30'));
  [x0+.7,x1-.95].forEach(wx=>{mb.box(wx-.06,.55,z1,wx+.36,1.75,z1+.05,hx('#3a3430'));mb.box(wx,.62,z1+.05,wx+.3,1.62,z1+.06,hx('#7ab0e0'),{e:.7});mb.box(wx+.13,.62,z1+.06,wx+.17,1.62,z1+.07,hx('#2a2430'));mb.box(wx,1.1,z1+.06,wx+.3,1.14,z1+.07,hx('#2a2430'))});
  S.box(dx-.55,0,z1,dx-.4,1.5,z1+.12,[1,1,1]);S.box(dx+.4,0,z1,dx+.55,1.5,z1+.12,[1,1,1]);S.box(dx-.6,1.45,z1,dx+.6,1.62,z1+.13,[1,1,1]);md.quad([dx-.4,0,z1+.01],[dx+.4,0,z1+.01],[dx+.4,1.45,z1+.01],[dx-.4,1.45,z1+.01],[1,1,1],{uv:[[0,1],[.5,1],[.5,0],[0,0]],n:[0,0,1]});
  mb.box(dx-.05,1.75,z1+.05,dx+.05,1.8,z1+.5,hx('#2a2a30'));mb.box(dx-.3,1.45,z1+.42,dx+.3,1.75,z1+.46,hx('#6a4428'));mb.box(dx-.24,1.5,z1+.46,dx-.01,1.7,z1+.47,hx('#f4ead0'));mb.box(dx+.01,1.5,z1+.46,dx+.24,1.7,z1+.47,hx('#f4ead0'));mb.box(dx-.01,1.5,z1+.46,dx+.01,1.7,z1+.48,hx('#8a2a24'));return}const x0=X+.08,x1=X+w-.08,z0=Y+.35,z1=Y+h-.05,wh=1.55,rc=hx(roof);
 mp.box(x0,0,z0,x1,wh,z1,hx(wall),{rep:.5,skip:'t'});const S=G3.cur.mbs,wd=hx('#4a3020'),R2=rng((X*31+Y*17)|0),UPH=w>=4?1.05:.9;
 {const zf=z1+.16,xa=x0-.12,xb=x1+.12,y0=wh,y1=wh+UPH;mp.box(xa,y0,z0-.06,xb,y1,zf,hx(wall),{rep:.5,skip:'t'});
  mb.box(xa-.02,y0-.06,zf-.04,xb+.02,y0+.05,zf+.03,wd);mb.box(xa-.02,y1-.07,zf-.04,xb+.02,y1,zf+.03,wd);
  for(let k=0;k<4;k++){const px2=x0+.15+k*(x1-x0-.3)/3;mb.box(px2-.08,y0-.22,z1,px2+.08,y0-.05,zf,wd)}
  const nb=Math.max(2,Math.round((xb-xa)/1.1)),sw=(xb-xa)/nb;for(let k=0;k<=nb;k++)mb.box(xa+k*sw-.05,y0,zf,xa+k*sw+.05,y1,zf+.025,wd);
  for(let k=0;k<nb;k++){const a=xa+k*sw,b=a+sw,mid=(a+b)/2;if(k%2===0&&nb>2&&k!==0&&k!==nb-1)continue;
   if(k===0||k===nb-1){const d=.05;mb.quad([a+.05,y0+.05,zf+.02],[a+.05+d*2,y0+.05,zf+.02],[b-.05,y1-.08,zf+.02],[b-.05-d*2,y1-.08,zf+.02],wd,{n:[0,0,1]});mb.quad([b-.05-d*2,y0+.05,zf+.022],[b-.05,y0+.05,zf+.022],[a+.05+d*2,y1-.08,zf+.022],[a+.05,y1-.08,zf+.022],wd,{n:[0,0,1]})}
   else{mb.box(mid-.24,y0+.22,zf,mid+.24,y1-.2,zf+.04,hx('#3a3430'));md.quad([mid-.19,y0+.27,zf+.045],[mid+.19,y0+.27,zf+.045],[mid+.19,y1-.25,zf+.045],[mid-.19,y1-.25,zf+.045],[1,1,1],{uv:[[.5,.62],[1,.62],[1,0],[.5,0]],n:[0,0,1],e:.9});
    mb.box(mid-.3,y0+.18,zf,mid+.3,y0+.24,zf+.12,hx('#6b4226'));for(let i=0;i<4;i++)mb.blob(mid-.18+i*.12,y0+.29,zf+.08,.06,.05,.05,hx(['#e8506a','#f2d24a','#ffffff','#c87af0'][(i+k)%4]),{rnd:RND,e:.12})}}}
 S.box(x0-.07,0,z0-.03,x1+.07,.34,z1+.07,[1,1,1],{rep:2});[[x0-.04,z1-.04],[x1-.08,z1-.04],[x0-.04,z0-.04],[x1-.08,z0-.04]].forEach(([px,pz])=>mb.box(px,.34,pz,px+.12,wh,pz+.12,wd));
 mb.box(x0,wh-.1,z1,x1,wh,z1+.06,wd);mb.box(x0,.92,z1,x1,.99,z1+.05,wd);
 if(R2()<.8){G3.cur.mbwd.box(x0+.12,0,z1+.12,x0+.58,.44,z1+.56,[1,1,1],{rep:2});if(R2()<.6)G3.cur.mbwd.box(x0+.2,.44,z1+.2,x0+.5,.72,z1+.5,[.9,.9,.9],{rep:2})}
 if(R2()<.7){const bx=x1-.35,bz=z1+.38;mb.cyl(bx,bz,0,.55,.22,.22,10,hx('#7a4a24'),{top:hx('#9a6a3a')});mb.cyl(bx,bz,.1,.14,.23,.23,10,hx('#3a2a1a'));mb.cyl(bx,bz,.4,.44,.23,.23,10,hx('#3a2a1a'))}
 const ov=.4,ry=wh+UPH,rh=Math.min(1.7,(z1-z0)*.7),zm=(z0+z1)/2;
 mb.box(x0-ov,ry-.16,z1+ov-.02,x1+ov,ry-.04,z1+ov+.05,sc3(rc,.45));
 mr.quad([x0-ov,ry-.05,z1+ov],[x1+ov,ry-.05,z1+ov],[x1+ov,ry+rh,zm],[x0-ov,ry+rh,zm],rc,{uv:[[0,(z1-z0)*.7],[w*1.2,(z1-z0)*.7],[w*1.2,0],[0,0]],n:[0,.8,.6]});
 mr.quad([x1+ov,ry-.05,z0-ov],[x0-ov,ry-.05,z0-ov],[x0-ov,ry+rh,zm],[x1+ov,ry+rh,zm],sc3(rc,.8),{uv:[[0,(z1-z0)*.7],[w*1.2,(z1-z0)*.7],[w*1.2,0],[0,0]],n:[0,.8,-.6]});
 mp.tri([x0,ry,z1],[x0,ry,z0],[x0,ry+rh-.1,zm],hx(wall),[0,0],[1,0],[.5,1]);mp.tri([x1,ry,z0],[x1,ry,z1],[x1,ry+rh-.1,zm],hx(wall),[0,0],[1,0],[.5,1]);
 const S2=G3.cur.mbs,wd2=hx('#3a2416');S2.box(x1-.75,ry+rh*.3,zm-.2,x1-.35,ry+rh+.42,zm+.2,[1,1,1],{rep:2});S2.box(x1-.8,ry+rh+.42,zm-.25,x1-.3,ry+rh+.5,zm+.25,[.8,.8,.8]);
 mb.cyl(x0-ov,zm,0,0,0,0,3,wd2);mb.box(x0-ov-.02,ry+rh-.04,zm-.07,x1+ov+.02,ry+rh+.08,zm+.07,wd2);
 [x0-ov-.01,x1+ov-.07].forEach(bx=>{mr.quad([bx,ry-.06,z1+ov+.02],[bx+.08,ry-.06,z1+ov+.02],[bx+.08,ry+rh+.06,zm],[bx,ry+rh+.06,zm],wd2,{uv:[[0,0],[.01,0],[.01,.01],[0,.01]],n:[0,.8,.6]})});
 const dx=(x0+x1)/2;G3.cur.mbs.box(dx-.48,0,z1,dx-.36,1.2,z1+.1,[.95,.95,.95]);G3.cur.mbs.box(dx+.36,0,z1,dx+.48,1.2,z1+.1,[.95,.95,.95]);G3.cur.mbs.box(dx-.5,1.12,z1,dx+.5,1.26,z1+.11,[1,1,1]);md.quad([dx-.35,0,z1+.01],[dx+.35,0,z1+.01],[dx+.35,1.12,z1+.01],[dx-.35,1.12,z1+.01],[1,1,1],{uv:[[0,1],[.5,1],[.5,0],[0,0]],n:[0,0,1]});
 [[x0+.25],[x1-.75]].forEach(([wx])=>{if(w<3.5&&wx!==x0+.25)return;mb.box(wx-.04,.44,z1,wx+.54,.55,z1+.15,hx('#6b4226'));mb.box(wx-.2,.5,z1,wx-.04,1.12,z1+.05,hx('#2f5a3a'));mb.box(wx+.54,.5,z1,wx+.7,1.12,z1+.05,hx('#2f5a3a'));for(let i=0;i<5;i++)mb.blob(wx+i*.12+.01,.6,z1+.09,.07,.06,.06,hx(['#e8506a','#f2d24a','#ffffff','#c87af0','#ff8a5a'][i%5]),{rnd:RND,e:.12});leafy(wx+.25,.58,z1+.08,.28,.08,.08,hx('#3f8a35'),hx('#7cc85a'),RND,1);md.quad([wx,.55,z1+.01],[wx+.5,.55,z1+.01],[wx+.5,1.15,z1+.01],[wx,1.15,z1+.01],[1,1,1],{uv:[[.5,.62],[1,.62],[1,0],[.5,0]],n:[0,0,1],e:.9})});
 mb.box(dx-.62,.8,z1,dx-.48,1.05,z1+.12,hx('#ffd88a'),{e:1.3});mb.box(dx+.48,.8,z1,dx+.62,1.05,z1+.12,hx('#ffd88a'),{e:1.3});
 G3.lights.push({x:dx,y:1,z:z1+.4,r:3.2,c:[1,.7,.35]})}
const ENV={0:{sun:[.9,.8,.6],sky:[.44,.52,.62],gnd:[.25,.23,.14],fog:[.62,.78,.86],f:[35,64]},1:{sat:1.02,rays:.6,sun:[.74,.64,.5],sky:[.46,.46,.46],gnd:[.3,.25,.18],fog:[.92,.8,.6],f:[29,54]},2:{sat:1.1,rays:.45,sun:[.5,.53,.6],sky:[.38,.43,.52],gnd:[.28,.31,.36],fog:[.82,.88,.96],f:[27,52],snow:1},
 3:{sun:[.8,.7,.58],sky:[.44,.46,.54],gnd:[.26,.23,.2],fog:[.7,.72,.78],f:[31,56]},4:{sun:[.7,.78,.62],sky:[.4,.48,.42],gnd:[.22,.26,.18],fog:[.5,.58,.5],f:[23,48],rays:.5},5:{sun:[1,.55,.35],sky:[.45,.25,.22],gnd:[.3,.12,.08],fog:[.35,.16,.12],f:[23,48]},
 6:{sun:[.66,.78,.82],sky:[.36,.5,.58],gnd:[.22,.28,.27],fog:[.55,.78,.85],f:[27,52]},7:{sun:[.7,.66,.58],sky:[.48,.52,.62],gnd:[.4,.38,.33],fog:[.85,.9,1],f:[33,60]},8:{sun:[.35,.28,.5],sky:[.2,.16,.3],gnd:[.08,.06,.12],fog:[.08,.06,.14],f:[21,44],rays:.15},9:{sun:[.84,.75,.62],sky:[.46,.5,.6],gnd:[.27,.25,.17],fog:[.8,.82,.9],f:[31,58]},
 hub:{sun:[.92,.82,.62],sky:[.44,.52,.64],gnd:[.26,.24,.14],fog:[.66,.8,.92],f:[37,66]},lib:{sun:[.3,.24,.18],sky:[.5,.42,.34],gnd:[.28,.2,.15],fog:[.12,.08,.06],f:[34,60],hero:1,rays:0},dun:{sun:[.2,.18,.17],sky:[.36,.34,.4],gnd:[.2,.17,.15],fog:[.05,.04,.05],f:[18,36],hero:1},boss:{sun:[.34,.26,.22],sky:[.38,.32,.34],gnd:[.2,.14,.13],fog:[.07,.04,.05],f:[23,42],hero:1}};
function build(L){clearScene();G3.lights=[];G3.smoke=[];const R=rng((L.f||0)*977+L.W*31+L.H);
 const bi=L.kind==='hub'?'hub':L.kind==='library'?'lib':L.kind==='dungeon'?'dun':L.kind==='boss'?'boss':Math.min(9,(L.f-1)/10|0);G3.env=ENV[bi];G3.envKey=bi;
 G3.gt=tex(paintGround(L),{rep:false,near:1});
 const mb=new MB(),mbr=new MB(),mbp=new MB(),mbd=new MB(),mbs=new MB(),mbw=new MB(),mbl=new MB(),mbg=new MB(),mbwd=new MB(),gr=new MB(),mbf=new MB();const mbk=new MB(),mbt=new MB(),mbq=new MB(),mbG=new MB();G3.cur={mbs,mbf,mbwd,mbk,mbt,mbq,mbG,L};
 gr.quad([0,0,L.H],[L.W,0,L.H],[L.W,0,0],[0,0,0],[1,1,1],{uv:[[0,1],[1,1],[1,0],[0,0]],n:[0,1,0]});
 const ka=(x,y)=>kindAt(L,x,y),W=L.W,H=L.H,B=L.B;
 // liquides
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y);
  if(k==='water'||k==='shallow'||k==='bog'){const c=hx(k==='bog'?'#3e6a3a':k==='shallow'?'#3ab8c8':'#2a7ad0');mbw.quad([x,-.14,y+1],[x+1,-.14,y+1],[x+1,-.14,y],[x,-.14,y],c,{n:[0,1,0]});
   [[0,1],[0,-1],[1,0],[-1,0]].forEach(([dx,dy])=>{const n=ka(x+dx,y+dy);if(n!=='water'&&n!=='shallow'&&n!=='bog'&&n!=='void'){const bc=[1,1,1],U=[[0,.45],[1,.45],[1,0],[0,0]];if(dy===-1)mbs.quad([x,-.42,y],[x+1,-.42,y],[x+1,.04,y],[x,.04,y],bc,{n:[0,0,1],uv:U});if(dx===1)mbs.quad([x+1,-.42,y],[x+1,-.42,y+1],[x+1,.04,y+1],[x+1,.04,y],bc,{n:[-1,0,0],uv:U});if(dx===-1)mbs.quad([x,-.42,y+1],[x,-.42,y],[x,.04,y],[x,.04,y+1],bc,{n:[1,0,0],uv:U})}})}
  if(k==='lava')mbl.quad([x,-.06,y+1],[x+1,-.06,y+1],[x+1,-.06,y],[x,-.06,y],[1,1,1],{n:[0,1,0]});
  if(k==='ice')mb.quad([x,.02,y+1],[x+1,.02,y+1],[x+1,.02,y],[x,.02,y],hx('#a8cce4'),{n:[0,1,0]});
  // falaises de l'île flottante
  if(k!=='void'){[[0,1],[1,0],[-1,0],[0,-1]].forEach(([dx,dy])=>{if(ka(x+dx,y+dy)!=='void')return;const d=1.6+hh(x,y)*2.2,c=hx('#6a4a30'),cd=hx('#3a2414');
   const A=dy===1?[[x,y+1],[x+1,y+1]]:dy===-1?[[x+1,y],[x,y]]:dx===1?[[x+1,y+1],[x+1,y]]:[[x,y],[x,y+1]];
   const wb=-1.05;mb.quad([A[0][0],-d,A[0][1]],[A[1][0],-d,A[1][1]],[A[1][0],wb,A[1][1]],[A[0][0],wb,A[0][1]],c,{n:[dx,0,dy],cs:[cd,cd,c,c]});
   mbs.quad([A[0][0],wb,A[0][1]],[A[1][0],wb,A[1][1]],[A[1][0],.02,A[1][1]],[A[0][0],.02,A[0][1]],[1,1,1],{n:[dx,0,dy],uv:[[0,1.07],[1,1.07],[1,0],[0,0]]});
   const o=.16,j=(hh(x*3+dx,y*3+dy)-.5)*.04,cc=hx(['#8a6e52','#7e6448','#957a5c'][(hh(y,x)*3)|0]);
   if(dy)mb.box(x+.03,-.02,dy>0?y+1-.05:y-o,x+.97,.1+j,dy>0?y+1+o:y+.05,cc,{top:sc3(cc,1.2)});else mb.box(dx>0?x+1-.05:x-o,-.02,y+.03,dx>0?x+1+o:x+.05,.1+j,y+.97,cc,{top:sc3(cc,1.2)});
   if((k==='grass'||k==='flowers'||k==='tall')&&hh(x*7,y*5)<.22)leafy(A[0][0]+(A[1][0]-A[0][0])*.5+dx*.1,.15,A[0][1]+(A[1][1]-A[0][1])*.5+dy*.1,.3,.22,.3,hx('#3f8a35'),hx('#86d058'),R,1.2)})}}
 // herbes hautes et fleurs
 const grassy=k=>k==='grass'||k==='flowers'||k==='tall'||k==='forest'||k==='swamp';
 const gc=B?hx(B.gr[1]):hx('#5aa83a');const dens=G3.q?1:.4;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=ka(x,y),t=L.map[y*W+x];if(!grassy(k))continue;
  if((L.kind==='hub'&&(t===4||t===6))||L.kind==='dungeon')continue;
  const fo=B&&B.edge&&B.edge.k==='foliage';const n=Math.round((k==='tall'?5:k==='swamp'?2.4:k==='forest'?2.6:fo?2.4:1.4)*dens+R()*.8);
  for(let i=0;i<n;i++){const px=x+R(),pz=y+R(),h=(k==='tall'?.48:fo?.27:.21)+R()*.2,r=R(),col=k==='swamp'?hx('#6a7a3a'):sc3(r<.18?lerp3(gc,[.95,.92,.45],.35):r<.4?lerp3(gc,[.15,.35,.12],.35):lerp3(gc,[1,1,.75],.15*R()),1.02+R()*.16);mbg.tuft(px,pz,.36+R()*.18,h*1.25,(R()-.5)*.9,col,[0,0,.5,1],.05*h)}
  if(k==='flowers'||(R()<.1&&k==='grass'))for(let i=0;i<(k==='flowers'?4:2);i++)mbg.tuft(x+R(),y+R(),.4,.32+R()*.15,(R()-.5)*.8,[1,1,1],[.5,0,1,1],.04)}
 // décor
 for(const o of L.objs){if(!o.n||SMALL[o.n])continue;prop(mb,o,R);if(o.li){const c=o.n==='obelisk'?[.4,.8,1]:o.n==='crystalP'?[.6,.4,1]:o.n==='crystalR'?[1,.4,.2]:o.n==='crystal'?[.5,.75,1]:[1,.68,.32];G3.lights.push({x:o.x/T,y:o.n==='torch'?1.5:1.4,z:o.y/T-.35,r:o.n==='brazier'||o.n==='torch'?5:3.8,c})}}
 if(L.kind==='field'&&B.edge.k==='foliage')for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(L.map[y*W+x]===4&&R()<.5&&!L.objs.some(o=>o.edge&&(o.x/T|0)===x&&(o.y/T|0)===y))tree(mb,x+.5,y+.5,B.edgeDeco||'tree',R);
 // terrain par type de lieu
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=L.map[y*W+x];
  if(L.kind==='hub'){
   if(t===8)prop(mb,{x:x*T+8,y:y*T+14,n:'bush'},R);
   if(t===12)prop(mb,{x:x*T+8,y:y*T+14,n:'rock'},R);
   if(t===7){const w7=(dx,dy)=>{let n=0,cx=x,cy=y;while(L.map[cy*W+cx]===7&&n<40){n++;cx+=dx;cy+=dy}return n};const hrun=w7(1,0)+w7(-1,0),vrun=w7(0,1)+w7(0,-1),hz=hrun>=vrun;
    if(!(hz&&L.map[(y-1)*W+x]===7&&w7(0,-1)<3&&(w7(1,0)+w7(-1,0))<=hrun)&&!(!hz&&L.map[y*W+x-1]===7&&w7(-1,0)<3)){const PB=['#6a4426','#7a5030','#5e3c22','#86583a'];
    for(let i=0;i<4;i++){const ox=hz?x+.125+i*.25:x+.5,oz=hz?y+.5:y+.125+i*.25,hgt=1.15+hh(x*4+i,y)*.3,c=hx(PB[(hh(i,x+y)*4)|0]);
     mb.cyl(ox,oz,0,hgt,.115,.11,7,c,{c0:sc3(c,.6)});mb.cyl(ox,oz,hgt,hgt+.24,.11,0,7,sc3(c,1.18))}
    for(const by of[.35,.85]){if(hz)mb.box(x-.02,by,y+.6,x+1.02,by+.1,y+.68,hx('#4a2e18'));else mb.box(x+.6,by,y-.02,x+.68,by+.1,y+1.02,hx('#4a2e18'))}
    if(hh(x,y*3)>.7)mb.box(hz?x+.4:x+.58,.55,hz?y+.62:y+.4,hz?x+.6:x+.7,.62,hz?y+.7:y+.6,hx('#9aa0a8'))}}
   if(t===9){mbwd.box(x,.0,y,x+1,.14,y+1,[1,1,1]);if(L.map[(y-1)*W+x]!==9){mb.cyl(x+.2,y+.1,0,.6,.06,.06,5,hx('#5a3a22'));mb.box(x,.5,y+.05,x+1,.58,y+.15,hx('#6b4226'))}if(L.map[(y+1)*W+x]!==9){mb.cyl(x+.2,y+.9,0,.6,.06,.06,5,hx('#5a3a22'));mb.box(x,.5,y+.85,x+1,.58,y+.95,hx('#6b4226'))}}}
  if(L.kind==='field'){
   if(t===4){const ek=B.edge.k;if(ek==='rock'&&G3.cur.mbt){const rk={givre:'rockS',sable:'rockD',obsi:'rockV',perle:'rockR'}[B.mat]||'rock',sz=(1.3+hh(x,y)*.8)*(y>H-3?.55:1);ptree(G3.cur.mbt,x+.5+(hh(y,x)-.5)*.3,y+.75,rk,sz,R);if(hh(x*3,y)>.5)ptree(G3.cur.mbt,x+.15,y+.35,rk,sz*.7,R)}
    else if(ek==='rock'){const h=(.9+hh(x,y)*1.2)*(y>H-3?.45:1);mb.blob(x+.5,h*.45,y+.5,.75,h*.55,.7,hx(B.edge.c[1]),{top:hx(B.edge.c[2]),bot:hx(B.edge.c[0]),rnd:R,jit:.25});if(G3.env.snow)mb.blob(x+.5,h*.85,y+.5,.5,.18,.45,hx('#f4f8ff'),{rnd:R})}
    if(ek==='wall'){const h=2.2+hh(x,y)*1.4;mbp.box(x,0,y,x+1,h,y+1,hx(['#d8c8a8','#c8a888','#e0d0b8'][(hh(y,x)*3)|0]),{rep:.5});mb.box(x-.05,h,y-.05,x+1.05,h+.12,y+1.05,hx('#6a3a2a'))}
    if(ek==='hedge')mb.box(x,0,y,x+1,.9,y+1,hx('#3f8a35'),{top:hx('#5aa848')})}
   if(t===8&&L.map[y*W+x-1]!==8&&L.map[(y-1)*W+x]!==8){const fx=x+1,fz=y+1;mbs.cyl(fx,fz,0,.45,1.2,1.2,16,[1,1,1],{top:hx('#8a8274'),rep:3});mbw.quad([fx-1.05,.4,fz+1.05],[fx+1.05,.4,fz+1.05],[fx+1.05,.4,fz-1.05],[fx-1.05,.4,fz-1.05],hx('#3a90e0'),{n:[0,1,0]});mb.cyl(fx,fz,.4,1.2,.14,.12,8,hx('#b8b0a0'));mb.blob(fx,1.25,fz,.22,.15,.22,hx('#d8d0c0'),{rnd:R})}}
  if(L.kind==='town'&&t===4){const edge=x===0||y===0||x===W-1||y===H-1;mbs.box(x,0,y,x+1,edge?1.5:1.2,y+1,[1,1,1]);if((x+y)%2)mbs.box(x+.15,edge?1.5:1.2,y+.15,x+.85,(edge?1.5:1.2)+.3,y+.85,[1,1,1])}
  if(L.kind==='library'&&t===4){const top=y<2;mbs.box(x,0,y,x+1,top?2.6:1.1,y+1,[.9,.85,.8],{top:[.7,.62,.55]})}
  if(L.kind==='dungeon'||L.kind==='boss'){if(t===9){const ir=hx('#4a4c54'),dk=hx('#17171c'),br=hx('#7a6a50');mb.box(x+.04,0,y+.04,x+.96,.035,y+.96,ir);mb.box(x+.04,.035,y+.04,x+.96,.06,y+.1,br);mb.box(x+.04,.035,y+.9,x+.96,.06,y+.96,br);mb.box(x+.04,.035,y+.1,x+.1,.06,y+.9,br);mb.box(x+.9,.035,y+.1,x+.96,.06,y+.9,br);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cxx=x+.225+i*.275,czz=y+.25+j*.2625;mb.box(cxx-.06,.035,czz-.05,cxx+.06,.045,czz+.05,dk)}
   for(const [a,b] of[[.12,.12],[.88,.12],[.12,.88],[.88,.88]])mb.box(x+a-.03,.06,y+b-.03,x+a+.03,.085,y+b+.03,hx('#b8a070'))}
  if(t===4){const dc=hx(dunCol(L.f)[1]),wh=L.kind==='boss'?2:1.5;mbs.box(x,0,y,x+1,wh,y+1,sc3(dc,1.6),{top:sc3(dc,1.15)})}}}
 if(L.kind==='dungeon'){const d=L.door;mbd.quad([d.x/T-.6,0,d.y/T-.48],[d.x/T+.6,0,d.y/T-.48],[d.x/T+.6,1.7,d.y/T-.48],[d.x/T-.6,1.7,d.y/T-.48],[1,1,1],{uv:[[0,1],[.5,1],[.5,0],[0,0]],n:[0,0,1]});
  (L.traps||[]).forEach(tp=>{if(tp.k!=='arrow')return;const ir=hx('#3c3e46'),st=hx('#8a8070'),dk=hx('#0e0c0c'),ri=hx('#b89a5a');
  // B(a,b,h0,h1,d0,d1) : a,b = position latérale le long du mur (0..1), d = avancée hors du mur
  const B=(a,b,h0,h1,d0,d1,c)=>{if(tp.dy>0)mb.box(tp.x+a,h0,tp.y+1+d0,tp.x+b,h1,tp.y+1+d1,c);else if(tp.dx>0)mb.box(tp.x+1+d0,h0,tp.y+a,tp.x+1+d1,h1,tp.y+b,c);else mb.box(tp.x-d1,h0,tp.y+a,tp.x-d0,h1,tp.y+b,c)};
  B(.14,.86,.22,1.12,0,.06,ir);B(.18,.82,.26,1.08,.06,.09,st);
  B(.3,.7,.46,.82,.09,.2,st);B(.34,.66,.82,.9,.09,.17,st);B(.3,.36,.4,.46,.09,.15,st);B(.64,.7,.4,.46,.09,.15,st);
  B(.43,.57,.56,.7,.2,.22,dk);B(.48,.52,.61,.65,.22,.27,hx('#c8ccd4'));B(.4,.6,.53,.56,.2,.24,ri);B(.4,.6,.7,.73,.2,.24,ri);B(.4,.43,.53,.73,.2,.24,ri);B(.57,.6,.53,.73,.2,.24,ri);
  B(.36,.46,.74,.8,.2,.21,dk);B(.54,.64,.74,.8,.2,.21,dk);
  for(const [a,h] of[[.2,.3],[.8,.3],[.2,1.02],[.8,1.02]])B(a-.03,a+.03,h-.03,h+.03,.06,.1,ri)})}
 if(L.kind==='field'){const s=L.start,p=L.portal;
  const ax=s.x/T,az=s.y/T+1.2;mbs.box(ax-1.3,0,az-.25,ax-.9,1.9,az+.25,[1,1,1]);mbs.box(ax+.9,0,az-.25,ax+1.3,1.9,az+.25,[1,1,1]);mbs.box(ax-1.45,1.9,az-.3,ax+1.45,2.25,az+.3,[1,1,1]);mb.box(ax-.25,1.95,az+.3,ax+.25,2.2,az+.34,hx('#c9a24a'),{e:.4});
  const px=p.x/T,pz=p.y/T;mb.blob(px,0,pz-1.3,2.6,1.9,1.5,hx('#5a6a3a'),{top:hx('#4f8a36'),bot:hx('#4a3a28'),rnd:R,jit:.18,half:1});
  mbs.box(px-1.05,0,pz-.35,px-.7,1.55,pz+.1,[1,1,1]);mbs.box(px+.7,0,pz-.35,px+1.05,1.55,pz+.1,[1,1,1]);mbs.box(px-1.1,1.5,pz-.4,px+1.1,1.85,pz+.15,[1,1,1]);
  mbd.quad([px-.7,0,pz+.02],[px+.7,0,pz+.02],[px+.7,1.5,pz+.02],[px-.7,1.5,pz+.02],[1,1,1],{uv:[[0,1],[.5,1],[.5,0],[0,0]],n:[0,0,1]});mb.box(px-.15,1.55,pz+.12,px+.15,1.75,pz+.16,hx('#c8322f'))}
 if(L.kind==='town'){const e=L.exit;mbs.box(e.x/T-1.6,0,1.6,e.x/T-1.1,2.3,2.2,[1,1,1]);mbs.box(e.x/T+1.1,0,1.6,e.x/T+1.6,2.3,2.2,[1,1,1]);mbs.box(e.x/T-1.7,2.2,1.5,e.x/T+1.7,2.6,2.3,[1,1,1]);
  [[e.x/T-2.2,3.2],[e.x/T+2.2,3.2],[e.x/T-5,8.5],[e.x/T+5,8.5]].forEach(([bx,bz])=>{mb.cyl(bx,bz,0,2.2,.05,.05,5,hx('#6b4226'));mb.quad([bx,1.1,bz+.02],[bx+.55,1.1,bz+.02],[bx+.55,2.1,bz+.02],[bx,2.1,bz+.02],hx('#b0302c'),{n:[0,0,1],ss:[.08,.08,0,0]});mb.quad([bx+.17,1.45,bz+.03],[bx+.38,1.45,bz+.03],[bx+.38,1.75,bz+.03],[bx+.17,1.75,bz+.03],hx('#e7c46a'),{n:[0,0,1],e:.3})})}
 (L.houses||[]).forEach(h=>house(mb,mbr,mbp,mbd,h[0],h[1],h[2],h[3],h[4]||'#a33f3f',h[5]||'#d8c8a8',h[6]));
 if(L.castle){const st=[1,1,1],S=mbs,slate=hx('#3d4a66'),slateD=hx('#2a3448'),dkw=hx('#120c0a'),gold=hx('#e7c46a');
  const merl=(x0,x1,z0,z1,y,step,alongX)=>{if(alongX){for(let x=x0;x<x1-.1;x+=step)S.box(x,y,z0,Math.min(x1,x+step*.55),y+.38,z1,st)}else{for(let z=z0;z<z1-.1;z+=step)S.box(x0,y,z,x1,y+.38,Math.min(z1,z+step*.55),st)}};
  const tower=(tx,tz,r,h,flag)=>{S.cyl(tx,tz,0,h,r*1.08,r,16,st,{rep:3});S.cyl(tx,tz,h,h+.35,r*1.2,r*1.2,16,[.9,.9,.9],{rep:3});
   for(let k=0;k<10;k++){const a=k/10*Math.PI*2,cx=tx+Math.cos(a)*r*1.12,cz=tz+Math.sin(a)*r*1.12;S.box(cx-.13,h+.35,cz-.13,cx+.13,h+.7,cz+.13,st)}
   mb.cyl(tx,tz,h+.2,h+2.3,r*1.02,0,16,slate,{c0:slateD});mb.cyl(tx,tz,h+2.3,h+3.1,.03,.03,4,hx('#2a2a30'));mb.quad([tx,h+2.55,tz],[tx+.85,h+2.7,tz],[tx+.85,h+3.08,tz],[tx,h+3.15,tz],hx(flag),{n:[0,0,1]});mb.cyl(tx,tz,h+2.25,h+2.35,.08,.08,6,gold,{e:.3});
   for(let k=0;k<3;k++){const yy=1.4+k*((h-2)/2.2);mb.box(tx-.07,yy,tz+r*1.02,tx+.07,yy+.55,tz+r*1.06,dkw);mb.box(tx-.15,yy+.12,tz+r*1.02,tx+.15,yy+.2,tz+r*1.06,dkw)}};
  // remparts avant et côtés
  S.box(19.4,0,5.9,34.6,2.6,7,st,{rep:2});merl(19.4,34.6,6.72,7,2.6,.7,1);merl(19.4,34.6,5.9,6.15,2.6,.7,1);
  S.box(19.2,0,3,20.2,2.6,6.8,st,{rep:2});S.box(33.8,0,3,34.8,2.6,6.8,st,{rep:2});merl(19.2,19.5,3,6.8,2.6,.7,0);merl(34.5,34.8,3,6.8,2.6,.7,0);
  // donjon à étage
  S.box(22.2,0,2,31.8,5.2,5.9,st,{rep:2});mb.box(22.1,5.15,1.9,31.9,5.35,6,hx('#bfb6a2'));
  S.box(23.4,5.35,2.5,30.6,7.6,5.4,st,{rep:2});mb.box(23.3,7.55,2.4,30.7,7.72,5.5,hx('#bfb6a2'));merl(22.2,31.8,5.62,5.9,5.35,.75,1);
  {const x0=23.3,x1=30.7,z0=2.4,z1=5.5,ry=7.72,rh=2.1,zm=(z0+z1)/2;mbr.quad([x0-.2,ry,z1+.2],[x1+.2,ry,z1+.2],[x1+.2-.6,ry+rh,zm],[x0-.2+.6,ry+rh,zm],slate,{uv:[[0,2],[8,2],[8,0],[0,0]],n:[0,.8,.6]});mbr.quad([x1+.2,ry,z0-.2],[x0-.2,ry,z0-.2],[x0-.2+.6,ry+rh,zm],[x1+.2-.6,ry+rh,zm],slateD,{uv:[[0,2],[8,2],[8,0],[0,0]],n:[0,.8,-.6]});
   mbr.tri([x0-.2,ry,z1+.2],[x0-.2,ry,z0-.2],[x0+.4,ry+rh,zm],slateD,[0,0],[2,0],[1,1]);mbr.tri([x1+.2,ry,z0-.2],[x1+.2,ry,z1+.2],[x1-.4,ry+rh,zm],slate,[0,0],[2,0],[1,1]);mb.box(x0+.4,ry+rh-.04,zm-.06,x1-.4,ry+rh+.06,zm+.06,gold);
   for(const fx of[24.6,29.4]){S.box(fx-.3,ry+.3,zm+.6,fx+.3,ry+1.5,zm+1.1,st);mb.cyl(fx,zm+.85,ry+1.5,ry+2.2,.42,0,4,slate)}}
  // fenêtres éclairées du donjon (deux étages)
  for(let k=0;k<5;k++){const wx=23.4+k*1.75;mb.box(wx-.05,3.05,5.9,wx+.55,4.35,5.94,dkw);mbd.quad([wx,3.1,5.95],[wx+.5,3.1,5.95],[wx+.5,4.2,5.95],[wx,4.2,5.95],[1,1,1],{uv:[[.5,.62],[1,.62],[1,0],[.5,0]],n:[0,0,1],e:.9})}
  for(let k=0;k<4;k++){const wx=24.2+k*1.75;mb.box(wx-.05,5.9,5.4,wx+.5,6.95,5.44,dkw);mbd.quad([wx,5.95,5.45],[wx+.45,5.95,5.45],[wx+.45,6.85,5.45],[wx,6.85,5.45],[1,1,1],{uv:[[.5,.62],[1,.62],[1,0],[.5,0]],n:[0,0,1],e:.9})}
  // quatre tours
  tower(19.7,6.4,1.05,4.4,'#a8302c');tower(34.3,6.4,1.05,4.4,'#2a3f8f');tower(19.9,2.5,.95,5.8,'#2a3f8f');tower(34.1,2.5,.95,5.8,'#a8302c');
  // porterie
  S.box(25.2,0,6.6,28.8,3.5,7.25,st,{rep:2});merl(25.2,28.8,7,7.25,3.5,.6,1);mb.box(25.1,3.45,6.55,28.9,3.55,7.3,hx('#bfb6a2'));
  mb.box(26,0,7.25,28,2.1,7.3,dkw);for(let k=0;k<7;k++)mb.box(26.1+k*.28,.1,7.3,26.16+k*.28,2.1,7.34,hx('#4a4038'));for(let k=0;k<3;k++)mb.box(26,.5+k*.6,7.3,28,.55+k*.6,7.34,hx('#4a4038'));
  for(let a=0;a<8;a++){const t0=a/8*Math.PI,t1=(a+1)/8*Math.PI;mb.quad([27-Math.cos(t0)*1.08,2.1+Math.sin(t0)*.55,7.26],[27-Math.cos(t1)*1.08,2.1+Math.sin(t1)*.55,7.26],[27-Math.cos(t1)*1.25,2.1+Math.sin(t1)*.7,7.27],[27-Math.cos(t0)*1.25,2.1+Math.sin(t0)*.7,7.27],hx('#bfb6a2'),{n:[0,0,1]})}
  mb.box(26.6,2.95,7.25,27.4,3.35,7.3,gold,{e:.25});
  // bannières de part et d'autre de la porte
  [[24.3],[28.9]].forEach(([bx])=>{mb.box(bx-.05,2.5,7.0,bx+.85,2.56,7.1,hx('#3a2a1a'));mb.quad([bx,1,7.02],[bx+.8,1,7.02],[bx+.8,2.5,7.02],[bx,2.5,7.02],hx('#2a3f8f'),{n:[0,0,1]});mb.tri([bx,1,7.02],[bx+.8,1,7.02],[bx+.4,.7,7.02],hx('#2a3f8f'));mb.quad([bx+.25,1.6,7.03],[bx+.55,1.6,7.03],[bx+.55,2.05,7.03],[bx+.25,2.05,7.03],gold,{n:[0,0,1],e:.3})});
  for(let x=20.8;x<34;x+=2.2){if(x>24&&x<30.5)continue;mb.box(x,1.3,7.0,x+.1,1.9,7.03,dkw)}
  G3.lights.push({x:27,y:2.6,z:8,r:4,c:[1,.75,.4]})}
 if(L.kind==='hub')for(let i=0;i<5;i++)mb.blob(W/2+(R()-.5)*20,-4-R()*2,H/2+(R()-.5)*14,6+R()*3,3,5,hx('#5a4030'),{top:hx('#6a4a30'),bot:hx('#2a1a10'),rnd:R});
 G3.stoneTex=tex(stoneFor(L),{});
 const add=(m,tx,kind)=>{const g=m.up();if(g){g.tex=tx;g.kind=kind||'w';MESH.push(g)}};
 add(gr,G3.gt,'ground');add(mb,TX.white);add(mbr,TX.roof);add(mbp,TX.plaster);add(mbs,G3.stoneTex);add(mbwd,TX.wood);add(mbk,TX.books);add(mbd,TX.door,'cut');add(mbg,TX.grass,'cut');add(mbt,TX.ptree,'cut');add(mbq,TX.pprop,'cut');{const gt=goodsTex();if(gt)add(mbG,gt,'cut')}add(mbw,TX.white,'water');add(mbf,TX.leaf,'cut');add(mbl,TX.white,'lava');
 G3.lv=L}
function stoneFor(L){const c=L.kind==='dungeon'||L.kind==='boss'?dunCol(L.f):L.kind==='hub'?['#8a8478','#7d776c','#968f82']:(L.B&&L.B.edge.k==='rock'?L.B.edge.c:['#9a9488','#8a8478','#aaa496']);
 return cnv(128,128,q=>{q.fillStyle=shade(c[1],-.55);q.fillRect(0,0,128,128);for(let y=0;y<128;y+=16)for(let x=(y/16)%2?-16:0;x<128;x+=32){q.fillStyle=shade(c[(RND()*3)|0],(RND()-.5)*.15);q.fillRect(x+2,y+2,28,12);q.fillStyle='rgba(255,255,255,.2)';q.fillRect(x+2,y+2,28,2);q.fillStyle='rgba(0,0,0,.28)';q.fillRect(x+2,y+12,28,2)}
  for(let i=0;i<20;i++){q.fillStyle='rgba(70,110,50,.35)';q.fillRect(RND()*128,RND()*128,4+RND()*6,2)}})}
// ---------- atlas des sprites ----------
const AT={c:cnv(2048,2048),map:new Map(),x:1,y:1,row:0,tex:null};AT.q=AT.c.getContext('2d');
AT.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,AT.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2048,2048,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
function atlas(img){let e=AT.map.get(img);if(e)return e;const w=img.width,h=img.height;if(!w)return null;
 if(AT.x+w+1>2048){AT.x=1;AT.y+=AT.row+1;AT.row=0}if(AT.y+h+1>2048){AT.map.clear();AT.x=1;AT.y=1;AT.row=0;AT.q.clearRect(0,0,2048,2048)}
 gl.bindTexture(gl.TEXTURE_2D,AT.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,AT.x,AT.y,gl.RGBA,gl.UNSIGNED_BYTE,img);
 e={u0:AT.x/2048,v0:AT.y/2048,u1:(AT.x+w)/2048,v1:(AT.y+h)/2048,w,h};AT.map.set(img,e);AT.x+=w+1;AT.row=Math.max(AT.row,h);return e}
// ---------- tampons dynamiques ----------
function dynBuf(){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const bufs=[];[3,3,3,2,1,1].forEach((s,i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,0,0);bufs.push(b)});gl.bindVertexArray(null);return{vao,bufs}}
const SPR=dynBuf(),SHD=dynBuf();
function fill(d,mb){gl.bindVertexArray(d.vao);[mb.p,mb.n,mb.c,mb.u,mb.s,mb.e].forEach((a,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,d.bufs[i]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW)});return mb.p.length/3}
// ---------- tampons d'image ----------
let FB=null;
function mkTex(w,h,fmt,ifmt,type,filt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function mkFB(ct,dt){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ct,0);if(dt)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dt,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return f}
function setupFB(w,h){if(FB){[FB.ct,FB.dt,FB.a,FB.b,FB.c,FB.d].forEach(t=>gl.deleteTexture(t));[FB.m,FB.fa,FB.fb,FB.fc,FB.fd].forEach(f=>gl.deleteFramebuffer(f))}
 const hw=Math.max(1,w>>1),hh2=Math.max(1,h>>1);FB={w,h,hw,hh:hh2};FB.ct=mkTex(w,h,gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE,gl.LINEAR);FB.dt=mkTex(w,h,gl.DEPTH_COMPONENT,gl.DEPTH_COMPONENT24,gl.UNSIGNED_INT,gl.NEAREST);FB.m=mkFB(FB.ct,FB.dt);
 FB.a=mkTex(hw,hh2,gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE,gl.LINEAR);FB.b=mkTex(hw,hh2,gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE,gl.LINEAR);FB.c=mkTex(hw,hh2,gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE,gl.LINEAR);FB.d=mkTex(hw,hh2,gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE,gl.LINEAR);
 FB.fa=mkFB(FB.a);FB.fb=mkFB(FB.b);FB.fc=mkFB(FB.c);FB.fd=mkFB(FB.d)}
const QUAD=gl.createVertexArray();gl.bindVertexArray(QUAD);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
function pass(p,fb,w,h,texs,un){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.useProgram(p.p);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(p.u[k],i);i++}
 for(const k in un){const v=un[k];if(Array.isArray(v))gl.uniform2fv(p.u[k],v);else gl.uniform1f(p.u[k],v)}gl.bindVertexArray(QUAD);gl.drawArrays(gl.TRIANGLES,0,3)}
// ---------- caméra et projection ----------
const CAM={x:0,z:0,vp:null,eye:[0,0,0],near:.5,far:90};
G3.kindAt=kindAt;G3.baseCol=baseCol;G3.lootCanvas=o=>lootCanvas(o);
G3.proj=(x,y,h)=>{const m=CAM.vp;if(!m)return[0,0,1];const X=x/T,Y=(h||0)/T,Z=y/T;const cxp=m[0]*X+m[4]*Y+m[8]*Z+m[12],cyp=m[1]*X+m[5]*Y+m[9]*Z+m[13],cw=m[3]*X+m[7]*Y+m[11]*Z+m[15];return[(cxp/cw+1)/2*VW,(1-cyp/cw)/2*VH,cw]};
// ---------- rendu ----------
let lastW=0,lastH=0;
G3.render=function(){
 const L=LV;if(G3.lv!==L)build(L);
 const dpr=Math.min(window.devicePixelRatio||1,G3.q?1.5:1),W=Math.max(2,Math.round(cvs.clientWidth*dpr)),H=Math.max(2,Math.round(cvs.clientHeight*dpr));
 if(W!==lastW||H!==lastH){cvs.width=W;cvs.height=H;lastW=W;lastH=H;setupFB(W,H)}
 const E=G3.env;
 // caméra
 let tx=P.x/T,tz=P.y/T;const mx=Math.min(10,L.W/2),mz=Math.min(7,L.H/2);tx=Math.max(mx,Math.min(L.W-mx,tx));if(L.castle){const nx=Math.max(0,Math.min(1,(Math.min(P.x/T-15,39-P.x/T))/3));tz-=Math.max(0,Math.min(1,(12-tz)/3.5))*5*nx;tz=Math.max(1.5,Math.min(L.H-3.5,tz))}else tz=Math.max(mz,Math.min(L.H-3.5,tz));
 if(!CAM.init||CAM.lv!==L){CAM.x=tx;CAM.z=tz;CAM.init=1;CAM.lv=L}const k=.12;CAM.x+=(tx-CAM.x)*k;CAM.z+=(tz-CAM.z)*k;
 const eye=[CAM.x,20,CAM.z+17.5],tgt=[CAM.x,.4,CAM.z];CAM.eye=eye;
 const proj=persp(29*Math.PI/180,W/H,CAM.near,CAM.far),view=lookAt(eye,tgt,[0,1,0]);CAM.vp=mul(proj,view);
 // lumières proches
 const ls=G3.lights.map(l=>({l,d:Math.hypot(l.x-CAM.x,l.z-CAM.z)})).sort((a,b)=>a.d-b.d).slice(0,E.hero?7:8).map(o=>o.l);
 if(E.hero)ls.unshift({x:P.x/T,y:2.2,z:P.y/T+.4,r:11,c:[1.45,1.12,.8]});
 const lp=new Float32Array(32),lc=new Float32Array(24);ls.slice(0,8).forEach((l,i)=>{const fl=1+Math.sin(time*9+i*3)*.06;lp.set([l.x,l.y,l.z,l.r],i*4);lc.set(sc3(l.c,fl),i*3)});
 const useFB=G3.q>0;
 gl.bindFramebuffer(gl.FRAMEBUFFER,useFB?FB.m:null);gl.viewport(0,0,W,H);
 const fc=E.fog;gl.clearColor(fc[0],fc[1],fc[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
 const sd=[-.42,.82,.38],sl=Math.hypot(...sd);
 const setU=(p,o)=>{gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.u_vp,false,CAM.vp);gl.uniform1f(p.u.u_time,time);if(p.u.u_pp)gl.uniform4fv(p.u.u_pp,[P.x/T,P.y/T,SV.cls==='tamer'?pet.x/T:-99,SV.cls==='tamer'?pet.y/T:-99]);
  if(p.u.u_sunDir)gl.uniform3fv(p.u.u_sunDir,sd.map(v=>v/sl));gl.uniform3fv(p.u.u_sunCol,E.sun);gl.uniform3fv(p.u.u_sky,E.sky);if(p.u.u_gnd)gl.uniform3fv(p.u.u_gnd,E.gnd);gl.uniform3fv(p.u.u_fogCol,E.fog);gl.uniform2fv(p.u.u_fog,E.f);gl.uniform3fv(p.u.u_eye,eye);
  if(p.u.u_lp){gl.uniform4fv(p.u.u_lp,lp);gl.uniform3fv(p.u.u_lc,lc);gl.uniform1i(p.u.u_nl,Math.min(8,ls.length))}};
 setU(PW);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(PW.u.u_tex,0);gl.uniform1f(PW.u.u_unlit,0);gl.uniform1f(PW.u.u_aout,0);gl.uniform3fv(PW.u.u_pl,[P.x/T,.9,P.y/T]);{const near=mobs.filter(m=>Math.abs(m.x-P.x)<T*12&&Math.abs(m.y-P.y)<T*8).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,5),arr=new Float32Array(15);near.forEach((m,i)=>{arr.set([m.x/T,.8*m.sc+(MOB[m.type].fly?.6:0),m.y/T],i*3)});if(PW.u['u_pls[0]']||PW.u.u_pls){gl.uniform3fv(PW.u['u_pls[0]']||PW.u.u_pls,arr);gl.uniform1i(PW.u.u_npl,near.length)}}
 for(const m of MESH){if(m.kind==='water'||m.kind==='lava')continue;gl.uniform1f(PW.u.u_occ,0);gl.uniform1f(PW.u.u_at,m.kind==='cut'||m.kind==='ground'?.5:0);gl.bindTexture(gl.TEXTURE_2D,m.tex);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 // sprites
 gl.uniform1f(PW.u.u_occ,0);const sp=new MB(),sh=new MB();buildSprites(sp,sh);
 if(sh.p.length){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(PW.u.u_at,0);gl.uniform1f(PW.u.u_unlit,1);gl.uniform1f(PW.u.u_aout,1);gl.bindTexture(gl.TEXTURE_2D,TX.shadow);const n=fill(SHD,sh);gl.drawArrays(gl.TRIANGLES,0,n);gl.depthMask(true);gl.disable(gl.BLEND)}
 if(sp.p.length){gl.uniform1f(PW.u.u_at,.5);gl.uniform1f(PW.u.u_unlit,E.hero?.25:.6);gl.uniform1f(PW.u.u_aout,0);gl.bindTexture(gl.TEXTURE_2D,AT.tex);const n=fill(SPR,sp);gl.drawArrays(gl.TRIANGLES,0,n);
  if(SIL.length&&PW.u.u_sil){gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
   for(const [a,b,k] of SIL){gl.uniform4fv(PW.u.u_sil,k?[1,.35,.3,.55]:[.55,.85,1,.6]);gl.drawArrays(gl.TRIANGLES,a,b-a)}
   gl.uniform4fv(PW.u.u_sil,[0,0,0,0]);gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LEQUAL)}}
 // eau et lave
 setU(PWA);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 for(const m of MESH){if(m.kind!=='water'&&m.kind!=='lava')continue;gl.uniform1f(PWA.u.u_mode,m.kind==='lava'?1:0);if(PWA.u.u_wave)gl.uniform1f(PWA.u.u_wave,m.kind==='water'?.045:.012);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 gl.disable(gl.BLEND);
 if(!useFB)return;
 // post-traitement : bloom, profondeur de champ, étalonnage
 gl.disable(gl.DEPTH_TEST);
 pass(PB,FB.fa,FB.hw,FB.hh,{t:FB.ct},{thr:E.hero?.72:.88});
 for(let i=0;i<2;i++){pass(PBL,FB.fb,FB.hw,FB.hh,{t:FB.a},{d:[1.6/FB.hw,0]});pass(PBL,FB.fa,FB.hw,FB.hh,{t:FB.b},{d:[0,1.6/FB.hh]})}
 pass(PBL,FB.fd,FB.hw,FB.hh,{t:FB.ct},{d:[1.2/FB.hw,0]});pass(PBL,FB.fc,FB.hw,FB.hh,{t:FB.d},{d:[0,1.2/FB.hh]});pass(PBL,FB.fd,FB.hw,FB.hh,{t:FB.c},{d:[3/FB.hw,0]});pass(PBL,FB.fc,FB.hw,FB.hh,{t:FB.d},{d:[0,3/FB.hh]});
 const focus=Math.hypot(eye[0]-P.x/T,eye[1],eye[2]-P.y/T);
 pass(PC,null,W,H,{tc:FB.ct,td:FB.dt,tb:FB.a,tf:FB.c},{px:[1/W,1/H],near:CAM.near,far:CAM.far,focus,range:9,bloom:E.hero?.8:.3,dof:1,tm:time,rays:E.hero?0:(E.rays==null?1:E.rays),sat:E.hero?1.1:Math.min(1.06,E.sat||1.06)});
 gl.enable(gl.DEPTH_TEST)};
// ---------- sprites du monde ----------
const UPV=(()=>{const u=[0,.93,-.37];const l=Math.hypot(...u);return u.map(v=>v/l)})();
function bill(mb,img,x,y,o){const e=atlas(img);if(!e)return;o=o||{};const k=(img.sc||(img.hd?.5:1))/T,w=e.w*k*(o.sx||1),h=e.h*k*(o.sy||1)*1.06,X=x/T+(o.ox||0),Z=y/T+(o.oz||0),Y=(o.lift||0)/T;
 const rot=o.rot||0,cr=Math.cos(rot),sr=Math.sin(rot),fl=o.flip?-1:1;const R=[1,0,0],U=UPV;
 const P=(ax,ay)=>{const rx=ax*cr-ay*sr,ry=ax*sr+ay*cr;return[X+R[0]*rx+U[0]*ry,Y+U[1]*ry+.002,Z+R[2]*rx+U[2]*ry]};
 const a=P(-w/2,(o.base||0)/T),b=P(w/2,(o.base||0)/T),c=P(w/2,h+(o.base||0)/T),d=P(-w/2,h+(o.base||0)/T);
 const u0=fl>0?e.u0:e.u1,u1=fl>0?e.u1:e.u0,col=o.col||[1,1,1];
 mb.quad(a,b,c,d,col,{uv:[[u0,e.v1],[u1,e.v1],[u1,e.v0],[u0,e.v0]],n:[0,.55,.83],e:o.e||0})}
function blobS(sh,x,y,r){const X=x/T,Z=y/T,R=r/T;sh.quad([X-R,.015,Z+R*.6],[X+R,.015,Z+R*.6],[X+R,.015,Z-R*.6],[X-R,.015,Z-R*.6],[0,0,0],{uv:[[0,1],[1,1],[1,0],[0,0]],n:[0,1,0]})}
const LCACHE2=new Map();
function buildSprites(sp,sh){
 const vis=(x,y)=>Math.abs(x/T-CAM.x)<14&&y/T>CAM.z-12&&y/T<CAM.z+5;
 for(const o of LV.objs)if(o.n&&SMALL[o.n]&&vis(o.x,o.y))bill(sp,o.img,o.x,o.y+1);
 if(LV.npcs)for(const n of LV.npcs){if(!vis(n.x,n.y))continue;const fr=n.wander&&(n.vx||n.vy)?[1,0,2,0][(n.an|0)%4]:0,mv=n.vx||n.vy;let ni=npcImg(n,fr);n.mvk=(n.mvk||0)+((mv?1:0)-(n.mvk||0))*.15;
  const ph=hh(n.x|0,n.y|0)*20,cyc=(time+ph)%9;
  // de temps en temps, le PNJ tourne la tête et les épaules vers un côté
  if(!mv&&ni&&sprGet(NPCSPR[n.id]+'_q')&&cyc>6&&cyc<7.8){const side=((time+ph)/9|0)%2?1:-1;ni=[sprGet(NPCSPR[n.id]+'_q'),side<0]}
  const img=ni?ni[0]:NPCS[n.id][fr],flip=ni?ni[1]:n.vx<0;blobS(sh,n.x,n.y,7);
  if(!mv&&img.sc){// respiration : le haut du corps se soulève doucement et les bras bougent un peu
   const pr=npcParts(img),br=Math.sin(time*1.9+ph),k=img.sc,base=.5,bh=pr.cut*k*1.06,arm=Math.sin(time*.9+ph*2)*.012+(cyc>3&&cyc<4.2?Math.sin((cyc-3)*Math.PI/1.2)*.03:0);
   bill(sp,pr.lo,n.x,n.y,{base,flip});bill(sp,pr.hi,n.x,n.y,{base:base+bh+br*.22,flip,sx:1+br*.012,rot:flip?-arm:arm})}
  else{const st=Math.sin((n.an||0)*Math.PI*.5),mk=n.mvk||0;bill(sp,img,n.x,n.y,{base:ni?.5:2.5,flip,lift:Math.abs(st)*1.1*mk,rot:st*.035*mk,sy:1+Math.sin(time*2.2+n.x)*.015*(1-mk)-Math.abs(st)*.025*mk})}}
 for(const c of (LV.chests||[]))if(vis(c.x,c.y)){blobS(sh,c.x,c.y,8);const fr=!c.open?0:(time-(c.openT||-9))<.15?1:2;bill(sp,chestArt(fr),c.x,c.y+2);if(fr===2&&time-(c.openT||-9)<1.2)for(let k=0;k<1;k++)FX.push({k:'pt',x:c.x+(RND()-.5)*10,y:c.y-6,vx:(RND()-.5)*10,vy:-20-RND()*20,t:.5,c:'#ffe08a'})}
 for(const o of LOOT)if(vis(o.x,o.y)){blobS(sh,o.x,o.y,4);bill(sp,lootCanvas(o),o.x,o.y,{lift:Math.abs(Math.sin(time*5+o.x))*2.5,e:o.k==='shard'?.8:0})}
 SIL.length=0;for(const m of mobs){if(!vis(m.x,m.y))continue;const s0=sp.p.length/3;const M=MOB[m.type],img=mobImg(m),fly=MOB[m.type].fly?9+Math.sin(time*5+m.ph)*3:0;
  let sx=m.sc,sy=m.sc,rot=0,lift=0;m.mvk=(m.mvk||0)+((m._mv?1:0)-(m.mvk||0))*.15;const mk=m.mvk;
  if(m.type==='slime'){const s=Math.sin(time*6+m.ph);sx*=1+s*.06;sy*=1-s*.08}
  else{const st=Math.sin(time*(m.boss?6:8.5)+m.ph),M2=MOB[m.type];sy*=1+Math.abs(st)*.045*mk+(1-mk)*Math.sin(time*2.2+m.ph)*.02;sx*=1-Math.abs(st)*.02*mk;rot=st*(M2.quad?.025:.045)*mk;lift=Math.abs(st)*(M2.quad?.8:1.3)*mk*(m.boss?1.6:1)}
  if(m.st==='wind'){const q=Math.min(1,(1.1-(m.at||0))/1.1);sy*=1-.08*q;sx*=1+.06*q}
  blobS(sh,m.x,m.y,(MOB[m.type].fly?5:m.r+2)*(m.boss?1.2:1));
  const blink=m.f>0||(m.st==='wind'&&((time*16)|0)%2);bill(sp,img,m.x,m.y,{sx,sy,rot,flip:m._flip,lift:fly+lift,col:blink?[1.8,1.8,1.8]:[1,1,1],e:blink?.4:0,oz:.02});SIL.push([s0,sp.p.length/3,1])}
 const pv=SV.cls==='tamer'&&typeof sprOf==='function'&&sprOf('wolf',pet.vx||pet.face,pet.vy||0);if(pv&&pv[0]){const ps=(pet.alpha>0?1.35:.82),hop=pet.mv?Math.abs(Math.sin(pet.an*1.4))*1.2:0;blobS(sh,pet.x,pet.y,5*ps);bill(sp,pv[0],pet.x,pet.y,{sx:ps,sy:ps*(1+(pet.mv?0:Math.sin(time*2.4)*.02)),flip:pv[1],lift:hop,col:pet.rage>0?[1.5,.85,.65]:[1,1,1]})}
 else if(SV.cls==='tamer'&&PUP.complete&&PUP.naturalWidth){const ps=pet.alpha>0?1.4:.8;blobS(sh,pet.x,pet.y,5*ps/.8);bill(sp,PUP,pet.x,pet.y,{sx:ps,sy:ps,flip:pet.face>0,lift:Math.abs(Math.sin(pet.an*1.4))*2,col:pet.rage>0?[1.5,.8,.6]:[1,1,1]})}
 // petits animaux, posés au sol
 for(const o of CRIT){if(o.k==='fish'&&o.st==='jump'&&vis(o.x,o.y)){bill(sp,critImg(o),o.x,o.y,{flip:o.face<0,lift:o.z||0,rot:-o.face*(o.jt/.8-.5)*1.5})}if(o.k==='fish'||!vis(o.x,o.y))continue;const im=critImg(o);blobS(sh,o.x,o.y,3);bill(sp,im,o.x,o.y,{flip:o.face<0,lift:o.z||0})}
 // héros
 if(!(P.inv>0&&P.dash<=0&&P.shield<=0&&!(P.dinv>0)&&((time*20)|0)%2)){if(!HEROF)HEROF=heroFrames();
  const ad=Math.abs(P.dir.y)>Math.abs(P.dir.x)*1.1?(P.dir.y<0?'u':'d'):'s';const _dt=Math.min(.05,Math.max(0,time-(P._lt||time)));P._lt=time;const _d=Math.hypot(P.x-(P._px??P.x),P.y-(P._py??P.y));P._px=P.x;P._py=P.y;
  P.mvk=(P.mvk||0)+((P.mv?1:0)-(P.mvk||0))*Math.min(1,_dt*10);P.wph=((P.wph||0)+_d/11)%4;
  const fr=P.mv?(HEROF.w2?1+((P.wph|0)%2):[1,0,2,0][(P.wph*2|0)%4]):0;let img=HEROF[ad][fr];if(P.atkA>0&&HEROF.atk){const L=HEROF.atk[ad];img=L[Math.min(L.length-1,((1-P.atkA/(P.atkD||.4))*L.length)|0)]}
  const s=Math.sin(P.wph*Math.PI),mk=P.mvk||0,bob=Math.abs(s)*1.4*mk,br=(1-mk)*Math.sin(time*2.6)*.018,pr=P.sw>0?Math.sin((1-P.sw/.18)*Math.PI):0;
  // attaque : petit élan vers l'avant, écrasement au moment de l'impact puis retour en douceur
  const aq=P.atkA>0?1-P.atkA/(P.atkD||.4):0,lun=P.atkA>0?Math.sin(Math.min(1,aq*1.15)*Math.PI)*(1-aq*.3):0,pun=P.atkA>0?Math.exp(-Math.pow((aq-.62)/.12,2)):0;
  blobS(sh,P.x,P.y,8);
  if(P.dash>0)bill(sp,img,P.x-P.dir.x*10,P.y-P.dir.y*10,{base:2.5,sx:HSC,sy:HSC,flip:ad==='s'?P.dir.x<0:false,col:[.6,.6,1]});
  const h0=sp.p.length/3;bill(sp,img,P.x+P.dir.x*(3*pr+5*lun),P.y+P.dir.y*(2*pr+3.5*lun),{base:2.5,lift:DEATH?5*Math.min(1,(time-(P.deadT||time))/.4):bob,flip:ad==='s'?P.dir.x<0:(ad==='d'&&P.face<0&&!img.sc),rot:DEATH?(P.face<0?1:-1)*Math.PI/2*Math.min(1,(time-(P.deadT||time))/.4):-(P.dir.x*.06*mk)+s*.035*mk*(ad==='s'?0:1),sx:HSC*(1+Math.abs(s)*.03*mk-br*.5+pun*.07),sy:HSC*(1-Math.abs(s)*.035*mk+br-pun*.06),oz:DEATH?.3:.03});if(!DEATH)SIL.push([h0,sp.p.length/3,0])}}
const SIL=[];const HSC=1.12; // héros à la même taille que les PNJ
const CHI={};function chestImg(o){if(CHI[o])return CHI[o];return CHI[o]=cnv(18,16,q=>{q.fillStyle='#3a2414';q.fillRect(1,4,16,11);q.fillStyle='#8a5a2a';q.fillRect(2,5,14,9);q.fillStyle='#c9a24a';q.fillRect(2,8,14,2);if(o){q.fillStyle='#2a1a10';q.fillRect(2,1,14,4)}else{q.fillStyle='#a06a30';q.fillRect(2,1,14,4);q.fillStyle='#e7c46a';q.fillRect(8,6,2,3)}})}
function lootCanvas(o){const key=o.k+':'+(o.id||'')+':'+(o.item?o.item.r+(o.item.k||''):'')+(o.k==='gold'?(o.v>=15?'L':o.v>=10?'M':'S'):'');if(LCACHE2.has(key))return LCACHE2.get(key);
 {const ic=o.k==='pot'?sprGet('pot_hp'):o.k==='mpot'?sprGet('pot_mp'):o.k==='gold'?goldIcon(o.v):(o.k==='mat'||o.k==='node')&&MATS[o.id]?sprGet('lt_'+MATS[o.id][2]):null;if(ic){const s=o.k==='gold'?(o.v>=15?20:o.v>=10?17:13):22,c=cnv(s,s,q=>{if(o.k!=='gold'){const g=q.createRadialGradient(s/2,s/2,1,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,250,220,.55)');g.addColorStop(1,'rgba(255,250,220,0)');q.fillStyle=g;q.fillRect(0,0,s,s)}q.imageSmoothingEnabled=true;q.drawImage(ic,o.k==='gold'?0:1,o.k==='gold'?0:1,o.k==='gold'?s:s-2,o.k==='gold'?s:s-2)});LCACHE2.set(key,c);return c}}
 if(o.k==='gear'&&o.item.k&&sprGet('ic_'+o.item.k)){const ic=sprGet('ic_'+o.item.k),c=cnv(24,24,q=>{const g=q.createRadialGradient(12,13,1,12,13,12);g.addColorStop(0,RCOL[o.item.r]+'aa');g.addColorStop(1,RCOL[o.item.r]+'00');q.fillStyle=g;q.fillRect(0,0,24,24);q.imageSmoothingEnabled=true;q.drawImage(ic,1,1,22,22)});LCACHE2.set(key,c);return c}
 const c=cnv(14,16,q=>{switch(o.k){case'gold':D.c(q,'#a8761f',7,9,4.5);D.c(q,'#f6d36b',6.5,8.5,3.2);D.r(q,'#fff6c8',5,6,1,2);break;
  case'mat':case'node':{const col=MATS[o.id][1];D.p(q,shade(col,-.45),[[7,2],[12,8],[7,14],[2,8]]);D.p(q,col,[[7,3],[11,8],[7,9],[3,8]]);D.r(q,'#fff',6,4,1,2);break}
  case'heal':D.c(q,'#e4574e',5,7,2.6);D.c(q,'#e4574e',9,7,2.6);D.p(q,'#e4574e',[[2.6,8],[7,13],[11.4,8]]);break;
  case'pot':D.r(q,'#c9d6e8',6,2,2,3);D.c(q,'#c9d6e8',7,10,4.5);D.c(q,'#c8322f',7,10.5,3.4);break;
  case'gear':D.r(q,'#7a5434',2,6,10,8);D.r(q,'#e7b84c',2,8,10,2);D.r(q,RCOL[o.item.r],5,2,4,4);break;
  case'shard':D.p(q,'#e6f6ff',[[7,0],[12,8],[7,16],[2,8]]);D.r(q,'#8cc8f0',7,3,2,10);break}});LCACHE2.set(key,c);return c}
G3.ok=true;
})();

// découpe d'un sprite de PNJ en bas (jambes) et haut (buste, bras, tête) pour l'animer au repos
function npcParts(img){if(img._parts)return img._parts;const cut=Math.round(img.height*.46),top=img.height-cut;
 const hi=document.createElement('canvas');hi.width=img.width;hi.height=top;hi.getContext('2d').drawImage(img,0,0);hi.sc=img.sc;
 const lo=document.createElement('canvas');lo.width=img.width;lo.height=cut;lo.getContext('2d').drawImage(img,0,-top);lo.sc=img.sc;
 return img._parts={hi,lo,cut}}
