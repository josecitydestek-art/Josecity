// JOSE CITY – malzeme, doku, gökyüzü ve geometri altyapısı
import * as THREE from 'three';

/* ---------- rastgelelik ve gürültü ---------- */
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function noiseTile(size,cells,seed){ // döşenebilir değer gürültüsü
  const r=rng(seed),g=new Float32Array(cells*cells).map(()=>r()),o=new Float32Array(size*size);
  for(let y=0;y<size;y++){const fy=y/size*cells,iy=fy|0,ty=fy-iy,sy=ty*ty*(3-2*ty),a=iy*cells,b=((iy+1)%cells)*cells;
    for(let x=0;x<size;x++){const fx=x/size*cells,ix=fx|0,tx=fx-ix,sx=tx*tx*(3-2*tx),jx=(ix+1)%cells;
      const p=g[a+ix]+(g[a+jx]-g[a+ix])*sx,q=g[b+ix]+(g[b+jx]-g[b+ix])*sx;o[y*size+x]=p+(q-p)*sy}}
  return o}
function fbm(size,cells,oct,seed){const o=new Float32Array(size*size);let a=.5,t=0;
  for(let i=0;i<oct;i++){const n=noiseTile(size,Math.min(size,cells<<i),seed+i*17);for(let k=0;k<o.length;k++)o[k]+=n[k]*a;t+=a;a*=.55}
  for(let k=0;k<o.length;k++)o[k]/=t;return o}

const S=512;let N1,N2,N3;
export function initNoise(){N1=fbm(S,4,6,1);N2=fbm(S,32,4,7);N3=noiseTile(S,256,99)}

function build(fn,{size=S,bump=2,metres=2,aniso=8}={}){
  const col=new Uint8Array(size*size*4),nor=new Uint8Array(size*size*4),h=new Float32Array(size*size),out=[0,0,0,0],k=S/size;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,j=((y*k)|0)*S+((x*k)|0);
    fn(x/size,y/size,N1[j],N2[j],N3[j],out);
    col[i*4]=Math.max(0,Math.min(255,out[0]*255));col[i*4+1]=Math.max(0,Math.min(255,out[1]*255));col[i*4+2]=Math.max(0,Math.min(255,out[2]*255));col[i*4+3]=255;h[i]=out[3]}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,
    dx=(h[y*size+(x+1)%size]-h[y*size+(x+size-1)%size])*bump*4,dy=(h[((y+1)%size)*size+x]-h[((y+size-1)%size)*size+x])*bump*4,l=1/Math.hypot(dx,dy,1);
    nor[i*4]=(-dx*l*.5+.5)*255;nor[i*4+1]=(-dy*l*.5+.5)*255;nor[i*4+2]=(l*.5+.5)*255;nor[i*4+3]=255}
  const mk=(d,srgb)=>{const t=new THREE.DataTexture(d,size,size);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.repeat.set(1/metres,1/metres);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return{map:mk(col,true),normalMap:mk(nor,false)}}

