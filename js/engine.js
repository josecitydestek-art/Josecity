// JOSE CITY – malzeme, doku, gökyüzü ve geometri altyapısı
import * as THREE from 'three';
import {TANIM,hesapla} from './doku.js';

/* ---------- rastgelelik ve gürültü ---------- */
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
/* Dokular iki işçide hesaplanır; bu sırada ana iş parçacığı şehri kurar. İşçi açılamazsa aynı hesap burada yapılır */
export const HAFIF=self.__test?.hafif??(matchMedia('(pointer:coarse)').matches||innerWidth<760); // telefon: aynı görünüm, daha az iş
export function makeTextures(){
  const T={},W={},mk=(size,srgb,metres,an=HAFIF?1:8)=>{const t=new THREE.DataTexture(new Uint8Array(4),1,1);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=an;if(metres)t.repeat.set(1/metres,1/metres);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.fill=d=>{t.image={data:d,width:size,height:size};t.needsUpdate=true};return t};
  for(const k in TANIM){const{size=512,metres=2}=TANIM[k][1];T[k]={map:mk(size,true,metres),normalMap:mk(size,false,metres)}}T.noise=mk(256,false,0,1);
  const koy=(k,r)=>{if(k==='noise')T.noise.fill(r.col);else{if(k!=='wave')T[k].map.fill(r.col);if(r.nor)(k==='wave'?dalga:T[k].normalMap).fill(r.nor)}},ad=[...Object.keys(TANIM),'noise'],pay=[ad.filter((_,i)=>i%2===0),ad.filter((_,i)=>i%2)];
  T.hazir=Promise.all(pay.map(L=>new Promise(ok=>{let n=L.length,w,bit=false;const elde=()=>{if(bit)return;bit=true;w?.terminate();for(const k of L)if(!L.ok?.has(k))koy(k,hesapla(k,HAFIF));ok()};try{w=new Worker(new URL('./doku.js',import.meta.url),{type:'module'});L.ok=new Set();w.onmessage=e=>{koy(e.data.ad,e.data);L.ok.add(e.data.ad);if(!--n&&!bit){bit=true;w.terminate();ok()}};w.onerror=elde;w.postMessage({L,hafif:HAFIF})}catch{elde()}})));
  const dalga=T.wave.normalMap;T.wave=dalga;return T}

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
/* ---------- telefon gölgelendiricisi ----------
   Işığın pahalı kısmı (gökyüzünden gelen aydınlık, güneş açısı) köşe başına, gerisi piksel başına en az doku okumasıyla hesaplanır.
   Gökyüzü aydınlığı gerçek gökyüzünden dokuz katsayıyla (küresel harmonik) alınır; renkler ayrıntılı malzemeyle aynı kalır. */
