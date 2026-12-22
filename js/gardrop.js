// JOSE CITY – avatar ve kıyafet kataloğu. Sayfa ile veritabanı tohumu bu dosyayı ortak kullanır; seçimler sunucuda bu listeye göre denetlenir.
export const TIERS={normal:'Normal',premium:'Premium',efsanevi:'Efsanevi',yonetici:'Yöneticiye özel'};
const N='normal',P='premium',E='efsanevi',o=(...L)=>L.map(([id,name,tier=N])=>({id,name,tier}));
const col=(...L)=>L.map(([id,name])=>({id,name,tier:N}));
/* renk alanlarında kimlik, rengin kendisidir */
const KUMAS=col(['#f4f4f2','Beyaz'],['#e8e3d8','Krem'],['#c9b08a','Kum'],['#8a5a3a','Taba'],['#4a2f22','Kahve'],['#1f2326','Siyah'],['#6d757c','Gri'],['#8a9bb0','Buz mavisi'],['#2f4a6b','Lacivert'],['#2f6fb0','Mavi'],['#2b8f8f','Turkuaz'],['#4f7a5f','Yeşil'],['#6b6b3a','Haki'],['#d9a441','Hardal'],['#e07b4a','Turuncu'],['#b8463a','Kırmızı'],['#7a2338','Bordo'],['#c98a9b','Pudra'],['#d65a8a','Pembe'],['#6b5a86','Mor']);
export const KATALOG={
 cins:o(['kadin','Kadın'],['erkek','Erkek']),
 ten:col(['#f0c6a6','Açık'],['#f6d9c4','Porselen'],['#e7b593','Buğday'],['#dba27c','Bal'],['#d39a75','Kum'],['#b47a55','Karamel'],['#9c6442','Tarçın'],['#8c5a3c','Kestane'],['#6b412a','Kahve'],['#4c2d1e','Abanoz']),
 sac:o(['kel','Saçsız'],['sifir','Çok kısa'],['kisa','Kısa kesim'],['yan','Yandan ayrık'],['kabarik','Geriye taranmış'],['daginik','Dağınık'],['kivircik_kisa','Kısa kıvırcık'],['afro','Afro'],['pixie','Pixie'],['bob','Küt'],['bob_kahkul','Kâküllü küt'],['orta','Omuz hizası dalgalı'],['uzun','Uzun düz'],['uzun_kahkul','Uzun kâküllü'],['dalgali','Uzun dalgalı'],['kivircik','Uzun kıvırcık'],['at','At kuyruğu'],['topuz','Topuz'],['orgu','İki örgü']),
 sacr:col(['#0e0d0d','Simsiyah'],['#1b1512','Siyah'],['#3a2618','Koyu kahve'],['#5c3d22','Kahve'],['#8a6a3f','Kumral'],['#b98a4a','Bal'],['#dcb878','Sarı'],['#efe0b8','Platin'],['#8f3f1f','Bakır'],['#b3401f','Kızıl'],['#5c1f2a','Şarap'],['#77726c','Kır'],['#c9c6c0','Gümüş'],['#2f5f8f','Mavi'],['#c25f93','Pembe'],['#5d4a8c','Mor']),
 yuz:o(['oval','Oval'],['yuvarlak','Yuvarlak'],['kare','Kare'],['kalp','Kalp'],['uzun','Uzun'],['elmas','Elmas']),
 goz:o(['badem','Badem'],['yuvarlak','Yuvarlak'],['cekik','Çekik'],['dusuk','Düşük'],['kisik','Kısık'],['iri','İri'],['kirpikli','Kirpikli'],['eyeliner','Kalemli']),
 gozr:col(['#4a2c18','Kahve'],['#24160e','Koyu kahve'],['#8a5a22','Ela'],['#5f7a3a','Yeşil'],['#3f8a7a','Deniz yeşili'],['#3f78b0','Mavi'],['#7fa8c4','Açık mavi'],['#7a8288','Gri']),
 kas:o(['duz','Düz'],['kavisli','Kavisli'],['ince','İnce'],['kalin','Kalın'],['kalkik','Kalkık'],['yumusak','Yumuşak'],['daginik','Doğal']),
 burun:o(['kucuk','Küçük'],['duz','Düz'],['kalkik','Kalkık'],['kemerli','Kemerli'],['genis','Geniş'],['uzun','Uzun']),
 kulak:o(['normal','Normal'],['kucuk','Küçük'],['buyuk','Büyük'],['kepce','Kepçe'],['sivri','Sivri']),
 dudak:o(['dogal','Doğal'],['gulen','Gülümseyen'],['ince','İnce'],['dolgun','Dolgun'],['kalp','Kalp'],['genis','Geniş'],['gul','Gül ruj'],['kirmizi','Kırmızı ruj']),
 gozluk:o(['yok','Yok'],['yuvarlak','Yuvarlak'],['kare','Kare'],['kemik','Kemik çerçeve'],['metal','İnce metal'],['kedi','Kedi gözü'],['gunes','Güneş gözlüğü'],['damla','Pilot',P],['altin','Altın çerçeve',E]),
 yaks:o(['yok','Yok'],['cil','Çil'],['ben','Ben'],['halka','Halka küpe'],['inci','İnci küpe'],['hizma','Hızma'],['biyik','Bıyık'],['kirli','Kirli sakal'],['kisasakal','Kısa sakal'],['sakal','Dolgun sakal']),
 ust:o(['tisort','Bisiklet yaka tişört'],['vyaka','V yaka tişört'],['cizgili','Çizgili uzun kollu'],['atlet','Spor atlet'],['gomlek','Oxford gömlek'],['kazak','Balıkçı yaka kazak'],['kapsonlu','Kapüşonlu'],['esofman','Eşofman üstü'],['ekose','Ekose gömlek',P],['kot','Kot ceket',P],['blazer','Blazer ceket',P],['deri','Deri ceket',P],['kolej','Kolej ceketi',P],['bluz','Saten bluz',P],['kaban','Kruvaze kaban',P],['smokin','Kadife smokin',E],['kaftan','Sırma işlemeli kaftan',E],['yildiz','Yıldız montu',E]),
 ustr:KUMAS,
 alt:o(['kot','Kot pantolon'],['chino','Chino'],['kumas','Kumaş pantolon'],['esofman','Eşofman altı'],['kargo','Kargo pantolon'],['sort','Şort'],['e_pileli','Pileli etek'],['e_kalem','Kalem etek'],['e_uzun','Uzun etek'],['e_kot','Kot etek'],['ispanyol','İspanyol paça',P],['deri','Deri pantolon',P],['ekose','Ekose pantolon',P],['e_ekose','Ekose etek',P],['e_tul','Tül etek',P],['sirma','Sırma şeritli pantolon',E],['yildiz','Yıldız pantolon',E],['e_isilti','Işıltılı etek',E]),
 altr:KUMAS,
 elbise:o(['yok','Yok'],['yazlik','Çiçekli yazlık'],['triko','Triko elbise'],['gomlek','Gömlek elbise'],['puantiye','Puantiyeli elbise',P],['kokteyl','Kokteyl elbisesi',P],['kadife','Uzun kadife elbise',P],['gece','Yıldızlı gece elbisesi',E],['altin','Altın sarayı elbisesi',E],['baskan','Şehir Başkanı takımı','yonetici']),
 elbiser:KUMAS,
 ayak:o(['spor','Spor ayakkabı'],['bez','Bez ayakkabı'],['loafer','Loafer'],['babet','Babet'],['sandalet','Sandalet'],['bot','Bağcıklı bot'],['chelsea','Chelsea bot',P],['topuklu','Topuklu ayakkabı',P],['oxford','Oxford ayakkabı',P],['cizme','Uzun çizme',P],['altin','Altın spor ayakkabı',E],['kristal','Kristal topuklu',E]),
 ayakr:KUMAS,
 sapka:o(['yok','Yok'],['kep','Kep'],['bere','Bere'],['hasir','Hasır şapka'],['basortu','Başörtüsü'],['kasket','Kasket',P],['fotr','Fötr şapka',P],['ipek','İpek başörtüsü',P],['defne','Altın defne tacı',E]),
 sapkar:KUMAS,
 aks:o(['yok','Yok'],['kolye','Kolye'],['atki','Atkı'],['canta','Sırt çantası'],['saat','Kol saati'],['kravat','Kravat'],['papyon','Papyon'],['kulaklik','Kulaklık',P],['omuz','Omuz çantası',P],['fular','İpek fular',P],['zincir','Altın zincir',E])
};
/* etek grubu, pantolondan ayrı sekmede gösterilir */
export const etek=id=>id.startsWith('e_');
/* yalnızca bir karakter türünde gösterilen seçenekler; geri kalanlar ikisinde de vardır */
const KADIN={sac:'bob bob_kahkul uzun uzun_kahkul dalgali kivircik orgu pixie',goz:'kirpikli eyeliner',dudak:'gul kirmizi',yaks:'inci',ust:'bluz',alt:'ispanyol e_pileli e_kalem e_uzun e_kot e_ekose e_tul e_isilti',elbise:'yazlik triko gomlek puantiye kokteyl kadife gece altin',ayak:'babet topuklu cizme kristal',sapka:'basortu ipek',aks:'kolye fular'},ERKEK={sac:'yan kabarik',yaks:'biyik kirli kisasakal sakal',ust:'smokin',aks:'papyon'};
export const uygun=(k,id,cins)=>!((cins==='erkek'?KADIN:ERKEK)[k]?.split(' ').includes(id));
export const VARSAYILAN={cins:'erkek',ten:'#e7b593',sac:'kisa',sacr:'#3a2618',yuz:'oval',goz:'badem',gozr:'#4a2c18',kas:'duz',burun:'duz',kulak:'normal',dudak:'dogal',gozluk:'yok',yaks:'yok',ust:'tisort',ustr:'#2f6fb0',alt:'kot',altr:'#2f4a6b',elbise:'yok',elbiser:'#7a2338',ayak:'spor',ayakr:'#f4f4f2',sapka:'yok',sapkar:'#2f4a6b',aks:'yok'};
export const BASLA={erkek:{...VARSAYILAN,sac:'kisa',kas:'kalin',ust:'tisort',ustr:'#2f6fb0',alt:'kot',ayak:'spor'},kadin:{...VARSAYILAN,cins:'kadin',ten:'#f0c6a6',sac:'dalgali',sacr:'#5c3d22',kas:'kavisli',burun:'kucuk',dudak:'gul',goz:'kirpikli',ust:'vyaka',ustr:'#c98a9b',alt:'kot',ayak:'bez',ayakr:'#f4f4f2'}};
export const ALANLAR=Object.keys(VARSAYILAN);
/* tür değişince uymayan parçalar yeni türün başlangıç parçasıyla değişir, geri kalan korunur */
export const cinsiyet=(l,c)=>{const r={...l,cins:c};for(const k of ALANLAR)if(!uygun(k,r[k],c))r[k]=BASLA[c][k];return r};
const T=(id,name,tier,stil,set)=>({id,name,tier,stil,set:{elbise:'yok',sapka:'yok',aks:'yok',...set}}),B='#f4f4f2',S='#1f2326',L='#2f4a6b';
export const STILLER=[['gunluk','Günlük'],['spor','Spor'],['klasik','Klasik'],['sik','Şık']];
/* Hazır takımlar */
export const TAKIMLAR=[
 T('g1','Hafta sonu',N,'gunluk',{ust:'tisort',ustr:B,alt:'kot',altr:L,ayak:'bez',ayakr:'#b8463a'}),
 T('g2','Sahil yürüyüşü',N,'gunluk',{ust:'cizgili',ustr:L,alt:'chino',altr:'#c9b08a',ayak:'bez',ayakr:B}),
 T('g3','Yaz günü',N,'gunluk',{elbise:'yazlik',elbiser:'#d9a441',ayak:'sandalet',ayakr:'#8a5a3a',sapka:'hasir',sapkar:'#c9b08a'}),
 T('g4','Kampüs',N,'gunluk',{ust:'kapsonlu',ustr:'#4f7a5f',alt:'kot',altr:S,ayak:'spor',ayakr:B,aks:'canta'}),
 T('g5','Pazar gezmesi',N,'gunluk',{ust:'kazak',ustr:'#e8e3d8',alt:'e_pileli',altr:'#7a2338',ayak:'babet',ayakr:'#7a2338'}),
 T('g6','Kot üstü kot',P,'gunluk',{ust:'kot',ustr:'#2f6fb0',alt:'kot',altr:L,ayak:'bot',ayakr:'#8a5a3a'}),
 T('g7','Orman evi',P,'gunluk',{ust:'ekose',ustr:'#b8463a',alt:'kargo',altr:'#6b6b3a',ayak:'bot',ayakr:'#4a2f22',sapka:'bere',sapkar:S}),
 T('s1','Sabah koşusu',N,'spor',{ust:'atlet',ustr:'#e07b4a',alt:'sort',altr:S,ayak:'spor',ayakr:'#e07b4a'}),
 T('s2','Antrenman',N,'spor',{ust:'esofman',ustr:L,alt:'esofman',altr:L,ayak:'spor',ayakr:B}),
 T('s3','Salon',N,'spor',{ust:'tisort',ustr:'#6d757c',alt:'esofman',altr:S,ayak:'spor',ayakr:'#2b8f8f',sapka:'kep',sapkar:S}),
 T('s4','Kolej takımı',P,'spor',{ust:'kolej',ustr:'#7a2338',alt:'esofman',altr:'#6d757c',ayak:'spor',ayakr:B,aks:'kulaklik'}),
 T('s5','Yıldız takımı',E,'spor',{ust:'yildiz',ustr:L,alt:'yildiz',altr:L,ayak:'altin',ayakr:B}),
 T('k1','Ofis',N,'klasik',{ust:'gomlek',ustr:B,alt:'kumas',altr:'#6d757c',ayak:'loafer',ayakr:'#4a2f22',aks:'kravat'}),
 T('k2','Kütüphane',N,'klasik',{ust:'kazak',ustr:'#4a2f22',alt:'chino',altr:'#c9b08a',ayak:'loafer',ayakr:'#4a2f22'}),
 T('k3','Toplantı',N,'klasik',{ust:'gomlek',ustr:'#8a9bb0',alt:'e_kalem',altr:S,ayak:'babet',ayakr:S}),
 T('k4','Lacivert blazer',P,'klasik',{ust:'blazer',ustr:L,alt:'chino',altr:'#c9b08a',ayak:'oxford',ayakr:'#8a5a3a'}),
 T('k5','Kış şehri',P,'klasik',{ust:'kaban',ustr:'#c9b08a',alt:'kumas',altr:S,ayak:'chelsea',ayakr:'#4a2f22',aks:'atki'}),
 T('k6','İngiliz ekosesi',P,'klasik',{ust:'blazer',ustr:'#4a2f22',alt:'ekose',altr:'#6d757c',ayak:'oxford',ayakr:'#4a2f22',sapka:'kasket',sapkar:'#6d757c'}),
 T('k7','Sırma kaftan',E,'klasik',{ust:'kaftan',ustr:'#7a2338',alt:'sirma',altr:S,ayak:'loafer',ayakr:S}),
 T('z1','Akşam yemeği',N,'sik',{elbise:'triko',elbiser:'#7a2338',ayak:'babet',ayakr:S,aks:'kolye'}),
 T('z2','Saten akşam',P,'sik',{ust:'bluz',ustr:'#c98a9b',alt:'e_tul',altr:'#c98a9b',ayak:'topuklu',ayakr:'#c98a9b'}),
 T('z3','Gece şehri',P,'sik',{ust:'deri',ustr:S,alt:'deri',altr:S,ayak:'chelsea',ayakr:S}),
 T('z4','Kokteyl',P,'sik',{elbise:'kokteyl',elbiser:S,ayak:'topuklu',ayakr:S,aks:'kolye'}),
 T('z5','Kırmızı halı',E,'sik',{ust:'smokin',ustr:'#1f2326',alt:'sirma',altr:S,ayak:'oxford',ayakr:S,aks:'papyon'}),
 T('z6','Yıldızlı gece',E,'sik',{elbise:'gece',elbiser:L,ayak:'kristal',ayakr:'#8a9bb0'}),
 T('z7','Altın saray',E,'sik',{elbise:'altin',elbiser:'#4f7a5f',ayak:'kristal',ayakr:'#d9a441',sapka:'defne'}),
 T('z8','Lacivert akşam',P,'sik',{ust:'blazer',ustr:S,alt:'kumas',altr:S,ayak:'oxford',ayakr:S,aks:'papyon'}),
 T('z9','Şehir gecesi',P,'sik',{ust:'kaban',ustr:S,alt:'kumas',altr:'#6d757c',ayak:'chelsea',ayakr:S})
];
export const takimUygun=(t,c)=>Object.entries(t.set).every(([k,v])=>uygun(k,v,c));
/* Yöneticiye özel tek takım: katalogdan ayrıdır, yalnızca yönetici hesabında görünür ve sunucu başkasına kaydetmez */
export const YONETICI_TAKIM=T('baskan','Şehir Başkanı takımı','yonetici','ozel',{elbise:'baskan',ayak:'oxford',ayakr:S});
export const secenek=(k,id)=>KATALOG[k]?.find(x=>x.id===id);
export const seviye=l=>{const s=ALANLAR.map(k=>secenek(k,l[k])?.tier);return s.includes('yonetici')?'yonetici':s.includes(E)?E:s.includes(P)?P:N};
/* eksik veya eski kayıtları tamamlar */
export const tamam=l=>{const r={...VARSAYILAN};if(l)for(const k of ALANLAR)if(secenek(k,l[k]))r[k]=l[k];return r};
/* uzaktan görünen basit gövde için dört renk */
export const uzak=l=>{const d=l.elbise!=='yok';return{sh:l.elbise==='baskan'?'#18233f':d?l.elbiser:l.ustr,pa:l.elbise==='baskan'?'#141b30':d?(['gece','altin','kadife'].includes(l.elbise)?l.elbiser:l.ten):l.altr,sk:l.ten,ha:['basortu','ipek','bere','kep','kasket','fotr','hasir'].includes(l.sapka)?l.sapkar:l.sac==='kel'?l.ten:l.sacr}};
