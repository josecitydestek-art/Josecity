// JOSE CITY – sakinler. Her birinin adı, işi, huyu ve günlük planı vardır.
// Konum yalnızca Türkiye saatine bağlıdır: herkes aynı şehri görür ve kimse bakmazken de yaşam sürer.
import {PLACE,PLACES,HOMES,HOME,WALK,DAY,TZ,measure,along} from './world.js';
export function rnd(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const KN='Ayşe Zeynep Elif Defne Ada Nehir Mina Derya Selin Ece Melis İrem Gül Nur Sevgi Leyla Aslı Pelin Ceren Yasemin Hale Nazlı Esra Buse Tülay Şule Filiz Sibel Oya Meral Gamze Hande'.split(' '),EN='Mehmet Can Emre Ali Deniz Kerem Mert Ozan Baran Kaan Tolga Selim Hakan Onur Cem Barış Levent Orhan Umut Yusuf Murat Serkan Efe Tuna Rıza Halil Nihat Cihan Volkan Arda Sinan İlker'.split(' '),
 SN='Aydın Kaya Demir Çelik Şahin Yıldız Öztürk Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Erdem Güneş Aksoy Bulut Tekin Yalçın Sezer Uçar Keskin Bozkurt Tunç Ergin Işık Toprak'.split(' ');
const HUY=['sakin','konuşkan','meraklı','aceleci','neşeli','dalgın','titiz','cömert','inatçı','şakacı'],ILGI=['balık tutmayı','eski kitapları','kahve denemeyi','sabah yürüyüşlerini','bitki yetiştirmeyi','fotoğraf çekmeyi','satranç oynamayı','deniz havasını','tatlı yemeyi','insanları izlemeyi'];
/* rol: [kod, ad, çalıştığı yer, mesai başı, mesai sonu, kişi] */
const ROLES=[['firin','fırıncı','firin',5,14,3],['kitap','barista','kitapkahve',8,17,2],['kitap2','barista','kitapkahve',13,22,1],['market','tezgâhtar','market',8,17,2],['market2','tezgâhtar','market',14,23,2],['ecz','eczacı','eczane',9,19,2],['cic','çiçekçi','cicek',9,18,2],['cic2','çiçekçi','cicek2',9,18,1],['asci','aşçı','lokanta',10,20,2],['gar','garson','lokanta',12,22,2],['ber','berber','berber',9,19,2],['opt','gözlükçü','optik',9,18,1],['oto','resepsiyonist','otel',7,16,2],['oto2','gece görevlisi','otel',22,31,2],['kaf','garson','kafe',8,17,3],['kaf2','garson','kafe',15,24,2],['pas','pastacı','pastane',8,18,2],['don','dondurmacı','dondurma',11,21,1],['bis','bisiklet tamircisi','bisiklet',9,18,2],['bak','bakkal','bakkal',7,21,1],['ter','terzi','terzi',9,18,1],['kut','kütüphaneci','kutuphane',8,18,3],['ofis','ofis çalışanı','otel',9,18,17]];
const FREE=[['ogr','öğrenci',22],['emk','emekli',22],['srb','evden çalışan',16],['bal','balıkçı',6],['bah','bahçıvan',5],['res','ressam',4],['muz','müzisyen',4],['kos','koşucu',5],['gzg','gezgin',10],['gec','gece yazarı',10]];
const shirt=['#e8e3d8','#2f4a6b','#b8463a','#d9a441','#4f7a5f','#1f2326','#8a9bb0','#c98a9b','#f4f4f2','#6b5a86','#e07b4a'],pants=['#2a3442','#1c1e20','#6f6552','#3d4f6b','#8d8878','#40382f'],skin=['#e7b593','#d39a75','#b47a55','#f0c6a6','#8c5a3c'],hairs=['#1b1512','#3a2618','#5c3d22','#0e0d0d','#8a6a3f','#77726c'];
export const PALET={shirt:[...shirt],pants:[...pants],skin:[...skin],hair:[...hairs]};
export const RESIDENTS=[];{const r=rnd(9047),used=new Set();const add=(role,job,work,from,to)=>{const i=RESIDENTS.length;let ad;do{const k=r()<.5;ad=(k?KN:EN)[(r()*32)|0]+' '+SN[(r()*32)|0]}while(used.has(ad));used.add(ad);const old=role==='emk',h=HOMES[(r()*HOMES.length)|0];
  RESIDENTS.push({i,ad,role,job,work,from,to,home:h.id,age:old?62+(r()*18|0):role==='ogr'?18+(r()*7|0):24+(r()*34|0),huy:HUY[(r()*10)|0],ilgi:ILGI[(r()*10)|0],v:(old?.85:role==='kos'?2.5:1.1)+r()*.35,h:.93+r()*.13,sh:shirt[(r()*11)|0],pa:pants[(r()*6)|0],sk:skin[(r()*5)|0],ha:old&&r()<.75?'#a9a49c':hairs[(r()*6)|0],ph:r()*9,off:(r()*7)|0})};
 for(const[c,j,w,a,b,n]of ROLES)for(let k=0;k<n;k++)add(c,j,w,a,b);for(const[c,j,n]of FREE)for(let k=0;k<n;k++)add(c,j)}

/* Duraklar: şehir kurulunca oturma yerleri buraya eklenir */
export const SPOTS={};
export function setSpots(benches,tables){const at=(id,f)=>benches.filter(f).flatMap(b=>[-.42,.42].map(o=>({x:b[0]+Math.cos(b[2])*o,z:b[1]-Math.sin(b[2])*o,a:b[2],sit:1})));
 SPOTS.park=at('park',b=>b[0]<-45&&b[1]>10);SPOTS.meydan=at('meydan',b=>b[0]>-2&&b[0]<9&&b[1]>25&&b[1]<47);SPOTS.avlu=at('avlu',b=>b[1]<-20&&Math.abs(b[0])<6);SPOTS.sahil=at('sahil',b=>b[1]>78);
 SPOTS.kafe=tables.flatMap((t,i)=>[0,1,2,3].map(k=>{const a=i*.7+k*1.5708+.4;return{x:t[0]+Math.sin(a)*.85,z:t[1]+Math.cos(a)*.85,a:a+Math.PI,sit:1}}));
 SPOTS.iskele=[88,93,98,103,108,110].flatMap((z,i)=>[{x:-28.8,z,a:Math.PI/2},{x:-31.2,z:z+2>110.5?110:z+2,a:-Math.PI/2}])}
const STAND={meydan:[[-3.5,22],[-6,33],[-3,41],[9.5,43.5],[12,38],[2,20]],park:[[-54,36],[-60,42],[-84,30],[-66,17.5],[-57,30]],sahil:[[-60,77],[-12,76.5],[20,77],[48,78],[75,76.5],[-85,78],[2,80]],avlu:[[-14,-30.5],[12,-30.5],[3,-31]],iskele:[[-30,100],[-30,92]],cadde:[[30,-7.4],[-25.5,-7.4],[44,8.4],[24,8.2],[-42,8.4]],kuzey:[[-40,-67.3],[10,-67.3],[60,-67.3]]};
const ACIK={kafe:[8,24],firin:[6,20],kitapkahve:[8,22],lokanta:[11,23],pastane:[8,21],dondurma:[11,22],kutuphane:[8,20],market:[8,23],bakkal:[7,22],cicek:[9,19],terzi:[9,18],berber:[9,19],eczane:[9,19]};
const NE={park:'parkta',meydan:'meydanda',sahil:'sahilde',avlu:'avluda',iskele:'iskelede',cadde:'cadde üzerinde',kuzey:'kuzey yürüyüş yolunda'};
/* Günün planı: [kalkış saniyesi, durak] – aynı kişi ve gün için hep aynı */
const spot=(p,kind,R)=>{ // kind: mekân kodu ya da 'ev'
 if(kind==='ev'){const h=HOME[p.home];return{x:h.x,z:h.z,in:1,k:'ev',t:'evinde dinleniyor',g:'evine'}}
 const seats=SPOTS[kind],st=STAND[kind];if(kind==='kafe'&&seats?.length){const s=seats[p.i%seats.length];return{...s,k:kind,t:'Sahil Kafe\'de oturuyor',g:'Sahil Kafe\'ye'}}
 if(st||seats){const sit=seats?.length&&R()<(p.role==='emk'?.7:kind==='iskele'?.9:.42);if(sit){const s=seats[p.i%seats.length];return{...s,k:kind,t:kind==='iskele'?(p.role==='bal'?'iskelede balık tutuyor':'iskelede denizi izliyor'):NE[kind]+' bankta oturuyor',g:kind==='iskele'?'iskeleye':PLACE[kind].name+' tarafına'}}
  const b=(st||[[seats[0].x,seats[0].z]])[(R()*(st?.length||1))|0],a=p.i*2.4,d=.55+(p.i%3)*.3;return{x:b[0]+Math.cos(a)*d,z:b[1]+Math.sin(a)*d,a:Math.atan2(-Math.cos(a),-Math.sin(a)),k:kind,t:NE[kind]+' vakit geçiriyor',g:PLACE[kind]?PLACE[kind].name+' tarafına':kind==='kuzey'?'kuzey yürüyüş yoluna':'Jose Caddesi\'ne'}}
 const q=PLACE[kind];return{x:q.x+((p.i%5)-2)*.35,z:q.z,in:1,k:kind,t:`${q.name} içinde`,g:q.name+' yönüne'}};
export function plan(p,day){const R=rnd(p.i*7919+day*104729+17),L=[],off=p.work&&(day+p.off)%7<(p.role==='ofis'?2:1),H=3600;let t=0;const night=p.role==='oto2';
 const D=(a,b)=>(Math.abs(a.x-b.x)+Math.abs(a.z-b.z))*1.25/p.v+50;let cur=night&&!off?{...spot(p,'otel',R),t:'Liman Otel\'de gece görevinde'}:spot(p,'ev',R);L.push({s:0,p:cur});
 const go=(at,s)=>{const prev=L[L.length-1],mn=prev.s+(L.length>1?D(L[L.length-2].p,prev.p):0)+30;at=Math.max(at,mn);if(at>=DAY-60)return;L.push({s:at,p:s});t=at+D(prev.p,s);cur=s};
 const work=()=>({...spot(p,p.work,R),t:p.role==='ofis'?'ofiste çalışıyor':`${PLACE[p.work].name} içinde çalışıyor`,w:1});
 const w={ogr:{kutuphane:4,meydan:3,kitapkahve:2,kafe:2,sahil:2,park:2,avlu:1,cadde:1},emk:{park:4,sahil:3,meydan:3,kafe:2,avlu:2,firin:1,bakkal:1},bal:{iskele:9,sahil:2,bakkal:1},bah:{park:6,avlu:3,meydan:2},res:{sahil:4,meydan:3,iskele:2,park:2},muz:{meydan:5,sahil:3,kafe:2},kos:{sahil:5,park:4,kuzey:4,cadde:2},gzg:{meydan:3,sahil:3,iskele:2,kutuphane:1,kafe:2,dondurma:1,cadde:2,park:2,avlu:1,pastane:1}}[p.role]||{meydan:3,park:3,sahil:3,kafe:2,market:1,kitapkahve:1,cadde:1,pastane:1,dondurma:1,avlu:1,bakkal:1};
 const pickK=()=>{const h=t/H,e=Object.entries(w).filter(([k])=>k!==cur.k&&(!ACIK[k]||h>=ACIK[k][0]&&h<ACIK[k][1]-.4));let s=e.reduce((a,b)=>a+b[1],0)*R();for(const[k,v]of e)if((s-=v)<=0)return k;return'meydan'};
 const roam=(a,b,rest)=>{go(a,spot(p,pickK(),R));while(t<b*1){const stay=p.role==='kos'?20+R()*40:rest*(.35+R()*1.3)*(cur.in?2.2:cur.sit?1.6:1);if(t+stay>=b)break;go(t+stay,R()<.09&&cur.k!=='ev'?spot(p,'ev',R):spot(p,pickK(),R))}};
 if(night&&!off){go(7*H+R()*1500,spot(p,'ev',R));roam(16*H+R()*H,20*H,420);go(20.4*H,spot(p,'ev',R));go(21.4*H+R()*900,{...spot(p,'otel',R),t:'Liman Otel\'de gece görevinde'});return L}
 if(p.role==='gec'){roam(200+R()*900,(2.6+R()*2)*H,300);go(t+120,spot(p,'ev',R));roam((16.5+R()*2)*H,22.8*H,260);go(t+120,spot(p,'ev',R));return L}
 if(p.work&&!off){const a=p.from*H-900-R()*900,b=Math.min(p.to*H,DAY-1500)+R()*600;if(p.from>=11)roam((8.6+R())*H,a-2400,420);go(a,work());if(p.role==='ofis'||p.to-p.from>=8){const o=(12+R()*1.6)*H;if(o>t+H&&o<b-2*H){go(o,spot(p,['lokanta','kafe','meydan','firin'][(R()*4)|0],R));go(t+1100+R()*900,work())}}
  go(b,b<20.5*H&&R()<.72?spot(p,pickK(),R):spot(p,'ev',R));const e=(20+R()*2.6)*H;if(cur.k!=='ev'){roam(t+200+R()*300,e,330);go(Math.max(t+120,e),spot(p,'ev',R))}return L}
 const wake=({emk:6.6,bal:5.2,kos:6.2,bah:7,ogr:8.8}[p.role]||8.2)+R()*1.4,m=(12.4+R()*1.3)*H;roam(wake*H,m,p.role==='bal'?2400:210);if(R()<.55){go(t+120,spot(p,'ev',R));t+=2400+R()*2400}const e=(p.role==='ogr'||p.role==='muz'||p.role==='gzg'?21.5:19)*H+R()*2.2*H;roam(t+200,e,p.role==='bal'?2400:210);go(Math.max(t+120,e),spot(p,'ev',R));return L}
/* Anlık durum. path(a,b,c,d) yol hazır değilse undefined döndürür */
export class Life{
 constructor(path){this.path=path;this.c=RESIDENTS.map(()=>({d:-1}));}
 seg(i,now){const T=now+TZ,d=Math.floor(T/DAY),s=T-d*DAY,c=this.c[i],p=RESIDENTS[i];if(c.d!==d){c.d=d;c.L=plan(p,d);c.k=0;c.e=-1}if(s>=c.e||s<c.b){let k=0;while(k+1<c.L.length&&c.L[k+1].s<=s)k++;c.k=k;c.b=c.L[k].s;c.e=c.L[k+1]?.s??DAY;c.P=null}c.s=s;return c}
 at(i,now,o){const c=this.seg(i,now),A=c.k?c.L[c.k-1].p:null,B=c.L[c.k].p;o.sit=0;o.mv=0;o.in=0;if(A){if(!c.P){const dt=c.s-c.b,far=(Math.abs(A.x-B.x)+Math.abs(A.z-B.z))*1.6+30;if(dt*RESIDENTS[i].v<far){const p=this.path(A.x,A.z,B.x,B.z);if(p===undefined){o.in=1;return o}if(p){c.P=p;c.Ln=measure(p)}else c.P=[[B.x,B.z]],c.Ln=[0]}else c.P=[[B.x,B.z]],c.Ln=[0]}
   const s=(c.s-c.b)*RESIDENTS[i].v;if(s<c.Ln[c.Ln.length-1]){along(c.P,c.Ln,s,o);o.mv=1;return o}}
  o.x=B.x;o.z=B.z;o.in=B.in?1:0;o.sit=B.sit||0;o.a=B.a??0;return o}
 /* ekrandaki kart için */
 info(i,now){const o=this.at(i,now,{}),c=this.c[i],p=RESIDENTS[i],B=c.L[c.k].p,N=c.L[c.k+1],hm=s=>String(Math.floor(s/3600)%24).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0');return{p,o,now:o.mv?`${B.g} yürüyor`:B.t,next:N?`${hm(N.s)} sularında ${N.p.g} gidecek`:'Bugünkü planı bitti',home:HOME[p.home].name}}
 count(now){let out=0;const o={};for(let i=0;i<RESIDENTS.length;i++)if(!this.at(i,now,o).in)out++;return out}
 inside(id,now){const L=[];for(let i=0;i<RESIDENTS.length;i++){const o=this.at(i,now,{}),c=this.c[i];if(o.in&&!o.mv&&c.L[c.k].p.k===id)L.push(i)}return L}}
