// JOSE CITY – dünya verisi ve yürünebilir alan. Bu dosya üç yerde ortaktır: sayfa, yol bulma işçisi ve veritabanı tohumu.
export const WALK=1.25,RUN=2.6,DAY=86400,TZ=10800;                 // m/sn, m/sn, sn, Türkiye saati (UTC+3)
/* Mekânlar: kapı noktası (x,z). kind: is = dükkân, kamu, acik = açık alan, ofis = yeterli kişi olunca açılan iş yeri */
export const PLACES=[
 {id:'firin',name:'Defne Fırını',x:-21.7,z:-8.2,kind:'is'},
 {id:'kitapkahve',name:'Kitap ve Kahve',x:-16,z:-8.2,kind:'is'},
 {id:'market',name:'Jose Market',x:-10.4,z:-8.2,kind:'is'},
 {id:'eczane',name:'Mavi Eczane',x:-4.7,z:-8.2,kind:'is'},
 {id:'cicek',name:'Çiçek Evi',x:4.1,z:-8.2,kind:'is'},
 {id:'lokanta',name:'Nar Lokantası',x:9.8,z:-8.2,kind:'is'},
 {id:'berber',name:'Berber Can',x:15.4,z:-8.2,kind:'is'},
 {id:'optik',name:'Işık Optik',x:21,z:-8.2,kind:'is'},
 {id:'otel',name:'Liman Otel',x:57.6,z:-10,kind:'kamu'},
 {id:'kafe',name:'Sahil Kafe',x:13.4,z:21.2,kind:'is'},
 {id:'pastane',name:'Deniz Pastanesi',x:47.3,z:8.2,kind:'is'},
 {id:'dondurma',name:'Ada Dondurma',x:55.2,z:8.2,kind:'is'},
 {id:'bisiklet',name:'Bisiklet Dükkânı',x:63.1,z:8.2,kind:'is'},
 {id:'bakkal',name:'Zeytin Bakkal',x:71,z:8.2,kind:'is'},
 {id:'terzi',name:'Terzi Hanım',x:78.9,z:8.2,kind:'is'},
 {id:'cicek2',name:'Çiçek Evi Çarşı',x:86.8,z:8.2,kind:'is'},
 {id:'kutuphane',name:'Jose City Kütüphanesi',x:-2.4,z:30,kind:'kamu'},
 {id:'meydan',name:'Meydan',x:-1,z:37,kind:'acik',r:9},
 {id:'park',name:'Çınar Parkı',x:-57,z:33,kind:'acik',r:16},
 {id:'sahil',name:'Sahil',x:8,z:78,kind:'acik',r:22},
 {id:'iskele',name:'İskele',x:-30,z:106,kind:'acik',r:8},
 {id:'avlu',name:'Yeşil avlu',x:0,z:-30.6,kind:'acik',r:9},
 {id:'klinik',name:'Jose City Kliniği',x:60.5,z:-10,kind:'ofis',need:3},
 {id:'kurs',name:'Kule Kurs Merkezi',x:61.5,z:-10,kind:'ofis',need:3},
 {id:'yazilim',name:'Kule Yazılım Ofisi',x:62.5,z:-10,kind:'ofis',need:3},
 {id:'mimarlik',name:'Kule Mimarlık Bürosu',x:63.5,z:-10,kind:'ofis',need:3},
 {id:'gazete',name:'Jose City Gazetesi',x:64.5,z:-10,kind:'ofis',need:3}];
export const PLACE=Object.fromEntries(PLACES.map(p=>[p.id,p]));
/* Konut binaları: kapı, kat, kat başına daire */
export const HOMES=[
 {id:'jose',name:'Jose Apartmanı',x:-13.2,z:-24.6,floors:5,per:6},
 {id:'tugla',name:'Tuğla Apartmanı',x:12.6,z:-24.6,floors:4,per:6},
 {id:'avlu',name:'Avlu Evleri',x:0,z:-51.8,floors:3,per:6},
 {id:'beyaz',name:'Beyaz Apartman',x:81.8,z:-9.4,floors:7,per:6},
 {id:'yelken',name:'Yelken Apartmanı',x:55.4,z:51,floors:4,per:6},
 {id:'marti',name:'Martı Apartmanı',x:80.6,z:51,floors:5,per:6},
 {id:'kule',name:'Liman Kulesi Daireleri',x:62.5,z:-10,floors:11,per:4}];
