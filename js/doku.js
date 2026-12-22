// JOSE CITY – yüzey dokuları. Saf hesaptır (three.js gerekmez): sayfayı bekletmemek için işçilerde çalışır.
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

const S=512;let N1,N2,N3;const gurultu=()=>{if(!N1){N1=fbm(S,4,6,1);N2=fbm(S,32,4,7);N3=noiseTile(S,256,99)}};
const hash2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
/* her doku: [renk ve yükseklik işlevi, ayar] */
export const TANIM={
 asphalt:[(u,v,a,b,c,o)=>{const g=.335+(a-.5)*.12+(c-.5)*.11+(c>.93?.07:0);const crack=Math.abs(a-.5)<.002?.06:0;o[0]=g-crack;o[1]=g-crack+.003;o[2]=g-crack+.012;o[3]=c*.32+b*.2-crack*5},{metres:3.4,bump:.55}],
 paving:[(u,v,a,b,c,o)=>{const row=Math.floor(v*8),uu=(u*4+(row&1)*.5)%4,cx=Math.floor(uu),fx=uu-cx,fy=v*8-row,e=Math.min(fx*2,(1-fx)*2,fy,1-fy),j=e<.035?1:0,t=(hash2(cx,row)-.5)*.09,g=.64+t+(b-.5)*.13+(a-.5)*.12-j*.25;o[0]=g;o[1]=g*.975;o[2]=g*.93;o[3]=(1-j)*.8+b*.12},{metres:2.4,bump:1.1}],
 plaza:[(u,v,a,b,c,o)=>{const cx=Math.floor(u*3),cy=Math.floor(v*3),fx=u*3-cx,fy=v*3-cy,e=Math.min(fx,1-fx,fy,1-fy),j=e<.012?1:0,t=hash2(cx+3,cy+9),w=(cx+cy)%3===0?1:0,g=.7+(t-.5)*.07+(b-.5)*.11+(a-.5)*.08-j*.32-w*.13;o[0]=g*1.0;o[1]=g*.955;o[2]=g*.885;o[3]=(1-j)*.7+b*.08},{metres:3,bump:1}],
 grass:[(u,v,a,b,c,o)=>{const m=b*.6+c*.4,d=(a-.5);o[0]=.25+m*.17+d*.2;o[1]=.315+m*.18+d*.08;o[2]=.135+m*.09;o[3]=c*.7+b*.6},{metres:3.2,bump:1.5}],
 plaster:[(u,v,a,b,c,o)=>{const g=.93+(a-.5)*.09+(b-.5)*.05+(c-.5)*.03;o[0]=o[1]=o[2]=g;o[3]=b*.4+c*.22},{metres:3,bump:.4}],
 concrete:[(u,v,a,b,c,o)=>{const e=Math.min(u*2%1,1-u*2%1,v%1,1-v),j=e<.006?1:0,hx=(u*4)%1-.5,hy=(v*2)%1-.5,h=Math.hypot(hx*.75,hy*1.5)<.024?1:0,g=.8+(a-.5)*.2+(b-.5)*.09-j*.3-h*.3;o[0]=g;o[1]=g*.99;o[2]=g*.97;o[3]=b*.2+(1-j)*.5-h*.5},{metres:3,bump:.9}],
 brick:[(u,v,a,b,c,o)=>{const row=Math.floor(v*24),uu=u*8+(row&1)*.5,cx=Math.floor(uu)%8,fx=uu%1,fy=v*24-row,m=(fx<.045||fy<.13)?1:0,t=hash2(cx,row);const k=.72+t*.35+(b-.5)*.25;o[0]=m?.72:.8*k;o[1]=m?.7:.65*k;o[2]=m?.66:.57*k;o[3]=(1-m)*.8+b*.25},{metres:1.8,bump:1.4}],
 wood:[(u,v,a,b,c,o)=>{const p=Math.floor(u*10),f=u*10-p,j=f<.05?1:0,t=hash2(p,4),gr=Math.sin((v*5+t*9+a*5)*6.28)*.5+.5,g=.72+t*.24+(gr-.5)*.13+(c-.5)*.1-j*.5;o[0]=g*.76;o[1]=g*.6;o[2]=g*.44;o[3]=(1-j)*.8+gr*.1},{metres:1.5,bump:1.2}],
 roof:[(u,v,a,b,c,o)=>{const row=Math.floor(v*8),fy=v*8-row,fx=(u*8+(row&1)*.5)%1,cx=Math.floor(u*8+(row&1)*.5)%8,t=hash2(cx,row),cur=Math.sin(fx*Math.PI),g=(.72+t*.3+(b-.5)*.2)*(.55+.45*Math.min(1,fy*4));o[0]=g*.76;o[1]=g*.5;o[2]=g*.4;o[3]=cur*.8+(1-fy)*.9},{metres:2,bump:1.6}],
 gravel:[(u,v,a,b,c,o)=>{const g=.6+(c-.5)*.42+(b-.5)*.2;o[0]=g;o[1]=g*.97;o[2]=g*.92;o[3]=c+b*.5},{metres:3,bump:1.3}],
 hedge:[(u,v,a,b,c,o)=>{const m=b*.75+c*.25,l=Math.max(0,m-.28)*1.5;o[0]=.08+l*.36;o[1]=.16+l*.58;o[2]=.05+l*.17;o[3]=b*3},{metres:1.6,bump:2}],
 plain:[(u,v,a,b,c,o)=>{const g=.97+(a-.5)*.05;o[0]=o[1]=o[2]=g;o[3]=0},{size:64,metres:2,bump:0}],
 wave:[(u,v,a,b,c,o)=>{o[0]=o[1]=o[2]=1;o[3]=a*3+b*.5},{size:256,metres:1,bump:1}]};
export function hesapla(ad,hafif){gurultu();if(ad==='noise'){const n=new Uint8Array(256*256*4);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,j=y*2*S+x*2;n[i]=N1[j]*255;n[i+1]=N2[j]*255;n[i+2]=N1[(j+7777)%(S*S)]*255;n[i+3]=255}return{col:n}}
  const[fn,{size=S,bump=2}]=TANIM[ad],col=new Uint8Array(size*size*4),nor=hafif&&ad!=='wave'?null:new Uint8Array(size*size*4),h=new Float32Array(size*size),out=[0,0,0,0],k=S/size;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,j=((y*k)|0)*S+((x*k)|0);
    fn(x/size,y/size,N1[j],N2[j],N3[j],out);
    col[i*4]=Math.max(0,Math.min(255,out[0]*255));col[i*4+1]=Math.max(0,Math.min(255,out[1]*255));col[i*4+2]=Math.max(0,Math.min(255,out[2]*255));col[i*4+3]=255;h[i]=out[3]}
  if(nor)for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,
    dx=(h[y*size+(x+1)%size]-h[y*size+(x+size-1)%size])*bump*4,dy=(h[((y+1)%size)*size+x]-h[((y+size-1)%size)*size+x])*bump*4,l=1/Math.hypot(dx,dy,1);
    nor[i*4]=(-dx*l*.5+.5)*255;nor[i*4+1]=(-dy*l*.5+.5)*255;nor[i*4+2]=(l*.5+.5)*255;nor[i*4+3]=255}
  return{col,nor}}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)onmessage=e=>{for(const ad of e.data.L){const r=hesapla(ad,e.data.hafif);postMessage({ad,...r},[r.col.buffer,...(r.nor?[r.nor.buffer]:[])])}};