U.uSH={value:Array.from({length:9},()=>new THREE.Vector3())};U.uKup={value:null};U.uOrt={value:1};
const H_VS=`{vec3 wn=normalize(inverseTransformDirection(transformedNormal,viewMatrix));LEAFN
vec3 e=uSH[0]*.886227+uSH[1]*1.023328*wn.y+uSH[2]*1.023328*wn.z+uSH[3]*1.023328*wn.x+uSH[4]*.858086*wn.x*wn.y+uSH[5]*.858086*wn.y*wn.z+uSH[6]*(.743125*wn.z*wn.z-.247708)+uSH[7]*.858086*wn.x*wn.z+uSH[8]*.429043*(wn.x*wn.x-wn.y*wn.y);
vI=vec4(max(e,vec3(0.))*.3183*uOrt,max(dot(wn,uSunDir),0.));vC2=vec4(cityUV(vWP.xz),cityUV(vWP.xz+wn.xz*1.6));vWN=wn;LEAFT}`;
const H_FS=(o)=>`#define HAFIF_YOL
uniform vec3 diffuse,emissive;uniform float opacity,roughness,metalness;uniform bool receiveShadow;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <color_pars_fragment>
#include <map_pars_fragment>
#include <alphatest_pars_fragment>
#include <emissivemap_pars_fragment>
#include <fog_pars_fragment>
#include <shadowmap_pars_fragment>
varying vec3 vNormal;varying vec3 vWP,vWN;varying vec4 vI,vC2;uniform sampler2D uAO,uLM,uNoise;uniform float uNight,uTime,uDay;uniform vec3 uSunDir,uSunCol;uniform samplerCube uKup;
#if defined(USE_SHADOWMAP)&&(NUM_DIR_LIGHT_SHADOWS>0)
float golge(sampler2D m,vec2 S,vec4 c,float bias){vec3 q=c.xyz/c.w;q.z+=bias;if(q.z>1.||any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return 1.;vec2 t=1./S,u=q.xy*S-.5,f=fract(u),b=(floor(u)+.5)*t;
return mix(mix(texture2DCompare(m,b,q.z),texture2DCompare(m,b+vec2(t.x,0.),q.z),f.x),mix(texture2DCompare(m,b+vec2(0.,t.y),q.z),texture2DCompare(m,b+t,q.z),f.x),f.y);}
#endif
${o.pre}${o.kent?'precision highp sampler2DArray;uniform sampler2DArray uKent;flat varying vec4 vKt;varying vec2 vUk;':''}
void main(){vec4 diffuseColor=vec4(diffuse,opacity);
${o.kent?'diffuseColor.rgb*=texture(uKent,vec3(vUk,vKt.x)).rgb;':'#include <map_fragment>'}
#ifdef USE_ALPHATEST
if(diffuseColor.a<alphaTest)discard;diffuseColor.a=1.;
#endif
#include <color_fragment>
${o.kent?`if(vKt.y>.5){vec3 n0=texture2D(uNoise,vWP.xz*.0173+vWP.y*.013).rgb;diffuseColor.rgb*=1.+(n0.r+n0.b-1.)*vKt.y*.01;}`:o.macro&&!o.leaf?`{vec3 n0=texture2D(uNoise,vWP.xz*.0173+vWP.y*.013).rgb;diffuseColor.rgb*=1.+(n0.r+n0.b-1.)*${o.macro.toFixed(2)};}`:''}${o.extraF}
${o.leaf?'if(distance(vWP,cameraPosition)<2.2)discard;':''}
float g=vI.w;
#if defined(USE_SHADOWMAP)&&(NUM_DIR_LIGHT_SHADOWS>0)
if(receiveShadow&&g>.0){g*=golge(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,vDirectionalShadowCoord[0],directionalLightShadows[0].shadowBias);
#if NUM_DIR_LIGHT_SHADOWS>1
g*=golge(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,vDirectionalShadowCoord[1],directionalLightShadows[1].shadowBias);
#endif
}
#endif
float ao=${o.leaf?'1.;':''}${o.leaf?'//':''}mix(1.,texture2D(uAO,vC2.xy).r,${o.kent?'vKt.z>.5?1.:exp(-max(vWP.y-.2,0.)*.42)':o.ground?'1.':'exp(-max(vWP.y-.2,0.)*.42)'});
vec3 isik=uSunCol*g*.3183*mix(1.,ao,.25)+vI.rgb*ao;
if(uNight>.01)isik+=texture2D(uLM,vC2.zw).rgb*uNight*(${o.kent?'vKt.z>.5?1.15:.95*exp(-max(vWP.y-3.5,0.)*.3)':o.ground?'1.15':'.95*exp(-max(vWP.y-3.5,0.)*.3)'});
vec3 c=diffuseColor.rgb*isik${o.metal?'*(1.-metalness)':''}+vI.rgb*ao*.035;
${o.isima?`#ifdef USE_EMISSIVEMAP
c+=emissive*texture2D(emissiveMap,vEmissiveMapUv).rgb;
#else
c+=emissive;
#endif`:''}
${o.parlak?`{vec3 Vd=normalize(vWP-cameraPosition),N=normalize(vWN);
${o.su?`vec3 normal=vec3(0.);${o.emis}N=normalize(inverseTransformDirection(normal,viewMatrix));`:o.cam?`float uz=distance(vWP,cameraPosition);vec3 yk=vec3(0.),uk=vec3(0.);
if(uz<46.)yk=room(Vd,N)*vec3(.9,.96,.975);if(uz>36.){float sd=vWin.z*91.7,kd=vWin.w;bool shop=kd>.5&&kd<1.5,off=kd>1.5;float on=shop?1.:step(hh(sd+11.),off?.38:.52);float cw=off?0.:(.1+.24*hh(sd+20.))*vWin.x;float cv=(!shop&&(vLoc.x<cw||vLoc.x>vWin.x-cw))?1.:0.;vec3 wc=shop?vec3(1.,.86,.66):off?vec3(.95,.97,1.):mix(vec3(1.,.72,.42),vec3(1.,.88,.7),hh(sd+2.));uk=mix(vec3(.075,.07,.062)*uDay*(shop?1.9:1.)+wc*wc*on*uNight*.36,vec3(.3,.29,.27)*uDay+wc*on*uNight*.42,cv*.9);}
c+=mix(yk,uk,smoothstep(36.,46.,uz));{float s=vWin.z*63.;N=normalize(N+vec3(hh(s)-.5,hh(s+1.)-.5,hh(s+2.)-.5)*.03);}`:''}
vec3 r=reflect(Vd,N);float F=${o.f0}+(1.-${o.f0})*pow(1.-max(0.,-dot(Vd,N)),5.);vec3 y=textureLod(uKup,r,${o.lod}).rgb;
${o.metal?'c+=y*diffuseColor.rgb*metalness*mix(.6,1.,ao);':''}${o.camsi?'c=c*(1.-F)+y*F;diffuseColor.a=min(1.,diffuseColor.a+F*.6);':o.metal?'':'c+=y*F*mix(.5,1.,ao);'}${o.kaput?'c+=y*F;':''}
float sp=max(dot(r,uSunDir),0.);c+=uSunCol*g*pow(sp,${o.su?'380.':'160.'})*${o.su?'1.6':'.5'};}`:''}
gl_FragColor=vec4(min(c,vec3(40.)),diffuseColor.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
function hafif(m,p){const r=m.roughness??1,met=(m.metalness||0)>.1,fiz=!!m.isMeshPhysicalMaterial,su=p.emis.includes('uWave'),cam=p.pre.includes('vWin'),io=((m.ior||1.5)-1)/((m.ior||1.5)+1),o={...p,metal:met,su,cam,parlak:met||fiz||r<.4,camsi:fiz&&!met&&!su&&!cam,kaput:!!m.clearcoat,f0:(m.clearcoat?.04:io*io).toFixed(3),lod:(m.clearcoat?1:r*6).toFixed(1),isima:!p.emis&&(m.emissiveMap||m.isMeshStandardMaterial&&m.emissive?.getHex()||m.userData.isima)};m.normalMap=null;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(m.userData.uniforms)Object.assign(s.uniforms,m.userData.uniforms);o.isima=o.isima||!!s.emissiveMap;
    const ek=`varying vec3 vWP,vWN;varying vec4 vI,vC2;uniform float uTime,uOrt;uniform vec3 uSH[9],uSunDir,uSunCol;vec2 cityUV(vec2 p){return vec2((p.x+140.)/280.,(p.y+110.)/220.);}\n${cam?'attribute vec4 aWin;flat varying vec4 vWin;varying vec2 vLoc;':''}${p.kent?'attribute vec4 kt;flat varying vec4 vKt;varying vec2 vUk;':''}`;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+ek).replace('#include <begin_vertex>','#include <begin_vertex>\n'+RUZGAR(p.wind)+(cam?'vWin=aWin;vLoc=uv;':'')+(p.kent?'vKt=kt;vUk=uv;':'')+p.extraV).replace('#include <project_vertex>','#include <project_vertex>\n'+DUNYA).replace('#include <fog_vertex>','#include <fog_vertex>\n'+H_VS.replace('LEAFN',p.leaf?'':'').replace('LEAFT',p.leaf?'{vec3 vd=normalize(vWP-cameraPosition);float t=pow(max(dot(vd,uSunDir),0.),3.);vI.rgb+=vec3(1.1,1.2,.5)*uSunCol*t*.12;}':''));
    if(p.leaf)s.vertexShader=s.vertexShader.replace('inverseTransformDirection(transformedNormal,viewMatrix)','inverseTransformDirection(vNormal,viewMatrix)');
    s.fragmentShader=H_FS(o);m.userData.shader=s};
  m.customProgramCacheKey=()=>'h'+[p.kent,p.wind,p.leaf,p.macro,p.ground,p.extraV.length,p.extraF,p.emis,cam,met,o.parlak,o.camsi,o.kaput,o.f0,o.lod,!!o.isima].join();return m}
