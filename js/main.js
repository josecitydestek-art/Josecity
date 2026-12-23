// JOSE CITY – sahne, kamera, ışık, kalite ve arayüz
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {HAFIF,makeTextures,makeMaterials,Builder,CityLight,U,TIMES,makeSky,patch,ayir,sade} from './engine.js';
import {buildCity,signAtlas,PLACES,PLAN,STREETS} from './city.js';
import {RESIDENTS} from './npc.js';
import {plant,furniture,Traffic,People,Culler,waters,fountain,hills} from './life.js';

const $=s=>document.querySelector(s),test=self.__test;
const phone=HAFIF,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const Qs={oto:{name:'Akıcı',shadow:2048,max:phone?1.35:1.75,post:false},yuksek:{name:'Yüksek',shadow:4096,max:2,post:true},uhd:{name:'4K',shadow:4096,max:4,post:true,uhd:true}};
let ql=phone?'oto':'yuksek',tm='day';
const body=document.body,step=async(p,s)=>{body.style.setProperty('--p',p/100);$('#pct').textContent='%'+p;$('#step').textContent=s;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,4)))};
let wantIn=false,enter=()=>{wantIn=true;body.classList.add('want')};

async function start(){
  const canvas=$('#c'),gl=canvas.getContext('webgl2',{alpha:false,antialias:!phone,depth:true,stencil:false,powerPreference:'high-performance'}); // saydamsız tuval: yaprak kenarlarından sayfa rengi sızmaz
  if(!gl)throw Error('webgl2');const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:!phone});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.5,2600);scene.fog=new THREE.FogExp2(0xffffff,.0012);
  await step(8,'Yüzey dokuları işleniyor');const T=makeTextures();U.uNoise.value=T.noise;
  await step(30,'Malzemeler hazırlanıyor');try{await Promise.race([document.fonts.load('700 40px Overpass'),new Promise(r=>setTimeout(r,2500))])}catch{}
  const M=makeMaterials(T,!phone);waters(T,M);const at=signAtlas();M.sign.map=at;M.sign.emissiveMap=at;M.sign.emissive.set(0xffffff);
  M.stone=patch(new THREE.MeshStandardMaterial({map:T.plaster.map,normalMap:T.plaster.normalMap,vertexColors:true,roughness:.6}),{macro:.2});M.gravelp=patch(new THREE.MeshStandardMaterial({map:T.gravel.map,normalMap:T.gravel.normalMap,vertexColors:true,roughness:1}),{ground:true,macro:.3});M.soft=patch(new THREE.MeshStandardMaterial({map:T.gravel.map,vertexColors:true,roughness:.95}),{ground:true,macro:.1});M.glass0=patch(new THREE.MeshPhysicalMaterial({color:0x26343c,roughness:.05,ior:1.9}),{macro:0});
  await step(42,'Yollar ve binalar yükseliyor');const B=new Builder(),L=new CityLight(),city=buildCity(B,L);L.finish();let tris=B.meshes(M,scene);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(3400,1700).rotateX(-Math.PI/2),M.sea);sea.position.set(0,-1.15,84.5+850);sea.receiveShadow=true;scene.add(sea);hills(scene);
  await step(62,'Ağaçlar ve bahçeler dikiliyor');plant(scene,city,M,!phone);
  await step(74,'Araçlar ve yayalar yola çıkıyor');const F=furniture(scene,city,M),tr=new Traffic(scene,city,M,!phone),pp=new People(scene,RESIDENTS,RESIDENTS.length,!phone),av=new People(scene,[],120,!phone),fm=fountain(scene,city.fountain),cull=new Culler(scene,phone),every=()=>0;tr.update(0,every);pp.update(0,every);ayir(scene);T.hazir.then(()=>T.dizi?.());const es=L=>L.flatMap(m=>[m,...(m.userData.es||[])]);scene.traverse(o=>{if(o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false}});

  const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.bias=-.00025;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;scene.add(sun,sun.target);sun.shadow.autoUpdate=false;
  // hareketli araç ve yayaların gölgesi: ışığa katkısı olmayan ikinci harita
  const dyn=new THREE.DirectionalLight(0xffffff,0);dyn.castShadow=true;dyn.shadow.bias=-.0004;dyn.shadow.normalBias=.06;dyn.shadow.radius=1.6;dyn.target=sun.target;
  const casters=[];scene.traverse(o=>{if(o.isMesh&&o.castShadow&&!o.userData.dyn)casters.push(o)});
  const sky=makeSky(),skyScene=new THREE.Scene();skyScene.add(sky.mesh);const pm=new THREE.PMREMGenerator(renderer);
  const bgRT=new THREE.WebGLCubeRenderTarget(phone?768:1536,{type:THREE.HalfFloatType}),bgCam=new THREE.CubeCamera(.1,100,bgRT),cRT=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:phone,minFilter:phone?THREE.LinearMipmapLinearFilter:THREE.LinearFilter}),cCam=new THREE.CubeCamera(1,1500,cRT);cCam.position.set(2,7,5);scene.add(cCam);
  let envA,envB;const sRT=phone?new THREE.WebGLCubeRenderTarget(24,{type:THREE.HalfFloatType,generateMipmaps:false}):null,sCam=phone?new THREE.CubeCamera(.1,100,sRT):null,sBuf=phone?new Uint16Array(24*24*4):null;U.uKup.value=cRT.texture;
  /* gökyüzü aydınlığı: 24 piksellik küpten dokuz katsayı */
  const kure=yog=>{sCam.update(renderer,skyScene);const S=U.uSH.value,fh=THREE.DataUtils.fromHalfFloat;for(const v of S)v.set(0,0,0);let W=0;for(let f=0;f<6;f++){renderer.readRenderTargetPixels(sRT,0,0,24,24,sBuf,f);for(let j=0;j<24;j++)for(let i=0;i<24;i++){const a=(i+.5)/12-1,b=1-(j+.5)/12,d=[[1,-b,-a],[-1,-b,a],[-a,1,-b],[-a,-1,b],[-a,-b,-1],[a,-b,1]][f];const l=Math.hypot(...d),w=4/(l*l*l),x=d[0]/l,y=d[1]/l,z=d[2]/l,k=(j*24+i)*4,r=fh(sBuf[k]),g=fh(sBuf[k+1]),q=fh(sBuf[k+2]),Y=[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)];W+=w;for(let n=0;n<9;n++){S[n].x+=r*w*Y[n];S[n].y+=g*w*Y[n];S[n].z+=q*w*Y[n]}}}for(const v of S)v.multiplyScalar(4*Math.PI/W);U.uOrt.value=yog};
  const sizeShadow=()=>{const d=sun.position.clone().normalize(),cs=sun.shadow.camera;sun.shadow.mapSize.set(Qs[ql].shadow,Qs[ql].shadow);sun.shadow.map?.dispose();sun.shadow.map=null;cs.left=-142;cs.right=142;const v=Math.min(130,112*d.y+34);cs.top=v+8;cs.bottom=-v;cs.near=20;cs.far=640;cs.updateProjectionMatrix();dyn.position.copy(sun.position);dyn.shadow.mapSize.set(2048,2048);const dc=dyn.shadow.camera;for(const k of['left','right','top','bottom','near','far'])dc[k]=cs[k];dc.updateProjectionMatrix()};
  let clock=0;
  function isik(k){tm=k;const t=TIMES[k];sky.set(t);sky.u.disk.value=1;bgCam.update(renderer,skyScene);scene.background=bgRT.texture;sky.u.disk.value=0;envA?.dispose();envA=pm.fromScene(skyScene,.0,.1,100);if(phone)kure(t.env);scene.environment=envA.texture;scene.environmentIntensity=t.env;
    sun.position.set(...t.sun).normalize().multiplyScalar(320);sun.target.position.set(0,0,0);sun.color.set(t.sunC);sun.intensity=t.sunI;scene.fog.color.setRGB(...t.fog);renderer.toneMappingExposure=t.expo;U.uNight.value=t.night;U.uDay.value=t.day;U.uSunDir.value.copy(sun.position).normalize();U.uSunCol.value.set(t.sunC).multiplyScalar(t.sunI);
    M.sign.emissiveIntensity=t.night*.75;M.glow.color.setScalar(t.night>.1?2.2:1.1);F.lampGlow.material.color.setRGB(...(t.night>.1?[9,6.4,3.6]:[.8,.8,.78]));F.halo.visible=t.night>.1;fm.uniforms.l.value=k==='night'?.45:k==='dusk'?.85:1.05;tr.mode(t);sizeShadow();
    for(const m of es([M.glass,M.sea,M.water2,M.pool,M.gloss,M.metal,M.glass0,M.rail,tr.paintM,tr.glassM]))m.envMap=null;
    return t}
  function setTime(k,hazir){const t=hazir||isik(k);
    // durağan gölge haritası ve yansıma yalnızca burada, bir kez hesaplanır
    const post=Qs[ql].post;cull.all();tr.update(clock,every);pp.update(clock,every);for(const o of casters)o.castShadow=true;tr.dynCast(false);pp.dynCast(false);av.dynCast(false);sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
    const h=F.halo.visible;F.halo.visible=false;const geri=phone?sade(scene):null;cCam.update(renderer,scene);geri?.();F.halo.visible=h;for(const o of casters)o.castShadow=false;tr.dynCast(post);pp.dynCast(post);av.dynCast(post);if(!phone){envB?.dispose();envB=pm.fromCubemap(cRT.texture)}if(!phone)for(const m of es([M.glass,M.gloss,M.metal,M.glass0,M.rail,tr.paintM,tr.glassM,M.water2,M.pool])){m.envMap=envB.texture;m.envMapIntensity=k==='night'?1.1:1}
    document.body.dataset.time=k;for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',b.dataset.t===k);if(bloom){bloom.strength=k==='night'?.42:k==='dusk'?.24:.07;bloom.threshold=k==='day'?1.6:1}}
  let ilk=null,composer,bloom,pr=1,scale=1,dirty=false;
  function setQuality(q){ql=q;const c=Qs[q];composer?.dispose();composer=bloom=null;scale=1;gov.reset();if(c.post){composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));composer.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.1,.55,1);composer.addPass(bloom);composer.addPass(new OutputPass());scene.add(dyn)}else scene.remove(dyn);
    resize();setTime(tm,ilk);ilk=null;for(const b of document.querySelectorAll('[data-q]'))b.setAttribute('aria-pressed',b.dataset.q===q)}
  /* Tuval yalnızca çizimden hemen önce yeniden boyutlanır; böylece ekrana hiç boş kare düşmez */
  let sw=0,sh=0,sp=0;
  function resize(){dirty=false;const w=innerWidth,h=innerHeight,c=Qs[ql];pr=c.uhd?3840/Math.max(w,h):Math.min(devicePixelRatio,c.max);const p=test?.pr||pr*scale;if(w!==sw||h!==sh||p!==sp||composer?._w!==w){renderer.setPixelRatio(p);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(p);composer.setSize(w,h);composer._w=w}sw=w;sh=h;sp=p}
    for(const k of[cam,rig]){k.aspect=w/h;k.fov=w<h?62:46;k.updateProjectionMatrix()}$('#res').textContent=`${Math.round(w*p)} × ${Math.round(h*p)}`}
  /* Çözünürlük ayarı: ortanca kare süresine bakar, yalnız kamera dururken ve en çok birkaç kez küçültür, ileri geri oynamaz */
  const gov={b:[],off:false,prev:0,kat:0,hz:0,hb:[],reset(){this.b.length=0;this.off=false;this.prev=0;this.skip=phone?12:30},
    /* 100 Hz üzeri ekranda her ikinci kare çizilir: telefon ısınıp yavaşlamaz */
    atla(raw){if(!phone)return false;if(this.hb.length<40){if(raw>1&&raw<60)this.hb.push(raw);if(this.hb.length===40)this.hz=1000/this.hb.slice().sort((a,b)=>a-b)[12];return false}return this.hz>100&&raw<1000/this.hz*1.5},
    tick(ms,busy){if(this.off||Qs[ql].uhd||ms>(phone?2500:250))return;if(this.skip>0){this.skip--;return}this.b.push(ms);const yavas=phone&&ms>55,N=yavas?6:phone?24:50,F=phone?Math.min(1,(hook.inside?.75:.57)/pr):.62;if(this.b.length<N)return;const m=this.b.slice().sort((x,y)=>x-y)[this.b.length>>1];this.ort=m;
      if(this.prev){if(m>this.prev.m*(phone?.97:.94)){scale=this.prev.s;dirty=true;this.prev=0;this.azalt(m);return}this.prev=0}
      if(m<20.5){this.b.splice(0,N>>1);return}if(scale<=F){this.azalt(m);return}if(busy&&!phone){this.b.splice(0,N>>1);return}this.prev={m,s:scale};scale=Math.max(F,scale*Math.max(phone?.6:.78,Math.sqrt(17/m)));this.b.length=0;this.skip=phone?6:12;dirty=true},
    /* çözünürlük yetmezse uzaktaki ayrıntı kademeli azalır; şehir ve kişiler eksilmez */
    azalt(m){this.b.length=0;this.skip=12;if(!phone){this.off=true;return}if(m<24||this.kat>=2){this.off=true;return}this.kat++;cull.kademe(this.kat)}};

  /* Denetim "rig" kamerasını sürer; görünen kamera onu zamana bağlı yumuşatmayla izler */
  const rig=cam.clone(),ctl=new OrbitControls(rig,canvas);Object.assign(ctl,{enableDamping:true,maxPolarAngle:1.555,minDistance:2.5,maxDistance:260,zoomSpeed:.8,rotateSpeed:.55,screenSpacePanning:false,autoRotateSpeed:.28,zoomToCursor:true});
  const look=new THREE.Vector3(),A=new THREE.Spherical(),B2=new THREE.Spherical(),v1=new THREE.Vector3();
  const follow=dt=>{const k=1-Math.exp(-dt*20);look.lerp(ctl.target,k);A.setFromVector3(v1.subVectors(cam.position,look));B2.setFromVector3(v1.subVectors(rig.position,ctl.target));let d=B2.theta-A.theta;if(d>Math.PI)d-=6.28318;if(d<-Math.PI)d+=6.28318;A.theta+=d*k;A.phi+=(B2.phi-A.phi)*k;A.radius*=Math.pow(B2.radius/A.radius,k);A.makeSafe();cam.position.setFromSpherical(A).add(look);cam.lookAt(look)};
  const snap=()=>{look.copy(ctl.target);cam.position.copy(rig.position);cam.lookAt(look)};
  let fly=null,cur='genel',down=false,lastTouch=0,intro=!test||test.intro;const P=id=>PLACES.find(p=>p.id===id);
  function goTo(id,now){const p=P(id);cur=id;const t=new THREE.Vector3(...p.t),c=new THREE.Vector3(...p.c);if(innerWidth<innerHeight&&id==='genel')c.sub(t).multiplyScalar(1.32).add(t);ctl.autoRotate=false;if(now||calm){rig.position.copy(c);ctl.target.copy(t);ctl.update();snap();fly=null;after()}else fly={a:cam.position.clone(),b:c,ta:look.clone(),tb:t,k:0,lift:Math.min(46,cam.position.distanceTo(c)*.34)};
    $('#where').textContent=p.name;for(const b of document.querySelectorAll('[data-p]'))b.setAttribute('aria-current',b.dataset.p===id);if(!intro)$('#chips [data-p="'+id+'"]')?.scrollIntoView({behavior:calm?'auto':'smooth',inline:'center',block:'nearest'})}
  const after=()=>{if(cur==='genel'&&!calm)ctl.autoRotate=true};
  ctl.addEventListener('start',()=>{ctl.autoRotate=false;down=true;if(fly){fly=null;rig.position.copy(cam.position);ctl.target.copy(look)}});ctl.addEventListener('end',()=>{down=false;lastTouch=performance.now()});
  const clamp=()=>{const t=ctl.target,x=Math.max(-125,Math.min(125,t.x))-t.x,z=Math.max(-95,Math.min(100,t.z))-t.z,y=Math.max(.8,Math.min(45,t.y))-t.y;if(x||y||z){t.x+=x;t.y+=y;t.z+=z;rig.position.x+=x;rig.position.y+=y;rig.position.z+=z}if(rig.position.y<1.2)rig.position.y=1.2};
  addEventListener('resize',()=>dirty=true);
  // açılış kamerası: denizden şehre bakan yavaş süzülüş
  const IN=()=>innerWidth<innerHeight?{t:[8,21,0],r:205,a:-.2,y:25}:{t:[6,17,0],r:150,a:-.3,y:17};
  let it=0;const introCam=dt=>{it+=calm?0:dt;const p=IN(),a=p.a+.11*Math.sin(it*.07),e=1-Math.exp(-it*.12);look.set(...p.t);const R=p.r-14*e;cam.position.set(look.x+Math.sin(a)*R,p.y+3*e,look.z+Math.cos(a)*R);cam.lookAt(look)};
  /* evin içi daha hafiftir: çözünürlük ayrı ayarlanır, çıkışta şehirdeki ayara dönülür */
  let sehirOlcek=1;const evMod=a=>{if(a){sehirOlcek=scale;if(phone)scale=Math.min(1,scale*1.5)}else scale=sehirOlcek;gov.reset();dirty=true};
  let last=performance.now(),time=0;const hook={tick:null,inside:null}; // yaşam sistemi buraya bağlanır; bağlanmazsa şehir eskisi gibi çalışır
  // levhanın altında cihazın saati ve tarihi; levha ile düğmelerin tam ortasında son bir saniyede gerçekten çizilen kare sayısı
  const fpsYazi=document.querySelector('#fps'),fpsSayi=fpsYazi.querySelector('span'),saatYazi=document.querySelector('#saat'),levha=document.querySelector('#plate'),dugme=document.querySelector('#tools');
  const ortala=()=>{const a=levha.getBoundingClientRect(),b=dugme.getBoundingClientRect();if(a.width&&b.width)fpsYazi.style.left=(a.right+b.left)/2+'px'};{const o=new ResizeObserver(ortala);for(const e of[levha,dugme,document.documentElement])o.observe(e)}
  let fpsN=0,fpsT=0;const saatYaz=new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),tarihYaz=new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'});
  function fpsSay(now,raw){if(!fpsT||raw>1000){fpsT=now;fpsN=0;return}fpsN++;if(now-fpsT>=1000){const d=new Date();fpsSayi.textContent=Math.round(fpsN*1000/(now-fpsT));saatYazi.textContent=`${saatYaz.format(d)}  ·  ${tarihYaz.format(d)}`;fpsYazi.hidden=false;fpsT=now;fpsN=0}}
  function frame(now){if(!test&&gov.atla(now-last))return;const raw=now-last,dt=Math.min(.05,Math.max(0,raw/1000));last=now;fpsSay(now,raw);time+=calm?0:dt;clock=time;if(dirty)resize();if(hook.inside){hook.inside(dt,time);if(!test)gov.tick(raw,false);return}
    if(intro)introCam(dt);
    else if(fly){fly.k=Math.min(1,fly.k+dt/2.4);const k=fly.k,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;cam.position.lerpVectors(fly.a,fly.b,e);cam.position.y+=Math.sin(e*Math.PI)*fly.lift;look.lerpVectors(fly.ta,fly.tb,e);cam.lookAt(look);if(k>=1){fly=null;rig.position.copy(cam.position);ctl.target.copy(look);ctl.update();after()}}
    else{ctl.dampingFactor=1-Math.exp(-dt*9);ctl.update(dt);clamp();follow(dt)}
    const near=Math.max(.25,Math.min(3,cam.position.y*.03));if(Math.abs(near/cam.near-1)>.12){cam.near=near;cam.updateProjectionMatrix()}
    U.uTime.value=time;fm.uniforms.h.value=innerHeight*renderer.getPixelRatio()*.5;cull.update(cam);tr.update(time,cull.see);hook.tick?.(dt);pp.update(time,cull.see);av.update(time,cull.see);renderer.shadowMap.needsUpdate=!!composer;composer?composer.render(dt):renderer.render(scene,cam);
    if(!test)gov.tick(raw,down||fly||now-lastTouch<500)}
  // arayüz
  $('#chips').innerHTML=PLACES.map(p=>`<button data-p="${p.id}">${p.name}</button>`).join('');drawMap();
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.p){closeSheet();goTo(d.p)}else if(d.t)setTime(d.t);else if(d.q){setQuality(d.q)}else if(d.open){const o=$('#'+d.open),v=o.hidden;closeSheet();o.hidden=!v;b.setAttribute('aria-expanded',v)}else if('close' in d)closeSheet();else if('hide' in d){document.body.classList.add('clean')}});
  const closeSheet=()=>{for(const s of document.querySelectorAll('.sheet'))s.hidden=true;for(const b of document.querySelectorAll('[data-open]'))b.setAttribute('aria-expanded',false)};
  addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();document.body.classList.remove('clean')}});let dn;canvas.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);canvas.addEventListener('pointerup',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6){document.body.classList.remove('clean');closeSheet()}});
  enter=async()=>{if(body.classList.contains('in'))return;body.classList.add('veil');await new Promise(r=>setTimeout(r,calm?0:420));setTime('day');intro=false;last=performance.now();goTo('genel');body.classList.add('in');$('#intro').inert=true;for(const u of document.querySelectorAll('.ui'))u.inert=false;requestAnimationFrame(()=>requestAnimationFrame(()=>body.classList.remove('veil')))};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Tarayıcı grafik belleğini boşalttı. Sayfayı yenileyiniz.')});
  await step(84,'Işık ve yansımalar hesaplanıyor');await T.hazir;if(intro)tm='dusk';if(test?.t)tm=test.t;const ls=performance.now();
  // gölgelendiriciler ilk çizimden önce, tarayıcının izin verdiği ölçüde aynı anda derlenir
  if(!Qs[test?.q||ql].post){resize();ilk=isik(tm);try{await renderer.compileAsync(scene,cam)}catch{}}setQuality(test?.q||ql);if(intro)introCam(0);else goTo('genel',true);
  await step(94,'Son hazırlıklar');try{await renderer.compileAsync(scene,cam)}catch{}const fc=[];scene.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;fc.push(o)}});frame(performance.now());for(const o of fc)o.frustumCulled=true; // tüm veriler ekran kartına şimdi yüklenir
  if(!test){frame(performance.now());last=performance.now();renderer.setAnimationLoop(frame)}
  await step(100,'Şehir hazır');body.classList.add('live');if(!intro){body.classList.add('in')}if(wantIn)enter();
  const flyTo=(c,t,name)=>{cur='';ctl.autoRotate=false;const C=new THREE.Vector3(...c),T3=new THREE.Vector3(...t);if(calm){rig.position.copy(C);ctl.target.copy(T3);ctl.update();snap();fly=null}else fly={a:cam.position.clone(),b:C,ta:look.clone(),tb:T3,k:0,lift:Math.min(30,cam.position.distanceTo(C)*.25)};if(name)$('#where').textContent=name;for(const b of document.querySelectorAll('[data-p]'))b.setAttribute('aria-current',false)};
  import('./live.js').then(m=>m.boot({scene,cam,ctl,renderer,canvas,city,PLAN,pp,av,hook,flyTo,closeSheet,phone,calm,cull,evMod})).catch(e=>console.error('yaşam',e));
  self.__jose={evMod,scene,hook,cam,ctl,renderer,setTime,setQuality,goTo,frame,U,rig,cull,gov,introAt(t){it=t;intro=true;introCam(0);cull.last=null;last=performance.now();frame(last)},tris,M,shot(id,t,c,tg){goTo(id,true);if(c){rig.position.set(...c);ctl.target.set(...tg);ctl.update();snap()}cull.last=null;ctl.autoRotate=false;time=(t??3)-.05;last=performance.now()-50;frame(last+50);return renderer.info.render}};
}