/* Yöneticinin kalıcı evi: ev listesinde yer almaz, sunucu başkasına vermez. Nokta, sahildeki özel köprünün kapısıdır */
export const VILLA={id:'villa',name:'Sahil Villası',x:24,z:81.5,floors:1,per:1};
export const HOME=Object.fromEntries([...HOMES,VILLA].map(h=>[h.id,h]));
export const KINDS={studyo:{name:'Stüdyo',w:6,d:5},bir:{name:'1+1 daire',w:8,d:6},iki:{name:'3+1 daire',w:10,d:7},villa:{name:'Özel villa',w:15,d:9}};
export const kindOf=(b,no)=>{const i=(no-1)%HOME[b].per;return b==='kule'?(i%2?'iki':'bir'):i<3?'studyo':i<5?'bir':'iki'};
/* Yeni mahalleler: yalnızca gerçek kullanıcı nüfusuna göre açılır */
export const DISTRICTS=[25,75,150,300];
/* Mekânlardaki isteğe bağlı sosyal etkinlikler: [mekân, kod, düğme, herkesin gördüğü ifade]. Karakterin durumunu etkilemez */
export const OFFERS=[
 ['firin','simit','Simit ve çay al','simit yiyor'],['kitapkahve','kahve','Kahve iç','kahve içiyor'],['kitapkahve','sayfa','Kitap oku','kitap okuyor'],['market','alisveris','Rafları gez','markette geziyor'],['bakkal','sohbetb','Bakkalla sohbet et','bakkalla sohbet ediyor'],['eczane','selam','Eczacıya selam ver','eczacıyla konuşuyor'],
 ['cicek','buket','Çiçekleri kokla','çiçek seçiyor'],['cicek2','buket2','Saksı çiçeği seç','saksı çiçeği seçiyor'],['lokanta','masa','Sofraya otur','sofrada'],['optik','dene','Gözlük dene','gözlük deniyor'],['otel','lobi','Lobide otur','otel lobisinde'],['kafe','cay','Çay iç','çay içiyor'],['kafe','manzara','Denizi izle','denizi izliyor'],
 ['pastane','pasta','Pasta ye','pasta yiyor'],['dondurma','kulah','Dondurma ye','dondurma yiyor'],['bisiklet','tur','Bisikletlere bak','bisikletlere bakıyor'],['kutuphane','ders','Ders çalış','ders çalışıyor'],['kutuphane','oku','Kitap oku','kitap okuyor'],
 ['meydan','seyir','Fıskiyeyi seyret','fıskiyeyi izliyor'],['meydan','selamver','Meydana selam ver','herkese selam veriyor'],['park','yuruyus','Parkta gez','parkta geziyor'],['park','piknik','Piknik yap','piknik yapıyor'],['sahil','deniz','Denizi izle','denizi izliyor'],['iskele','balik','Balık tut','balık tutuyor'],['avlu','sohbet','Avluda otur','avluda oturuyor']
].map(([place,id,name,hal])=>({place,id,name,hal}));
/* Meslekler: herkes şartsız seçer, seçim kalıcıdır; sıra: kod, ad, iş yeri */
export const JOBS=[
 ['garson','Garson','kafe'],['tezgahtar','Tezgâhtar','market'],['firinci','Fırıncı','firin'],['barista','Barista','kitapkahve'],['cicekci','Çiçekçi','cicek'],['asci','Aşçı','lokanta'],
 ['bisikletci','Bisiklet tamircisi','bisiklet'],['kuafor','Kuaför','berber'],['terzi','Terzi','terzi'],['kutuphaneci','Kütüphaneci','kutuphane'],['resepsiyon','Resepsiyonist','otel'],['eczaci','Eczacı','eczane'],
 ['bakkal','Bakkal','bakkal'],['pastaci','Pastacı','pastane'],['dondurmaci','Dondurmacı','dondurma'],['gozlukcu','Gözlükçü','optik'],
 ['doktor','Doktor','klinik'],['ogretmen','Öğretmen','kurs'],['yazilimci','Yazılımcı','yazilim'],['mimar','Mimar','mimarlik'],['gazeteci','Gazeteci','gazete']
].map(([id,name,place])=>({id,name,place}));
export const JOB=Object.fromEntries(JOBS.map(j=>[j.id,j]));
/* ---------- yürünebilir alan: 1 m ızgara. 0 kapalı; 1 kaldırım; 2 çim; 5 yol; ---------- */
export const G={x0:-134,z0:-94,w:268,h:208};
export function buildGrid(plan,trees,tables=[]){const g=new Uint8Array(G.w*G.h).fill(2),X=[-100,-34,34,100],Z=[-60,0,60],HW=5.5;
 const rect=(x0,z0,x1,z1,v)=>{for(let j=Math.max(0,Math.ceil(z0-G.z0-.5));j<=Math.min(G.h-1,Math.floor(z1-G.z0-.5));j++)for(let i=Math.max(0,Math.ceil(x0-G.x0-.5));i<=Math.min(G.w-1,Math.floor(x1-G.x0-.5));i++)g[j*G.w+i]=v};
 const disc=(cx,cz,rx,rz,v)=>{for(let j=0;j<G.h;j++){const z=(j+.5+G.z0-cz)/rz;if(z*z>1)continue;for(let i=0;i<G.w;i++){const x=(i+.5+G.x0-cx)/rx;if(x*x+z*z<1)g[j*G.w+i]=v}}};
 for(const z of Z)rect(z?-105.5:-134,z-HW,z?105.5:134,z+HW,6);for(const x of X)rect(x-HW,-65.5,x+HW,65.5,6);
 // kaldırım halkaları ve iç zeminler
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){const a=X[i]+HW,b=Z[j]+HW,c=X[i+1]-HW,d=Z[j+1]-HW;rect(a,b,c,d,1)}
 rect(-86,-68.9,86,-65.7,1);rect(-134,65.7,134,83.2,1);for(const s of[-1,1])for(const[a,b]of[[-46,-9],[9,46]])rect(s<0?-108.7:105.7,a,s<0?-105.7:108.7,b,1);
 // yaya geçitleri ve köşeler
 for(const x of X)for(const z of Z){if(x>X[0])rect(x-11,z-HW,x-7.8,z+HW,1);if(x<X[3])rect(x+7.8,z-HW,x+11,z+HW,1);if(z>Z[0])rect(x-HW,z-11,x+HW,z-7.8,1);if(z<Z[2])rect(x-HW,z+7.8,x+HW,z+11,1)}
 rect(-90.8,-50.8,-43.2,-9.2,0);                                    // villa bahçeleri özel
 rect(-91,9,-43,51,2);rect(-24,-37,24,-32.2,2);rect(-24,-29,24,-24.2,2);rect(43.6,-39.4,90.4,-34,2);rect(43.6,24,90.4,28,2);rect(43.6,31,90.4,34,2);
 disc(-70,29,16.6,12.6,1);rect(-55.5,28.5,-43,31.5,1);rect(-68,9,-65,18.5,1);rect(-91,28,-83,31.5,1);rect(-62,38,-57,51,1);   // park yolları
 rect(-134,83.3,134,114,0);rect(-31.6,83,-28.4,111,1);               // deniz ve iskele
 rect(-134,-94,134,-69,0);
 for(const p of plan)if(p.k==='b'||p.k==='t'){const c=Math.abs(Math.cos(p.r||0))>.7,w=(c?p.w:p.d)/2+.35,d=(c?p.d:p.w)/2+.35;rect(p.x-w,p.z-d,p.x+w,p.z+d,0)}
 disc(-70,29,12.9,8.9,0);disc(4.6,36,5.9,5.9,0);rect(-90.5,37.5,-76,50,2);
 for(const[x,z]of[[-4,14],[4,14],[12,14],[-4,47],[4,47],[12,47],[20,47],[20,40],[20,33]])rect(x-1.6,z-1.6,x+1.6,z+1.6,0);
 for(const t of tables)disc(t[0],t[1],1,1,0);for(const t of trees)if(Math.abs(t[0])<134&&t[1]>-94&&t[1]<114){const i=Math.floor(t[0]-G.x0),j=Math.floor(t[1]-G.z0);if(g[j*G.w+i])g[j*G.w+i]=0}
 // kapıların önü her zaman açık
 for(const p of[...PLACES,...HOMES,VILLA]){const i=Math.floor(p.x-G.x0),j=Math.floor(p.z-G.z0);if(!g[j*G.w+i])g[j*G.w+i]=1}
 // yalnızca birbirine bağlı alan kalır; kapalı cepler elenir
 const seen=new Uint8Array(g.length),q=[Math.floor(0-G.z0-8)*G.w+Math.floor(0-G.x0)];seen[q[0]]=1;while(q.length){const c=q.pop();for(const n of[c-1,c+1,c-G.w,c+G.w])if(n>=0&&n<g.length&&g[n]&&!seen[n]){seen[n]=1;q.push(n)}}for(let i=0;i<g.length;i++)if(!seen[i])g[i]=0;
 return g}