const hash2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export function makeTextures(){
  const T={};
  T.asphalt=build((u,v,a,b,c,o)=>{const g=.335+(a-.5)*.12+(c-.5)*.11+(c>.93?.07:0);const crack=Math.abs(a-.5)<.002?.06:0;o[0]=g-crack;o[1]=g-crack+.003;o[2]=g-crack+.012;o[3]=c*.32+b*.2-crack*5},{metres:3.4,bump:.55});
  T.paving=build((u,v,a,b,c,o)=>{const row=Math.floor(v*8),uu=(u*4+(row&1)*.5)%4,cx=Math.floor(uu),fx=uu-cx,fy=v*8-row,e=Math.min(fx*2,(1-fx)*2,fy,1-fy),j=e<.035?1:0,t=(hash2(cx,row)-.5)*.09,g=.64+t+(b-.5)*.13+(a-.5)*.12-j*.25;o[0]=g;o[1]=g*.975;o[2]=g*.93;o[3]=(1-j)*.8+b*.12},{metres:2.4,bump:1.1});
  T.plaza=build((u,v,a,b,c,o)=>{const cx=Math.floor(u*3),cy=Math.floor(v*3),fx=u*3-cx,fy=v*3-cy,e=Math.min(fx,1-fx,fy,1-fy),j=e<.012?1:0,t=hash2(cx+3,cy+9),w=(cx+cy)%3===0?1:0,g=.7+(t-.5)*.07+(b-.5)*.11+(a-.5)*.08-j*.32-w*.13;o[0]=g*1.0;o[1]=g*.955;o[2]=g*.885;o[3]=(1-j)*.7+b*.08},{metres:3,bump:1});
  T.grass=build((u,v,a,b,c,o)=>{const m=b*.6+c*.4,d=(a-.5);o[0]=.25+m*.17+d*.2;o[1]=.315+m*.18+d*.08;o[2]=.135+m*.09;o[3]=c*.7+b*.6},{metres:3.2,bump:1.5});
  T.plaster=build((u,v,a,b,c,o)=>{const g=.93+(a-.5)*.09+(b-.5)*.05+(c-.5)*.03;o[0]=o[1]=o[2]=g;o[3]=b*.4+c*.22},{metres:3,bump:.4});
  T.concrete=build((u,v,a,b,c,o)=>{const e=Math.min(u*2%1,1-u*2%1,v%1,1-v),j=e<.006?1:0,hx=(u*4)%1-.5,hy=(v*2)%1-.5,h=Math.hypot(hx*.75,hy*1.5)<.024?1:0,g=.8+(a-.5)*.2+(b-.5)*.09-j*.3-h*.3;o[0]=g;o[1]=g*.99;o[2]=g*.97;o[3]=b*.2+(1-j)*.5-h*.5},{metres:3,bump:.9});
  T.brick=build((u,v,a,b,c,o)=>{const row=Math.floor(v*24),uu=u*8+(row&1)*.5,cx=Math.floor(uu)%8,fx=uu%1,fy=v*24-row,m=(fx<.045||fy<.13)?1:0,t=hash2(cx,row);const k=.72+t*.35+(b-.5)*.25;o[0]=m?.72:.8*k;o[1]=m?.7:.65*k;o[2]=m?.66:.57*k;o[3]=(1-m)*.8+b*.25},{metres:1.8,bump:1.4});
  T.wood=build((u,v,a,b,c,o)=>{const p=Math.floor(u*10),f=u*10-p,j=f<.05?1:0,t=hash2(p,4),gr=Math.sin((v*5+t*9+a*5)*6.28)*.5+.5,g=.72+t*.24+(gr-.5)*.13+(c-.5)*.1-j*.5;o[0]=g*.76;o[1]=g*.6;o[2]=g*.44;o[3]=(1-j)*.8+gr*.1},{metres:1.5,bump:1.2});
  T.roof=build((u,v,a,b,c,o)=>{const row=Math.floor(v*8),fy=v*8-row,fx=(u*8+(row&1)*.5)%1,cx=Math.floor(u*8+(row&1)*.5)%8,t=hash2(cx,row),cur=Math.sin(fx*Math.PI),g=(.72+t*.3+(b-.5)*.2)*(.55+.45*Math.min(1,fy*4));o[0]=g*.76;o[1]=g*.5;o[2]=g*.4;o[3]=cur*.8+(1-fy)*.9},{metres:2,bump:1.6});
  T.gravel=build((u,v,a,b,c,o)=>{const g=.6+(c-.5)*.42+(b-.5)*.2;o[0]=g;o[1]=g*.97;o[2]=g*.92;o[3]=c+b*.5},{metres:3,bump:1.3});
  T.hedge=build((u,v,a,b,c,o)=>{const m=b*.75+c*.25,l=Math.max(0,m-.28)*1.5;o[0]=.08+l*.36;o[1]=.16+l*.58;o[2]=.05+l*.17;o[3]=b*3},{metres:1.6,bump:2});
  T.plain=build((u,v,a,b,c,o)=>{const g=.97+(a-.5)*.05;o[0]=o[1]=o[2]=g;o[3]=0},{size:64,metres:2,bump:0});
  // makro değişim + su dalgası
  const n=new Uint8Array(256*256*4);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,j=y*2*S+x*2;n[i]=N1[j]*255;n[i+1]=N2[j]*255;n[i+2]=N1[(j+7777)%(S*S)]*255;n[i+3]=255}
  T.noise=new THREE.DataTexture(n,256,256);T.noise.wrapS=T.noise.wrapT=THREE.RepeatWrapping;T.noise.magFilter=THREE.LinearFilter;T.noise.minFilter=THREE.LinearMipmapLinearFilter;T.noise.generateMipmaps=true;T.noise.needsUpdate=true;
  T.wave=build((u,v,a,b,c,o)=>{o[0]=o[1]=o[2]=1;o[3]=a*3+b*.5},{size:256,metres:1,bump:1}).normalMap;
  return T}