/* ---------- harita ---------- */
function drawMap(){const s=[],r=(x,z,w,d,f,rot=0,e='')=>s.push(`<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="${f}" transform="translate(${x} ${z}) rotate(${-rot*180/Math.PI})" ${e}/>`);
  r(0,0,300,240,'#a9c58d');for(const z of[-60,0,60])r(0,z,z?211:300,11,'#5b6167');for(const x of[-100,-34,34,100])r(x,0,11,131,'#5b6167');for(const z of[-60,0,60])s.push(`<path d="M${z?-94:-150} ${z}H${z?94:150}" stroke="#f2efe4" stroke-width=".5" stroke-dasharray="3 3"/>`);for(const x of[-100,-34,34,100])s.push(`<path d="M${x} -54V54" stroke="#f2efe4" stroke-width=".5" stroke-dasharray="3 3"/>`);
  r(0,75,300,19,'#e9dfcb');r(0,102,300,35,'#2f7f96');for(const p of PLAN){if(p.k==='block')r(p.x,p.z,p.w,p.d,'#d9d6cd',0,'rx="5"');else if(p.k==='park')r(p.x,p.z,p.w,p.d,'#86b36a',0,'rx="2"');else if(p.k==='pond')s.push(`<path d="M${p.pts.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="#3f93a6" stroke="#eadfc6" stroke-width="2"/>`);else if(p.k==='fount')s.push(`<circle cx="${p.x}" cy="${p.z}" r="5.4" fill="#3f93a6" stroke="#fff" stroke-width="1.2"/>`)}
  r(-67,-30,47,41,'#9cc07f');r(0,-31,47,13,'#9cc07f');let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const x=-89+rn()*44,z=11+rn()*38;if(((x+70)/16)**2+((z-29)/12)**2>1)s.push(`<circle cx="${x.toFixed(1)}" cy="${z.toFixed(1)}" r="${(1.6+rn()*1.2).toFixed(1)}" fill="${rn()<.5?'#4f8446':'#5f9650'}"/>`)}for(let i=0;i<70;i++)s.push(`<circle cx="${((rn()-.5)*290).toFixed(1)}" cy="${(-92-rn()*22).toFixed(1)}" r="${(2+rn()*2).toFixed(1)}" fill="${rn()<.5?'#5f8f50':'#6f9e5c'}"/>`);
  for(const p of PLAN)if(['b','t','pier'].includes(p.k)){r(p.x+1.2,p.z+1.4,p.w,p.d,'rgba(20,30,40,.28)',p.r);r(p.x,p.z,p.w,p.d,p.k==='pier'?'#c9a877':p.col,p.r,'stroke="#2a3036" stroke-width=".45"')}
  $('#plan').innerHTML=`<svg viewBox="-122 -92 244 200" aria-hidden="true">${s.join('')}</svg>`+PLACES.filter(p=>p.m).map(p=>`<button data-p="${p.id}" style="left:${(p.m[0]+122)/2.44}%;top:${(p.m[1]+92)/2}%">${p.name}</button>`).join('')}
function fail(m){body.classList.remove('in','live','veil');body.classList.add('fail');$('#intro').inert=false;$('#step').textContent=m}
$('#go').addEventListener('click',()=>enter());
start().catch(e=>{console.error(e);fail('Şehir bu tarayıcıda açılamadı. WebGL 2 destekleyen güncel bir tarayıcı gerekir.')});
