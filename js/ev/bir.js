// 1+1 daire: salon, mutfak, yatak odası, banyo, hol, balkon
const ODALAR=[
 {id:'hol',ad:'Hol',x0:-1.7,x1:1.9,z0:1,z1:3.9,dur:[.1,2.5],bak:.2},
 {id:'salon',ad:'Salon',x0:-5,x1:.4,z0:-4,z1:1,dur:[-.3,.3],bak:.95},
 {id:'yatak',ad:'Yatak odası',x0:.4,x1:5,z0:-4,z1:1,dur:[1.2,.35],bak:-.75},
 {id:'mutfak',ad:'Mutfak',x0:-5,x1:-1.7,z0:1,z1:3.9,dur:[-2.25,2.2],bak:1.35},
 {id:'banyo',ad:'Banyo',x0:1.9,x1:5,z0:1,z1:3.9,dur:[2.5,1.9],bak:-1.75},
 {id:'balkon',ad:'Balkon',dis:1,x0:-4.6,x1:.1,z0:-5.7,z1:-4.25,dur:[-2.4,-4.95],bak:0}];
const KAPILAR=[
 {a:'hol',b:'salon',x:-.65,z:1,w:1.4,e:'z',h:2.3},{a:'hol',b:'yatak',x:1.2,z:1,w:.9,e:'z',kanat:[-1,-1]},{a:'hol',b:'mutfak',x:-1.7,z:2.2,w:.95,e:'x',h:2.1},{a:'hol',b:'banyo',x:1.9,z:1.95,w:.86,e:'x',kanat:[1,1]},{a:'salon',b:'balkon',x:-1,z:-4.12,w:1.2,e:'z',cam:1}];
