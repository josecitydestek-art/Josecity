// JOSE CITY – şehir planı: yollar, binalar, park, meydan, sahil
import * as THREE from 'three';
import {rng,roundRect,Builder} from './engine.js';

export const RX=[-100,-34,34,100],RZ=[-60,0,60],HW=5.5;            // yol eksenleri ve yarı genişlik (metre)
export const STREETS=[['Bahçe Sokağı',0,-60,0],['Jose Caddesi',0,0,0],['Sahil Yolu',0,60,0],['Çınar Sokağı',-100,-30,1],['Park Sokağı',-34,-30,1],['Çarşı Sokağı',34,-30,1],['Liman Sokağı',100,-30,1]];
export const PLACES=[ // ad, hedef, kamera, haritadaki yer
 {id:'genel',name:'Genel görünüm',t:[0,4,6],c:[98,62,148]},
 {id:'cadde',name:'Jose Caddesi',t:[10,4.2,-1],c:[-31,2.1,3.2],m:[0,0]},
 {id:'meydan',name:'Meydan',t:[0,3.4,31.5],c:[14.6,2.5,42.9],m:[2,33]},
 {id:'park',name:'Çınar Parkı',t:[-69,1.6,29],c:[-46.5,5.2,48],m:[-67,33]},
 {id:'sahil',name:'Sahil',t:[-20,3.2,70],c:[33,3.2,80],m:[0,77]},
 {id:'renkli',name:'Renkli evler',t:[64,4.6,9],c:[41.5,2.6,-3.4],m:[67,17]},
 {id:'villa',name:'Villalar',t:[-78,2.6,-18],c:[-55,8.5,3],m:[-67,-30]},
 {id:'avlu',name:'Yeşil avlu',t:[-6,3.4,-34],c:[21.5,2.8,-30.4],m:[0,-31]},
 {id:'kule',name:'Liman Kulesi',t:[58,20,-22],c:[27,5,14],m:[62,-27]}];
export const PLAN=[]; // harita için bina izleri

const F={ // yerel cepheler: başlangıç, u yönü, dış normal
 front:(w,d)=>[[-w/2,d/2],[1,0],[0,1],w],right:(w,d)=>[[w/2,d/2],[0,-1],[1,0],d],back:(w,d)=>[[w/2,-d/2],[-1,0],[0,-1],w],left:(w,d)=>[[-w/2,-d/2],[0,1],[-1,0],d]};