/* ---------- şehir ışık haritası (gökyüzü gölgelenmesi + gece lambaları) ---------- */
export const AREA={x0:-140,z0:-110,w:280,h:220};
export const U={uAO:{value:null},uLM:{value:null},uNight:{value:0},uNoise:{value:null},uTime:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color()},uDay:{value:1},uCarRefl:{value:1}};
export class CityLight{
  constructor(){this.w=1120;this.h=880;const mk=()=>{const c=document.createElement('canvas');c.width=this.w;c.height=this.h;return c};
    this.ao=mk();this.lm=mk();this.a=this.ao.getContext('2d',{willReadFrequently:true});this.l=this.lm.getContext('2d');
    for(const c of[this.a,this.l]){c.fillStyle='#000';c.fillRect(0,0,this.w,this.h);c.setTransform(4,0,0,4,-AREA.x0*4,-AREA.z0*4)}this.l.globalCompositeOperation='lighter'}
  rect(x,z,w,d,r=0,a=1){const c=this.a;c.save();c.translate(x,z);c.rotate(-r);c.globalAlpha=a;c.fillStyle='#fff';c.fillRect(-w/2,-d/2,w,d);c.restore()}
  blob(x,z,r,a=.5){const c=this.a,g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)}
  lamp(x,z,r,rgb,a=1){const c=this.l,g=c.createRadialGradient(x,z,0,x,z,r);for(const[t,k]of[[0,1],[.2,.72],[.45,.3],[.7,.09],[1,0]])g.addColorStop(t,`rgba(${rgb},${a*k})`);c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)}
  finish(){const{w,h}=this,im=this.a.getImageData(0,0,w,h),d=im.data;let f=new Float32Array(w*h),t=new Float32Array(w*h);for(let i=0;i<f.length;i++)f[i]=d[i*4]/255;
    const blur=(R)=>{const k=1/(2*R+1);for(let y=0;y<h;y++){let s=0,o=y*w;for(let x=-R;x<=R;x++)s+=f[o+Math.max(0,x)];for(let x=0;x<w;x++){t[o+x]=s*k;s+=f[o+Math.min(w-1,x+R+1)]-f[o+Math.max(0,x-R)]}}
      for(let x=0;x<w;x++){let s=0;for(let y=-R;y<=R;y++)s+=t[Math.max(0,y)*w+x];for(let y=0;y<h;y++){f[y*w+x]=s*k;s+=t[Math.min(h-1,y+R+1)*w+x]-t[Math.max(0,y-R)*w+x]}}};
    blur(3);blur(5);blur(7);for(let i=0;i<f.length;i++){const v=255*(1-.72*Math.min(1,f[i]*1.15));d[i*4]=d[i*4+1]=d[i*4+2]=v}this.a.putImageData(im,0,0);
    this.l.setTransform(1,0,0,1,0,0);this.l.globalCompositeOperation='source-over';this.l.lineWidth=6;this.l.strokeStyle='#000';this.l.strokeRect(0,0,w,h);
    const tx=(c,s)=>{const q=new THREE.CanvasTexture(c);q.flipY=false;q.anisotropy=4;if(s)q.colorSpace=THREE.SRGBColorSpace;return q};U.uAO.value=tx(this.ao);U.uLM.value=tx(this.lm,true)}}

/* Yumuşak gölgenin aynısı, daha az örnekle: 8 örnek hemfikirse sonuç bellidir, kalan 8 yalnız gölge kenarında alınır */
{const K='shadowmap_pars_fragment',s=THREE.ShaderChunk[K],p=s.indexOf('SHADOWMAP_TYPE_PCF_SOFT'),i=p<0?-1:s.indexOf('shadow = (',p),t=o=>`texture2DCompare( shadowMap, uv + vec2( ${o} ), shadowCoord.z )`;
  if(i>0)THREE.ShaderChunk[K]=s.slice(0,i)+`float q8 = ${['0.0','dx, 0.0','0.0, dy','dx, dy','-dx, -dy','2.0 * dx, -dy','-dx, 2.0 * dy','2.0 * dx, 2.0 * dy'].map(t).join(' + ')};
if ( q8 < 0.5 || q8 > 7.5 ) return mix( 1.0, q8 > 4.0 ? 1.0 : 0.0, shadowIntensity );
`+s.slice(i)}
/* Hareketli nesnelerin gölgesi ayrı ve küçük bir haritada tutulur; durağan şehrin gölgesi her karede yeniden çizilmez */
const LIGHTS=(()=>{const s=THREE.ShaderChunk.lights_fragment_begin,a=s.match(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/);if(!a)return s;
  const d=`directLight.color *= receiveShadow ? getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.0;`;
  const k=s.indexOf(a[0]),e=s.indexOf('#endif',k)+6,r=s.indexOf('RE_Direct( directLight',e),q=s.indexOf(';',r)+1;
  return s.slice(0,e).replace('directLight.visible && receiveShadow','directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0')+`\n#if ( UNROLLED_LOOP_INDEX == 0 ) && defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )\n${d}\n#endif\n#if UNROLLED_LOOP_INDEX == 0\n`+s.slice(r,q)+'\n#endif\n'+s.slice(q)})();
