// Stüdyo daire: yaşam alanı, açık mutfak, banyo, antre, balkon
const ODALAR=[
 {id:'antre',ad:'Antre',x0:-.4,x1:3.7,z0:1.3,z1:3.6,dur:[1,2.35],bak:0},
 {id:'yasam',ad:'Yaşam alanı',x0:-3.7,x1:1.2,z0:-3.6,z1:1.3,acik:[],dur:[.45,.6],bak:.9},
 {id:'mutfak',ad:'Mutfak',x0:1.2,x1:3.7,z0:-3.6,z1:1.3,dur:[1.75,.35],bak:-.55},
 {id:'banyo',ad:'Banyo',x0:-3.7,x1:-.4,z0:1.3,z1:3.6,dur:[-.95,2.1],bak:1.5},
 {id:'balkon',ad:'Balkon',dis:1,x0:-3.5,x1:.9,z0:-5.2,z1:-3.85,dur:[-.55,-4.5],bak:.2}];
const KAPILAR=[
 {a:'antre',b:'yasam',x:.45,z:1.3,w:1.1,e:'z',h:2.3},{a:'antre',b:'mutfak',x:2.45,z:1.3,w:.9,e:'z'},{a:'antre',b:'banyo',x:-.4,z:2.1,w:.86,e:'x',kanat:[-1,-1]},
 {a:'yasam',b:'mutfak',x:1.2,z:-.5,w:2,e:'x',h:2.35},{a:'yasam',b:'balkon',x:-.15,z:-3.72,w:1.2,e:'z',cam:1}];
