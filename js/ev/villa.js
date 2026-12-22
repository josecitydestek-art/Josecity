// Sahil Villası: yalnız yöneticiye ait, iki katlı. Çift yükseklikte salon, havuzlu teras, yönetim odası, galeri katı.
const Y=3.5,ODALAR=[
 {id:'hol',ad:'Giriş holü',x0:-3.5,x1:4.5,z0:1,z1:8,dur:[.4,5.2],bak:-.35},
 {id:'salon',ad:'Büyük salon',x0:-11,x1:-1.5,z0:-8,z1:1,dur:[-2.5,-.2],bak:.85},
 {id:'yemek',ad:'Yemek salonu',x0:-1.5,x1:4.5,z0:-8,z1:1,dur:[.9,.1],bak:-.15},
 {id:'mutfak',ad:'Şef mutfağı',x0:4.5,x1:11,z0:-8,z1:1,dur:[5.2,-3],bak:-1.25},
 {id:'yonetim',ad:'Yönetim odası',x0:-11,x1:-3.5,z0:1,z1:8,dur:[-5.6,4.4],bak:1.571},
 {id:'spor',ad:'Spor salonu',x0:4.5,x1:11,z0:1,z1:8,dur:[5.3,1.75],bak:-2.2},
 {id:'teras',ad:'Teras ve havuz',dis:1,x0:-11,x1:11,z0:-16,z1:-8.25,dur:[-3.4,-9.4],bak:.35},
 {id:'galeri',ad:'Galeri',y:Y,x0:-3.5,x1:4.5,z0:1,z1:8,acik:['z1'],dur:[.4,3.4],bak:.9},
 {id:'anayatak',ad:'Ana yatak odası',y:Y,x0:-1.5,x1:6,z0:-8,z1:1,dur:[.9,-.2],bak:-.5},
 {id:'giyinme',ad:'Giyinme odası',y:Y,x0:6,x1:11,z0:-3,z1:1,dur:[6.7,-1],bak:-1.571},
 {id:'anabanyo',ad:'Ana banyo',y:Y,x0:6,x1:11,z0:-8,z1:-3,dur:[6.8,-4.2],bak:-.9},
 {id:'suit',ad:'Misafir suiti',y:Y,x0:4.5,x1:11,z0:1,z1:8,dur:[5.3,1.8],bak:-2.25},
 {id:'kutuphane',ad:'Kütüphane',y:Y,x0:-11,x1:-3.5,z0:1,z1:8,dur:[-4.4,4.5],bak:1.45},
 {id:'ustteras',ad:'Üst teras',y:Y,dis:1,x0:-1.5,x1:6,z0:-10.4,z1:-8.25,dur:[1.6,-9.2],bak:.1}];
const POZ={salon:.62,yemek:.85,teras:.52,ustteras:.6,anabanyo:.72,anayatak:.9,yonetim:1.25,giyinme:1.25};for(const o of ODALAR){o.poz=POZ[o.id]||1;if(!o.dis)o.h=o.id==='salon'?6.5:o.y?3:3.2}
const n=18,yol=[[3.72,7.55,0]];for(const k of[.0,1])yol.push([3.72,k?2.3:7.15,k?Y:0]);yol.push([3.72,1.85,Y]);
const KAPILAR=[
 {a:'hol',b:'salon',x:-2.5,z:1,w:1.6,e:'z',h:2.6},{a:'hol',b:'yemek',x:.9,z:1,w:2.2,e:'z',h:2.6},{a:'hol',b:'yonetim',x:-3.5,z:4.4,w:1,e:'x',h:2.3},{a:'hol',b:'spor',x:4.5,z:1.75,w:.9,e:'x',h:2.1},
 {a:'salon',b:'yemek',x:-1.5,z:-3.4,w:3.6,e:'x',h:2.7},{a:'yemek',b:'mutfak',x:4.5,z:-3,w:1.9,e:'x',h:2.6},{a:'salon',b:'teras',x:-3.4,z:-8.12,w:1.5,e:'z',cam:1},{a:'yemek',b:'teras',x:.3,z:-8.12,w:1.5,e:'z',cam:1},
 {a:'hol',b:'galeri',x:3.72,z:7.3,w:1.3,e:'z',merdiven:yol},
 {a:'galeri',b:'anayatak',y:Y,x:.9,z:1,w:1,e:'z',h:2.2},{a:'galeri',b:'kutuphane',y:Y,x:-3.5,z:4.5,w:1.4,e:'x',h:2.3},{a:'galeri',b:'suit',y:Y,x:4.5,z:1.75,w:.9,e:'x',h:2.1},
 {a:'anayatak',b:'giyinme',y:Y,x:6,z:-1,w:1,e:'x',h:2.2},{a:'anayatak',b:'anabanyo',y:Y,x:6,z:-4.2,w:.9,e:'x',h:2.1},{a:'giyinme',b:'anabanyo',y:Y,x:7.4,z:-3,w:.9,e:'z',h:2.1},{a:'anayatak',b:'ustteras',y:Y,x:1.6,z:-8.12,w:1.4,e:'z',cam:1}];