/* Tüm malzemelere ortak: köşe gölgelenmesi, makro renk değişimi, gece ışığı */
export function patch(m,{wind=0,leaf=false,macro=.22,extraV='',extraF='',emis='',pre='',ground=false}={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(m.userData.uniforms)Object.assign(s.uniforms,m.userData.uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP;uniform float uTime;${pre.includes('vWin')?'attribute vec4 aWin;flat varying vec4 vWin;varying vec2 vLoc;':''}`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
${wind?`{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float w=sin(uTime*1.3+ip.x*.4+ip.z*.3+position.y*.6)*.6+sin(uTime*2.9+position.x*2.+ip.z)*.25;transformed.x+=w*${wind.toFixed(3)}*position.y;transformed.z+=w*${(wind*.6).toFixed(3)}*position.y;}`:''}
${pre.includes('vWin')?'vWin=aWin;vLoc=uv;':''}${extraV}`)
    .replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vWP=(modelMatrix*q).xyz;}`);
    let f=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWP;uniform sampler2D uAO,uLM,uNoise;uniform float uNight,uTime,uDay;uniform vec3 uSunDir,uSunCol;
vec2 cityUV(vec2 p){return vec2((p.x+140.)/280.,(p.y+110.)/220.);}
${pre}`)
    .replace('#include <lights_fragment_begin>',LIGHTS).replace('#include <map_fragment>',`#include <map_fragment>
${macro?`{vec3 n0=texture2D(uNoise,vWP.xz*.021+vWP.y*.013).rgb;vec3 n1=texture2D(uNoise,vWP.zx*.0053).rgb;diffuseColor.rgb*=1.+(n0.r+n1.b-1.)*${macro.toFixed(2)};}`:''}${extraF}`)
    .replace('#include <aomap_fragment>',`{float a=texture2D(uAO,cityUV(vWP.xz)).r;float k=${ground?'1.':'exp(-max(vWP.y-.2,0.)*.42)'};a=mix(1.,a,k);
reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a;reflectedLight.directDiffuse*=mix(1.,a,.25);
if(uNight>.01){vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 pp=vWP.xz+wn.xz*1.6;vec3 L=texture2D(uLM,cityUV(pp)).rgb;
reflectedLight.indirectDiffuse+=diffuseColor.rgb*L*uNight*${ground?'1.15':'.95*exp(-max(vWP.y-3.5,0.)*.3)'};}}
${leaf?`{vec3 vd=normalize(vWP-cameraPosition);float t=pow(max(dot(vd,uSunDir),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.2,.5)*uSunCol*t*.12;}`:''}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
${emis}`);
    if(leaf)f=f.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    f=f.replace('#include <opaque_fragment>','if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=vec3(0.);outgoingLight=clamp(outgoingLight,0.,40.);\n#include <opaque_fragment>');if(leaf)f=f.replace('#include <alphatest_fragment>','if(distance(vWP,cameraPosition)<2.2)discard;\n#include <alphatest_fragment>');s.fragmentShader=f;m.userData.shader=s};
  m.customProgramCacheKey=()=>[wind,leaf,macro,ground,extraV.length,extraF.length,emis.length,pre.length].join();return m}