export default{ad:'1+1 daire',yog:37,ODALAR,KAPILAR,giris:{x:.1,z:4,son:2.5},ciz(A){const{grup,duvar,DK,zem,tav,cam,perde,korn,bitki,tablo,spotlar,kasa,otoSup,yum,kutu,sil,dort,katHolu}=A,t=.12,D=.25;
 duvar('z',-4-D/2,-5-D,5+D,D,'dis','duvar',[[-2.3,3.9,0,2.4],[2.8,2.2,.5,2.35]]);duvar('x',-5-D/2,-4,3.9,D,'dis','duvar',[[2.5,1.5,1.12,2.25]]);duvar('x',5+D/2,-4,3.9,D,'duvarM','dis',[[-1.4,1.2,.9,2.25]]);duvar('z',3.9+D/2,-5-D,5+D,D,'duvar','dis',[DK(.1,1,2.15)]);
 duvar('z',1,-5,-1.7,t,'duvarA','duvarS');duvar('z',1,-1.7,.4,t,'duvarA','duvar',[DK(-.65,1.4,2.3)]);duvar('z',1,.4,1.9,t,'duvarM','duvar',[DK(1.2)]);duvar('z',1,1.9,5,t,'duvarM','mermerD');duvar('x',.4,-4,1,t,'duvarA','duvarM');duvar('x',-1.7,1,3.9,t,'duvarS','duvar',[DK(2.2,.95)]);duvar('x',1.9,1,3.9,t,'duvar','mermerD',[DK(1.95,.86)]);
 zem(-5,.4,-4.25,1,'parke');zem(.4,5,-4,1,'parke');zem(-5,-1.7,1,3.9,'karo');zem(-1.7,1.9,1,4.15,'parke');zem(1.9,5,1,3.9,'karoK');for(const[a,b,c,d]of[[-5,.4,-4,1],[.4,5,-4,1],[-5,-1.7,1,3.9],[-1.7,1.9,1,3.9],[1.9,5,1,3.9]])tav(a,b,c,d);
 kasa(KAPILAR);otoSup(ODALAR,KAPILAR,[{e:'z',x:-2.3,z:-4,w:3.9,cam:1}],['z-4','z3.9','x-5','x5']);
 grup(-2.3,-4.12,0,()=>{kutu(3.9,.055,.12,0,2.345,0,'siyah');kutu(3.9,.02,.12,0,0,0,'siyah');for(const q of[-1.92,-.65,.62,1.92])kutu(.06,2.33,.08,q,.02,0,'siyah')});cam('z',-4.12,2.8,2.2,.5,2.35,2);cam('x',-5.12,2.5,1.5,1.12,2.25,2);cam('x',5.12,-1.4,1.2,.9,2.25);
 perde('z',-3.86,-4.55,.7,.02,2.52,1);perde('z',-3.86,0,.6,.02,2.52,1);korn('z',-3.86,-2.3,5.3);perde('z',-3.86,1.35,.6,.02,2.52,1,'kumasM');perde('z',-3.86,4.3,.6,.02,2.52,1,'kumasM');korn('z',-3.86,2.8,3.7);
 // salon
 grup(-5,-1.7,Math.PI/2,()=>A.tvDuvar(2.9,2.55,1.45));grup(-2.15,-1.7,-Math.PI/2,()=>A.koltuk(2.2,'kumasL','kumasY','kumasP'));yum(2.1,.016,2.7,-3.45,0,-1.7,.007,'haliM');grup(-3.55,-1.7,0,()=>A.sehpa(.42,'ceviz'));grup(-4.3,.35,2.7,()=>A.berjer('kumasH'));grup(-4.75,-.25,0,A.lambader);bitki(-4.65,-3.45,1.1,1.1);
 grup(-.55,-2.55,Math.PI/2,()=>A.yemekMasa(1.3,.8,2,'ceviz','kumasY'));grup(-.55,-2.55,0,()=>A.sarkit(1.7,'pirinc',3));tablo('x',.34,-2.55,1.2,.8,1.3,-1,'tablo1');
 // yatak odası
 grup(5,-1.4,-Math.PI/2,()=>A.yatakCift(1.7,'kumasP','kumasG'));yum(2,.016,2.4,3.4,0,-1.4,.007,'hali');grup(3.7,1-.06,Math.PI,()=>A.dolap(2.4,2.45,{ayna:[1,2],m:'dolap'}));grup(.46,-2.6,Math.PI/2,()=>{A.konsol(1.1,'ceviz')});tablo('x',.46,-2.6,.6,.8,1.35,1,'tablo3');bitki(.9,-3.5,.8,.85);
 // mutfak
 grup(-3.35,1.06,0,()=>A.tezgah(3.2,{ocak:.5,ust:true,m:'dolapY',um:'mese'}));grup(-5,2.6,Math.PI/2,()=>A.tezgah(1.9,{evye:0,m:'dolapY',pan:false}));grup(-2.2,3.9,Math.PI,A.buzdolabi);grup(-3.55,3.3,0,()=>A.yemekMasa(.8,.6,1,'mese','kumasL'));
 // banyo
 grup(3.6,3.45,Math.PI,()=>A.kuvet(.82,.38));grup(5,1.9,-Math.PI/2,()=>A.lavabo(1.15));grup(3.4,1.06,0,A.klozet);yum(.85,.02,.5,3.5,0,2.65,.009,'kumasL');grup(1.96,3.1,Math.PI/2,A.havluluk);
 // hol
 grup(1.84,3.2,-Math.PI/2,()=>A.dolap(1.15,2.4,{ayna:[0],m:'ceviz'}));grup(-1.64,3.3,Math.PI/2,()=>{yum(.9,.08,.36,0,.4,.2,.03,'deri');kutu(.86,.03,.34,0,.37,.2,'mese');for(const s of[-.36,.36])kutu(.03,.37,.32,s,0,.2,'siyah');A.engel(.9,.4,0,.2);for(const q of[-.3,0,.3])sil(.012,.07,q,1.65,.005,'siyah',{ek:'z',n:8})});yum(1,.014,.62,.1,0,3.4,.006,'haliY');
 spotlar(-5,.4,-4,1,2,2,2,4.2);spotlar(.4,5,-4,1,2,2,2,3.8);spotlar(-5,-1.7,1,3.9,2,1,2,4);spotlar(1.9,5,1,3.9,2,1,1,4.6);spotlar(-1.7,1.9,1,3.9,2,1,1,4.2);
 A.balkon(-4.6,.1,-5.75,-4.25);for(const[a,r]of[[-3.7,.5],[-.7,-.5]])grup(a,-4.95,Math.PI+r,A.bahceKoltuk);bitki(-4.25,-5.4,.7,.9);dort([5.25,2.7,-4.25],[-10.5,0,0],[0,9,0],'dis',.1);dort([5.25,-9,-4.25],[-10.5,0,0],[0,9,0],'dis',.1);katHolu(.1,4.15)}};