export default{ad:'Sahil Villası',villa:true,yog:25,at:[2048,2048],ODALAR,KAPILAR,giris:{x:.4,z:8.1,son:5.2},pano:{x:-10.93,y:1.75,z:4.4,w:3.6,oda:'yonetim'},ciz(A){const{DU,grup,duvar,DK,zem,tav,cam,perde,korn,bitki,tablo,spot,spotlar,kasa,otoSup,yum,kutu,sil,don,dort,isik,engel}=A,t=.14,D=.3;
 const dog=(e,s,c,w,h,ara,y=0)=>grup(e==='z'?c:s,e==='z'?s:c,e==='z'?0:Math.PI/2,()=>{kutu(w,.06,.14,0,h-.06,0,'siyah');kutu(w,.02,.14,0,0,0,'siyah');for(const q of ara)kutu(.07,h-.08,.1,q,.02,0,'siyah')},y);
 // ===== zemin kat
 DU.H=3.2;
 duvar('z',-8-D/2,-11-D,-1.5,D,'dis','duvar',[[-6.25,8.3,0,6]],6.6);duvar('z',-8-D/2,-1.5,11+D,D,'dis','duvar',[[1.5,5,0,2.8],[7.75,4.6,1.12,2.7]],3.5);
 duvar('x',-11-D/2,-8,1,D,'dis','duvar',[[-3.5,.9,.4,5.8]],6.6);duvar('x',-11-D/2,1,8,D,'dis','duvarM',[[6.6,1.4,.6,2.7]],3.5);duvar('x',11+D/2,-8,8,D,'duvarS','dis',[[-1.2,1.4,1.12,2.7],[4.5,3.2,.4,2.7]],3.5);duvar('z',8+D/2,-11-D,11+D,D,'duvar','dis',[DK(.4,1,2.15),[-1.9,.7,.3,2.8],[8,2.6,.9,2.7]],3.5);
 duvar('z',1,-11,-3.5,t,'duvar','duvarM',[],3.5);duvar('z',1,-3.5,4.5,t,'duvar','duvar',[DK(-2.5,1.6,2.6),DK(.9,2.2,2.6)],3.5);duvar('z',1,4.5,11,t,'duvarS','duvarY',[],3.5);
 duvar('x',-1.5,-8,1,t,'duvar','duvar',[DK(-3.4,3.6,2.7)],3.5);duvar('x',4.5,-8,1,t,'duvar','duvarS',[DK(-3,1.9,2.6)],3.5);duvar('x',-3.5,1,8,t,'duvarM','duvar',[DK(4.4,1,2.3)],3.5);duvar('x',4.5,1,8,t,'duvar','duvarY',[DK(1.75,.9)],3.5);
 zem(-11,-1.5,-8.3,1,'parke');zem(-1.5,4.5,-8.3,1,'parke');zem(4.5,11,-8,1,'karo');zem(-11,-3.5,1,8,'parke');zem(-3.5,4.5,1,8.3,'mermer');zem(4.5,11,1,8,'parke');
 tav(-1.5,4.5,-8,1);tav(4.5,11,-8,1);tav(-11,-3.5,1,8);tav(4.5,11,1,8);tav(-3.5,2.95,1,8);tav(2.95,4.5,1,2.3);tav(2.95,4.5,7.25,8);
 kasa(KAPILAR,0);otoSup(ODALAR,KAPILAR,[{e:'z',x:-6.25,z:-8,w:8.3,cam:1},{e:'z',x:1.5,z:-8,w:5,cam:1}],['z-8','z8','x-11','x11'],0);
 dog('z',-8.14,-6.25,8.3,6,[-4.1,-2.05,0,2.05,3.6,4.1]);grup(-6.25,-8.14,0,()=>kutu(8.3,.1,.14,0,2.8,0,'siyah'));dog('z',-8.14,1.5,5,2.8,[-2.47,-.42,1.1,2.47]);cam('z',-8.14,7.75,4.6,1.12,2.7,3);cam('x',-11.14,-3.5,.9,.4,5.8);cam('x',-11.14,6.6,1.4,.6,2.7);cam('x',11.14,-1.2,1.4,1.12,2.7);cam('x',11.14,4.5,3.2,.4,2.7,2);cam('z',8.14,-1.9,.7,.3,2.8);cam('z',8.14,8,2.6,.9,2.7,2);
 perde('z',-7.8,-10.6,.7,.02,6.1,1);perde('z',-7.8,-1.85,.5,.02,6.1,1);grup(-6.25,-7.8,0,()=>kutu(9.4,.05,.12,0,6.12,0,'beyaz'));
 // büyük salon: iki kat yüksekliğinde şömine duvarı, köşe oturma
 grup(-11,-5.9,Math.PI/2,()=>{kutu(2.6,6.4,.35,0,0,.175,{d:'mermer',nz:null},.8);kutu(1.7,.62,.02,0,.45,.352,{d:null,pz:'siyah'});kutu(1.5,.1,.16,0,.47,.37,'siyah');for(let i=0;i<9;i++)don([[0,0],[.045,.02],[.03,.14],[0,.26+(i%3)*.05]],-.6+i*.15,.57,.37,'lamba',{n:8});isik(2,0,.75,.55,.12,2.4,'kure',[1,.55,.25]);kutu(2.1,1.2,.04,0,1.75,.37,{d:'siyah',pz:'ekran'});engel(2.6,.45,0,.2)});
 grup(-11,-1.2,Math.PI/2,()=>A.kitaplik(2.6,2.5,'koyu',1));yum(5,.018,4.2,-7.6,0,-4.3,.008,'hali');
 grup(-5.35,-4.4,-Math.PI/2,()=>A.koltuk(3,'kumasL','kumasH','kumasY'));grup(-7.7,-1.95,Math.PI,()=>A.koltuk(2.5,'kumasL','kumasM','kumasH'));grup(-7.9,-6.9,.25,()=>A.berjer('deri'));grup(-6.6,-6.95,-.25,()=>A.berjer('deri'));grup(-7.8,-4.4,0,()=>A.sehpa(.62,'mermer'));grup(-6.95,-3.85,0,()=>A.sehpa(.36,'ceviz'));
 bitki(-10.3,-7.2,1.9,1.6);bitki(-2.1,-7.3,1.5,1.35);grup(-4.6,-1.7,0,A.lambader);tablo('x',-1.57,-.35,.9,1.3,1.1,-1,'tablo1');grup(-6.2,.93,Math.PI,()=>A.konsol(1.8,'ceviz'));tablo('z',.93,-6.2,1.6,1.05,1.35,-1,'tablo2');tablo('z',.93,-9,1.6,1.9,1.1,-1,'tablo3');
 grup(-7.6,-4.3,0,()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.25+i*.1,y=4.4-(i%4)*.38;sil(.004,6.5-y,Math.cos(a)*r,y,Math.sin(a)*r,'siyah',{n:5});don([[0,-.1],[.07,-.07],[.1,0],[.07,.07],[0,.1]],Math.cos(a)*r,y,Math.sin(a)*r,'lamba',{n:14});if(i%2===0)isik(2,Math.cos(a)*r,y,Math.sin(a)*r,.1,3.6,'kure')}don([[0,6.46],[.4,6.46],[.4,6.5]],0,0,0,'pirinc',{n:26})});
 // yemek salonu
 grup(1.5,-4.2,Math.PI/2,()=>A.yemekMasa(3,1.15,4,'ceviz','kumasY',true));for(const q of[-5.1,-4.2,-3.3])grup(1.5,q,0,()=>A.sarkit(1.85,'pirinc',3));yum(3,.016,4.6,1.5,0,-4.2,.007,'haliM');grup(4.43,-6.4,-Math.PI/2,()=>A.konsol(1.7,'mese'));tablo('x',4.43,-6.4,1.3,.9,1.35,-1,'tablo1');bitki(-1,-7.3,1.3,1.2);bitki(3.95,.45,1.2,1.1);spotlar(-1.5,4.5,-8,1,2,3,2,4.4);
 // şef mutfağı
 grup(8,-8,0,()=>A.tezgah(5.6,{evye:-.2,m:'dolapM',pan:false}));dort([5.2,.895,-7.994],[5.6,0,0],[0,.225,0],'metro');grup(11,-4.6,-Math.PI/2,()=>A.tezgah(4.6,{ocak:0,ust:true,m:'dolapM',um:'mese'}));grup(8.6,.93,Math.PI,()=>A.buzdolabi());grup(9.45,.93,Math.PI,()=>A.buzdolabi());grup(6.9,.93,Math.PI,()=>A.dolap(2.2,2.4,{m:'mese',n:4}));grup(7.6,-4.3,Math.PI/2,()=>A.ada(2.8,3,'dolapM'));for(const q of[-5.1,-4.3,-3.5])grup(7.6,q,0,()=>A.sarkit(1.9,'siyah',3));spotlar(4.5,11,-8,1,3,3,2,4.2);
 // giriş holü ve merdiven
 for(let i=0;i<n;i++){const g=(7.15-2.3)/n,r=Y/n;kutu(1.34,.05,g+.03,3.72,r*(i+1)-.05,7.15-g*(i+.5),'mese');kutu(1.34,r-.05,.02,3.72,r*i,7.15-g*i-.01,'beyaz',.7)}engel(1.45,4.9,3.75,4.7);
 {const g=4.85/n,r=Y/n;for(let i=0;i<n;i++)kutu(.02,.95,.02,3.02,r*(i+1),7.15-g*(i+.5),'siyah');dort([3.05,.95,7.15],[0,Y,-4.85],[0,.05,0],'mese');dort([2.99,.95,7.15],[0,.05,0],[0,Y,-4.85],'mese');dort([2.99,1,7.15],[.06,0,0],[0,Y,-4.85],'mese')}
 yum(2.6,.016,3.4,.4,0,4.6,.007,'hali');grup(.4,3.1,0,()=>{don([[0,0],[.35,0],[.35,.03],[.08,.07],[.07,.7],[.5,.74],[.5,.78],[0,.78]],0,0,0,'mermer',{n:30});don([[0,.78],[.09,.78],[.15,.95],[.09,1.12],[.1,1.18]],0,0,0,'saksi',{n:22});for(let i=0;i<9;i++){const a=i*.7;don([[.004,0],[.004,.45]],Math.cos(a)*.03,1.12,Math.sin(a)*.03,'yaprak',{n:5});don([[0,0],[.05,.02],[.055,.05],[0,.08]],Math.cos(a)*.13,1.5+(i%3)*.06,Math.sin(a)*.13,i%2?'kumasL':'kumasP',{n:10})}engel(1,1,0,0)});
 grup(-3.43,2.3,Math.PI/2,()=>A.konsol(1.5,'ceviz'));grup(-3.43,2.3,Math.PI/2,()=>kutu(1.1,1.4,.02,0,1.2,.012,{d:'pirinc',pz:'ayna'}));grup(-3.43,6.6,Math.PI/2,()=>A.dolap(2,2.5,{m:'mese'}));yum(1.3,.014,.8,.4,0,7.3,.006,'haliM');spotlar(-3.5,2.9,1,8,3,3,1,4.4);
 // yönetim odası: şehir panosu, büyük masa, toplantı köşesi
 grup(-11,4.4,Math.PI/2,()=>{for(let i=0;i<72;i++)if(Math.abs(-2.7+i*.0755)>1.95)kutu(.034,2.95,.025,-2.7+i*.0755,.09,.03,{d:'ceviz',nz:null,ny:null},.4);kutu(5.5,3,.018,0,.07,.009,{d:'koyu',nz:null})});
 grup(-8.7,4.4,-Math.PI/2,()=>{yum(2.4,.06,1,0,.71,0,.012,'ceviz');for(const s of[-1,1])yum(.5,.68,.85,s*.92,.02,0,.012,'koyu');kutu(1.3,.45,.02,0,.2,.35,'ceviz');for(const s of[-.36,.36]){kutu(.66,.39,.02,s,.9,.18,{d:'siyah',nz:'ekran'});kutu(.05,.16,.03,s,.77,.2,'metal')}kutu(.24,.012,.16,-.36,.77,.2,'metal');kutu(.24,.012,.16,.36,.77,.2,'metal');kutu(.45,.014,.14,0,.77,-.15,'dolap');A.abajur(1.02,.77,.1,.95);engel(2.4,1,0,0)});grup(-9.65,4.4,Math.PI/2,()=>A.ofisKoltuk('deri'));for(const q of[3.8,5])grup(-7.65,q,-Math.PI/2,()=>A.sandalye('kumasM'));
 grup(-7.3,1.07,0,()=>A.kitaplik(5.1,2.6,'koyu',2));grup(-7.2,7.35,Math.PI,()=>A.koltuk(2.4,'deri','kumasL','kumasM'));grup(-7.2,6.1,0,()=>A.sehpa(.4,'ceviz'));yum(3.4,.016,4,-8.4,0,4.4,.007,'haliM');bitki(-4.1,7.4,1.3,1.2);tablo('z',8,-7.2,1.8,1.1,1.3,-1,'tablo2');spotlar(-11,-3.5,1,8,3,3,1,5.5);
 // spor salonu
 grup(9.2,3.2,-Math.PI/2,()=>{/* koşu bandı */yum(.85,.2,1.9,0,0,0,.04,'siyah');kutu(.5,.01,1.6,0,.2,.05,'cam');for(const s of[-.38,.38]){kutu(.05,1.2,.06,s,.15,-.8,'metal');kutu(.05,.05,.7,s,1,-.5,'siyah')}kutu(.8,.35,.06,0,1.2,-.82,{d:'siyah',pz:'ekran'});engel(.95,2,0,0)});
 grup(9.2,5.3,-Math.PI/2,()=>{/* kondisyon bisikleti */kutu(.5,.05,.08,0,0,-.5,'siyah');kutu(.5,.05,.08,0,0,.5,'siyah');kutu(.08,.08,1,0,.12,0,'metal');don([[0,-.03],[.26,-.03],[.26,.03],[0,.03]],0,.38,-.3,'siyah',{ek:'x',n:26});sil(.03,.75,0,.15,.25,'metal',{n:10});yum(.22,.08,.28,0,.9,.28,.035,'deri');sil(.03,.95,0,.2,-.35,'metal',{n:10});sil(.015,.45,-.225,1.13,-.38,'siyah',{ek:'x',n:8});kutu(.25,.18,.03,0,1.2,-.4,{d:'siyah',pz:'ekran'});engel(.6,1.2,0,0)});
 grup(7.6,7.5,Math.PI,()=>{for(const y of[.35,.7]){kutu(2,.05,.35,0,y,0,'siyah');for(let i=0;i<8;i++){const q=-.86+i*.245;sil(.018,.22,q,y+.12,-.11,'metal',{ek:'z',n:8});for(const s of[-.13,.07])don([[0,0],[.06+i*.003,0],[.06+i*.003,.06],[0,.06]],q,y+.12,s,'siyah',{ek:'z',n:12})}}for(const s of[-.98,.98])kutu(.05,.8,.4,s,0,0,'siyah');engel(2.05,.45,0,0)});yum(1.8,.012,.62,6.9,0,5.4,.005,'kumasM');yum(1.8,.012,.62,6.9,0,4.4,.005,'kumasH');dort([4.571,.3,6.9],[0,0,0].map((v,i)=>i===2?-3.2:0),[0,2.1,0],'ayna');spotlar(4.5,11,1,8,2,3,2,4.6);
 // ===== teras ve havuz
 DU.havada=true;const h0=-10,h1=-1.5,q0=-14.6,q1=-11.4;kutu(22,.2,3.15,0,-.2,-9.825,{d:'dis',py:'deck'});kutu(22,.2,1.6,0,-.2,-15.4,{d:'dis',py:'deck'});kutu(1,.2,3.2,-10.5,-.2,-13,{d:null,py:'deck'});kutu(12.5,.2,3.2,4.75,-.2,-13,{d:null,py:'deck'});
 dort([h0,-.08,q1],[h1-h0,0,0],[0,0,q0-q1],'su');for(const[o,a]of[[[h0,-.2,q0],[h1-h0,0,0]],[[h1,-.2,q1],[h0-h1,0,0]],[[h0,-.2,q1],[0,0,q0-q1]],[[h1,-.2,q0],[0,0,q1-q0]]])dort(o,a,[0,.2,0],'metro');engel(8.7,3.4,-5.75,-13);
 A.korkuluk('z',-16.05,-11,11,true);A.korkuluk('x',-10.96,-16,-8.4,true);A.korkuluk('x',10.96,-16,-8.4,true);
 for(const q of[-8.6,-7.2,-5.4])grup(q,-10.2,0,A.sezlong);grup(7.2,-12.6,0,()=>{A.koltuk(2.4,'kumasG','kumasL','kumasH')});grup(7.2,-14.6,Math.PI,()=>A.koltuk(2.4,'kumasG','kumasM','kumasL'));grup(7.2,-13.6,0,()=>A.sehpa(.5,'mese'));yum(3.2,.016,3,7.2,0,-13.6,.007,'hali');
 for(const p of[5.2,9.2])for(const q of[-15.4,-11.8])kutu(.12,2.6,.12,p,0,q,'siyah');for(let i=0;i<14;i++)kutu(4.3,.12,.05,7.2,2.6,-15.4+i*.277,'mese',.5);for(const q of[-15.4,-11.8])kutu(4.3,.14,.1,7.2,2.5,q,'siyah');isik(2,7.2,2.4,-13.6,.08,3.4,'kure');
 grup(2.4,-10.2,0,()=>A.yemekMasa(1.6,.9,2,'mese','kumasL'));for(const[p,q]of[[-10.4,-9],[10.4,-9],[10.4,-15.5],[-.7,-15.4],[4.9,-8.9]])bitki(p,q,1.1,1.25);for(const p of[-9,-4,0,9])isik(2,p,2.9,-8.5,.06,2.4);
 dort([11.3,-9,-16.2],[-22.6,0,0],[0,8.8,0],'dis',.1);DU.havada=false;
 // ===== üst kat
 grup(0,0,0,()=>{DU.zeminY=Y;DU.H=3;
  duvar('z',-8-D/2,-1.5,11+D,D,'dis','duvarY',[[2.2,6.4,0,2.7],[8.6,3,1,2.6]],3.1);duvar('x',11+D/2,-8,8,D,'duvarS','dis',[[-5.6,1.6,1.1,2.5],[4.6,2.6,.6,2.6]],3.1);duvar('x',-11-D/2,1,8,D,'dis','duvarA',[[5,3.2,.6,2.6]],3.1);duvar('z',8+D/2,-11-D,11+D,D,'duvar','dis',[[.2,3.4,.5,2.6],[7.8,2,.8,2.6]],3.1);
  duvar('x',-1.5,-8,1,t,'duvar','duvarY',[],3.1);duvar('z',1,-3.5-.07,-1.5,t,'duvar','duvar',[[-2.5,1.9,1.05,3.1]],3.1);duvar('z',1,-1.5,4.5,t,'duvarY','duvar',[DK(.9,1,2.2)],3.1);duvar('z',1,4.5,11,t,'duvarS','duvarP',[],3.1);duvar('z',1,-11,-3.5,t,'duvar','duvarA',[[-7.2,5,1.05,3.1]],3.1);duvar('x',-3.5,1,8,t,'duvarA','duvar',[DK(4.5,1.4,2.3)],3.1);duvar('x',4.5,1,8,t,'duvar','duvarP',[DK(1.75,.9)],3.1);duvar('x',6,-8,1,t,'duvarY','mermerD',[DK(-1,1,2.2),DK(-4.2,.9)],3.1);duvar('z',-3,6,11,t,'mermerD','duvarS',[DK(7.4,.9)],3.1);
  for(const[c,w]of[[-7.2,5],[-2.5,1.9]]){kutu(w,.05,.2,c,1.05,1,'mese');}
  zem(-3.5,2.95,1,8,'parke');zem(2.95,4.5,1,2.3,'parke');zem(2.95,4.5,7.25,8,'parke');zem(-1.5,6,-8.3,1,'parke');zem(6,11,-3,1,'parke');zem(6,11,-8,-3,'mermer');zem(4.5,11,1,8,'parke');zem(-11,-3.5,1,8,'parke');
  for(const[a,b,c,d]of[[-3.5,4.5,1,8],[-1.5,6,-8,1],[6,11,-3,1],[6,11,-8,-3],[4.5,11,1,8],[-11,-3.5,1,8],[-11,-1.5,-8,1]])tav(a,b,c,d);
  // döşeme alnı (merdiven boşluğu)
  dort([2.95,-.3,7.25],[0,0,-4.95],[0,.3,0],'beyaz');dort([2.95,-.3,2.3],[1.5,0,0],[0,.3,0],'beyaz');dort([4.43,-.3,7.25],[-1.48,0,0],[0,.3,0],'beyaz');A.korkuluk('x',2.95,2.35,7.25);A.korkuluk('z',7.25,2.95,4.42);engel(.1,4.9,2.95,4.8);engel(1.5,4.95,3.75,4.8);
  kasa(KAPILAR,Y);otoSup(ODALAR,KAPILAR.map(k=>k),[{e:'z',y:Y,x:2.2,z:-8,w:6.4,cam:1},{e:'x',y:Y,x:4.5,z:4.8,w:5,cam:1}],['z-8','z8','x-11','x11'],Y);
  dog('z',-8.14,2.2,6.4,2.7,[-3.17,-1.35,.15,1.7,3.17]);cam('z',-8.14,8.6,3,1,2.6,2);cam('x',11.14,-5.6,1.6,1.1,2.5);cam('x',11.14,4.6,2.6,.6,2.6,2);cam('x',-11.14,5,3.2,.6,2.6,3);cam('z',8.14,.2,3.4,.5,2.6,3);cam('z',8.14,7.8,2,.8,2.6,2);
  // galeri
  grup(-2.4,5.9,2.2,()=>A.berjer('kumasH'));grup(-2.4,7.2,.9,()=>A.berjer('kumasH'));grup(-1.6,6.6,0,()=>A.sehpa(.34,'mese'));yum(3,.016,2.6,-1.6,0,6.4,.007,'hali');bitki(2.4,7.4,1.2,1.15);tablo('x',4.43,-9,0.01,0.01,0,-1,'tablo1');grup(-3.43,2.2,Math.PI/2,()=>A.konsol(1.3,'mese'));tablo('x',-3.43,2.2,.9,.9,1.4,1,'tablo3');spotlar(-3.5,2.9,1,8,3,3,1,4);
  // ana yatak odası
  grup(-1.43,-3.9,Math.PI/2,()=>A.yatakCift(2,'kumasM','kumasL'));yum(3,.016,3.4,.3,0,-3.9,.007,'hali');grup(4.7,-6.6,-2.4,()=>A.berjer('kumasP'));grup(5.3,-5.5,-1.9,()=>A.berjer('kumasP'));grup(4.5,-5.6,0,()=>A.sehpa(.32,'pirinc'));grup(5.93,-2.6,-Math.PI/2,()=>{yum(1.6,.3,.4,0,.3,.22,.012,'ceviz');kutu(1.45,.83,.03,0,1.05,.03,{d:'siyah',pz:'ekran'});engel(1.6,.42,0,.22)});perde('z',-7.8,-1.15,.55,.02,2.8,1,'kumasG');perde('z',-7.8,5.65,.5,.02,2.8,1,'kumasG');grup(2.2,-7.8,0,()=>kutu(7.3,.05,.12,0,2.8,0,'beyaz'));bitki(-1,-7.3,1.1,1.05);tablo('z',.93,3.2,1.4,.9,1.35,-1,'tablo1');grup(2.6,.93,Math.PI,()=>{});spotlar(-1.5,6,-8,1,3,3,2,3.8);
  // giyinme odası
  grup(8.95,.93,Math.PI,()=>A.dolap(3.8,2.6,{m:'ceviz',ayna:[3]}));grup(11,-1.2,-Math.PI/2,()=>A.dolap(2.6,2.6,{m:'ceviz'}));grup(9.6,-2.93,0,()=>A.dolap(2.6,2.6,{ayna:[1,2],m:'ceviz'}));grup(8.4,-1.1,0,()=>{yum(1.3,.86,.75,0,0,0,.012,'ceviz');yum(1.36,.04,.8,0,.86,0,.01,'mermer');engel(1.36,.8,0,0)});spotlar(6,11,-3,1,3,2,1,6);
  // ana banyo
  grup(9,-6.7,0,()=>A.kuvet(.95,.45));grup(11,-4.2,-Math.PI/2,()=>A.lavabo(1.9,true));grup(6.75,-8,0,()=>A.dus(1.35,1.2));grup(9.1,-3.07,Math.PI,A.klozet);yum(1.2,.02,.6,8.9,0,-5.5,.009,'kumasL');bitki(10.5,-7.4,.9,.95);grup(6.07,-5.6,Math.PI/2,A.havluluk);spotlar(6,11,-8,-3,2,2,1,4.4);
  // misafir suiti
  grup(11,4.6,-Math.PI/2,()=>A.yatakCift(1.7,'kumasY','kumasG'));yum(2.6,.016,3,8.9,0,4.6,.007,'haliY');grup(6.2,7.93,Math.PI,()=>A.dolap(2.6,2.6,{ayna:[2],m:'mese'}));grup(4.57,4.7,Math.PI/2,()=>A.calisma(1.5));grup(9.6,1.07,0,()=>A.konsol(1.4,'mese'));tablo('z',1.07,9.6,1,.8,1.35,1,'tablo2');bitki(10.4,7.4,1.1,1.05);spotlar(4.5,11,1,8,2,3,2,3.8);
  // kütüphane
  grup(-7.2,7.93,Math.PI,()=>A.kitaplik(6.8,2.7,'koyu',3));grup(-7.6,4.2,0,()=>A.koltuk(2.6,'deri','kumasL','kumasH'));grup(-7.6,5.5,0,()=>A.sehpa(.45,'ceviz'));grup(-10,2.2,.8,()=>A.berjer('kumasM'));grup(-10.4,3.2,0,A.lambader);yum(3.6,.016,3,-7.6,0,4.9,.007,'haliM');bitki(-4.1,1.7,1.1,1.05);spotlar(-11,-3.5,1,8,3,3,2,3.6);
  // üst teras
  DU.havada=true;kutu(7.5,.22,2.15,2.25,-.22,-9.325,{d:'dis',py:'deck'});A.korkuluk('z',-10.36,-1.46,5.96,true);A.korkuluk('x',-1.46,-10.36,-8.35,true);A.korkuluk('x',5.96,-10.36,-8.35,true);for(const[a,r]of[[3.4,.3],[5,-.3]])grup(a,-9.4,Math.PI+r,A.bahceKoltuk);grup(4.2,-9.8,0,()=>A.sehpa(.26,'mese'));bitki(-1,-10,.9,.95);isik(2,2.2,2.9,-8.6,.06,3);DU.havada=false},Y);
 // dış cephe üstü ve kapı önü
 DU.zeminY=0;DU.H=2.7;kutu(23.2,.5,17.2,0,6.6,0,{d:'dis',ny:null},.15);A.katHolu(.4,8.3)}};