/* Cam: arkasında gerçek derinliği olan odalar (interior mapping) */
const GLASS_PRE=`flat varying vec4 vWin;varying vec2 vLoc;
float hh(float n){return fract(sin(n*78.233)*43758.5453);}
vec3 room(vec3 V,vec3 N){vec3 T=normalize(cross(vec3(0.,1.,0.),N));float w=vWin.x,h=vWin.y,sd=vWin.z*91.7,kd=vWin.w;
 vec3 d=vec3(dot(V,T),V.y,max(-dot(V,N),.02));vec2 p=vLoc;bool shop=kd>.5&&kd<1.5;bool off=kd>1.5;
 float mx=shop?.1:.7+hh(sd)*.8,bt=h>1.9?.04:.85,tp=shop?.3:.45,D=shop?5.5:3.4+hh(sd+3.)*1.5;
 float tx=(d.x>0.?(w+mx-p.x):(-mx-p.x))/(abs(d.x)<1e-4?1e-4*sign(d.x+1e-6):d.x),ty=(d.y>0.?(h+tp-p.y):(-bt-p.y))/(abs(d.y)<1e-4?1e-4*sign(d.y+1e-6):d.y),tz=D/d.z;
 float t=min(tx,min(ty,tz));vec3 q=vec3(p,0.)+d*t;
 vec3 wall=mix(vec3(.78,.74,.67),mix(vec3(.55,.66,.7),vec3(.8,.62,.48),hh(sd+5.)),hh(sd+7.)*.6),c;float lampOn=shop?1.:step(hh(sd+11.),off?.38:.52);
 vec3 wc=shop?vec3(1.,.86,.66):off?vec3(.95,.97,1.):mix(vec3(1.,.72,.42),vec3(1.,.88,.7),hh(sd+2.));
 float H=h+bt+tp,W=w+2.*mx;vec2 b=vec2((q.x+mx)/W,(q.y+bt)/H);
 if(t==ty){if(d.y<0.){c=vec3(.42,.27,.16)*(.8+.3*step(.5,fract(q.x*3.)));c*=.7+.3*step(.1,fract(q.z*1.2));}else{c=vec3(.85);vec2 l=vec2(b.x-.5,(q.z/D)-.45);if(off)c+=lampOn*uNight*6.*step(abs(l.x),.32)*step(abs(fract(q.z*.8)-.5),.08);else c+=lampOn*uNight*6.*smoothstep(.09,.05,length(l*vec2(1.,1.3)));}}
 else if(t==tz){c=wall;
  if(shop){float r=floor(b.y*6.),s=fract(b.y*6.),k=floor(q.x*4.5+r*3.);c=vec3(.34,.24,.17);float u=fract(q.x*4.5+r*3.);if(s>.1&&s<.4+.42*hh(k+r*9.+sd)&&u>.08&&u<.95)c=mix(vec3(.62,.5,.36),.12+.6*vec3(hh(k+sd),hh(k*1.7+r+sd)*.8,hh(k*2.3+r)*.7),.55);if(b.y>.8)c=wall;}
  else{vec2 a=(b-vec2(.3+.4*hh(sd+8.),.58))*vec2(W/H,1.);if(max(abs(a.x)-.09*hh(sd+4.)-.07,abs(a.y)-.09)<0.)c=mix(vec3(.9),vec3(hh(sd),hh(sd+1.),hh(sd+6.)),step(max(abs(a.x)-.05,abs(a.y)-.07),0.));
   float sh=.1+.25*hh(sd+9.);if(b.y<.32&&b.x>sh&&b.x<sh+.42)c=mix(vec3(.25,.3,.38),vec3(.62,.36,.24),hh(sd+12.))*(b.y>.27?1.15:.9);
   if(b.x>.86&&b.y<.62)c=vec3(.33,.22,.14);}}
 else{c=wall*.86;if(shop){float r=fract(b.y*5.);c*=r<.1?.5:1.;c=mix(c,vec3(hh(floor(q.z*4.)),hh(floor(q.z*4.)+3.),.4),step(.1,r)*step(r,.6)*.7);}}
 float dep=q.z;vec3 day=c*(.34*exp(-dep*.42)+.035)*uDay*(shop?1.5:1.)+(shop?c*wc*.22*uDay:vec3(0.));
 vec3 ngt=c*wc*wc*lampOn*uNight*(shop?.85:.72)*(1.1-.1*dep);
 if(off)day*=.42;vec3 res=day+ngt;
 if(!shop){vec2 k=p+d.xy*(.14/d.z);float cw=off?0.:(.1+.24*hh(sd+20.))*w,fold=.75+.25*sin(k.x*38.+sd);float cv=(k.x<cw||k.x>w-cw)?1.:0.;float bl=step(h*(1.-hh(sd+22.)*(off?.75:.35)*step(.55,hh(sd+23.))),k.y);
  vec3 cc=mix(vec3(.88,.86,.82),mix(vec3(.5,.6,.68),vec3(.78,.6,.45),hh(sd+25.)),hh(sd+24.)*.5)*fold;
  if(bl>0.)cc=vec3(.86,.85,.82)*(.8+.2*step(.25,fract(k.y*9.)));
  res=mix(res,cc*(uDay*.36+lampOn*uNight*wc*.55),max(cv*.93,bl*.95));}
 return res;}`;