const SIGNS=['Defne Fırını','Kitap ve Kahve','Jose Market','Mavi Eczane','Çiçek Evi','Nar Lokantası','Berber Can','Işık Optik','Liman Otel','Sahil Kafe','Deniz Pastanesi','Terzi Hanım','Jose City Kütüphanesi','Bisiklet Dükkânı','Ada Dondurma','Zeytin Bakkal'];
const SC=['#7a2e1d','#1d3b36','#b3261e','#14508c','#2f5d3a','#8a1c2c','#20242b','#1f5f7a','#11151c','#e9e2d3','#c25b7a','#3b2f4a','#e7e3da','#d9822b','#f0c3cd','#4d5b2a'];
export function signAtlas(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');SIGNS.forEach((s,i)=>{const x=(i%2)*512,y=(i>>1)*128;g.fillStyle=SC[i];g.fillRect(x,y,512,128);g.fillStyle=[9,12,14].includes(i)?'#23282e':'#fff8ea';g.textAlign='center';g.textBaseline='middle';let f=i===12?46:62;g.font=`700 ${f}px Overpass, sans-serif`;while(g.measureText(s).width>470)g.font=`700 ${--f}px Overpass, sans-serif`;g.fillText(s,x+256,y+68)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

export function buildCity(B,L,R=rng(2026)){
 const out={trees:[],palms:[],lamps:[],bushes:[],tufts:[],flowers:[],glowLamps:0,paths:[],no:[],benches:[]};
 const pick=a=>a[(R()*a.length)|0],seed=()=>R();
 const P3=(f,u,v,d)=>[f[0][0]+f[1][0]*u+f[2][0]*d,v,f[0][1]+f[1][1]*u+f[2][1]*d];
 const wall=(m,f,u0,v0,u1,v1,d,col)=>{if(u1-u0<.005||v1-v0<.005)return;B.quad(m,P3(f,u0,v0,d),P3(f,u1,v0,d),P3(f,u1,v1,d),P3(f,u0,v1,d),[f[2][0],0,f[2][1]],[u0,v0,u1,v0,u1,v1,u0,v1],col)};
 const fb=(m,f,u0,v0,d0,u1,v1,d1,col,back)=>B.bx(m,[f[0][0],0,f[0][1]],f[1],f[2],u0,v0,d0,u1,v1,d1,col,back);
 const glass=(f,u0,v0,u1,v1,d,kind,s=seed())=>{const w=u1-u0,h=v1-v0;B.quad('glass',P3(f,u0,v0,d),P3(f,u1,v0,d),P3(f,u1,v1,d),P3(f,u0,v1,d),[f[2][0],0,f[2][1]],[0,0,w,0,w,h,0,h],'#fff',[w,h,s,kind])};
 /* gömme pencere: söve, kasa, kanat, denizlik */
 const win=(m,f,u0,v0,u1,v1,o)=>{const D=o.deep??.2,fr=o.fr||'#2b2f33',t=.055,k=o.kind||0,col=o.col;
   const q=(a,b,c,d,n)=>B.quad(m,a,b,c,d,n,[0,0,D,0,D,1,0,1],col),n1=[f[1][0],0,f[1][1]],n2=[-f[1][0],0,-f[1][1]];
   q(P3(f,u0,v0,0),P3(f,u0,v0,-D),P3(f,u0,v1,-D),P3(f,u0,v1,0),n1);q(P3(f,u1,v0,-D),P3(f,u1,v0,0),P3(f,u1,v1,0),P3(f,u1,v1,-D),n2);
   q(P3(f,u0,v1,-D),P3(f,u1,v1,-D),P3(f,u1,v1,0),P3(f,u0,v1,0),[0,-1,0]);q(P3(f,u0,v0,0),P3(f,u1,v0,0),P3(f,u1,v0,-D),P3(f,u0,v0,-D),[0,1,0]);
   glass(f,u0,v0,u1,v1,-D+.02,k);
   for(const[a,b,c,d]of[[u0,v0,u0+t,v1],[u1-t,v0,u1,v1],[u0+t,v0,u1-t,v0+t],[u0+t,v1-t,u1-t,v1]])fb('plain',f,a,b,-D+.02,c,d,-D+.09,fr);
   const n=o.mull??Math.max(1,Math.round((u1-u0)/1.05));for(let i=1;i<n;i++){const u=u0+(u1-u0)*i/n;fb('plain',f,u-.03,v0+t,-D+.02,u+.03,v1-t,-D+.08,fr)}
   if(o.trans)fb('plain',f,u0+t,v0+o.trans,-D+.02,u1-t,v0+o.trans+.05,-D+.08,fr);
   if(o.sill!==false&&v0>.6)fb('concrete',f,u0-.06,v0-.07,-.02,u1+.06,v0,.07,o.sillC||'#d9d5cc');
   if(o.trim){const c=o.trim;fb('plaster',f,u0-.14,v0,0,u0,v1+.14,.045,c);fb('plaster',f,u1,v0,0,u1+.14,v1+.14,.045,c);fb('plaster',f,u0,v1,0,u1,v1+.14,.045,c)}
   if(o.shut){const w=(u1-u0)/2;for(const[a,b]of[[u0-.12-w,u0-.12],[u1+.12,u1+.12+w]]){fb('plain',f,a,v0,.01,b,v1,.06,o.shut);for(let y=v0+.12;y<v1-.1;y+=.16)fb('plain',f,a+.06,y,.06,b-.06,y+.07,.085,o.shut)}}};
 /* kat x aks düzeninde cephe */
 const facade=(f,W,y0,fl,fh,n,m,col,spec)=>{const bw=W/n;for(let j=0;j<fl;j++)for(let i=0;i<n;i++){const u0=i*bw,u1=u0+bw,v0=y0+j*fh,v1=v0+fh,s=spec(j,i,n);
   if(!s){wall(m,f,u0,v0,u1,v1,0,col);continue}const M=s.m||m,C=s.c||col,a=u0+(bw-s.w)/2+(s.off||0),b=a+s.w,c=v0+s.s,d=c+s.h;
   wall(M,f,u0,v0,a,v1,0,C);wall(M,f,b,v0,u1,v1,0,C);wall(M,f,a,v0,b,c,0,C);wall(M,f,a,d,b,v1,0,C);win(M,f,a,c,b,d,{col:C,...s});
   if(s.balc)balcony(f,u0+(s.bi??.25),u1-(s.bi??.25),v0,s.balc,s.rail,s.slab)}};
 const balcony=(f,u0,u1,v,dep,type='glass',slab='#e6e2da')=>{fb('concrete',f,u0,v-.2,0,u1,v,dep,slab);
   if(type==='glass'){for(const[a,b,c,d]of[[u0+.03,dep-.05,u1-.03,dep-.03]])fb('rail',f,a,v+.05,b,c,v+1.02,d,'#fff');for(const u of[u0+.03,u1-.05])fb('rail',f,u,v+.05,0,u+.02,v+1.02,dep-.05,'#fff');fb('metal',f,u0,v+1.02,dep-.07,u1,v+1.07,dep,'#a9adb0');fb('metal',f,u0,v+1.02,0,u0+.06,v+1.07,dep,'#a9adb0');fb('metal',f,u1-.06,v+1.02,0,u1,v+1.07,dep,'#a9adb0')}
   else{const c='#24282c';fb('plain',f,u0,v+1,dep-.06,u1,v+1.05,dep,c);fb('plain',f,u0,v+1,0,u0+.05,v+1.05,dep,c);fb('plain',f,u1-.05,v+1,0,u1,v+1.05,dep,c);for(let u=u0+.06;u<u1;u+=.17)fb('plain',f,u,v,dep-.045,u+.022,v+1,dep-.02,c);for(let d=.15;d<dep;d+=.2){fb('plain',f,u0+.01,v,d,u0+.03,v+1,d+.02,c);fb('plain',f,u1-.03,v,d,u1-.01,v+1,d+.02,c)}}
   if(R()<.55){const u=u0+.4+R()*(u1-u0-.9),w=B.w(...[P3(f,u,0,dep-.35)].map(p=>[p[0],p[2]])[0]);fb('concrete',f,u-.22,v,dep-.55,u+.22,v+.38,dep-.15,pick(['#8f5a40','#d7d2c8','#4a4f52']));out.bushes.push([w[0],B.y+v+.35,w[1],.38+R()*.2,R()])}
   if(R()<.4&&u1-u0>2){const u=u0+.9+R()*(u1-u0-1.9);fb('wood',f,u-.3,v+.38,.25,u+.3,v+.44,.75,'#e8d2b0',true);fb('wood',f,u-.3,v+.44,.25,u+.3,v+.85,.3,'#e8d2b0',true);fb('plain',f,u-.26,v,.3,u-.22,v+.38,.34,'#333');fb('plain',f,u+.22,v,.66,u+.26,v+.38,.7,'#333')}};
 const roofKit=(w,d,y,col,o={})=>{B.flat('gravel',-w/2,-d/2,w/2,d/2,y,'#d5d0c6');const t=.28,h=o.par??.85;for(const[k,q]of Object.entries(F)){const f=q(w,d);fb(o.pm||'plaster',f,0,y-.02,-t,f[3],y+h,.0,col);fb('concrete',f,-.05,y+h,-t-.05,f[3]+.05,y+h+.07,.06,'#e2dfd8')}
   if(o.bare)return;const sx=(R()-.5)*(w-7),sz=(R()-.5)*(d-7)*.6;B.box('plaster',sx,y,sz,3.6,2.5,3,col);B.box('concrete',sx,y+2.5,sz,3.9,.14,3.3,'#dcd8cf');B.box('plain',sx,y,sz+1.51,1,2.05,.04,'#5a6066');
   for(let i=0;i<Math.max(2,w*d/70);i++){const x=(R()-.5)*(w-3),z=(R()-.5)*(d-3);if(Math.abs(x-sx)<2.8&&Math.abs(z-sz)<2.6)continue;B.box('metal',x,y+.15,z,1.1,.85,.75,'#c9cdd0');B.cyl('plain',x,y+1,z,.3,.3,.05,'#33383c',10);B.box('plain',x,y,z,.9,.15,.5,'#555')}
   if(R()<.75)for(let i=0;i<4;i++){const x=-w/2+2+i*1.8,z=-d/2+2.2;if(Math.abs(x-sx)<2.8&&Math.abs(z-sz)<3)continue;const c=Math.cos(.45),s=Math.sin(.45);B.quad('gloss',[x-.8,y+.3,z+.7*c],[x+.8,y+.3,z+.7*c],[x+.8,y+.3+1.4*s,z-.7*c],[x-.8,y+.3+1.4*s,z-.7*c],[0,c,s],[0,0,1,0,1,1,0,1],'#101a33');B.box('metal',x,y,z,.06,.6,.06,'#999')}};
 const plan=(x,z,w,d,r,col,k='b')=>{PLAN.push({x,z,w,d,r,col,k});L.rect(x,z,w,d,r)};
 const sign=(f,i,u0,v0,u1,v1,d)=>{const x=(i%2)*.5,y=1-((i>>1)+1)*.125,e=.004;fb('plain',f,u0-.05,v0-.05,0,u1+.05,v1+.05,d-.01,'#1b1e21');B.quad('sign',P3(f,u0,v0,d),P3(f,u1,v0,d),P3(f,u1,v1,d),P3(f,u0,v1,d),[f[2][0],0,f[2][1]],[x+e,y+e,x+.5-e,y+e,x+.5-e,y+.125-e,x+e,y+.125-e],'#fff')};
 const awning=(f,u0,u1,v,dep,c1,c2='#f4efe4')=>{const n=Math.round((u1-u0)/.4),w=(u1-u0)/n;for(let i=0;i<n;i++){const a=u0+i*w,b=a+w,c=i&1?c1:c2,s=1/Math.hypot(dep,.75);const N=[f[2][0]*.75*s,dep*s,f[2][1]*.75*s];B.quad('plain',P3(f,a,v-.75,dep),P3(f,b,v-.75,dep),P3(f,b,v,.05),P3(f,a,v,.05),N,[0,0,1,0,1,1,0,1],c);B.quad('plain',P3(f,b,v-.76,dep),P3(f,a,v-.76,dep),P3(f,a,v-.01,.05),P3(f,b,v-.01,.05),N.map(q=>-q),[0,0,1,0,1,1,0,1],c);fb('plain',f,a,v-.97,dep-.015,b,v-.75,dep,c,true)}};
 const spill=(f,u,r=5,a=.5)=>{const p=P3(f,u,0,1.6),w=B.w(p[0],p[2]);L.lamp(w[0],w[1],r,'255,196,128',a)};
 /* dükkân vitrini */
 const shop=(f,u0,u1,h,id,col,o={})=>{const W=u1-u0,pl=.35;wall(o.m||'plaster',f,u0,h-.55,u1,h,0,col);for(const[a,b]of[[u0,u0+pl],[u1-pl,u1]])wall(o.m||'plaster',f,a,0,b,h-.55,0,col);
   const a=u0+pl,b=u1-pl,dw=1.15,ds=R()<.5?a+.25:b-dw-.25;const K=o.m||'plaster',fr=o.fr||'#1f2326';
   const part=(p,q,v)=>{if(q-p<.2)return;if(v>0)wall('concrete',f,p,0,q,v,-.02,'#70706c');win(K,f,p,v,q,h-.55,{col,kind:1,fr,deep:.24,mull:Math.max(1,Math.round((q-p)/1.7)),sill:false})};
   part(a,ds,.4);part(ds,ds+dw,.03);part(ds+dw,b,.4);fb('metal',f,ds+dw-.2,.9,-.12,ds+dw-.16,1.5,-.06,'#d8d8d8');
   if(id!=null){sign(f,id,(u0+u1)/2-Math.min(1.7,W/2-.5),h-.52,(u0+u1)/2+Math.min(1.7,W/2-.5),h+.28,.13);if(o.awn!==false)awning(f,u0+.25,u1-.25,h-.6,1.35,o.awn||SC[id])}spill(f,(u0+u1)/2,5.5,.55)};

 /* ---- modern apartman ---- */
 const apt=(x,z,r,w,d,o)=>{B.at(x,z,r,.15);plan(x,z,w,d,r,o.map||o.col);const h0=o.shops?4.1:3.3,fh=3.15,H=h0+o.fl*fh;
   for(const k of['front','right','back','left']){const f=F[k](w,d),W=f[3],n=Math.max(2,Math.round(W/(k==='front'||k==='back'?3.65:3.9)));
     if(o.shops&&(k==='front'||(k===o.side))){const sn=Math.max(1,Math.round(W/5.6));for(let i=0;i<sn;i++)shop(f,i*W/sn,(i+1)*W/sn,h0-.3,k==='front'?o.shops[i%o.shops.length]:null,o.base||'#d8d3c9',{m:o.bm||'concrete'});fb('concrete',f,-.05,h0-.3,0,W+.05,h0,.18,'#cfcac0')}
     else{facade(f,W,0,1,h0,n,o.bm||'concrete',o.base||'#cfcabf',(j,i)=>i===(n>>1)&&k==='back'||(!o.shops&&k==='front'&&i===(n>>1))?{w:1.8,h:2.45,s:.03,kind:1,fr:'#23272a',mull:2}:{w:1.5,h:1.4,s:1.05,kind:0,fr:o.fr});if(k==='back'||!o.shops&&k==='front'){const u=(n>>1)*W/n+W/n/2;fb('concrete',f,u-1.6,2.75,0,u+1.6,2.92,1.5,'#e9e6df');fb('wood',f,u-1.45,.05,0,u-.95,2.6,.05,'#fff');spill(f,u,4.5,.5)}}
     const main=k==='front'||k==='back';
     facade(f,W,h0,o.fl,fh,n,o.wall,o.col,(j,i)=>{const e=i===0||i===n-1;const acc=o.acc&&((o.pat==='v'?i%3===1:(i+j)%3===0));const base=acc?{m:o.accM||'wood',c:o.acc}:{};
       if(main&&(o.pat==='all'?true:o.pat==='alt'?(i+j)%2===0:i%3===1||e))return{...base,w:Math.min(2.7,W/n-.7),h:2.42,s:.03,kind:0,fr:o.fr,balc:o.bd||1.5,rail:o.rail,bi:o.pat==='all'?.0:.2,slab:o.slab,sill:false};
       return{...base,w:main?1.75:1.35,h:1.6,s:.85,kind:0,fr:o.fr}});
     if(o.band)for(let j=1;j<=o.fl;j++)fb('concrete',f,-.04,h0+j*fh-.14,0,W+.04,h0+j*fh+.08,.06,o.band)}
   roofKit(w,d,H,o.col,{pm:o.wall});
   if(o.pent){const y=H;B.at(x,z,r,.15+y);const pw=w*.55,pd=d*.55;for(const k in F){const f=F[k](pw,pd),n=Math.round(f[3]/3);facade(f,f[3],0,1,3,n,'wood','#efd9b8',()=>({w:f[3]/n-.4,h:2.4,s:.1,fr:'#23272a',sill:false}))}B.box('concrete',0,3,0,pw+1.6,.25,pd+1.6,'#e8e5de');B.at(x,z,r,.15)}
   for(const u of[-w/2+1,w/2-1]){const p=B.w(u,d/2+.01);}};

 /* ---- cam kule ---- */
 const tower=(x,z,w,d,fl)=>{B.at(x,z,0,.15);plan(x,z,w+6,d+4,0,'#5f8fa8','t');const fh=3.6;
   for(const k in F){const f=F[k](w+6,d+4),W=f[3],n=Math.round(W/4);for(let i=0;i<n;i++){win('stone',f,i*W/n+.3,.05,(i+1)*W/n-.3,4.4,{col:'#cfc8ba',kind:1,fr:'#30363a',mull:2,trans:3,deep:.35,sill:false});fb('concrete',f,i*W/n-.3,0,-.3,i*W/n+.3,4.4,.12,'#e6e0d3')}fb('concrete',f,W-.3,0,-.3,W+.12,4.4,.12,'#e6e0d3');fb('concrete',f,-.3,4.4,-.3,W+.3,5.5,.3,'#eeeae1');spill(f,W*.3,7,.5);spill(f,W*.75,7,.5)}
   {const f=F.front(w+6,d+4);sign(f,8,f[3]/2-2.6,4.35,f[3]/2+2.6,5.6,.36);fb('metal',f,f[3]/2-3.2,3.6,0,f[3]/2+3.2,3.8,2.8,'#33393d')}
   B.flat('gravel',-(w+6)/2,-(d+4)/2,(w+6)/2,(d+4)/2,5.5,'#cfcabf');for(let i=0;i<14;i++){const a=i%2?1:-1,q=B.w(a*(w/2+1.7),-d/2+i*1.35);out.bushes.push([q[0],5.6,q[1],.7+R()*.4,R()])}
   const y0=5.3;for(let j=0;j<fl;j++){const cut=j>=fl-3,W2=cut?w-5:w,D2=cut?d-4:d,y=y0+j*fh;
     for(const k in F){const f=F[k](W2,D2),W=f[3],n=Math.round(W/1.55),bw=W/n;for(let i=0;i<n;i+=2){const e=Math.min(n,i+2);glass(f,i*bw,y+.62,e*bw,y+fh,0,2)}
       fb('gloss',f,0,y,-.1,W,y+.62,.03,'#3b4a52');fb('metal',f,-.05,y+.58,0,W+.05,y+.66,.1,'#b8bec2');for(let i=0;i<=n;i++)fb('metal',f,i*bw-.035,y,0,i*bw+.035,y+fh,i%4===0?.34:.12,i%4===0?'#d9dcdd':'#7d858a');
       if(j%4===3&&k==='front')fb('concrete',f,0,y+fh-.35,0,W,y+fh,1.2,'#f0ede6')}
     if(j===fl-4){B.flat('wood',-w/2,-d/2,w/2,d/2,y+fh+.02,'#e6cfa8');for(const k in F){const f=F[k](w,d);fb('rail',f,.05,y+fh,-.08,f[3]-.05,y+fh+1.1,-.05,'#fff');fb('metal',f,0,y+fh+1.1,-.1,f[3],y+fh+1.15,-.02,'#c5c9cb')}for(let i=0;i<8;i++){const q=B.w(w/2-1.2,-d/2+1.5+i*2);out.bushes.push([q[0],y+fh+.4,q[1],.7,R()])}}}
   const Y=y0+fl*fh;roofKit(w-5,d-4,Y,'#e6e3dc',{par:1.2});B.cyl('metal',0,Y,0,.12,.05,8,'#d0d4d6',8);B.box('glow',0,Y+8,0,.25,.25,.25,'#ff3b2b')};

 /* ---- modern villa ---- */
 const villa=(x,z,r,v)=>{B.at(x,z,r,.18);const g=v.gar;plan(x,z,12,9,r,'#e9e4d8');
   // zemin kat
   for(const k in F){const f=F[k](11,8),W=f[3];facade(f,W,0,1,3.1,k==='front'?3:2,k==='left'?'stone':'plaster',v.col,(j,i)=>k==='front'&&i===0?{w:2.6,h:2.45,s:.02,fr:'#23272a',m:'wood',c:v.wood,sill:false}:k==='front'||k==='back'?{w:2.9,h:2.4,s:.05,fr:'#23272a',sill:false}:i?{w:1,h:2,s:.6,fr:'#23272a'}:null)}
   // üst kat – öne taşan kütle
   const uz=1;B.at(...B.w(1.2,uz),r,.18);const H=3.1;for(const k in F){const f=F[k](10,8.4),W=f[3];facade(f,W,H,1,3,k==='front'?2:2,k==='right'?'wood':'plaster',k==='right'?v.wood:v.up,(j,i)=>k==='front'?{w:3.9,h:2.35,s:.12,fr:'#23272a',sill:false,mull:3}:k==='back'?{w:2.4,h:1.6,s:.8,fr:'#23272a'}:i?{w:1.2,h:1.5,s:.9,fr:'#23272a'}:null);fb('plaster',f,-.12,H-.22,-.02,W+.12,H+.02,.14,'#f7f5f0');fb('plaster',f,-.35,H+3,-.3,W+.35,H+3.28,.35,'#f7f5f0')}
   B.quad('wood',[-5,H-.21,-4.2],[5,H-.21,-4.2],[5,H-.21,4.2],[-5,H-.21,4.2],[0,-1,0],[0,0,10,0,10,8,0,8],v.wood);B.flat('gravel',-5.2,-4.4,5.2,4.4,H+3.28,'#dcd8ce');for(let i=0;i<5;i++)B.box('gloss',-3.4+i*1.7,H+3.4,-1,1.5,.05,2.4,'#111c36');
   B.at(x,z,r,.18);
   B.flat('gravel',-5.5,-4,5.5,4,3.12,'#dcd8ce');B.box('concrete',-3.2,-.1,5.2,3,.14,2.4,'#d9d5cc');
   // garaj + araç yolu
   B.box('plaster',-8.2,0,0,5,2.8,6.4,v.up);B.box('concrete',-8.2,2.8,0,5.4,.22,6.8,'#f2efe9');for(let i=0;i<6;i++)B.box('wood',-8.2,.05+i*.4,3.22,3.2,.36,.06,v.wood);L.rect(...B.w(-8.2,0),5,6.4,r);
   const gz=v.fz;for(const[a,b,c,d]of[[-10,3,-6.2,gz],[-4.1,3.9,-2.3,gz],[-1.2,4,6.7,8],[6.4,-5,10.4,3],[-10.9,-3.4,-5.6,3.4]]){const p=B.w(a,b),q=B.w(c,d);out.no.push([Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])])}B.flat('paving',-10,3.2,-6.4,gz,.02,'#e2ddd2');B.flat('paving',-3.9,6.4,-2.5,gz,.02,'#eee9de');
   // teras ve havuz
   B.flat('wood',-1,4.2,6.5,7.8,.06,'#ecd6b0');B.box('plain',8.4,.02,-1,3.6,.1,7.4,'#f1eee6');B.flat('pool',6.9,-4.4,9.9,2.4,.13,'#fff');out.pool=true;
   for(const k of[0,1]){const px=8.2+k*1.3,pz=4.1;B.box('wood',px,.3,pz,.65,.08,1.8,'#f0dcba');B.box('plain',px,.38,pz,.6,.08,1.7,'#f7f4ec')}
   // çit
   const X=11.4,Z0=-10,Z1=gz-.4;for(const[a,b,c,d]of[[-X,Z0,-X,Z1],[X,Z0,X,Z1],[-X,Z0,X,Z0]]){const w=Math.abs(c-a)||.7,q=Math.abs(d-b)||.7;B.box('hedge',(a+c)/2,0,(b+d)/2,w,1.35,q,'#fff');for(let i=0;i<Math.max(w,q)/1.1;i++){const t=R(),p=B.w(a+(c-a)*t,b+(d-b)*t);out.bushes.push([p[0],1.3,p[1],.55+R()*.25,.2+R()*.3])}}
   for(const[a,b]of[[-6.2,-4.1],[-2.3,X-.4]]){B.box('plaster',(a+b)/2,0,gz-.35,b-a,.75,.25,v.col);B.box('concrete',(a+b)/2,.75,gz-.35,b-a+.08,.07,.33,'#efece5');for(let u=a+.15;u<b;u+=.16)B.box('plain',u,.82,gz-.35,.03,.55,.03,'#24282b');B.box('plain',(a+b)/2,1.37,gz-.35,b-a,.05,.05,'#24282b')}
   for(let i=0;i<11;i++){const q=B.w(-2+R()*12,gz-1.6-R()*1.2);(R()<.5?out.flowers:out.bushes).push([q[0],.2,q[1],.4+R()*.35,R()])}
   for(const[a,b,s]of[[4.5,gz-3.6,.75],[-9,-7.6,.9],[9.5,-7.8,.8],[1,-7.8,.65]]){const q=B.w(a,b);out.trees.push([q[0],q[1],s*(.9+R()*.2),R()<.3?2:0])}L.lamp(...B.w(0,6.4),5,'255,190,120',.5)};

 /* ---- üçgen çatılı renkli sıra ev / kasaba evi ---- */
 const gable=(w,d,H,rh,col,ov=.45)=>{const f=F.front(w,d),b=F.back(w,d);for(const q of[f,b])B.g('plaster')&&B.quad('plaster',P3(q,0,H,0),P3(q,w,H,0),P3(q,w/2,H+rh,0),P3(q,w/2,H+rh,0),[q[2][0],0,q[2][1]],[0,H,w,H,w/2,H+rh,w/2,H+rh],col);
   const l=Math.hypot(w/2,rh),nx=rh/l,ny=w/2/l,z0=-d/2-ov,z1=d/2+ov,ex=w/2+ov,ey=H-ov*rh/(w/2);for(const s of[1,-1]){const a=[s*ex,ey+.12,s>0?z1:z0],c=[s*ex,ey+.12,s>0?z0:z1],t=[0,H+rh+.12,s>0?z0:z1],e=[0,H+rh+.12,s>0?z1:z0];B.quad('roof',a,c,t,e,[s*nx,ny,0],[z1,0,z0,0,z0,l,z1,l],'#fff');
      const D=.14;for(const zz of[z0,z1]){const n=zz>0?1:-1,p=[[s*ex,ey-D+.12,zz],[0,H+rh-D+.12,zz],[0,H+rh+.12,zz],[s*ex,ey+.12,zz]],q=s*n<0?p:[p[1],p[0],p[3],p[2]];B.quad('plain',...q,[0,0,n],[0,0,1,0,1,1,0,1],'#f3efe6')}
      const u=[a,c,t,e].map(v=>[v[0],v[1]-D,v[2]]);B.quad('wood',u[3],u[2],u[1],u[0],[-s*nx,-ny,0],[0,0,3,0,3,1,0,1],'#f6e9d2');B.box('metal',s*(ex+.05),ey-.02,0,.13,.12,z1-z0,'#8d9499')}B.box('roof',0,H+rh+.06,0,.26,.16,d+2*ov,'#e8c4b0')};
 const rowHouse=(x,z,r,w,d,fl,col,o={})=>{B.at(x,z,r,.15);plan(x,z,w,d,r,col);const h0=o.shop!=null?3.7:3.1,fh=3,H=h0+fl*fh,tr='#f8f5ee';
   for(const k of['front','back',...(o.ends||[])]){const f=F[k](w,d),W=f[3],n=k==='front'||k==='back'?(w>6.5?3:2):3;
     if(k==='front'&&o.shop!=null)shop(f,0,W,h0-.15,o.shop,o.sc||col,{awn:o.awn});
     else{facade(f,W,0,1,h0,n,'plaster',col,(j,i)=>(k==='front'||k==='back')&&i===n-1?{w:1.15,h:2.3,s:.12,kind:0,fr:pick(['#3c5a4a','#7a2f26','#27415c','#54402e']),mull:1,trans:1.7,trim:tr,sill:false}:{w:1.2,h:1.5,s:.95,fr:'#fbfaf6',trim:tr,mull:2});if(k==='front'){const u=W/n*(n-.5);fb('concrete',f,u-.9,0,0,u+.9,.12,.9,'#cbc6bb');spill(f,u,3.5,.4)}}
     if(k==='front'||k==='back')facade(f,W,h0,fl,fh,n,'plaster',col,(j,i)=>k==='front'&&o.balc&&i===(n>>1)&&j===0?{w:1.35,h:2.25,s:.05,fr:'#fbfaf6',trim:tr,balc:.95,rail:'iron',bi:-.25,sill:false}:{w:1.1,h:1.55,s:.8,fr:'#fbfaf6',trim:tr,mull:2,trans:1.05,shut:k==='front'&&o.shut&&W/n>2.45?o.shut:null});else wall('plaster',f,0,h0,W,H,0,col);
     fb('plaster',f,-.04,h0-.12,0,W+.04,h0+.1,.09,tr);if(o.flat)fb('plaster',f,-.12,H-.35,0,W+.12,H,.22,tr)}
   for(const k of['left','right'])if(!(o.ends||[]).includes(k)){const f=F[k](w,d);wall('plaster',f,0,0,f[3],H,0,col)}
   for(const u of[0,w]){const f=F.front(w,d);fb('metal',f,u-.05,.2,.02,u+.05,H-.1,.12,'#9aa0a3')}
   if(o.flat){roofKit(w,d,H,col,{par:.7,bare:true});B.box('plaster',w*.22,H,-d*.2,2.2,2.2,2.4,col);B.box('roof',w*.22,H+2.2,-d*.2,2.5,.15,2.7,'#fff')}else{gable(w,d,H,o.rh||2.9,col);B.box('brick',w*.24,H+.6,-d*.18,.75,3,.75,'#fff');B.box('concrete',w*.24,H+3.6,-d*.18,.9,.12,.9,'#bbb');const f=F.front(w,d);win('plaster',f,w/2-.42,H+.45,w/2+.42,H+1.4,{col,fr:'#fbfaf6',trim:tr,deep:.0,mull:1,sill:false})}};
 const cottage=(x,z,r,col,sh)=>{rowHouse(x,z,r,9,9.5,1,col,{ends:['left','right'],shut:sh,rh:3.4});B.at(x,z,r,.18);
   B.flat('paving',2.3,4.7,3.8,10.4,.02,'#e8e1d2');for(const[a,b]of[[-9.5,2.1],[4,9.5]])for(let u=a;u<b;u+=.2)B.box('plain',u,0,10.1,.09,.85,.025,'#f5f2ea');for(const y of[.25,.62])for(const[a,b]of[[-9.5,2.1],[4,9.5]])B.box('plain',(a+b)/2,y,10.07,b-a,.06,.03,'#f5f2ea');
   for(let i=0;i<12;i++){const q=B.w(-8.5+R()*10.5,9.3-R()*1.2);(R()<.6?out.flowers:out.bushes).push([q[0],.2,q[1],.38+R()*.3,R()])}for(let i=0;i<5;i++){const q=B.w(-4+i*1.5,5.3);out.bushes.push([q[0],.2,q[1],.45+R()*.2,R()])}
   const q=B.w(-7.6,3),p=B.w(8.6,-3);out.trees.push([q[0],q[1],.75+R()*.2,2],[p[0],p[1],.85+R()*.2,0])};

 /* ================= ZEMİN VE YOLLAR ================= */
 B.at(0,0);const mark=(x0,z0,x1,z1,c='#eceae2')=>B.flat('mark',x0,z0,x1,z1,.012,c);
 B.flat('asphalt',-420,-68,420,66,0,'#fff');
 const blocks=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++){const b=[RX[i]+HW,RZ[j]+HW,RX[i+1]-HW,RZ[j+1]-HW];blocks.push(b);const o=roundRect(...b,5);B.poly('paving',o,.15);B.kerb(o);PLAN.push({x:(b[0]+b[2])/2,z:(b[1]+b[3])/2,w:b[2]-b[0],d:b[3]-b[1],r:0,k:'block'})}
 // dış kuşak: Jose Caddesi doğu ve batıda şehirden çıkar
 const E=RX[3]+HW,Nz=RZ[0]-HW,Sz=RZ[2]+HW,arc=(cx,cz,r,a0,a1,n=9)=>Array.from({length:n+1},(_,i)=>{const t=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+Math.cos(t)*r,cz+Math.sin(t)*r]});
 const north=[[-420,-HW],...arc(-E-5,-HW-5,5,90,0),...arc(-E+16,Nz+16,16,180,270),...arc(E-16,Nz+16,16,270,360),...arc(E+5,-HW-5,5,180,90),[420,-HW]];
 const south=[[420,HW],...arc(E+5,HW+5,5,270,180),...arc(E-16,Sz-16,16,0,90),...arc(-E+16,Sz-16,16,90,180),...arc(-E-5,HW+5,5,360,270),[-420,HW]];
 B.poly('grass',[...north,[420,-420],[-420,-420]],.15);B.poly('grass',[...south,[-420,84.4],[420,84.4]],.15);B.kerb(north,1,false);B.kerb(south,1,false);
 // dış kaldırımlar
 B.flat('paving',-E+14,Nz-3.4,E-14,Nz-.2,.17,'#fff');B.flat('paving',-150,Sz+.2,150,84,.17,'#fff');B.flat('plaza',-150,72,150,83.4,.19,'#fff');
 for(const s of[1,-1]){const a=s*(E+.2),b=s*(E+3.2);for(const[z0,z1]of[[-46,-9],[9,46]])B.flat('paving',Math.min(a,b),z0,Math.max(a,b),z1,.17,'#fff')}
 // yol çizgileri
 const xs=[-420,...RX,420],hseg=(z,a,b)=>{for(let x=a+13;x<b-13;x+=6)mark(x,z-.07,x+3,z+.07)},vseg=(x,a,b)=>{for(let z=a+13;z<b-13;z+=6)mark(x-.07,z,x+.07,z+3)};
 for(const z of RZ)for(let i=0;i<3;i++)hseg(z,RX[i],RX[i+1]);hseg(0,RX[3],420);hseg(0,-420,RX[0]);for(const x of RX)for(let j=0;j<2;j++)vseg(x,RZ[j],RZ[j+1]);
 const zebraH=(x,z)=>{for(let k=-4.9;k<4.9;k+=1)mark(x-1.6,z+k,x+1.6,z+k+.5)},zebraV=(x,z)=>{for(let k=-4.9;k<4.9;k+=1)mark(x+k,z-1.6,x+k+.5,z+1.6)};
 for(const x of RX)for(const z of RZ){if(x>RX[0]){zebraH(x-9.4,z);mark(x-12,z+.25,x-11.6,z+3.2)}if(x<RX[3]){zebraH(x+9.4,z);mark(x+11.6,z-3.2,x+12,z-.25)}if(z>RZ[0]){zebraV(x,z-9.4);mark(x-3.2,z-12,x-.25,z-11.6)}if(z<RZ[2]){zebraV(x,z+9.4);mark(x+.25,z+11.6,x+3.2,z+12)}}
 // park cepleri
 out.parked=[];const bayX=(z,s,a,b)=>{for(let x=a;x<=b+.1;x+=5.8)mark(x-.05,z+s*3.35,x+.05,z+s*5.3);mark(a,Math.min(z+s*3.3,z+s*3.4),b,Math.max(z+s*3.3,z+s*3.4));for(let x=a+2.9;x<b;x+=5.8)if(R()<.72)out.parked.push([x+(R()-.5)*.5,z+s*4.42,s>0?0:Math.PI])};
 bayX(0,-1,-22,18.6);bayX(0,1,46,80.8);bayX(60,-1,-19.5,21.1);bayX(-60,-1,48,82.8);bayX(-60,1,-20,20.6);bayX(60,1,-84,-49.2);bayX(0,-1,-86,-51.2);
 // rögar kapakları
 for(let i=0;i<26;i++){const h=i&1,x=h?pick(RX)+1.2:(R()-.5)*170,z=h?(R()-.5)*90:pick(RZ)+1.3;B.cyl('metal',x,-.01,z,.36,.36,.022,'#4a4d50',18)}

 /* ================= A – VİLLALAR ================= */
 B.at(0,0);B.flat('grass',-90.8,-50.8,-43.2,-9.2,.18,'#fff');
 const vs=[{col:'#f4f1ea',up:'#ffffff',wood:'#ffffff'},{col:'#e4d8c4',up:'#f6f1e6',wood:'#e9b98a'},{col:'#d9dee0',up:'#fbfbf9',wood:'#c99a70'},{col:'#efd9c8',up:'#fffaf2',wood:'#ffffff'}];
 villa(-78.6,-19.6,0,{...vs[0],fz:10.4});villa(-55,-19.6,0,{...vs[1],fz:10.4});villa(-55.4,-40.4,Math.PI,{...vs[2],fz:10.4});villa(-79,-40.4,Math.PI,{...vs[3],fz:10.4});

 /* ================= B – APARTMANLAR + AVLU ================= */
 apt(-13.2,-16.6,0,22.6,13,{fl:5,wall:'plaster',col:'#f3efe7',acc:'#ffe2ba',shops:[0,1,2,3],side:'left',fr:'#2a2e31',rail:'glass',pat:'alt',base:'#b9b4aa',map:'#e8dcc6'});
 apt(12.6,-16.6,0,22.6,13,{fl:4,wall:'brick',col:'#e3a184',shops:[4,5,6,7],side:'right',fr:'#1f2326',rail:'iron',pat:'v',base:'#9a958c',band:'#e9e2d6',map:'#c47a5c'});
 apt(0,-44.4,Math.PI,40,12,{fl:3,wall:'plaster',col:'#e9eef0',acc:'#5f8f8c',accM:'plaster',fr:'#f4f4f2',rail:'glass',pat:'v',base:'#c8c4ba',map:'#a9c6c6',pent:true});
 B.at(0,0);B.flat('grass',-24,-37.4,24,-24.2,.18,'#fff');B.flat('plaza',-24.4,-31.8,24.4,-29.4,.2,'#fff');B.flat('plaza',-1.4,-38.3,1.4,-23.2,.205,'#fff');B.flat('plaza',-5,-35,5,-26.4,.21,'#fff');
 for(const[x,z,s,t]of[[-18,-35,1,0],[-10,-26.5,.9,1],[11,-35,.95,1],[19,-26.6,1.05,0],[-20,-26.4,.7,2],[18.5,-35.2,.7,2]])out.trees.push([x,z,s,t]);

 /* ================= C – KULE, BEYAZ BLOK, SIRA EVLER ================= */
 tower(57.6,-21,17,14.5,11);
 apt(81.8,-18.4,0,17.6,14.6,{fl:7,wall:'plaster',col:'#fbfaf7',fr:'#2a2e31',rail:'glass',pat:'all',bd:1.7,slab:'#ffffff',base:'#8d8a84',bm:'concrete',map:'#f2efe8'});
 const pal=['#ecc476','#dd8671','#8fb6c6','#ecdfc2','#a3b991','#e2a8ae'];for(let i=0;i<6;i++)rowHouse(47.4+i*7.9,-45,Math.PI,7.9,10,[2,1,2,2,1,2][i],pal[i],{ends:i===0?['right']:i===5?['left']:[],shut:[null,'#f4efe4','#28465a',"#59724e",'#f4efe4',null][i],balc:i%2===0,rh:3});
 B.at(0,0);B.flat('grass',43.4,-39.4,90.6,-34,.18,'#fff');for(let i=0;i<7;i++)out.trees.push([46.5+i*7,-36.6,.62+R()*.2,i%3===1?2:0]);

 /* ================= D – ÇINAR PARKI ================= */
 B.at(0,0);const PK=[-91,9,-43,51];B.flat('grass',...PK,.18,'#fff');PLAN.push({x:-67,z:30,w:48,d:42,r:0,k:'park'});
 const pond=Array.from({length:44},(_,i)=>{const a=i/44*6.2832,r=1+.16*Math.sin(a*2+1)+.09*Math.sin(a*3);return[-70+Math.cos(a)*10.5*r,29+Math.sin(a)*7*r]}),ring=k=>pond.map(([x,z])=>{const dx=x+70,dz=z-29,l=Math.hypot(dx,dz);return[x+dx/l*k,z+dz/l*k]});
 PLAN.push({k:'pond',pts:pond});B.poly('water2',pond,.2);for(let i=0;i<96;i++){const a=i/96*44,p=pond[a|0],q=pond[((a|0)+1)%44],t=a%1,s=.22+R()*.3,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;B.geo('concrete',new THREE.IcosahedronGeometry(s,1),new THREE.Matrix4().compose(new THREE.Vector3(x+(R()-.5)*.3,.2,z+(R()-.5)*.3),new THREE.Quaternion().setFromEuler(new THREE.Euler(R()*3,R()*3,0)),new THREE.Vector3(1.2,.7,1)),pick(['#a9a59b','#c3beb2','#8c8a83','#b5ad9d']))}
 const ribbon=(m,pts,w,y)=>{const n=pts.length;let L0=0;for(const p of pts)out.paths.push([p[0],p[1],w]);for(let i=0;i<n-1;i++){const a=pts[i],b=pts[i+1],nr=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[1]-p[1])/l,-(q[0]-p[0])/l]},A=nr(pts[Math.max(0,i-1)],pts[i+1]),C=nr(a,pts[Math.min(n-1,i+2)]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);B.quad(m,[a[0]-A[0]*w,y,a[1]-A[1]*w],[b[0]-C[0]*w,y,b[1]-C[1]*w],[b[0]+C[0]*w,y,b[1]+C[1]*w],[a[0]+A[0]*w,y,a[1]+A[1]*w],[0,1,0],[L0,0,L0+l,0,L0+l,2*w,L0,2*w],'#f1e6d0');L0+=l}};
 const rp=ring(3.4);ribbon('gravelp',[...rp,rp[0],rp[1]],1.15,.2);const cr=(...p)=>new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1]))).getPoints(24).map(v=>[v.x,v.z]);
 ribbon('gravelp',cr([-43,29],[-49,30.5],[-55.5,29.5]),1.2,.203);ribbon('gravelp',cr([-67,9],[-65.5,14],[-67,18.8]),1.2,.203);ribbon('gravelp',cr([-91,31],[-87,29.5],[-83.8,29]),1.2,.203);ribbon('gravelp',cr([-60,51],[-58,45],[-61,38.6]),1.2,.203);ribbon('gravelp',cr([-55.8,27],[-52,20],[-47,13],[-43,11]),1.1,.202);
 // kameriye
 B.at(-50,42,0,.2);B.flat('wood',-3.2,-3.2,3.2,3.2,.12,'#f3dfbd');for(const x of[-2.8,2.8])for(const z of[-2.8,2.8])B.box('wood',x,.1,z,.2,2.7,.2,'#e9cfa4');for(const z of[-2.8,2.8])B.box('wood',0,2.75,z,6.6,.22,.14,'#e9cfa4');for(let i=0;i<15;i++)B.box('wood',-3.1+i*.443,2.97,0,.08,.16,6.8,'#f1dab2');L.rect(-50,42,6,6,0,.35);L.lamp(-50,42,7,'255,196,130',.6);for(let i=0;i<14;i++)out.bushes.push([-53+R()*6,3.2,39.2+R()*.9,.5+R()*.3,R()*.5]);
 // çocuk parkı
 B.at(-83,43.5,0,.2);B.flat('soft',-6.5,-5.5,6.5,5.5,.01,'#d9805f');B.flat('soft',-1.5,-3.5,5,3.5,.02,'#3f8d92');
 const pg='#e0483a',yl='#f2b632',bl='#2d6fb4';for(const x of[-1,1])for(const z of[-1,1])B.cyl('gloss',x,.0,z,.07,.07,3.1,bl,10);B.box('gloss',0,1.4,0,2.1,.12,2.1,yl);for(const s of[1,-1]){const a=[[-1.45*s,3,1.45],[-1.45*s,3,-1.45],[0,4,-1.45],[0,4,1.45]];const q=s<0?a:[a[1],a[0],a[3],a[2]];B.quad('gloss',...q,[-s*.57,.82,0],[0,0,1,0,1,1,0,1],pg);B.quad('gloss',...[...q].reverse(),[s*.57,-.82,0],[0,0,1,0,1,1,0,1],pg)}
 for(const zz of[-.32,.32])for(let i=0;i<8;i++){const t=i/8,x=1.1+t*2.6;B.box('gloss',x+.16,1.42*(1-t)-.02,zz,.36,.36,.05,yl)}for(let i=0;i<8;i++){const x=1.1+i/8*2.6;B.quad('gloss',[x,1.45*(1-i/8),.3],[x+.33,1.45*(1-(i+1)/8)+.04,.3],[x+.33,1.45*(1-(i+1)/8)+.04,-.3],[x,1.45*(1-i/8),-.3],[.48,.87,0],[0,0,1,0,1,1,0,1],yl)}
 for(let i=0;i<6;i++)B.box('gloss',-1.3-i*.12,1.15-i*.22,0,.1,.06,.8,'#ddd');
 for(const x of[-5.6,-2.4])for(const s of[1,-1])B.geo('gloss',new THREE.CylinderGeometry(.05,.05,2.6,8),new THREE.Matrix4().makeRotationX(s*.32).setPosition(x,1.22,-3.2+s*-.4),pg);B.box('gloss',-4,2.42,-3.2,3.4,.09,.09,pg);for(const x of[-4.8,-3.2]){for(const e of[-.2,.2])B.box('metal',x+e,.55,-3.2,.02,1.9,.02,'#999');B.box('plain',x,.5,-3.2,.5,.05,.22,'#22262a')}
 L.lamp(-83,43.5,9,'255,214,160',.6);
 for(let i=0;i<30;i++){const x=-89+R()*44,z=11+R()*38,dx=(x+70)/15.5,dz=(z-29)/12.5;if(dx*dx+dz*dz<1.15||Math.hypot(x+83,z-43.5)<8.5||Math.hypot(x+50,z-42)<6||PLACES.some(p=>Math.hypot(p.c[0]-x,p.c[2]-z)<6.5)||out.paths.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.2)||out.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<4.6))continue;out.trees.push([x,z,.95+R()*.5,R()<.18?1:R()<.2?2:0])}
 for(let i=0;i<46;i++){const a=R()*6.28,k=ring(.7+R()*1)[(a/6.283*44)|0];out.bushes.push([k[0],.2,k[1],.3+R()*.35,R()])}
 for(const[cx,cz]of[[-47,24],[-61,13],[-73,14],[-86,26],[-54,48],[-66,46]])for(let i=0;i<15;i++){const a=R()*6.28,q=Math.sqrt(R())*1.7;out.flowers.push([cx+Math.cos(a)*q*1.5,.2,cz+Math.sin(a)*q,.36+R()*.2,R()])}

 /* ================= E – MEYDAN, KÜTÜPHANE, KAFE ================= */
 B.at(0,0);B.flat('plaza',-25,9,25,51,.18,'#fff');
 { // kütüphane: sütunlu, camlı salon
  const w=33,d=15,x=-16.3,z=30,r=Math.PI/2;B.at(x,z,r,.18);plan(x,z,w,d+4,r,'#e6ddc8');const H=8.4;for(let i=0;i<4;i++)B.box('stone',0,i*.16,d/2+3.6-i*.2,w-.4*i,.16,3.2,'#e9e2d2');
  for(const k in F){const f=F[k](w,d),W=f[3],n=k==='front'?11:k==='back'?8:4;if(k==='front')for(let i=0;i<n;i++){win('stone',f,i*W/n+.12,.64,(i+1)*W/n-.12,H-.4,{col:'#ece4d2',kind:1,fr:'#2c3135',mull:2,trans:3.1,deep:.3,sill:false});fb('stone',f,i*W/n-.12,.0,-.3,i*W/n+.12,H-.4,.05,'#ece4d2')}else facade(f,W,0,2,H/2,n,'stone','#ece4d2',()=>({w:1.5,h:2.7,s:.9,kind:2,fr:'#2c3135'}))}
  B.box('stone',0,H-.4,2,w+2,1.25,d+5.2,'#f3ecdc');B.box('stone',0,H+.85,2,w+2.4,.22,d+5.6,'#fbf6ea');B.flat('gravel',-w/2,-d/2,w/2,d/2+4,H+1.08,'#d9d4c8');for(let i=0;i<8;i++){const u=-w/2+1.4+i*(w-2.8)/7;B.cyl('stone',u,.64,d/2+2.9,.46,.4,H-1.36,'#f4eddd',20,false);B.box('stone',u,.6,d/2+2.9,1.15,.28,1.15,'#efe7d6');B.box('stone',u,H-.72,d/2+2.9,1.1,.32,1.1,'#efe7d6')}
  const f=F.front(w,d+9.2);B.quad('wood',[-w/2-1,H-.41,-d/2],[w/2+1,H-.41,-d/2],[w/2+1,H-.41,d/2+4.6],[-w/2-1,H-.41,d/2+4.6],[0,-1,0],[0,0,30,0,30,16,0,16],'#f0d9b0');
  sign(F.front(w,d+9.2),12,w/2-5,H-.32,w/2+5,H+.75,.03);for(let i=0;i<5;i++)L.lamp(...B.w(-13+i*6.5,d/2+4),8,'255,200,130',.55);
  B.box('glass0',0,H+1.08,0,16,1.8,5,'#7f95a0');for(let i=0;i<=8;i++)B.box('metal',-8+i*2,H+1.08,0,.12,1.95,5.15,'#d5d9da')}
 { // kafe
  B.at(20.2,20,-Math.PI/2,.18);plan(20.2,20,17,8,-Math.PI/2,'#b98a5a');const w=17,d=8;for(const k in F){const f=F[k](w,d),W=f[3];if(k==='front'||k!=='back'){const n=Math.round(W/3.4);for(let i=0;i<n;i++){win('wood',f,i*W/n+.12,.05,(i+1)*W/n-.12,3.1,{col:'#ffe6c0',kind:1,fr:'#23272a',mull:2,trans:2.4,sill:false});fb('wood',f,i*W/n-.12,0,-.2,i*W/n+.12,3.1,.06,'#e9cda0')}fb('wood',f,W-.12,0,-.2,W+.06,3.1,.06,'#e9cda0')}else facade(f,W,0,1,3.1,5,'wood','#e2c090',()=>({w:1.6,h:.8,s:1.8,fr:'#23272a'}))}
  B.box('concrete',0,3.1,1,w+2,.38,d+4,'#f4f1ea');B.flat('hedge',-w/2-.6,-d/2-.6,w/2+.6,d/2+2.6,3.5,'#e9ffd0');sign(F.front(w,d+6),9,w/2-2.4,3.3,w/2+2.4,4.4,.02);for(let i=0;i<4;i++)L.lamp(...B.w(-6+i*4,d/2+3),7,'255,190,115',.75);out.tables=[];for(let i=0;i<7;i++)for(const k of[0,1])if(!(i===3&&k===0)){const q=B.w(-7.4+i*2.5,d/2+4+k*2.9);out.tables.push([...q,(i+k)%2])}}
 { // fıskiye
  B.at(4.6,36,0,.18);const st='#e3dccb';B.cyl('stone',0,0,0,6.2,6.2,.18,'#efe8d8',48);for(const[r0,r1,h]of[[5.2,5.2,.55]]){const q=new THREE.LatheGeometry([[4.75,.2],[4.75,.62],[4.7,.7],[5.3,.7],[5.3,.6],[5.15,.5],[5.15,.18]].map(p=>new THREE.Vector2(...p)).reverse(),56);B.geo('stone',q,new THREE.Matrix4(),st)}
  const disk=(r,y)=>B.poly('water2',Array.from({length:40},(_,i)=>[4.6+Math.cos(i/40*6.283)*r,36+Math.sin(i/40*6.283)*r]),y);disk(4.74,.74);
  const bowl=(r,y)=>B.geo('stone',new THREE.LatheGeometry([[.25,y-.7],[.3,y-.3],[r*.7,y-.12],[r,y+.06],[r+.06,y+.12],[r-.06,y+.12],[r*.7,y],[0,y-.02]].map(p=>new THREE.Vector2(...p)),36),new THREE.Matrix4(),st);bowl(2.1,1.9);bowl(1.1,3);disk(2,2.13);disk(1.04,3.24);B.cyl('stone',0,.2,0,.5,.32,1.2,st,16);B.cyl('stone',0,1.9,0,.24,.18,.7,st,16);B.cyl('stone',0,3,0,.14,.1,.5,st,12);out.fountain=[4.6,36];PLAN.push({k:'fount',x:4.6,z:36});L.lamp(4.6,36,8,'190,225,255',.6)}
 for(const[x,z]of[[-4,14],[4,14],[12,14],[-4,47],[4,47],[12,47],[20,47],[20,40],[20,33]]){B.at(x,z,0,.18);B.box('stone',0,0,0,2.3,.5,2.3,'#ded6c4');B.box('grass',0,.5,0,1.9,.02,1.9,'#fff');out.trees.push([x,z,.8+R()*.1,z<20?1:0]);for(let i=0;i<5;i++)(R()<.5?out.flowers:out.bushes).push([x+(R()-.5)*1.5,.68,z+(R()-.5)*1.5,.3+R()*.1,R()])}

 /* ================= F – ÇARŞI + SAHİL APARTMANLARI ================= */
 const sp=['#dc7d66','#f1d183','#7fb1bf','#f4ead6','#9db68b','#e9b193'];for(let i=0;i<6;i++)rowHouse(47.3+i*7.9,15.4,Math.PI,7.9,11.6,[2,2,3,2,3,2][i],sp[i],{shop:[10,14,13,15,11,4][i],sc:['#f5ecdc','#2f3b40','#f3efe6','#5b2f2a','#f4f1ea','#33504a'][i],awn:['#c9463a','#2f8c8a','#2b5f8c','#5d6e2f','#6a4a86','#d46a4a'][i],shut:[null,'#4c7d86','#f7f3ea','#5f7d5a','#f7f3ea','#47606e'][i],balc:i!==3,ends:i===0?['right']:i===5?['left']:[],flat:i===2||i===4});
 apt(55.4,42.6,0,23,13.6,{fl:4,wall:'plaster',col:'#f7f3ea',acc:'#e6a37e',accM:'plaster',fr:'#2a2e31',rail:'glass',pat:'v',bd:1.8,base:'#a9a298',map:'#eebfa0',pent:true});
 apt(80.6,42.6,0,19.4,13.6,{fl:5,wall:'plaster',col:'#dfe9ea',acc:'#fff0d6',fr:'#2a2e31',rail:'glass',pat:'alt',bd:1.7,base:'#8b9092',map:'#b9d2d6'});
 B.at(0,0);B.flat('grass',43.6,24,90.4,34,.18,'#fff');B.flat('plaza',43.6,28.4,90.4,30.6,.2,'#fff');for(let i=0;i<7;i++)out.trees.push([47+i*6.8,i%2?26.2:32.4,.65+R()*.25,i%4===2?2:0]);

 /* ================= KUZEY – BAHÇELİ EVLER ================= */
 const hs=['#f2e3c6','#cfe0e4','#f0c9b2','#e6e6d8','#f3d98f','#d9c7dc'],sh=['#40604f','#2e4a63','#6d3a2c','#3d5a5f','#8a4a2a','#574163'];for(let i=0;i<6;i++)cottage(-82+i*32.8,-79.3,0,hs[i],sh[i]);
 for(const[x,z,r,i]of[[118,-34,-Math.PI/2,2],[118,34,-Math.PI/2,0],[-118,-34,Math.PI/2,4],[-118,34,Math.PI/2,1]])cottage(x,z,r,hs[i],sh[i]);

 /* ================= SAHİL ================= */
 B.at(0,0);B.kerb([[420,84.4],[-420,84.4]],-1,false,.15,.6,'#ddd6c8','stone');B.quad('stone',[-420,-3,84.4],[420,-3,84.4],[420,.15,84.4],[-420,.15,84.4],[0,0,1],[-420,-3,420,-3,420,0,-420,0],'#b9b1a2');
 for(let x=-148;x<=148;x+=2){if(Math.abs(x+30)<2.2)continue;B.cyl('plain',x,.15,83.9,.035,.035,1.02,'#e8e9e6',6,false)}for(const y of[.55,.85,1.15])for(const[a,b]of[[-150,-32],[-28,150]])B.box(y>1?'wood':'metal',(a+b)/2,y,83.9,b-a,y>1?.07:.025,y>1?.12:.025,y>1?'#e4c79a':'#d8dcdd');
 // iskele
 B.flat('wood',-32,84.4,-28,112,.12,'#d8c3a0');B.box('wood',-30,-.12,98.4,4,.24,28,'#bfa67e');for(let z=88;z<113;z+=4)for(const x of[-32.1,-27.9]){B.cyl('wood',x,-3,z,.16,.16,4,'#9a8262',10);}PLAN.push({x:-30,z:98,w:4,d:28,r:0,k:'pier'});for(const z of[92,102,111])L.lamp(-30,Math.min(z,109),6,'255,200,140',.8);
 const boat=(x,z,r,L0,col,sail)=>{B.at(x,z,r,-.95);const st=14,g=[];const q=new THREE.PlaneGeometry(1,1,st,6),p=q.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i)+.5,s=p.getY(i)*2,w=(t<.35?.86+.14*t/.35:Math.pow(1-Math.pow((t-.35)/.65,2.3),.75))*L0*.155,a=s*1.45,top=.85+.35*t*t;p.setXYZ(i,(t-.5)*L0,-.25+(1-Math.cos(a))/(1-Math.cos(1.45))*top*.98,Math.sin(a)/Math.sin(1.45)*w)}q.computeVertexNormals();if(q.attributes.normal.getY(40)>0){q.index.array.reverse();q.computeVertexNormals()}B.geo('gloss',q,new THREE.Matrix4(),col);
   const deck=[];for(let i=0;i<=st;i++){const t=i/st;deck.push([t,(t<.35?.86+.14*t/.35:Math.pow(1-Math.pow((t-.35)/.65,2.3),.75))*L0*.155])}for(let i=0;i<st;i++){const[a,wa]=deck[i],[b,wb]=deck[i+1],y=.5;B.quad('wood',[(a-.5)*L0,y,wa*.96],[(b-.5)*L0,y,wb*.96],[(b-.5)*L0,y,-wb*.96],[(a-.5)*L0,y,-wa*.96],[0,1,0],[a*L0,0,b*L0,0,b*L0,2,a*L0,2],'#f3dcb4')}
   B.box('gloss',-L0*.08,.5,0,L0*.34,.75,L0*.16,'#fafaf7');B.box('gloss',-L0*.06,.8,0,L0*.345,.26,L0*.163,'#121a22');B.box('gloss',-L0*.08,1.25,0,L0*.36,.08,L0*.18,'#fff');if(sail){B.cyl('metal',L0*.12,.5,0,.07,.05,L0*1.15,'#e6e8e9',8);B.box('metal',-L0*.1,1.75,0,L0*.44,.08,.08,'#e6e8e9');B.cyl('plain',-L0*.1,0,0,.01,.01,.01,'#fff',3);B.geo('plain',new THREE.CylinderGeometry(.16,.16,L0*.4,10),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(-L0*.1,1.93,0),'#24466b')}B.at(0,0)};
 boat(-24.4,95,Math.PI/2,9,'#f7f7f4',true);boat(-35.5,98,Math.PI/2,8,'#1f3d5e',true);boat(-24.6,106.5,Math.PI/2,6,'#c2402f',false);boat(28,121,.5,10,'#fdfdfb',true);

 /* ================= SOKAK MOBİLYASI ================= */
 const bench=(x,z,r)=>{out.benches.push([x,z,r]);B.at(x,z,r,.19);for(let i=0;i<4;i++)B.box('wood',0,.43,-.2+i*.135,1.8,.04,.11,'#f0d5a6');for(let i=0;i<3;i++)B.box('wood',0,.58+i*.14,-.29-i*.03,1.8,.11,.035,'#f0d5a6');for(const s of[-.75,.75]){B.box('plain',s,0,0,.06,.43,.5,'#2b3034');B.box('plain',s,.43,-.29,.05,.5,.05,'#2b3034')}},bin=(x,z)=>{B.at(x,z,0,.17);B.cyl('plain',0,0,0,.24,.27,.85,'#2f4a3f',14);B.cyl('metal',0,.85,0,.29,.29,.05,'#b9bdbf',14)};
 const lamp=(x,z,r,s=1)=>{out.lamps.push([x,z,r,s]);const lx=x+Math.sin(r)*1.5*s,lz=z+Math.cos(r)*1.5*s;L.lamp(lx,lz,14*s,'255,190,118',.95)},street=(x,z)=>{B.at(x,z,0,.16);B.box('metal',0,0,0,1.5,.02,1.5,'#6c6f70');B.box('gravel',0,.0,0,1.1,.035,1.1,'#8b7a62');out.trees.push([x,z,.78+R()*.16,0])};
 for(const[bi,b]of blocks.entries()){const[x0,z0,x1,z1]=b;let k=0;for(let x=x0+9;x<x1-7;x+=8.4,k++){for(const[z,r]of[[z0+1,Math.PI],[z1-1,0]])if(k%2===1)lamp(x,z,r);else if(!(bi===3&&z<20))street(x,z)}k=0;for(let z=z0+9;z<z1-7;z+=8.2,k++)for(const[x,r]of[[x0+1,-Math.PI/2],[x1-1,Math.PI/2]])if(k%2===1)lamp(x,z,r);else street(x,z)}
 for(let x=-84;x<90;x+=17){lamp(x,Nz-.8,0);if(x<80)out.trees.push([x+8.5,Nz-1.1,.75+R()*.2,0])}
 for(let x=-92;x<=96;x+=13.4){lamp(x,71,Math.PI);if(Math.abs(x+30)>5){out.palms.push([x+6.7,71.2,.95+R()*.25]);out.palms.push([x,81.8,.85+R()*.25])}}for(const s of[-1,1])for(let z=-38;z<48;z+=19){if(Math.abs(z)<8)continue;lamp(s*(E+1),z,s>0?-Math.PI/2:Math.PI/2)}
 for(let x=-88;x<92;x+=11)if(Math.abs(x+30)>4){bench(x,81.2,0);if(((x+88)/11|0)%3===0)bin(x+2,81.2)}
 for(const[x,z,r]of[[-52,33.4,Math.PI+.2],[-66,42,Math.PI],[-73,16.4,0],[-86.4,35,Math.PI/2],[-58,18,-.7],[-3,-34.4,0],[3,-34.4,0],[-3,-27,Math.PI],[3,-27,Math.PI],[1,27.4,0],[6,27.4,0],[1,44.9,Math.PI],[7,44.9,Math.PI],[-90,-7,0],[58,29.6,0],[74,29.6,0]])bench(x,z,r);
 for(const[x,z]of[[-47,27.2],[-71,16.6],[3.5,27.2],[4,45.2],[-24,-7],[22,-7],[48,7],[86,7],[-24,53],[24,53]])bin(x,z);
 for(const[x,z]of[[-52,30],[-66,12.6],[-86,32.4],[-59,43],[-83,20],[-6,-33],[6,-28],[-7,22],[19,36.4],[-7,44]]){out.lamps.push([x,z,0,.55]);L.lamp(x,z,8,'255,196,126',.75)}
 for(let x=-22;x<=24;x+=2.2){B.at(x,52.8,0,.17);B.cyl('metal',0,0,0,.08,.08,.8,'#5a6166',10)}
 // otobüs durağı
 B.at(-6,6.9,0,.16);B.box('metal',0,2.45,0,4.6,.1,1.5,'#2f3539');for(const x of[-2.2,2.2])B.box('metal',x,0,.6,.09,2.45,.09,'#2f3539');B.box('rail',0,.25,.66,4.2,2.1,.03,'#fff');B.box('wood',0,.45,.4,3,.06,.4,'#f0d5a6');B.box('plain',2.2,.3,-.1,.08,1.8,1.1,'#14508c');L.lamp(-6,7,5,'225,235,255',.5);
 // trafik ışıkları
 out.signals=[];for(const x of[-34,34])for(const[z,sx,sz,r]of[[0,1,1,-Math.PI/2],[0,-1,-1,Math.PI/2],[0,1,-1,0],[0,-1,1,Math.PI]]){B.at(x+sx*6.7,z+sz*6.7,r,.16);B.cyl('plain',0,0,0,.09,.07,3.4,'#2c3235',10);B.box('plain',0,2.55,.16,.34,1.02,.24,'#15181a');const q=(sx*sz>0);[['#ff2a1c',3.4],['#ffb020',3.08],['#2bff7a',2.76]].forEach(([c,y],i)=>{const on=q?i===2:i===0;B.geo('glow',new THREE.CircleGeometry(.105,16),new THREE.Matrix4().makeTranslation(0,y,.285),on?c:'#1c1c1a')})}
 // sokak levhaları
 // çevre ormanı
 for(let i=0;i<330;i++){const a=R(),x=(R()-.5)*380,z=-94-R()*R()*150;out.trees.push([x,z,1+R()*.7,R()<.22?1:3])}
 for(let i=0;i<190;i++){const s=R()<.5?-1:1,x=s*(131+R()*150),z=-88+R()*165;if(Math.abs(z)<9)continue;out.trees.push([x,z,.95+R()*.7,R()<.2?1:3])}
 for(let i=0;i<34;i++){const x=(R()-.5)*180,z=-89.5-R()*3;out.trees.push([x,z,.9+R()*.4,0])}
 for(const s of[-1,1])for(let i=0;i<14;i++){const z=-52+i*8;if(Math.abs(z)<9||Math.abs(Math.abs(z)-34)<12)continue;out.trees.push([s*(112+R()*10),z,.9+R()*.4,0])}
 const blocked=(x,z,m)=>out.no.some(n=>x>n[0]-m&&x<n[2]+m&&z>n[1]-m&&z<n[3]+m)||(x<-43&&z>8&&out.paths.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+m+.25));
 // çim tutamları
 const lawns=[[-91,9,-43,51,5200],[-90,-50,-44,-10,2600],[-24,-37,24,-24,1500],[43.6,24,90.4,34,900],[-95,-88,95,-70,1900]];for(const[a,b,c,d,n]of lawns)for(let i=0;i<n;i++){const x=a+R()*(c-a),z=b+R()*(d-b);if(blocked(x,z,.15))continue;if(a===-91&&b===9){const dx=(x+70)/16,dz=(z-29)/12.4;if(dx*dx+dz*dz<1||Math.hypot(x+83,z-43.5)<8)continue}else if(b===-50){if(PLAN.some(p=>p.k==='b'&&Math.abs(p.x-x)<10.6&&Math.abs(p.z-z)<7.8))continue}else if(b===-37&&(Math.abs(z+30.6)<1.4||Math.abs(x)<5.2))continue;else if(b===24&&Math.abs(z-29.5)<1.3)continue;else if(b===-88&&PLAN.some(p=>p.k==='b'&&Math.abs(p.x-x)<5.4&&Math.abs(p.z-z)<5.6))continue;out.tufts.push([x,z,.6+R()*.8,R()])}
 /* ================= SAHİL VİLLASI: yöneticinin özel adası ================= */
 {B.at(0,0);const isl=roundRect(9,91,43,115,7,6),wl=roundRect(9.5,91.5,42.5,114.5,6.6,6);B.poly('grass',wl,.3,'#fff');for(let i=0;i<isl.length;i++){const p=isl[i],q=isl[(i+1)%isl.length],pi=wl[i],qi=wl[(i+1)%isl.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<1e-4)continue;let nx=dz/l,nz=-dx/l;const mx=(p[0]+q[0])/2-26,mz=(p[1]+q[1])/2-103;let A=p,C=q,Ai=pi,Ci=qi;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz}else{A=q;C=p;Ai=qi;Ci=pi}
   const w=[[A[0],-3,A[1]],[C[0],-3,C[1]],[C[0],.62,C[1]],[A[0],.62,A[1]]];B.quad('stone',...w,[nx,0,nz],[0,-3,l,-3,l,.6,0,.6],'#c3bbab');B.quad('stone',w[3],w[2],[Ci[0],.62,Ci[1]],[Ai[0],.62,Ai[1]],[0,1,0],[0,0,l,0,l,.5,0,.5],'#e6dfd0');B.quad('stone',[Ci[0],.28,Ci[1]],[Ai[0],.28,Ai[1]],[Ai[0],.62,Ai[1]],[Ci[0],.62,Ci[1]],[-nx,0,-nz],[0,0,l,0,l,.4,0,.4],'#d5cdbd')}
  for(let i=0;i<44;i++){const p=isl[(i*5)%isl.length],q=isl[(i*5+1)%isl.length],t=R(),x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,g=.5+R()*.8;if(z<92&&Math.abs(x-24)<3)continue;const u=[x-26,z-103],k=1+g*.05;B.geo('concrete',new THREE.IcosahedronGeometry(g,1),new THREE.Matrix4().compose(new THREE.Vector3(26+u[0]*k,-.95,103+u[1]*k),new THREE.Quaternion().setFromEuler(new THREE.Euler(R()*3,R()*3,0)),new THREE.Vector3(1.2,.8,1)),pick(['#a9a59b','#8c8a83','#b5ad9d']))}
  // özel köprü ve kapı
  B.box('wood',24,-.02,87.8,2.6,.2,7.4,'#d8c3a0');for(const x of[22.75,25.25]){B.box('metal',x,1.1,87.8,.06,.06,7.2,'#d8dcdd');for(let z=84.6;z<91.6;z+=1.1)B.cyl('plain',x,.15,z,.03,.03,.98,'#e8e9e6',6,false);B.box('plaster',x+(x<24?-.25:.25),.15,83.6,.5,2.3,.5,'#f1eee6');B.box('concrete',x+(x<24?-.25:.25),2.45,83.6,.62,.1,.62,'#dcd8cf');L.lamp(x,83.6,4,'255,205,140',.7)}
  for(let x=22.95;x<25.1;x+=.16)B.box('plain',x,.2,83.6,.03,1.85,.03,'#1d2226');for(const y of[.3,1.95])B.box('plain',24,y,83.6,2.2,.06,.05,'#1d2226');B.box('metal',24,1.02,83.55,.3,.42,.04,'#c9a24a');
  // bahçe
  B.flat('paving',22.8,91.2,25.2,97.2,.32,'#ece5d8');B.flat('wood',17.5,94.6,34.5,98.6,.34,'#e6cfa6');B.flat('wood',18.5,107.2,33.5,111.8,.34,'#e6cfa6');B.box('plain',37.3,.28,103,5.4,.14,10,'#f1eee6');B.flat('pool',35.2,98.6,39.4,107.4,.44,'#fff');out.pool=true;
  // ev: ön cephe şehre bakar
  const w0='#f4f1ea',wd='#c98f55',cx=26,cz=103;B.at(cx,cz,Math.PI,.3);plan(cx,cz,15,8,0,'#f3efe6');const G=3.3;
  for(const k in F){const f=F[k](15,8),W=f[3];facade(f,W,0,1,G,k==='front'||k==='back'?3:2,k==='right'?'wood':'plaster',k==='right'?wd:w0,(j,i)=>k==='front'||k==='back'?{w:4.3,h:2.85,s:.08,fr:'#22272b',sill:false,mull:4}:i?{w:2.2,h:2.2,s:.5,fr:'#22272b',sill:false}:null);fb('plaster',f,-.5,G,-.5,W+.5,G+.3,.5,'#faf8f3')}
  B.flat('wood',-7.9,-4.4,7.9,4.4,G+.32,'#e6cfa6');
  for(const[a,b,c,d]of[[-7.9,4.36,7.9,4.4],[-7.9,-4.4,7.9,-4.36],[-7.94,-4.4,-7.9,4.4],[7.9,-4.4,7.94,4.4]]){B.box('rail',(a+c)/2,G+.36,(b+d)/2,c-a,.95,d-b,'#fff');B.box('metal',(a+c)/2,G+1.31,(b+d)/2,c-a+.03,.05,d-b+.03,'#c9ccce')}
  B.at(...B.w(-1.8,-.6),Math.PI,.3+G+.3);const H=3.1;for(const k in F){const f=F[k](9.4,5.4),W=f[3];facade(f,W,0,1,H,k==='front'||k==='back'?2:1,k==='left'?'wood':'plaster',k==='left'?wd:w0,(j,i)=>k==='front'||k==='back'?{w:4,h:2.65,s:.08,fr:'#22272b',sill:false,mull:4}:null);fb('plaster',f,-.7,H,-.6,W+.7,H+.28,.7,'#faf8f3')}B.flat('gravel',-5.4,-3.4,5.4,3.4,H+.29,'#dcd8ce');for(let i=0;i<4;i++)B.box('gloss',-3+i*2,H+.42,-.4,1.7,.05,2.6,'#111c36');
  B.at(0,0);for(const[x,z,k]of[[14.5,95,1],[38.5,94.6,.95],[13.6,109.5,1.1],[39.6,111,.9],[30.6,93.6,.85]])out.palms.push([x,z,k]);for(let i=0;i<15;i++){const a=11.5+i*2.05;if(Math.abs(a-24)<2.4)continue;out.bushes.push([a,.42,92.6,.55,.3+R()*.4]);out.flowers.push([a+.8,.3,93.6,.42,R()])}for(let i=0;i<10;i++)out.bushes.push([10.9,.42,95+i*1.8,.55,.3+R()*.4]);
  L.lamp(26,97,9,'255,200,135',.8);L.lamp(26,109.5,8,'255,200,135',.7);L.lamp(37.3,103,6,'150,215,255',.5);out.lamps.push([20.5,93.6,Math.PI,.5],[33.5,93.6,Math.PI,.5]);B.at(0,0)}
 for(const t of out.trees)if(Math.abs(t[0])<135&&t[1]>-100)L.blob(t[0],t[1],2.6*t[2],.34);for(const t of out.palms)L.blob(t[0],t[1],1.6,.3);for(const p of out.parked)L.rect(p[0],p[1],4.3,1.8,0,.55);
 out.blocks=blocks;return out}