const DUNYA=`{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vWP=(modelMatrix*q).xyz;}`,RUZGAR=wind=>wind?`{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float w=sin(uTime*1.3+ip.x*.4+ip.z*.3+position.y*.6)*.6+sin(uTime*2.9+position.x*2.+ip.z)*.25;transformed.x+=w*${wind.toFixed(3)}*position.y;transformed.z+=w*${(wind*.6).toFixed(3)}*position.y;}`:'';
/* Tüm malzemelere ortak: köşe gölgelenmesi, makro renk değişimi, gece ışığı */
export function patch(m,{wind=0,leaf=false,macro=.22,extraV='',extraF='',emis='',pre='',ground=false,kent=false}={}){if(HAFIF)return hafif(m,{wind,leaf,macro,extraV,extraF,emis,pre,ground,kent});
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
    if(HAFIF&&(m.roughness>=.8||leaf))f=f.replace('#include <lights_fragment_maps>',THREE.ShaderChunk.lights_fragment_maps.replace(/radiance \+= getIBLRadiance\([^;]*;/g,''));f=f.replace('#include <opaque_fragment>','if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=vec3(0.);outgoingLight=clamp(outgoingLight,0.,40.);\n#include <opaque_fragment>');if(leaf)f=f.replace('#include <alphatest_fragment>','if(distance(vWP,cameraPosition)<2.2)discard;\n#include <alphatest_fragment>');s.fragmentShader=f;m.userData.shader=s};
  m.customProgramCacheKey=()=>[wind,leaf,macro,ground,extraV.length,extraF.length,emis.length,pre.length,HAFIF&&(m.roughness>=.8||leaf)].join();return m}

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
  if(HAFIF){/* bütün mat yüzeyler tek malzeme ve tek doku dizisinde: çizim çağrısı ve doku değişimi azalır */const ad=KDOKU,S=512,d=new Uint8Array(S*S*4*ad.length),t=new THREE.DataArrayTexture(d,S,S,ad.length);Object.assign(t,{colorSpace:THREE.SRGBColorSpace,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,anisotropy:2});U.uKent={value:t};T.dizi=()=>{ad.forEach((k,l)=>{const g=T[k].map.image,n=g.width,s=g.data,o=l*S*S*4;if(n===S)d.set(s,o);else for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=o+(y*S+x)*4,b=((y%n)*n+x%n)*4;d[a]=s[b];d[a+1]=s[b+1];d[a+2]=s[b+2];d[a+3]=255}});t.needsUpdate=true};M.kent=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),{kent:true,macro:0})}
  M.glow=new THREE.MeshBasicMaterial({vertexColors:true});M.glow.userData.base=1;
  M.sign=new THREE.MeshStandardMaterial({roughness:.5});M.sign.userData.isima=1;patch(M.sign,{macro:0});
  return M}