export function makeMaterials(T,hi){
  const M={},std=(t,o={},p={})=>patch(new THREE.MeshStandardMaterial({map:t.map,normalMap:t.normalMap,vertexColors:true,roughness:.9,...o}),p);
  const g={ground:true};
  M.asphalt=std(T.asphalt,{roughness:.82},{...g,macro:.5});M.paving=std(T.paving,{roughness:.8},{...g,macro:.35});M.plaza=std(T.plaza,{roughness:.55},{...g,macro:.25});
  M.grass=std(T.grass,{roughness:1},{...g,macro:.75});M.gravel=std(T.gravel,{},{macro:.4});
  M.plaster=std(T.plaster,{roughness:.93},{macro:.14});M.concrete=std(T.concrete,{roughness:.85},{macro:.2});M.brick=std(T.brick,{},{macro:.2});
  M.wood=std(T.wood,{roughness:.62},{macro:.15});M.roof=std(T.roof,{roughness:.8},{macro:.3});M.hedge=std(T.hedge,{roughness:1},{macro:.4});
  M.plain=std(T.plain,{roughness:.55},{macro:0});M.metal=std(T.plain,{roughness:.32,metalness:.85},{macro:0});M.gloss=std(T.plain,{roughness:.2},{macro:0});
  M.mark=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),{ground:true,macro:.0,extraF:`{float n=texture2D(uNoise,vWP.xz*.9).g*.6+texture2D(uNoise,vWP.zx*.17).r*.4;if(n<.33)discard;diffuseColor.rgb*=.75+.35*n;}`});
  M.glass=patch(new THREE.MeshPhysicalMaterial({color:0x06090b,roughness:.03,ior:2.0,vertexColors:true}),{macro:0,pre:GLASS_PRE,
    extraF:'',emis:`{vec3 Vd=normalize(vWP-cameraPosition);vec3 Nw=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));totalEmissiveRadiance+=room(Vd,Nw)*mix(vec3(1.),vec3(.8,.92,.95),.6);
     float s=vWin.z*63.;vec2 wob=vec2(hh(s)-.5,hh(s+1.)-.5)*.022+(texture2D(uNoise,vLoc*.23+s).rg-.5)*.03;normal=normalize(normal+vec3(wob,0.));}`});
  M.rail=patch(new THREE.MeshPhysicalMaterial({color:0xbfd8d6,roughness:.04,transparent:true,opacity:.24,ior:1.9,side:THREE.DoubleSide,depthWrite:false}),{macro:0});
  M.glow=new THREE.MeshBasicMaterial({vertexColors:true});M.glow.userData.base=1;
  M.sign=patch(new THREE.MeshStandardMaterial({roughness:.5}),{macro:0});
  return M}

