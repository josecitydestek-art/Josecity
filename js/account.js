// JOSE CITY – Google ile giriş ve kullanıcı profili
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
const $=s=>document.querySelector(s),note=$('#note'),goog=$('#goog'),gl=$('#goog span'),go=$('#go span'),dlg=$('#prof'),form=$('#pform'),err=$('#perr'),save=$('#psave');
const say=t=>{note.textContent=t;note.hidden=!t};
const ready=/^(sb_publishable_|eyJ)/.test(SUPABASE_KEY)&&self===top&&!!self.supabase;
let sb,user=null,profile=null,yeni=false,busy=false;

function paint(){goog.disabled=busy;gl.textContent=!user?'Google ile giriş':profile?'Profilim':'Profilini oluştur';go.textContent=user&&profile?'Şehre gir':'Şehri Tanı';if(user&&profile)say(yeni?`Hoş geldiniz, ${adi()}. Kullanıcı adınız: ${profile.username}. “Profilim” bölümünden değiştirebilirsiniz.`:`Hoş geldiniz, ${adi()}`);self.__hesap={sb,user,profile};dispatchEvent(new Event('jose-hesap'))}
const fail=(id,t)=>{const i=form.elements[id];i.setAttribute('aria-invalid','true');$('#e-'+id).textContent=t;return i};
const clear=()=>{err.textContent='';for(const i of form.querySelectorAll('input')){i.removeAttribute('aria-invalid');$('#e-'+i.name).textContent=''}};
const adi=()=>[profile.first_name,profile.last_name].filter(x=>x&&x!=='-').join(' ');
function open(){clear();const m=user.user_metadata||{},full=(m.full_name||m.name||'').trim().split(/\s+/),v=profile||{first_name:m.given_name||full.slice(0,-1).join(' ')||full[0]||'',last_name:m.family_name||(full.length>1?full.at(-1):''),username:''};
  for(const k of['first_name','last_name','username'])form.elements[k].value=(v[k]||'').slice(0,50);$('#ptitle').textContent=profile?'Profiliniz':'Profilinizi oluşturun';$('#pmail').textContent=user.email||'';$('#pclose').hidden=!profile;if(!dlg.open)dlg.showModal()}
async function load(){const{data,error}=await sb.from('profiles').select('first_name,last_name,username').eq('id',user.id).maybeSingle();if(error)throw error;profile=data;yeni=false;
  // ilk giriş: profili sunucu, Google hesabındaki isimle oluşturur. Olmazsa kullanıcı formu kendisi doldurur
  if(!profile){const r=await sb.rpc('profile_ensure');if(r.error)console.warn(r.error);else if(r.data?.username){profile=r.data;yeni=true}}}
async function session(s){user=s?.user||null;profile=null;if(!user){paint();return}busy=true;paint();
  try{await load();busy=false;paint();if(!profile)open()}catch(e){console.error(e);busy=false;paint();gl.textContent='Yeniden dene';say('Giriş yapıldı, ancak profiliniz okunamadı. Bağlantınızı kontrol edip yeniden deneyiniz.');retry=true}}
let retry=false;

goog.addEventListener('click',async()=>{
  if(!ready){say('Google ile giriş henüz etkin değil. Şehri Tanı ile hemen gezebilirsiniz.');return}
  if(busy)return;if(retry){retry=false;say('');const{data}=await sb.auth.getSession();return session(data.session)}
  if(user)return open();
  busy=true;paint();say('Google sayfası açılıyor');
  const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/index\.html$/,''),queryParams:{prompt:'select_account'}}});
  if(error){busy=false;paint();say('Google sayfası açılamadı. Lütfen yeniden deneyiniz.')}});
addEventListener('pageshow',e=>{if(e.persisted&&!user){busy=false;paint();say('')}});

form.elements.username.addEventListener('input',e=>{const i=e.target,p=i.selectionStart,v=i.value.replace(/[Iİı]/g,'i').toLowerCase().replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c').replace(/\s/g,'_');if(v!==i.value){i.value=v;i.setSelectionRange(p,p)}});
form.addEventListener('submit',async e=>{e.preventDefault();if(save.disabled)return;clear();const v={},t=s=>s.normalize('NFC').replace(/\s+/g,' ').trim();let bad=null;
  for(const[k,n]of[['first_name','İsminizi'],['last_name','Soyisminizi']]){v[k]=t(form.elements[k].value);if(!v[k])bad??=fail(k,n+' yazınız.');else if(/[<>]/.test(v[k]))bad??=fail(k,'< ve > işaretleri kullanılamaz.')}
  v.username=form.elements.username.value.trim();if(!/^[a-z0-9_]{3,20}$/.test(v.username)){const i=fail('username','3–20 karakter olmalı; harf (a–z), rakam ve alt çizgi kullanılabilir.');bad??=i}
  if(bad){bad.focus();return}
  save.disabled=true;save.textContent='Kaydediliyor';
  try{const q=profile?sb.from('profiles').update(v).eq('id',user.id):sb.from('profiles').insert(v),{data,error}=await q.select('first_name,last_name,username').single();
    if(error&&/AYRILMIS/.test(error.message)){fail('username','Bu kullanıcı adı kullanılamaz. Başka bir ad deneyiniz.').focus()}
    else if(error){if(error.code==='23505'&&/username/.test(error.message+error.details)){fail('username','Bu kullanıcı adı alınmış. Başka bir ad deneyiniz.').focus()}else if(error.code==='23505'){await load();err.textContent='Profiliniz zaten kayıtlı. Değişiklik için yeniden Kaydet’e basınız.'}else throw error}
    else{profile=data;yeni=false;paint();dlg.close()}}
  catch(x){console.error(x);err.textContent=x?.code==='PGRST301'||x?.status===401?'Oturumunuz sona ermiş. Çıkış yapıp yeniden giriniz.':'Profiliniz kaydedilemedi. Bağlantınızı kontrol edip yeniden deneyiniz.'}
  finally{save.disabled=false;save.textContent='Kaydet'}});
$('#pclose').addEventListener('click',()=>dlg.close());dlg.addEventListener('cancel',e=>{if(!profile)e.preventDefault()});
$('#pout').addEventListener('click',async()=>{await sb.auth.signOut({scope:'local'});user=profile=null;dlg.close();say('Çıkış yapıldı.');paint()});

if(ready){const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),oops=q.get('error')||h.get('error');
  sb=self.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:'jose-city-auth'}});
  const back=q.has('code');busy=true;paint();
  sb.auth.getSession().then(async({data})=>{busy=false;if(oops||back)history.replaceState(null,'',location.pathname);
    if(oops)say(oops==='access_denied'?'Google girişinden vazgeçildi.':'Google ile giriş tamamlanamadı. Lütfen yeniden deneyiniz.');else if(back&&!data.session)say('Google ile giriş tamamlanamadı. Lütfen yeniden deneyiniz.');await session(data.session)}).catch(e=>{console.error(e);busy=false;paint();say('Giriş hizmetine ulaşılamadı.')})}