/* ---------- geometri biriktirici: malzeme başına tek çizim çağrısı ---------- */
const cc=new Map(),tmpC=new THREE.Color();
export const lin=h=>{let c=cc.get(h);if(!c){tmpC.set(h);c=[tmpC.r,tmpC.g,tmpC.b];cc.set(h,c)}return c};
const KDOKU=['plain','asphalt','paving','plaza','grass','gravel','plaster','concrete','brick','wood','roof','hedge'],KMET={asphalt:3.4,paving:2.4,plaza:3,grass:3.2,gravel:3,plaster:3,concrete:3,brick:1.8,wood:1.5,roof:2,hedge:1.6,plain:2},
 KENT={asphalt:['asphalt',50,1],paving:['paving',35,1],plaza:['plaza',25,1],grass:['grass',75,1],gravel:['gravel',40,0],plaster:['plaster',14,0],concrete:['concrete',20,0],brick:['brick',20,0],wood:['wood',15,0],roof:['roof',30,0],hedge:['hedge',40,0],plain:['plain',0,0],stone:['plaster',20,0],gravelp:['gravel',30,1],soft:['gravel',10,1]},GOLGESIZ=new Set(['asphalt','grass','paving','plaza']);
const TEK=new Set(['glow','sign','rail','pool','hedge','stone','gravel','gloss','gravelp','soft','mark','brick','roof']),IKI=new Set(['metal','wood','glass','concrete']);
export class Builder{
  constructor(){this.b={};this.x=0;this.z=0;this.c=1;this.s=0;this.y=0}
  at(x,z,r=0,y=0){this.x=x;this.z=z;this.c=Math.cos(r);this.s=Math.sin(r);this.y=y;return this}
  w(x,z){return[this.x+x*this.c+z*this.s,this.z-x*this.s+z*this.c]}
  /* telefonda küçük malzemeler bölünmez: çizim çağrısı azalır */
  g(m){const x=this.x<-34?':0':this.x<34?':1':':2';m+=HAFIF&&TEK.has(m)?':t':HAFIF&&IKI.has(m)?x:x+(this.z<0?'k':'g');return this.b[m]||(this.b[m]={p:[],n:[],u:[],c:[],w:[],i:[]})}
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
  meshes(M,scene){let tris=0;
    if(HAFIF){/* şehir 44 metrelik hücrelere bölünür: görünmeyen hücre çizilmez, ince parçalar uzaktan atlanır */const C={},A=44,V=(p,i)=>[p[i*3],p[i*3+1],p[i*3+2]];
      for(const K in this.b){const k=K.split(':')[0],kn=KENT[k];if(!kn&&k!=='metal')continue;const g=this.b[K];delete this.b[K];tris+=g.i.length/3;const L=kn?KDOKU.indexOf(kn[0]):0,mt=kn?1/KMET[kn[0]]:.5,zem=GOLGESIZ.has(k),har=new Map();
        for(let t=0;t<g.i.length;t+=3){const I=[g.i[t],g.i[t+1],g.i[t+2]],a=V(g.p,I[0]),b=V(g.p,I[1]),c=V(g.p,I[2]),x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],ar=Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]),en=Math.max(Math.hypot(...e),Math.hypot(...f),Math.hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2])),ince=!zem&&ar/en<(en>6?.05:.13);
          const ad=(zem?'z':kn?'y':'m')+(ince?'i':'')+Math.floor(x/A)+','+Math.floor(z/A),h=C[ad]??={p:[],n:[],u:[],c:[],t:[],i:[],zem,ince,metal:!kn,m:new Map()};
          for(const i of I){const an=K+i;let o=h.m.get(an);if(o===undefined){o=h.p.length/3;h.m.set(an,o);h.p.push(...V(g.p,i));h.n.push(...V(g.n,i));h.c.push(...V(g.c,i));h.u.push(g.u[i*2]*mt,g.u[i*2+1]*mt);h.t.push(L,kn?kn[1]:0,kn?kn[2]:0,0)}h.i.push(o)}}}
      for(const ad in C){const h=C[ad],q=new THREE.BufferGeometry(),n=h.p.length/3,o=[0,0,0];for(let i=0;i<n;i++)for(let k=0;k<3;k++)o[k]+=h.p[i*3+k]/n;o[1]=0;const P=new Float32Array(h.p);for(let i=0;i<n;i++){P[i*3]-=o[0];P[i*3+2]-=o[2]}q.setAttribute('position',new THREE.BufferAttribute(P,3));const N=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)N[i*4+k]=Math.round(h.n[i*3+k]*127);q.setAttribute('normal',new THREE.BufferAttribute(N,4,true));q.setAttribute('uv',new THREE.Float32BufferAttribute(h.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(h.c,3));if(!h.metal)q.setAttribute('kt',new THREE.BufferAttribute(new Uint8Array(h.t),4));q.setIndex(n>65535?new THREE.Uint32BufferAttribute(h.i,1):new THREE.Uint16BufferAttribute(h.i,1));const me=new THREE.Mesh(q,h.metal?M.metal:M.kent);me.position.set(o[0],0,o[2]);me.name='kent';me.renderOrder=h.zem?-2:-6;me.receiveShadow=true;me.castShadow=!h.zem;if(h.ince)me.userData.ince=78;scene.add(me)}}
    for(const K in this.b){const k=K.split(':')[0],g=this.b[K],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));if(g.w.length)q.setAttribute('aWin',new THREE.Float32BufferAttribute(g.w,4));q.setIndex(g.i);tris+=g.i.length/3;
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