/* ---------- geometri biriktirici: malzeme başına tek çizim çağrısı ---------- */
const cc=new Map(),tmpC=new THREE.Color();
export const lin=h=>{let c=cc.get(h);if(!c){tmpC.set(h);c=[tmpC.r,tmpC.g,tmpC.b];cc.set(h,c)}return c};
export class Builder{
  constructor(){this.b={};this.x=0;this.z=0;this.c=1;this.s=0;this.y=0}
  at(x,z,r=0,y=0){this.x=x;this.z=z;this.c=Math.cos(r);this.s=Math.sin(r);this.y=y;return this}
  w(x,z){return[this.x+x*this.c+z*this.s,this.z-x*this.s+z*this.c]}
  g(m){m+=(this.x<-34?':0':this.x<34?':1':':2')+(this.z<0?'k':'g');return this.b[m]||(this.b[m]={p:[],n:[],u:[],c:[],w:[],i:[]})}
  quad(m,a,b,c,d,n,uv,col='#fff',win){const g=this.g(m),o=g.p.length/3,k=typeof col==='string'?lin(col):col,{x,z,y,c:C,s:S}=this;
    for(const v of[a,b,c,d]){g.p.push(x+v[0]*C+v[2]*S,y+v[1],z-v[0]*S+v[2]*C);g.n.push(n[0]*C+n[2]*S,n[1],-n[0]*S+n[2]*C);g.c.push(k[0],k[1],k[2])}
    g.u.push(...uv);if(win)for(let i=0;i<4;i++)g.w.push(...win);g.i.push(o,o+1,o+2,o,o+2,o+3)}
  /* U: yatay yön, N: dışa normal (yatay düzlemde) */
  bx(m,O,Uv,Nv,u0,v0,d0,u1,v1,d1,col,back=false){
    const P=(u,v,d)=>[O[0]+Uv[0]*u+Nv[0]*d,O[1]+v,O[2]+Uv[1]*u+Nv[1]*d],n3=(a,k)=>[a[0]*k,0,a[1]*k],q=(a,b,c,d,n,s,t)=>this.quad(m,a,b,c,d,n,[s[0],s[1],t[0],s[1],t[0],t[1],s[0],t[1]],col);
    q(P(u0,v0,d1),P(u1,v0,d1),P(u1,v1,d1),P(u0,v1,d1),n3(Nv,1),[u0,v0],[u1,v1]);
    if(back)q(P(u1,v0,d0),P(u0,v0,d0),P(u0,v1,d0),P(u1,v1,d0),n3(Nv,-1),[u0,v0],[u1,v1]);
    q(P(u1,v0,d1),P(u1,v0,d0),P(u1,v1,d0),P(u1,v1,d1),n3(Uv,1),[d0,v0],[d1,v1]);
    q(P(u0,v0,d0),P(u0,v0,d1),P(u0,v1,d1),P(u0,v1,d0),n3(Uv,-1),[d0,v0],[d1,v1]);
    q(P(u0,v1,d1),P(u1,v1,d1),P(u1,v1,d0),P(u0,v1,d0),[0,1,0],[u0,d0],[u1,d1]);
    if(O[1]+v0>.35)q(P(u0,v0,d0),P(u1,v0,d0),P(u1,v0,d1),P(u0,v0,d1),[0,-1,0],[u0,d0],[u1,d1])}
  /* merkez x,z – taban y */
  box(m,x,y,z,w,h,d,col){this.bx(m,[x-w/2,y,z-d/2],[1,0],[0,1],0,0,0,w,h,d,col,true)}
  flat(m,x0,z0,x1,z1,y,col){this.quad(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],[x0,-z1,x1,-z1,x1,-z0,x0,-z0],col)}
  geo(m,geo,mat4,col='#fff'){const g=this.g(m),o=g.p.length/3,G=geo.index?geo:geo,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,k=lin(col),a=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(mat4),{x,z,y,c:C,s:S}=this;
    for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(mat4);g.p.push(x+a.x*C+a.z*S,y+a.y,z-a.x*S+a.z*C);a.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();g.n.push(a.x*C+a.z*S,a.y,-a.x*S+a.z*C);g.u.push(u?u.getX(i):0,u?u.getY(i):0);g.c.push(...k)}
    if(G.index)for(const i of G.index.array)g.i.push(o+i);else for(let i=0;i<p.count;i++)g.i.push(o+i)}
  cyl(m,x,y,z,r0,r1,h,col,seg=12,cap=true){const q=new THREE.CylinderGeometry(r1,r0,h,seg,1,!cap),uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r0*6.28,uv.getY(i)*h);this.geo(m,q,new THREE.Matrix4().makeTranslation(x,y+h/2,z),col)}
  /* serbest çokgen zemin (dünya koordinatı) */
  poly(m,pts,y,col='#fff',holes=[]){const g=this.g(m),o=g.p.length/3,k=lin(col),V=a=>a.map(p=>new THREE.Vector2(p[0],-p[1]));let A=V(pts);if(THREE.ShapeUtils.isClockWise(A))A.reverse();const H=holes.map(h=>{const q=V(h);if(!THREE.ShapeUtils.isClockWise(q))q.reverse();return q});
    for(const v of[...A,...H.flat()]){g.p.push(v.x,y,-v.y);g.n.push(0,1,0);g.u.push(v.x,v.y);g.c.push(...k)}for(const t of THREE.ShapeUtils.triangulateShape(A,H))g.i.push(o+t[0],o+t[1],o+t[2])}
  /* bordür taşı: çizgi boyunca, dışa bakan yüz `side` tarafında */
  kerb(pts,side=1,closed=true,h=.15,wd=.22,col='#c9c6bf',m='concrete'){const n=pts.length;let L=0;for(let i=0;i<(closed?n:n-1);i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-4)continue;const nx=dz/l*side,nz=-dx/l*side;const A=[a[0],0,a[1]],B=[b[0],0,b[1]];
      const f=(p,y,o)=>[p[0]-nx*o,y,p[2]-nz*o],W=(q)=>side>0?q:[q[1],q[0],q[3],q[2]];
      const v=W([f(B,-.02,0),f(A,-.02,0),f(A,h,0),f(B,h,0)]);this.quad(m,...v,[nx,0,nz],[L+l,0,L,0,L,h,L+l,h],col);const t=W([f(B,h,0),f(A,h,0),f(A,h+.004,wd),f(B,h+.004,wd)]);this.quad(m,...t,[0,1,0],[L+l,0,L,0,L,wd,L+l,wd],col);L+=l}}
  meshes(M,scene){let tris=0;for(const K in this.b){const k=K.split(':')[0],g=this.b[K],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));if(g.w.length)q.setAttribute('aWin',new THREE.Float32BufferAttribute(g.w,4));q.setIndex(g.i);tris+=g.i.length/3;
      const me=new THREE.Mesh(q,M[k]);me.name=k;me.renderOrder={plaster:-9,stone:-9,brick:-9,concrete:-8,wood:-8,roof:-8,glass:-7,asphalt:-2,paving:-2,plaza:-2,grass:-1}[k]??(k==='rail'||k==='mark'?0:-6);me.receiveShadow=k!=='glow';me.castShadow=!['asphalt','mark','rail','glow','grass','paving','plaza'].includes(k);scene.add(me)}this.b={};return tris}}