export const cell=(x,z)=>{const i=Math.floor(x-G.x0),j=Math.floor(z-G.z0);return i<0||j<0||i>=G.w||j>=G.h?-1:j*G.w+i};
export function nearest(g,x,z,R=14){const c=cell(x,z);if(c>=0&&g[c])return[x,z];const i0=Math.floor(x-G.x0),j0=Math.floor(z-G.z0);let b=null,bd=1e9;for(let j=Math.max(0,j0-R);j<=Math.min(G.h-1,j0+R);j++)for(let i=Math.max(0,i0-R);i<=Math.min(G.w-1,i0+R);i++)if(g[j*G.w+i]){const a=i+.5+G.x0,e=j+.5+G.z0,d=(a-x)**2+(e-z)**2;if(d<bd){bd=d;b=[a,e]}}return b}
/* A*: aynı girdi her cihazda aynı yolu verir */
let gs,fr,st,run=0;
export function findPath(g,x0,z0,x1,z1){const S=nearest(g,x0,z0),E=nearest(g,x1,z1);if(!S||!E)return null;const s=cell(...S),e=cell(...E),W=G.w;if(!gs){gs=new Float32Array(g.length);fr=new Int32Array(g.length);st=new Int32Array(g.length)}run+=2;
 const hp=[],hk=[],ex=e%W,ey=(e/W)|0,H=c=>{const dx=Math.abs(c%W-ex),dy=Math.abs(((c/W)|0)-ey);return Math.max(dx,dy)+.4142*Math.min(dx,dy)};
 const push=(c,k)=>{let i=hp.length;hp.push(c);hk.push(k);while(i){const p=(i-1)>>1;if(hk[p]<=k)break;hp[i]=hp[p];hk[i]=hk[p];i=p}hp[i]=c;hk[i]=k},pop=()=>{const r=hp[0],c=hp.pop(),k=hk.pop(),n=hp.length;if(n){let i=0;for(;;){let l=2*i+1;if(l>=n)break;if(l+1<n&&hk[l+1]<hk[l])l++;if(hk[l]>=k)break;hp[i]=hp[l];hk[i]=hk[l];i=l}hp[i]=c;hk[i]=k}return r};
 gs[s]=0;st[s]=run;fr[s]=-1;push(s,H(s));const D=[[-1,1],[1,1],[-W,1],[W,1],[-W-1,1.4142],[-W+1,1.4142],[W-1,1.4142],[W+1,1.4142]];let ok=false;
 while(hp.length){const c=pop();if(c===e){ok=true;break}if(st[c]===run+1)continue;st[c]=run+1;const cx=c%W;for(const[d,l]of D){const n=c+d;if(n<0||n>=g.length||Math.abs(n%W-cx)>1||!g[n]||st[n]===run+1)continue;if(l>1.1&&(!g[c+(d>0?W:-W)]||!g[c+(d===-W-1||d===W-1?-1:1)]))continue;const k=gs[c]+l*g[n];if(st[n]!==run||k<gs[n]-1e-4){gs[n]=k;st[n]=run;fr[n]=c;push(n,k+H(n))}}}
 if(!ok)return null;const cs=[];for(let c=e;c>=0;c=fr[c])cs.push(c);cs.reverse();const P=cs.map(c=>[c%W+.5+G.x0,((c/W)|0)+.5+G.z0]);P[0]=S;P[P.length-1]=E;if(P.length===1)P.push(E);
 // ip germe: yalnızca daha pahalı zemine girmeden kısaltılır
 const lim=cs.map(c=>g[c]),see=(a,b)=>{let m=0;for(let i=a;i<=b;i++)m=Math.max(m,lim[i]);const[x0,z0]=P[a],[x1,z1]=P[b],n=Math.ceil(Math.hypot(x1-x0,z1-z0)*3);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;for(const[u,v]of[[.3,0],[-.3,0],[0,.3],[0,-.3]]){const c=cell(x+u,z+v);if(c<0||!g[c]||g[c]>m)return false}}return true};
 const out=[P[0]];let a=0;while(a<P.length-1){let b=a+1;for(let t=Math.min(P.length-1,a+40);t>a+1;t--)if(see(a,t)){b=t;break}out.push(P[b]);a=b}
 return out.map(p=>[Math.round(p[0]*100)/100,Math.round(p[1]*100)/100])}
export const measure=p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L};
export function along(p,L,s,o){const n=p.length-1;if(s>=L[n]){o.x=p[n][0];o.z=p[n][1];o.done=true;const a=p[Math.max(0,n-1)];if(L[n]>.05)o.a=Math.atan2(p[n][0]-a[0],p[n][1]-a[1]);return o}let i=1;while(L[i]<s)i++;const f=(s-L[i-1])/(L[i]-L[i-1]||1),a=p[i-1],b=p[i];o.x=a[0]+(b[0]-a[0])*f;o.z=a[1]+(b[1]-a[1])*f;o.a=Math.atan2(b[0]-a[0],b[1]-a[1]);
 const r=Math.min(L[i]-s,.7);if(r<.7&&i<n){const c=p[i+1];let d=Math.atan2(c[0]-b[0],c[1]-b[1])-o.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;o.a+=d*(1-r/.7)*.5}o.done=false;return o}