export default{ad:'Stüdyo',yog:42,ODALAR,KAPILAR,giris:{x:1,z:3.7,son:2.35},ciz(A){const{grup,duvar,DK,zem,tav,cam,perde,korn,bitki,tablo,spotlar,kasa,otoSup,yum,kutu,sil,dort,katHolu}=A,t=.12,D=.25;
 duvar('z',-3.6-D/2,-3.7-D,3.7+D,D,'dis','duvar',[[-1.3,3.5,0,2.4],[2.45,1.7,1.12,2.25]]);duvar('x',-3.7-D/2,-3.6,3.6,D,'dis','duvar',[[-1.2,1.3,.9,2.25]]);duvar('x',3.7+D/2,-3.6,3.6,D,'duvarS','dis');duvar('z',3.6+D/2,-3.7-D,3.7+D,D,'duvar','dis',[DK(1,1,2.15)]);
 duvar('z',1.3,-3.7,-.4,t,'duvar','mermerD');duvar('z',1.3,-.4,1.2,t,'duvar','duvarA',[DK(.45,1.1,2.3)]);duvar('z',1.3,1.2,3.7,t,'duvarS','duvarA',[DK(2.45)]);duvar('x',1.2,-3.6,1.3,t,'duvar','duvarS',[DK(-.5,2,2.35)]);duvar('x',-.4,1.3,3.6,t,'mermerD','duvarA',[DK(2.1,.86)]);
 zem(-3.7,1.2,-3.85,1.3,'parke');zem(1.2,3.7,-3.6,1.3,'karo');zem(-3.7,-.4,1.3,3.6,'karoK');zem(-.4,3.7,1.3,3.85,'parke');for(const[a,b,c,d]of[[-3.7,1.2,-3.6,1.3],[1.2,3.7,-3.6,1.3],[-3.7,-.4,1.3,3.6],[-.4,3.7,1.3,3.6]])tav(a,b,c,d);
 kasa(KAPILAR);otoSup(ODALAR,KAPILAR,[{e:'z',x:-1.3,z:-3.6,w:3.5,cam:1}],['z-3.6','z3.6','x-3.7','x3.7']);
 grup(-1.3,-3.72,0,()=>{kutu(3.5,.055,.12,0,2.345,0,'siyah');kutu(3.5,.02,.12,0,0,0,'siyah');for(const q of[-1.72,-.6,.52,1.72])kutu(.06,2.33,.08,q,.02,0,'siyah')});cam('z',-3.72,2.45,1.7,1.12,2.25,2);cam('x',-3.82,-1.2,1.3,.9,2.25);
 perde('z',-3.46,-3.3,.55,.02,2.52,1,'kumasL');perde('z',-3.46,.75,.5,.02,2.52,1,'kumasL');korn('z',-3.46,-1.25,4.7);
 // yatak köşesi: ahşap çıta bölme ile ayrılır
 grup(-2.45,1.24,Math.PI,()=>A.yatakCift(1.4,'kumasH','kumasG'));for(let i=0;i<13;i++)kutu(.035,2.66,.07,-.98,.0,-.75+i*.15,'mese',.6);yum(.09,.03,2,-.98,0,.15,.01,'mese');A.engel(.1,2,-.98,.15);
 // oturma köşesi
 grup(-3.62,-2.35,Math.PI/2,()=>{kutu(1.9,.02,.02,0,.62,.02,'koyu');yum(1.8,.32,.38,0,.2,.22,.012,'mese');for(const q of[-.45,.45])kutu(.88,.29,.008,q,.215,.413,{d:'mese',nz:null});kutu(1.24,.71,.03,0,.95,.04,{d:'siyah',pz:'ekran'});A.engel(1.8,.42,0,.22)});
 grup(-1.05,-2.3,-Math.PI/2,()=>A.koltuk(1.75,'kumasM','kumasL','kumasH'));yum(1.7,.016,2,-2.2,0,-2.3,.007,'hali');grup(-2.2,-2.3,0,()=>A.sehpa(.36,'mese'));grup(-.55,-1.35,0,A.lambader);bitki(.82,-3.05,.85,.9);tablo('x',1.14,-2.3,.8,1,1.05,-1,'tablo2');
 // mutfak
 grup(3.7,-1.5,-Math.PI/2,()=>A.tezgah(3,{evye:-.6,ocak:.75,ust:true,m:'dolapM',um:'dolap'}));grup(3.28,-3.2,0,()=>{});grup(3.7,.52,-Math.PI/2,A.buzdolabi);grup(1.95,-2.75,0,()=>{A.yemekMasa(.85,.7,1,'mese','kumasH')});grup(1.95,-2.75,0,()=>A.sarkit(1.75,'siyah',2.4));
 // banyo
 grup(-3.62,2.05,Math.PI/2,()=>{});grup(-2.05,1.36,0,()=>A.lavabo(.95));grup(-3.05,3.6,Math.PI,()=>A.dus(1.15,.95));grup(-1.6,3.6,Math.PI,A.klozet);grup(-.46,3.1,-Math.PI/2,A.havluluk);yum(.8,.02,.5,-2.1,0,2.35,.009,'kumasL');
 // antre
 grup(3.7,2.45,-Math.PI/2,()=>A.dolap(1.9,2.4,{ayna:[1],m:'mese'}));grup(1.95,3.6,Math.PI,()=>{yum(.8,.08,.36,0,.4,.2,.03,'deri');kutu(.76,.03,.34,0,.37,.2,'mese');for(const s of[-.32,.32])kutu(.03,.37,.32,s,0,.2,'siyah');A.engel(.8,.4,0,.2);for(const q of[-.25,0,.25])sil(.012,.07,q,1.65,.005,'siyah',{ek:'z',n:8})});yum(.95,.014,.6,1,0,3.15,.006,'haliM');
 spotlar(-3.7,1.2,-3.6,1.3,2,2,2,4);spotlar(1.2,3.7,-3.6,1.3,1,2,2,3.6);spotlar(-3.7,-.4,1.3,3.6,2,1,1,4.4);spotlar(-.4,3.2,1.3,3.6,2,1,1,4);
 A.balkon(-3.5,.9,-5.25,-3.85);for(const[a,r]of[[-2.95,.35],[-1.7,-.35]])grup(a,-4.6,Math.PI+r,A.bahceKoltuk);bitki(.55,-4.95,.6,.8);dort([3.95,2.7,-3.85],[-7.9,0,0],[0,9,0],'dis',.1);dort([3.95,-9,-3.85],[-7.9,0,0],[0,9,0],'dis',.1);katHolu(1,3.85)}};