export const roundRect=(x0,z0,x1,z1,r,seg=8)=>{const o=[];for(const[cx,cz,a]of[[x1-r,z0+r,-90],[x1-r,z1-r,0],[x0+r,z1-r,90],[x0+r,z0+r,180]])for(let i=0;i<=seg;i++){const t=(a+90*i/seg)*Math.PI/180;o.push([cx+Math.cos(t)*r,cz+Math.sin(t)*r])}return o};

/* ---------- gökyüzü ---------- */
export const TIMES={
 day:{name:'Gündüz',sun:[-.52,.72,.55],sunC:'#fff0d9',sunI:3.9,zen:[.075,.2,.52],hor:[.52,.68,.86],glow:[1,.93,.8],cloud:[1.15,1.13,1.1],shade:[.55,.62,.74],cov:.52,env:.95,expo:.82,night:0,day:1,fog:[.54,.69,.86],gr:[.2,.22,.17]},
 dusk:{name:'Gün batımı',sun:[-.86,.23,.46],sunC:'#ffb06a',sunI:3.5,zen:[.11,.21,.47],hor:[.93,.6,.42],glow:[1.5,.72,.28],cloud:[1.35,.72,.5],shade:[.36,.3,.42],cov:.5,env:.9,expo:.92,night:.32,day:.55,fog:[.8,.58,.45],gr:[.17,.14,.11]},
 night:{name:'Gece',sun:[.45,.7,.55],sunC:'#9db8ff',sunI:.32,zen:[.008,.014,.04],hor:[.05,.062,.11],glow:[.05,.06,.09],cloud:[.055,.06,.085],shade:[.018,.022,.04],cov:.54,env:1.25,expo:1.12,night:1.25,day:.03,fog:[.045,.056,.1],gr:[.02,.02,.025]}};
export function makeSky(){
  const u={sun:{value:new THREE.Vector3()},zen:{value:new THREE.Vector3()},hor:{value:new THREE.Vector3()},glow:{value:new THREE.Vector3()},cl:{value:new THREE.Vector3()},sh:{value:new THREE.Vector3()},gr:{value:new THREE.Vector3()},cov:{value:.5},disk:{value:1},star:{value:0}};
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 sun,zen,hor,glow,cl,sh,gr;uniform float cov,disk,star;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),c=max(dot(v,sun),0.);
vec3 col=mix(hor,zen,pow(smoothstep(0.,1.,y),.42));col=mix(col,hor,exp(-y*9.)*.5);
col+=glow*(pow(c,6.)*.12+pow(c,40.)*.3)*(1.-star);col+=glow*exp(-y*7.)*pow(c,2.)*.35*(1.-star);
if(star>.5&&v.y>0.){vec2 q=v.xz/(v.y+.35)*150.;float s=h(floor(q));col+=vec3(.9,.95,1.)*step(.9935,s)*smoothstep(.45,.0,length(fract(q)-.5))*(s-.993)*110.*y;}
if(v.y>.01){vec2 p=v.xz/(v.y+.16)*1.5+3.7;vec2 w=vec2(F(p*.7+5.),F(p*.7+9.));float a=F(p+w*.9),b=F(p+w*.9+sun.xz*.16);float k=smoothstep(cov,cov+.22,a);float lit=clamp(.62+(a-b)*3.2,0.,1.);
vec3 cc=mix(sh,cl,lit)+glow*pow(c,8.)*.5*(1.-k)*(1.-star);col=mix(col,cc,k*smoothstep(.02,.2,v.y)*.93);col=mix(col,cl*.8+hor*.2,smoothstep(.45,.8,F(p*vec2(.35,2.2)+20.))*.22*smoothstep(.1,.5,v.y));disk;
col+=glow*disk*smoothstep(.99955,.9998,c)*18.*(1.-k)*(1.-star);}else col+=glow*disk*smoothstep(.99955,.9998,c)*10.*(1.-star);
if(star>.5)col+=vec3(.95,.97,1.)*disk*smoothstep(.99935,.9995,c)*2.2;
if(v.y<0.&&disk<.5)col=mix(hor*.8,gr,smoothstep(0.,-.12,v.y));gl_FragColor=vec4(col,1.);}`});
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(50,48,32),m);
  return{mesh,u,set(t){u.sun.value.set(...t.sun).normalize();u.zen.value.set(...t.zen);u.hor.value.set(...t.hor);u.glow.value.set(...t.glow);u.cl.value.set(...t.cloud);u.sh.value.set(...t.shade);u.gr.value.set(...t.gr);u.cov.value=t.cov;u.star.value=t.name==='Gece'?1:0}}}
