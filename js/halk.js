// JOSE CITY – gerçek kullanıcıların şehirdeki görünümü: yakındakiler ayrıntılı avatar, uzaktakiler basit gövde olarak çizilir.
import * as THREE from 'three';
import {Avatar} from './avatar.js';
import {uzak} from './gardrop.js';
import {patch} from './engine.js';
export class Halk{
 constructor(scene,av,phone,renderer,cam){this.phone=phone;this.ara=phone?.18:.05;this.son=0;this.scene=scene;this.av=av;this.max=phone?8:18;this.r=phone?38:55;this.m=new Map();this.list=[];this.o={};this.next=0;this.cast=false;
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);this.sg=new THREE.PlaneGeometry(.95,.8).rotateX(-Math.PI/2);this.sm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-9});
  /* ilk avatar belirdiğinde takılma olmasın: gölgelendirici şimdi, ekran dışında derlenir */
  setTimeout(async()=>{try{const A=this.yap({pid:0,look:{}});A.group.position.y=-50;A.group.updateMatrixWorld(true);await renderer.compileAsync(A.group,cam,scene);this.hazir=true;this.isinma=A}catch{this.hazir=true}},phone?600:200);
  const dc=av.dynCast.bind(av);av.dynCast=v=>{dc(v);this.cast=v;for(const a of this.m.values())a.a.mesh.castShadow=v}}
 yap(p){const A=new Avatar(p.look,{q:this.phone?.34:.42,s:256,ph:p.pid*1.7,fix:m=>m.forEach(x=>patch(x,{macro:0}))});A.mesh.castShadow=this.cast;A.mesh.receiveShadow=true;return A}
 /* list: {pid,look}; pos(p,o) konumu verir */
 set(list){this.list=list;const ids=new Set(list.map(p=>p.pid));for(const[k,a]of this.m)if(!ids.has(k)){this.scene.remove(a.g);a.sh.removeFromParent();a.a.dispose();this.m.delete(k)}this.av.set(list.map(p=>({...uzak(p.look),h:1,v:2.6,ph:p.pid*1.7})));this.next=0}
 near(p){return this.m.get(p.pid)?.on}
 update(t,cam,pos,dt=.016){const o=this.o,L=this.list;if(t>this.next){this.next=t+.4;const d=[];for(const p of L){pos(p,o);d.push([Math.hypot(o.x-cam.position.x,o.z-cam.position.z,cam.position.y-1)-(this.m.get(p.pid)?.on?4:0),p])}d.sort((a,b)=>a[0]-b[0]);const ok=new Set(d.slice(0,this.max).filter(x=>x[0]<this.r).map(x=>x[1].pid));let made=0;
    for(const p of L){let a=this.m.get(p.pid);if(!ok.has(p.pid)){if(a){a.on=false;a.g.visible=a.sh.visible=false}continue}if(!a){if(!this.hazir||made||t-this.son<this.ara){this.next=0;continue}made=1;this.son=t;const A=this.yap(p);if(this.isinma){this.isinma.dispose();this.isinma=null}const sh=new THREE.Mesh(this.sg,this.sm);sh.renderOrder=1;this.scene.add(A.group,sh);a={a:A,g:A.group,sh};this.m.set(p.pid,a)}else a.a.set(p.look);a.on=true;a.g.visible=a.sh.visible=true}}
  for(const p of L){const a=this.m.get(p.pid);if(!a?.on)continue;pos(p,o);a.g.position.set(o.x,.17,o.z);a.g.rotation.y=o.a||0;a.sh.position.set(o.x,.205,o.z);a.a.pose(t%1000,o.mv,2.6)}}}