/* Aynı malzemeyi farklı türde ağlar (örneklenmiş, renkli, tekil) paylaşınca three.js her karede programı yeniden arar; tür başına bir kopya bunu önler */
export function ayir(scene){const G=new Map();scene.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.isShaderMaterial||o.material.userData.uniforms)return;const k=[o.isInstancedMesh?1:0,o.isInstancedMesh&&o.instanceColor?1:0,o.receiveShadow?1:0,o.geometry.attributes.color?1:0].join('');let g=G.get(o.material);if(!g)G.set(o.material,g=new Map());(g.get(k)||g.set(k,[]).get(k)).push(o)});
 for(const[m,g]of G)if(g.size>1){const L=[...g.values()].sort((a,b)=>b.length-a.length).slice(1);m.userData.es=[];for(const os of L){const u=m.userData;m.userData={};const c=m.clone();m.userData=u;c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.envMap=m.envMap;u.es.push(c);for(const o of os)o.material=c}}}
/* yansıma küpü için sade malzeme: aynı renkler, tek program. Dönen işlev eski malzemeleri geri takar */
let SD;export function sade(scene){SD??={a:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,color:'#c4bfb6'}),b:new THREE.MeshStandardMaterial({roughness:.95,color:'#3b6675'}),i:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,color:'#c4bfb6'}),c:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,color:'#c4bfb6'}),d:new THREE.MeshStandardMaterial({roughness:.95,color:'#7f8a90'}),y:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,color:'#5d7a44'})};const L=[];scene.traverse(o=>{if(!o.isMesh||!o.visible||!o.material.isMeshStandardMaterial)return;const m=o.material,v=o.geometry.attributes.color;L.push([o,m,o.visible]);if(m.alphaTest&&!o.instanceColor)o.visible=false;o.material=o.isInstancedMesh?(m.alphaTest?SD.y:v?(o.instanceColor?SD.c:SD.i):SD.d):v?SD.a:SD.b});return()=>{for(const[o,m,v]of L){o.material=m;o.visible=v}}}
