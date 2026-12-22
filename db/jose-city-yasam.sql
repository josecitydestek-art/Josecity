-- JOSE CITY – yaşam sistemi. profiles tablosuna dokunmaz; tamamı tek işlemde kurulur, hata olursa hiçbiri kalmaz.
begin;
create schema jc;                          -- API'ye kapalı: tablolara site üzerinden doğrudan erişilemez
revoke all on schema jc from public;

create table jc.citizens(
  uid uuid primary key references public.profiles(id) on delete cascade, pid int generated always as identity unique,
  look jsonb,
  ax real not null default 0, az real not null default 34, bx real not null default 0, bz real not null default 34, mt timestamptz not null default now(),
  inside int, seen timestamptz not null default now(), since timestamptz not null default now(), banned timestamptz, muted timestamptz,
  job text, job_at timestamptz, job_izin boolean not null default false);
create index on jc.citizens(seen);
create table jc.rate(uid uuid references auth.users on delete cascade, k text, at timestamptz not null, primary key(uid,k));
create table jc.places(id text primary key, name text not null, x real not null, z real not null, r real not null, need int not null default 0, opened timestamptz, kapali boolean not null default false);
create table jc.districts(no int primary key, need int not null, ready boolean not null default false, opened timestamptz, name text);
create table jc.ayar(k text primary key, v text not null);
create table jc.katalog(k text, id text, tier text not null check(tier in('normal','premium','efsanevi','yonetici')), name text not null, primary key(k,id));
create unique index tek_yonetici_kiyafeti on jc.katalog((true)) where tier='yonetici';
create table jc.buildings(id text primary key, name text not null, x real not null, z real not null);
create table jc.offers(id text primary key, place text not null references jc.places, name text not null);
create table jc.jobs(id text primary key, name text not null, place text not null references jc.places, acik boolean not null default true);
alter table jc.citizens add foreign key(job) references jc.jobs on delete set null;create index on jc.citizens(job);
create table jc.shifts(uid uuid primary key references jc.citizens on delete cascade, job text not null references jc.jobs, t0 timestamptz not null default now(), t1 timestamptz not null);
create table jc.units(id int generated always as identity primary key, b text not null references jc.buildings, floor int not null, no int not null, kind text not null, w real not null, d real not null, owner uuid unique references jc.citizens on delete set null, unique(b,no));
create table jc.izin(sahip uuid references jc.citizens on delete cascade, uid uuid references jc.citizens on delete cascade, ok boolean not null default false, at timestamptz not null default now(), primary key(sahip,uid), check(sahip<>uid));
create index on jc.izin(uid);
create table jc.friends(a uuid references jc.citizens on delete cascade, b uuid references jc.citizens on delete cascade, by_a boolean not null, ok boolean not null default false, at timestamptz not null default now(), primary key(a,b), check(a<b));
create index on jc.friends(b);
create table jc.blocks(uid uuid references jc.citizens on delete cascade, other uuid references jc.citizens on delete cascade, primary key(uid,other), check(uid<>other));
create table jc.msgs(id bigint generated always as identity primary key, a uuid not null references jc.citizens on delete cascade, b uuid references jc.citizens on delete cascade, body text not null check(char_length(body) between 1 and 240), at timestamptz not null default now(), read boolean not null default false, gone boolean not null default false);
create index on jc.msgs(id desc) where b is null;create index on jc.msgs(a,b,id desc);create index on jc.msgs(b,read);
create table jc.notes(id bigint generated always as identity primary key, uid uuid not null references jc.citizens on delete cascade, k text not null, d jsonb not null default '{}', at timestamptz not null default now(), read boolean not null default false);
create index on jc.notes(uid,id desc);
create table jc.reports(id bigint generated always as identity primary key, by_uid uuid references jc.citizens on delete set null, target uuid not null references jc.citizens on delete cascade, msg bigint references jc.msgs on delete set null, body text, reason text not null, at timestamptz not null default now(), done boolean not null default false);
create table jc.adminlog(id bigint generated always as identity primary key, uid uuid, act text not null, target text, note text, at timestamptz not null default now());
-- ikinci kilit: satır güvenliği açık ve hiçbir kural yok, yani doğrudan erişim tamamen kapalı
do $$declare t record;begin for t in select tablename from pg_tables where schemaname='jc' loop execute format('alter table jc.%I enable row level security',t.tablename);execute format('revoke all on jc.%I from public,anon,authenticated',t.tablename);end loop;end$$;

/* ---------- iç yardımcılar ---------- */
create function jc.err(c text) returns void language plpgsql set search_path='' as $$begin raise exception using errcode='P0001',message=c;end$$;
/* yönetici yetkisi: Google'ın doğruladığı giriş e-postası, sunucudaki ayarla aynı olan tek hesap. Ayar site üzerinden okunamaz ve değiştirilemez */
create function jc.is_admin(u uuid) returns boolean language sql stable set search_path='' as $$select exists(select 1 from auth.users a join jc.ayar y on y.k='yonetici_eposta' where a.id=u and y.v<>'' and lower(a.email)=lower(y.v) and a.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=a.id and i.provider='google' and lower(i.identity_data->>'email')=lower(y.v) and i.identity_data->>'email_verified'='true'))$$;
create function jc.uname(u uuid) returns text language sql stable set search_path='' as $$select username from public.profiles where id=u$$;
create function jc.send(ev text,p jsonb,topic text) returns void language plpgsql set search_path='' as $$begin perform realtime.send(p,ev,topic,true);exception when others then null;end$$;
create function jc.lim(k0 text,gap interval) returns void language plpgsql set search_path='' as $$
declare n int;begin insert into jc.rate as r(uid,k,at) values(auth.uid(),k0,now()) on conflict(uid,k) do update set at=now() where r.at<=now()-gap;get diagnostics n=row_count;if n=0 then perform jc.err('YAVAS');end if;end$$;
create function jc.note(u uuid,k0 text,d0 jsonb) returns void language plpgsql set search_path='' as $$
begin insert into jc.notes(uid,k,d) values(u,k0,d0);perform jc.send('note',jsonb_build_object('k',k0,'d',d0),'u:'||(select pid from jc.citizens where uid=u));end$$;
/* süresi dolan mesaiyi kapatır */
create function jc.settle(u uuid) returns void language plpgsql set search_path='' as $$
declare s jc.shifts;begin perform 1 from jc.citizens where uid=u for update;delete from jc.shifts where uid=u and t1<=now() returning * into s;if s.uid is not null then perform jc.note(u,'mesai',jsonb_build_object('is',(select name from jc.jobs where id=s.job)));end if;end$$;
create function jc.me() returns jc.citizens language plpgsql set search_path='' as $$
declare c jc.citizens;begin if auth.uid() is null then perform jc.err('GIRIS');end if;perform jc.settle(auth.uid());select * into c from jc.citizens where uid=auth.uid();if c.uid is null then perform jc.err('KAYIT');end if;if c.banned>now() then perform jc.err('YASAK');end if;return c;end$$;
create function jc.arrived(c jc.citizens) returns boolean language sql stable set search_path='' as $$select extract(epoch from now()-c.mt)>=sqrt((c.bx-c.ax)^2+(c.bz-c.az)^2)/2.6*.95$$;
create function jc.need_place(c jc.citizens,p text) returns void language plpgsql set search_path='' as $$
declare q jc.places;begin select * into q from jc.places where id=p;if q.id is null then perform jc.err('YOK');end if;if exists(select 1 from jc.shifts where uid=c.uid) then perform jc.err('MESAIDE');end if;
  if c.inside is not null or not jc.arrived(c) or (c.bx-q.x)^2+(c.bz-q.z)^2>q.r^2 then perform jc.err('UZAK');end if;end$$;
create function jc.arkadas(x uuid,y uuid) returns boolean language sql stable set search_path='' as $$select exists(select 1 from jc.friends where a=least(x,y) and b=greatest(x,y) and ok)$$;
create function jc.engel(x uuid,y uuid) returns boolean language sql stable set search_path='' as $$select exists(select 1 from jc.blocks where (uid=x and other=y) or (uid=y and other=x))$$;
create function jc.byname(n text) returns uuid language plpgsql stable set search_path='' as $$
declare u uuid;begin select c.uid into u from public.profiles p join jc.citizens c on c.uid=p.id where p.username=lower(btrim(n));if u is null then perform jc.err('KISI_YOK');end if;return u;end$$;
/* boş eve kimse giremez; dolu eve sahibi ve sahibinin tek tek izin verdiği kişiler girer */
create function jc.may_enter(v uuid,n int) returns boolean language sql stable set search_path='' as $$select exists(select 1 from jc.units where id=n and owner is not null and (owner=v or (not jc.engel(owner,v) and exists(select 1 from jc.izin i where i.sahip=owner and i.uid=v and i.ok))))$$;
create function jc.avatar(c jc.citizens) returns jsonb language sql stable set search_path='' as $$select jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look,'job',c.job,'a',jsonb_build_array(c.ax,c.az),'b',jsonb_build_array(c.bx,c.bz),'t',extract(epoch from c.mt))$$;
create function jc.job_free(c jc.citizens) returns boolean language sql stable set search_path='' as $$select c.job is null or c.job_izin or exists(select 1 from jc.ayar where k='meslek_degisim' and v='acik')$$;
create function jc.mine(c jc.citizens) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look,'job',c.job,'degisir',jc.job_free(c),'a',jsonb_build_array(c.ax,c.az),'b',jsonb_build_array(c.bx,c.bz),'t',extract(epoch from c.mt),'inside',c.inside,
  'shift',(select jsonb_build_object('job',job,'t0',extract(epoch from t0),'t1',extract(epoch from t1)) from jc.shifts where uid=c.uid),
  'unit',(select jsonb_build_object('id',u.id,'b',u.b,'floor',u.floor,'no',u.no,'kind',u.kind) from jc.units u where owner=c.uid),
  'ziyaret',(select count(*) from jc.izin where sahip=c.uid and not ok),
  'unread',(select count(*) from jc.msgs where b=c.uid and not read and not gone),'req',(select count(*) from jc.friends where not ok and (a=c.uid and not by_a or b=c.uid and by_a)))||case when jc.is_admin(c.uid) then '{"admin":true}'::jsonb else '{}'::jsonb end$$;
/* anlık yayın dinleme izni */
/* ev içi olaylar ortak bir kanala gitmez: her olayda evde bulunan ve o anda izni olan kişilere kendi kişisel kanalından ayrı ayrı gönderilir.
   İzni kalkan kişinin bağlantısı açık kalsa da ona bir şey ulaşmaz */
create function jc.evde(ev text,p jsonb,n int) returns void language plpgsql set search_path='' as $$
declare k int;begin for k in select pid from jc.citizens where inside=n and pid<>(p->>'pid')::bigint and (banned is null or banned<=now()) and jc.may_enter(uid,n) loop perform jc.send(ev,p||jsonb_build_object('n',n),'u:'||k);end loop;end$$;
create function jc.can_listen(t text) returns boolean language plpgsql stable security definer set search_path='' as $$
declare c jc.citizens;begin select * into c from jc.citizens where uid=auth.uid();if c.uid is null or c.banned>now() then return false;end if;if t='sehir' then return true;end if;if t='u:'||c.pid then return true;end if;return false;end$$;

/* nüfus: yalnızca karakterini oluşturmuş gerçek kullanıcılar; sanal sakinler sayılmaz */
create function jc.pop() returns int language sql stable set search_path='' as $$select count(*)::int from jc.citizens where look is not null$$;
create function jc.grow() returns void language plpgsql set search_path='' as $$
declare m record;begin perform 1 from jc.districts order by no for update;for m in update jc.districts set opened=now() where opened is null and need<=jc.pop() returning no loop perform jc.send('mahalle',jsonb_build_object('no',m.no),'sehir');end loop;end$$;
create function jc.is_open(p text) returns boolean language sql stable set search_path='' as $$select exists(select 1 from jc.places where id=p and (need=0 or opened is not null) and not kapali)$$;
/* her gerçek kullanıcının bir evi olur: evi yoksa boş dairelerden biri verilir, sonra istediğine taşınır */
create function jc.ev_ver(u uuid) returns void language plpgsql set search_path='' as $$
begin if jc.is_admin(u) then if not exists(select 1 from jc.units where owner=u and b='villa') then perform jc.bosalt((select id from jc.units where owner=u),u);update jc.units set owner=null where owner=u or b='villa';update jc.units set owner=u where b='villa';end if;
 elsif not exists(select 1 from jc.units where owner=u) then update jc.units set owner=u where id=(select id from jc.units where owner is null and b<>'villa' order by random() limit 1 for update skip locked);end if;end$$;
/* villa yalnızca yöneticinindir: başka bir hesaba hiçbir yoldan verilemez */
create function jc.villa_kilit() returns trigger language plpgsql set search_path='' as $$begin if new.b='villa' and new.owner is not null and not jc.is_admin(new.owner) then perform jc.err('SAHIPLI');end if;return new;end$$;
create trigger villa_kilit before insert or update on jc.units for each row execute function jc.villa_kilit();
/* yönetici e-postası değişirse eski hesabın villası ve özel takımı kalkar */
create function jc.yonetici_degisti() returns trigger language plpgsql set search_path='' as $$begin if new.k='yonetici_eposta' then update jc.units set owner=null where b='villa' and not jc.is_admin(owner);update jc.citizens c set look=c.look||'{"elbise":"yok"}' from jc.katalog k where k.k='elbise' and k.tier='yonetici' and c.look->>'elbise'=k.id and not jc.is_admin(c.uid);end if;return null;end$$;
create trigger yonetici_degisti after update on jc.ayar for each row execute function jc.yonetici_degisti();
/* görünüm: her alan katalogda olmalı; yöneticiye özel takım yalnızca yöneticiye açık, efsanevi katalog yöneticiye kapalıdır */
create function jc.look_ok(l jsonb,u uuid) returns jsonb language plpgsql stable set search_path='' as $$
declare n jsonb;a boolean;b int;begin if jsonb_typeof(l) is distinct from 'object' then perform jc.err('VERI');end if;a:=jc.is_admin(u);
  select jsonb_object_agg(q.k,q.id),count(*) filter(where q.id is null) into n,b from (select x.k,(select c.id from jc.katalog c where c.k=x.k and c.id=l->>x.k) id from (select distinct k from jc.katalog) x) q;if b>0 then perform jc.err('VERI');end if;
  if exists(select 1 from jc.katalog c join jsonb_each_text(n) e on e.key=c.k and e.value=c.id where c.tier='yonetici' and not a or c.tier='efsanevi' and a) then perform jc.err('YETKI_KIYAFET');end if;return n;end$$;

/* ================= SİTENİN KULLANDIĞI İŞLEVLER ================= */
/* resmî hesap izlenimi veren kullanıcı adları yalnızca yöneticinindir; mevcut adlar değişmedikçe etkilenmez */
create function jc.ad_kilit() returns trigger language plpgsql security definer set search_path='' as $$begin if (tg_op='INSERT' or new.username is distinct from old.username) and new.username~'^_*(admin|yonetici|yonetim|josecity|jose_city|moderator|mod_|destek|sistem|resmi|official|support)' and not jc.is_admin(new.id) then perform jc.err('AYRILMIS');end if;return new;end$$;
create trigger ad_kilit before insert or update of username on public.profiles for each row execute function jc.ad_kilit();
/* ilk Google girişinde profili otomatik oluşturur: isim Google hesabından alınır, kullanıcı adı isimden türetilir. İkinci çağrıda var olanı döndürür */
create function public.profile_ensure() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();m jsonb;tam text;ad text;so text;kok text;aday text;i int:=0;begin if u is null then perform jc.err('GIRIS');end if;
 if not exists(select 1 from public.profiles where id=u) then
  if not exists(select 1 from auth.identities where user_id=u and provider='google') then perform jc.err('GOOGLE');end if;
  select coalesce(raw_user_meta_data,'{}') into m from auth.users where id=u;tam:=btrim(regexp_replace(regexp_replace(coalesce(nullif(m->>'full_name',''),m->>'name',''),'[<>[:cntrl:]]+','','g'),'\s+',' ','g'));if tam='' then tam:='Yeni Sakin';end if;
  if tam ~ ' ' then so:=regexp_replace(tam,'^.* ','');ad:=btrim(left(regexp_replace(tam,' [^ ]*$',''),50));else ad:=left(tam,50);so:='-';end if;so:=btrim(left(so,50));
  kok:=left(regexp_replace(lower(translate(split_part(ad,' ',1),'İIıŞşĞğÜüÖöÇçÂâÎîÛû','iiissgguuooccaaiiuu')),'[^a-z0-9]','','g'),14);if char_length(kok)<3 or kok~'^(admin|yonetici|yonetim|josecity|moderator|destek|sistem|resmi|official|support)' then kok:='sakin';end if;
  loop i:=i+1;aday:=case when i=1 and kok<>'sakin' then kok else kok||'_'||(floor(random()*case when i<6 then 9000 else 90000 end)+case when i<6 then 1000 else 10000 end)::int end;
   begin insert into public.profiles(id,first_name,last_name,username) values(u,ad,so,aday) on conflict(id) do nothing;exit;exception when unique_violation then if i>=20 then perform jc.err('AD');end if;end;end loop;
 end if;
 return (select jsonb_build_object('first_name',first_name,'last_name',last_name,'username',username) from public.profiles where id=u);end$$;
create function public.city_enter() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;o timestamptz;nw boolean:=false;begin if auth.uid() is null then perform jc.err('GIRIS');end if;if not exists(select 1 from public.profiles where id=auth.uid()) then perform jc.err('PROFIL');end if;
 insert into jc.citizens(uid) values(auth.uid()) on conflict do nothing;nw:=found;select seen into o from jc.citizens where uid=auth.uid();c:=jc.me();
 update jc.citizens set seen=now(),since=case when o<now()-interval '3 minutes' then o else since end,inside=null where uid=c.uid returning * into c;if c.look is not null or jc.is_admin(c.uid) then perform jc.ev_ver(c.uid);end if;
 perform jc.send('in',jc.avatar(c),'sehir');
 return jsonb_build_object('now',extract(epoch from now()),'new',nw,'me',jc.mine(c),'live',(select coalesce(jsonb_agg(jc.avatar(l)),'[]') from (select * from jc.citizens l where seen>now()-interval '100 seconds' and uid<>c.uid and inside is null and look is not null and not exists(select 1 from jc.shifts s where s.uid=l.uid) limit 200) l),
  'blocks',(select coalesce(jsonb_agg(k.pid),'[]') from jc.blocks b join jc.citizens k on k.uid=b.other where b.uid=c.uid),
  'notes',(select coalesce(jsonb_agg(jsonb_build_object('k',k,'d',d,'at',extract(epoch from at)) order by id),'[]') from (select * from jc.notes where uid=c.uid and not read order by id desc limit 20) q),
  'nufus',jc.pop(),'acik',(select coalesce(jsonb_agg(id order by id),'[]') from jc.places where need>0 and jc.is_open(id)));end$$;
create function public.notes_read() returns void language sql security definer set search_path='' as $$update jc.notes set read=true where uid=auth.uid() and not read$$;
create function public.city_beat() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();update jc.citizens set seen=now() where uid=c.uid returning * into c;return jsonb_build_object('now',extract(epoch from now()),'me',jc.mine(c),'live',(select coalesce(jsonb_agg(pid),'[]') from jc.citizens l where seen>now()-interval '100 seconds' and inside is null and not exists(select 1 from jc.shifts s where s.uid=l.uid)));end$$;
create function public.city_leave() returns void language plpgsql security definer set search_path='' as $$
declare p int;begin update jc.citizens set seen=now()-interval '2 minutes',inside=null where uid=auth.uid() returning pid into p;if p is not null then perform jc.send('out',jsonb_build_object('pid',p),'sehir');end if;end$$;
create function public.city_move(x0 real,z0 real,x1 real,z1 real) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;e real;begin c:=jc.me();perform jc.lim('yuru',interval '900 milliseconds');if c.look is null then perform jc.err('GORUNUM');end if;if c.inside is not null then perform jc.err('EVDE');end if;if exists(select 1 from jc.shifts where uid=c.uid) then perform jc.err('MESAIDE');end if;
 if x0 is null or z0 is null or x1 is null or z1 is null or not(x0 between -134 and 134 and x1 between -134 and 134 and z0 between -94 and 114 and z1 between -94 and 114) then perform jc.err('KONUM');end if;
 e:=extract(epoch from now()-c.mt);if sqrt((x0-c.ax)^2+(z0-c.az)^2)>e*3+6 or (e>sqrt((c.bx-c.ax)^2+(c.bz-c.az)^2)+30 and sqrt((x0-c.bx)^2+(z0-c.bz)^2)>5) then perform jc.err('KONUM');end if;
 update jc.citizens set ax=x0,az=z0,bx=x1,bz=z1,mt=now(),seen=now() where uid=c.uid returning * into c;perform jc.send('mv',jsonb_build_object('pid',c.pid,'a',jsonb_build_array(x0,z0),'b',jsonb_build_array(x1,z1),'t',extract(epoch from now())),'sehir');
 return jsonb_build_object('t',extract(epoch from now()));end$$;
create function public.look_set(l jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;n jsonb;nw boolean;begin c:=jc.me();n:=jc.look_ok(l,c.uid);if c.look=n then return jc.mine(c);end if;perform jc.lim('gorunum',interval '2 seconds');nw:=c.look is null;update jc.citizens set look=n where uid=c.uid returning * into c;if nw then perform jc.ev_ver(c.uid);perform jc.grow();end if;
 if c.inside is not null then perform jc.evde('hin',jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look),c.inside);elsif not exists(select 1 from jc.shifts where uid=c.uid) then perform jc.send('in',jc.avatar(c),'sehir');end if;return jc.mine(c);end$$;
/* mekândaki etkinlik: isteğe bağlı ve sosyaldir, karakterin durumunu etkilemez */
create function public.place_use(o text) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;q jc.offers;begin c:=jc.me();if c.look is null then perform jc.err('GORUNUM');end if;select * into q from jc.offers where id=o;if q.id is null then perform jc.err('YOK');end if;perform jc.need_place(c,q.place);perform jc.lim('etkinlik',interval '3 seconds');perform jc.send('et',jsonb_build_object('pid',c.pid,'o',q.id),'sehir');end$$;
create function public.place_info(p text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;q jc.places;begin c:=jc.me();select * into q from jc.places where id=p;if q.id is null then perform jc.err('YOK');end if;
  return jsonb_build_object('open',jc.is_open(p),'need',q.need,'n',(select count(*) from jc.citizens k join jc.jobs j on j.id=k.job where j.place=p),
   'staff',(select coalesce(jsonb_agg(jsonb_build_object('pid',w.pid,'name',jc.uname(w.uid),'job',w.job,'on',exists(select 1 from jc.shifts s where s.uid=w.uid)) order by w.job_at),'[]') from (select k.* from jc.citizens k join jc.jobs j on j.id=k.job where j.place=p and not jc.engel(k.uid,c.uid) order by k.job_at limit 60) w));end$$;
/* meslek: herkes şartsız seçer ve seçim kalıcıdır; değişiklik yönetici izniyle açılır. Yeterli kişi olunca yeni iş yeri açılır */
create function public.job_set(j text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;q jc.jobs;y jc.places;w record;begin c:=jc.me();if c.look is null then perform jc.err('GORUNUM');end if;select * into q from jc.jobs where id=j;if q.id is null then perform jc.err('YOK');end if;if exists(select 1 from jc.shifts where uid=c.uid) then perform jc.err('MESAIDE');end if;
  if c.job is distinct from j then if not jc.job_free(c) then perform jc.err('SABIT');end if;if not q.acik then perform jc.err('MESLEK_KAPALI');end if;perform jc.lim('meslek',interval '5 seconds');select * into y from jc.places where id=q.place for update;update jc.citizens set job=j,job_at=now(),job_izin=false where uid=c.uid returning * into c;
   if y.need>0 and y.opened is null and (select count(*) from jc.citizens k join jc.jobs i on i.id=k.job where i.place=y.id)>=y.need then update jc.places set opened=now() where id=y.id;perform jc.send('acildi',jsonb_build_object('yer',y.id),'sehir');
    for w in select k.uid from jc.citizens k join jc.jobs i on i.id=k.job where i.place=y.id loop perform jc.note(w.uid,'acildi',jsonb_build_object('yer',y.name));end loop;end if;
   if c.inside is null then perform jc.send('in',jc.avatar(c),'sehir');end if;end if;return jc.mine(c);end$$;
create function public.job_start(dk int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;y text;begin c:=jc.me();if dk is null or dk not in(15,60,240,480) then perform jc.err('VERI');end if;if c.job is null then perform jc.err('MESLEK');end if;select place into y from jc.jobs where id=c.job;if not jc.is_open(y) then perform jc.err('ACILMADI');end if;perform jc.need_place(c,y);
  insert into jc.shifts(uid,job,t1) values(c.uid,c.job,now()+make_interval(mins=>dk));perform jc.send('out',jsonb_build_object('pid',c.pid),'sehir');return jc.mine(c);end$$;
create function public.job_quit() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;s jc.shifts;begin c:=jc.me();delete from jc.shifts where uid=c.uid returning * into s;if s.uid is not null then perform jc.send('in',jc.avatar(c),'sehir');end if;return jc.mine(c);end$$;
/* konut */
/* evdeki misafirleri çıkarır ve ekranlarına haber verir (k boşsa hepsi) */
create function jc.bosalt(n int,sahip uuid,k uuid default null) returns void language plpgsql set search_path='' as $$
declare w record;begin for w in update jc.citizens set inside=null where inside=n and uid<>sahip and (k is null or uid=k) returning pid loop perform jc.send('evcik','{}','u:'||w.pid);perform jc.evde('hout',jsonb_build_object('pid',w.pid),n);end loop;end$$;
create function public.home_list(b0 text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'floor',floor,'no',no,'kind',kind,'owner',jc.uname(owner),'gir',jc.may_enter(c.uid,id)) order by no),'[]') from jc.units where b=b0 and b<>'villa');end$$;
create function public.home_take(n int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u jc.units;o jc.units;begin c:=jc.me();if c.inside is not null then perform jc.err('EVDE');end if;select * into u from jc.units where id=n for update;if u.id is null then perform jc.err('YOK');end if;if u.owner is not null or u.b='villa' then perform jc.err('SAHIPLI');end if;if jc.is_admin(c.uid) then perform jc.err('KALICI');end if;select * into o from jc.units where owner=c.uid for update;
  if o.id is not null then perform jc.lim('tasin',interval '1 minute');perform jc.bosalt(o.id,c.uid);update jc.units set owner=null where id=o.id;end if;
  update jc.units set owner=c.uid where id=n;return jc.mine(c);end$$;
create function public.home_open(n int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u jc.units;b0 jc.buildings;begin c:=jc.me();if c.look is null then perform jc.err('GORUNUM');end if;if exists(select 1 from jc.shifts where uid=c.uid) then perform jc.err('MESAIDE');end if;if not jc.may_enter(c.uid,n) then perform jc.err('KAPALI');end if;select * into u from jc.units where id=n;select * into b0 from jc.buildings where id=u.b;
 update jc.citizens set inside=n,ax=b0.x,az=b0.z,bx=b0.x,bz=b0.z,mt=now(),seen=now() where uid=c.uid returning * into c;perform jc.send('out',jsonb_build_object('pid',c.pid),'sehir');perform jc.evde('hin',jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look),n);
 if u.owner<>c.uid and not exists(select 1 from jc.notes where uid=u.owner and k='ziyaret' and d->>'kim'=jc.uname(c.uid) and at>now()-interval '30 minutes') then perform jc.note(u.owner,'ziyaret',jsonb_build_object('kim',jc.uname(c.uid)));end if;
 return jsonb_build_object('id',u.id,'b',u.b,'floor',u.floor,'no',u.no,'kind',u.kind,'w',u.w,'d',u.d,'owner',jc.uname(u.owner),'mine',u.owner=c.uid,
  'people',(select coalesce(jsonb_agg(jsonb_build_object('pid',pid,'name',jc.uname(uid),'look',look)),'[]') from jc.citizens where inside=n and uid<>c.uid and seen>now()-interval '100 seconds'));end$$;
create function public.home_step(x0 real,z0 real,k0 int default 0) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();perform jc.lim('yuru',interval '700 milliseconds');if c.inside is null then perform jc.err('UZAK');end if;if not jc.may_enter(c.uid,c.inside) then update jc.citizens set inside=null where uid=c.uid;return;end if;if x0 is null or z0 is null or k0 is null or k0 not in(0,1) or abs(x0)>11 or abs(z0)>16 then perform jc.err('KONUM');end if;perform jc.evde('hmv',jsonb_build_object('pid',c.pid,'x',x0,'z',z0,'k',k0),c.inside);end$$;
create function public.home_leave() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;n int;begin c:=jc.me();n:=c.inside;update jc.citizens set inside=null,seen=now(),mt=now() where uid=c.uid returning * into c;if n is not null then perform jc.evde('hout',jsonb_build_object('pid',c.pid),n);perform jc.send('in',jc.avatar(c),'sehir');end if;return jc.mine(c);end$$;
/* ziyaret izni: kişi ister, ev sahibi verir, reddeder veya geri alır */
create function public.home_ask(who text) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;begin c:=jc.me();if c.look is null then perform jc.err('GORUNUM');end if;u:=jc.byname(who);if u=c.uid then perform jc.err('KENDI');end if;if jc.engel(u,c.uid) or not exists(select 1 from jc.units where owner=u) then perform jc.err('KISI_YOK');end if;if exists(select 1 from jc.izin where sahip=u and uid=c.uid) then return;end if;
 perform jc.lim('ziyaret',interval '3 seconds');if (select count(*) from jc.izin where uid=c.uid and not ok)>=20 then perform jc.err('SINIR');end if;insert into jc.izin(sahip,uid) values(u,c.uid);perform jc.note(u,'evistek',jsonb_build_object('kim',jc.uname(c.uid)));end$$;
create function public.home_permit(who text,act text) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;n int;p int;begin c:=jc.me();u:=jc.byname(who);if u=c.uid then perform jc.err('KENDI');end if;select id into n from jc.units where owner=c.uid;if n is null then perform jc.err('YETKI');end if;
 if act='ver' then if jc.engel(u,c.uid) then perform jc.err('KISI_YOK');end if;insert into jc.izin as i(sahip,uid,ok) values(c.uid,u,true) on conflict(sahip,uid) do update set ok=true,at=now() where not i.ok;if found then perform jc.note(u,'evizin',jsonb_build_object('kim',jc.uname(c.uid)));end if;
 elsif act='sil' then delete from jc.izin where sahip=c.uid and uid=u;perform jc.bosalt(n,c.uid,u);
 else perform jc.err('VERI');end if;end$$;
create function public.home_guests() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return jsonb_build_object('istek',(select coalesce(jsonb_agg(jc.uname(uid) order by at),'[]') from jc.izin where sahip=c.uid and not ok),'izinli',(select coalesce(jsonb_agg(jc.uname(uid) order by at),'[]') from jc.izin where sahip=c.uid and ok));end$$;
/* arkadaşlık */
create function public.friends_get() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return jsonb_build_object('list',(select coalesce(jsonb_agg(jsonb_build_object('name',jc.uname(k.uid),'pid',k.pid,'ok',f.ok,'ben',(f.by_a=(f.a=c.uid)),'on',f.ok and k.seen>now()-interval '100 seconds','ev',(select id from jc.units u where u.owner=k.uid and f.ok and jc.may_enter(c.uid,u.id)),'istendi',exists(select 1 from jc.izin i where i.sahip=k.uid and i.uid=c.uid and not i.ok),'yeni',(select count(*) from jc.msgs m where m.a=k.uid and m.b=c.uid and not m.read and not m.gone)) order by f.ok,k.seen desc),'[]') from jc.friends f join jc.citizens k on k.uid=case when f.a=c.uid then f.b else f.a end where c.uid in(f.a,f.b)),
  'blocks',(select coalesce(jsonb_agg(jc.uname(other)),'[]') from jc.blocks where uid=c.uid));end$$;
create function public.friend_do(who text,act text) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;lo uuid;hi uuid;f jc.friends;begin c:=jc.me();u:=jc.byname(who);if u=c.uid then perform jc.err('KENDI');end if;lo:=least(u,c.uid);hi:=greatest(u,c.uid);select * into f from jc.friends where a=lo and b=hi for update;
 if act='istek' then if jc.engel(u,c.uid) then perform jc.err('KISI_YOK');end if;perform jc.lim('istek',interval '3 seconds');if f.a is null then if (select count(*) from jc.friends where not ok and by_a=(a=c.uid) and c.uid in(a,b))>=30 then perform jc.err('SINIR');end if;insert into jc.friends(a,b,by_a) values(lo,hi,lo=c.uid);perform jc.note(u,'istek',jsonb_build_object('kim',jc.uname(c.uid)));elsif not f.ok and f.by_a<>(lo=c.uid) then update jc.friends set ok=true,at=now() where a=lo and b=hi;perform jc.note(u,'kabul',jsonb_build_object('kim',jc.uname(c.uid)));end if;
 elsif act='kabul' then if f.a is null or f.ok or f.by_a=(lo=c.uid) then perform jc.err('YOK');end if;update jc.friends set ok=true,at=now() where a=lo and b=hi;perform jc.note(u,'kabul',jsonb_build_object('kim',jc.uname(c.uid)));
 elsif act='sil' then delete from jc.friends where a=lo and b=hi;
 elsif act='engelle' then delete from jc.friends where a=lo and b=hi;insert into jc.blocks values(c.uid,u) on conflict do nothing;delete from jc.izin where (sahip=c.uid and uid=u) or (sahip=u and uid=c.uid);perform jc.bosalt((select id from jc.units where owner=c.uid),c.uid,u);
 elsif act='engel_kaldir' then delete from jc.blocks where uid=c.uid and other=u;else perform jc.err('VERI');end if;end$$;
/* sohbet */
create function public.chat_send(t text,who text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;s text;i bigint;p jsonb;begin c:=jc.me();if c.muted>now() then perform jc.err('SUSTURULDU');end if;s:=btrim(regexp_replace(coalesce(t,''),'[[:cntrl:]]+',' ','g'));if char_length(s) not between 1 and 240 then perform jc.err('VERI');end if;if random()<.02 then delete from jc.msgs where at<now()-case when b is null then interval '30 days' else interval '180 days' end;delete from jc.notes where at<now()-interval '30 days';end if;perform jc.lim('yaz',interval '1500 milliseconds');
 if who is not null then u:=jc.byname(who);if not jc.arkadas(u,c.uid) or jc.engel(u,c.uid) then perform jc.err('ARKADAS');end if;end if;insert into jc.msgs(a,b,body) values(c.uid,u,s) returning id into i;p:=jsonb_build_object('id',i,'pid',c.pid,'name',jc.uname(c.uid),'body',s,'at',extract(epoch from now()));
 if u is null then perform jc.send('say',p,'sehir');else perform jc.send('dm',p,'u:'||(select pid from jc.citizens where uid=u));end if;return p;end$$;
create function public.chat_get(who text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;begin c:=jc.me();if who is not null then u:=jc.byname(who);update jc.msgs set read=true where a=u and b=c.uid and not read;end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'pid',k.pid,'name',jc.uname(m.a),'body',m.body,'at',extract(epoch from m.at)) order by m.id),'[]') from (select * from jc.msgs where not gone and ((u is null and b is null and at>now()-interval '3 days' and not exists(select 1 from jc.blocks where uid=c.uid and other=a)) or (u is not null and (a=c.uid and b=u or a=u and b=c.uid))) order by id desc limit 50) m join jc.citizens k on k.uid=m.a);end$$;
create function public.report_send(who text,why text,m bigint default null) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;s text;begin c:=jc.me();u:=jc.byname(who);if u=c.uid then perform jc.err('KENDI');end if;perform jc.lim('sikayet',interval '20 seconds');if char_length(btrim(coalesce(why,''))) not between 3 and 200 then perform jc.err('VERI');end if;if m is not null then select body into s from jc.msgs where id=m and a=u and (b is null or b=c.uid);if s is null then perform jc.err('YOK');end if;end if;insert into jc.reports(by_uid,target,msg,body,reason) values(c.uid,u,m,s,btrim(why));end$$;
/* şehir rehberi: yalnızca toplamlar ve herkese açık bilgiler */
create function public.city_guide() returns jsonb language plpgsql security definer set search_path='' as $$
begin perform jc.me();return jsonb_build_object('nufus',jc.pop(),'evli',(select count(*) from jc.units where owner is not null and b<>'villa'),'ev',(select count(*) from jc.units where b<>'villa'),
  'binalar',(select coalesce(jsonb_object_agg(b,n),'{}') from (select b,count(*) n from jc.units where owner is not null group by b) q),
  'isler',(select coalesce(jsonb_object_agg(job,n),'{}') from (select job,count(*) n from jc.citizens where job is not null group by job) q),
  'acik',(select coalesce(jsonb_agg(id order by id),'[]') from jc.places where need>0 and jc.is_open(id)),
  'kapali',(select coalesce(jsonb_agg(id),'[]') from jc.jobs where not acik),'mahalleler',(select jsonb_agg(jsonb_build_object('no',no,'need',need,'open',opened is not null,'ready',ready,'ad',name) order by no) from jc.districts));end$$;
create function public.city_people(q text default '',p int default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return (select coalesce(jsonb_agg(jsonb_build_object('pid',k.pid,'name',k.username,'look',k.look,'job',k.job,'b',u.b,'no',u.no,'ev',case when jc.may_enter(c.uid,u.id) then u.id end,'istendi',exists(select 1 from jc.izin i where i.sahip=k.uid and i.uid=c.uid and not i.ok)) order by k.username),'[]') from (select z.*,f.username from public.profiles f join jc.citizens z on z.uid=f.id where z.look is not null and not jc.engel(z.uid,c.uid) and f.username like replace(replace(lower(btrim(coalesce(q,''))),'%',''),'_','\_')||'%' order by f.username limit 30 offset 30*least(greatest(coalesce(p,0),0),1000)) k left join jc.units u on u.owner=k.uid);end$$;
/* ================= YÖNETİCİ ================= */
create function jc.adm(act text,tg text default null,nt text default null) returns uuid language plpgsql set search_path='' as $$
begin if auth.uid() is null or not jc.is_admin(auth.uid()) then perform jc.err('YETKI');end if;if act is not null then insert into jc.adminlog(uid,act,target,note) values(auth.uid(),act,tg,nt);end if;return auth.uid();end$$;
create function public.adm_home() returns jsonb language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);return jsonb_build_object('uye',(select count(*) from public.profiles),'sakin',(select count(*) from jc.citizens),'cevrimici',(select count(*) from jc.citizens where seen>now()-interval '100 seconds'),'gun',(select count(*) from jc.citizens where seen>now()-interval '1 day'),'nufus',jc.pop(),'konut',(select count(*) from jc.units where owner is not null and b<>'villa'),'konut_top',(select count(*) from jc.units where b<>'villa'),'meslekli',(select count(*) from jc.citizens where job is not null),'mesaj',(select count(*) from jc.msgs where b is null and at>now()-interval '1 day'),
 'sikayet',(select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'kim',jc.uname(r.by_uid),'hedef',jc.uname(r.target),'mesaj',r.body,'mid',r.msg,'neden',r.reason,'at',extract(epoch from r.at)) order by r.id),'[]') from (select * from jc.reports where not done order by id limit 50) r),
 'log',(select coalesce(jsonb_agg(jsonb_build_object('kim',jc.uname(l.uid),'is',l.act,'hedef',l.target,'not',l.note,'at',extract(epoch from l.at)) order by l.id desc),'[]') from (select * from jc.adminlog order by id desc limit 40) l));end$$;
create function public.adm_find(q text) returns jsonb language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);return (select coalesce(jsonb_agg(jsonb_build_object('name',p.username,'son',extract(epoch from c.seen),'yasak',case when c.banned>now() then extract(epoch from c.banned) end,'sus',case when c.muted>now() then extract(epoch from c.muted) end,'admin',jc.is_admin(c.uid),'meslek',(select name from jc.jobs where id=c.job),'izin',c.job_izin,'ev',(select b.name||case when u.b='villa' then '' else ', daire '||u.no end from jc.units u join jc.buildings b on b.id=u.b where u.owner=c.uid),'nufusta',c.look is not null) order by c.seen desc),'[]') from (select * from public.profiles where username like replace(replace(lower(btrim(coalesce(q,''))),'%',''),'_','\_')||'%' limit 200) p join jc.citizens c on c.uid=p.id);end$$;
create function public.adm_do(who text,act text,v int default null,why text default null) returns void language plpgsql security definer set search_path='' as $$
declare u uuid;p int;begin perform jc.adm(null);u:=jc.byname(who);if char_length(btrim(coalesce(why,'')))<3 then perform jc.err('NEDEN');end if;if act in('uzaklastir','sustur') and jc.is_admin(u) then perform jc.err('YETKI');end if;select pid into p from jc.citizens where uid=u;
 if act='uzaklastir' then if v is null or v not between 0 and 8760 then perform jc.err('VERI');end if;update jc.citizens set banned=now()+make_interval(hours=>v),inside=null,seen=now()-interval '2 minutes' where uid=u;if v>0 then perform jc.send('kick',jsonb_build_object('why',why),'u:'||p);perform jc.send('out',jsonb_build_object('pid',p),'sehir');end if;
 elsif act='sustur' then if v is null or v not between 0 and 8760 then perform jc.err('VERI');end if;update jc.citizens set muted=now()+make_interval(hours=>v) where uid=u;
  elsif act='meslek' then if v is distinct from 0 and v is distinct from 1 then perform jc.err('VERI');end if;update jc.citizens set job_izin=(v=1) where uid=u;if v=1 then perform jc.note(u,'izin','{}');end if;
  else perform jc.err('VERI');end if;perform jc.adm(act||coalesce(' '||v,''),who,why);end$$;
create function public.adm_msg(m bigint,r bigint default null) returns void language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);if m is not null then update jc.msgs set gone=true where id=m;perform jc.send('del',jsonb_build_object('id',m),'sehir');perform jc.adm('mesaj sil',m::text);end if;if r is not null then update jc.reports set done=true where id=r;perform jc.adm('şikâyet kapat',r::text);end if;end$$;
/* şehir yönetimi: meslekler, iş yerleri, mahalle adları. Nüfus eşikleri ve mahallenin hazır oluşu buradan değiştirilemez */
create function public.adm_city() returns jsonb language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);return jsonb_build_object('nufus',jc.pop(),'degisim',(select v='acik' from jc.ayar where k='meslek_degisim'),
 'meslekler',(select jsonb_agg(jsonb_build_object('id',j.id,'ad',j.name,'yer',p.name,'acik',j.acik,'n',(select count(*) from jc.citizens where job=j.id)) order by j.name) from jc.jobs j join jc.places p on p.id=j.place),
 'yerler',(select jsonb_agg(jsonb_build_object('id',p.id,'ad',p.name,'need',p.need,'acildi',p.opened is not null or p.need=0,'kapali',p.kapali,'n',(select count(*) from jc.citizens c join jc.jobs j on j.id=c.job where j.place=p.id)) order by p.need,p.name) from jc.places p where exists(select 1 from jc.jobs j where j.place=p.id)),
 'mahalleler',(select jsonb_agg(jsonb_build_object('no',no,'need',need,'open',opened is not null,'ready',ready,'ad',name) order by no) from jc.districts));end$$;
create function public.adm_set(k0 text,id0 text,v0 text) returns void language plpgsql security definer set search_path='' as $$
declare t text:=btrim(coalesce(v0,''));begin perform jc.adm(null);
 if k0='degisim' and t in('acik','kapali') then update jc.ayar set v=t where k='meslek_degisim';
 elsif k0='meslek' and t in('acik','kapali') then update jc.jobs set acik=(t='acik') where id=id0;
 elsif k0='isyeri' and t in('acik','kapali') then update jc.places set kapali=(t='kapali') where id=id0 and need>0 and opened is not null;   -- mevcut dükkânlar kapatılamaz, açılmamış yer elle açılamaz
 elsif k0='mahalle' and char_length(t) between 3 and 40 then update jc.districts set name=t where no=case when id0~'^[1-9]$' then id0::int end;
 else perform jc.err('VERI');end if;if not found then perform jc.err('YOK');end if;perform jc.adm(k0||' '||t,id0);end$$;
create function public.adm_say(t text) returns void language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);if char_length(btrim(coalesce(t,''))) not between 3 and 240 then perform jc.err('VERI');end if;perform jc.send('duyuru',jsonb_build_object('body',btrim(t)),'sehir');perform jc.adm('duyuru',null,btrim(t));end$$;

/* ---------- izinler: yalnızca giriş yapmış kullanıcı, yalnızca public işlevler ---------- */
do $$declare f record;begin for f in select p.oid::regprocedure s,n.nspname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='jc' or (n.nspname='public' and p.proname~'^(profile|city|notes|look|place|job|home|friends?|chat|report|adm)_') loop execute 'revoke all on function '||f.s||' from public,anon,authenticated';if f.nspname='public' then execute 'grant execute on function '||f.s||' to authenticated';end if;end loop;end$$;
grant usage on schema jc to authenticated;grant execute on function jc.can_listen(text) to authenticated;
create policy "Şehir yayınlarını dinler" on realtime.messages for select to authenticated using (extension='broadcast' and (select jc.can_listen(realtime.topic())));
-- kullanıcıların kanala doğrudan yayın yapmasına izin veren kural bilerek yok: yayını yalnızca sunucu yapar
insert into jc.places(id,name,x,z,r,need) values
 ('firin','Defne Fırını',-21.7,-8.2,7,0),
 ('kitapkahve','Kitap ve Kahve',-16,-8.2,7,0),
 ('market','Jose Market',-10.4,-8.2,7,0),
 ('eczane','Mavi Eczane',-4.7,-8.2,7,0),
 ('cicek','Çiçek Evi',4.1,-8.2,7,0),
 ('lokanta','Nar Lokantası',9.8,-8.2,7,0),
 ('berber','Berber Can',15.4,-8.2,7,0),
 ('optik','Işık Optik',21,-8.2,7,0),
 ('otel','Liman Otel',57.6,-10,7,0),
 ('kafe','Sahil Kafe',13.4,21.2,7,0),
 ('pastane','Deniz Pastanesi',47.3,8.2,7,0),
 ('dondurma','Ada Dondurma',55.2,8.2,7,0),
 ('bisiklet','Bisiklet Dükkânı',63.1,8.2,7,0),
 ('bakkal','Zeytin Bakkal',71,8.2,7,0),
 ('terzi','Terzi Hanım',78.9,8.2,7,0),
 ('cicek2','Çiçek Evi Çarşı',86.8,8.2,7,0),
 ('kutuphane','Jose City Kütüphanesi',-2.4,30,7,0),
 ('meydan','Meydan',-1,37,15,0),
 ('park','Çınar Parkı',-57,33,22,0),
 ('sahil','Sahil',8,78,28,0),
 ('iskele','İskele',-30,106,14,0),
 ('avlu','Yeşil avlu',0,-30.6,15,0),
 ('klinik','Jose City Kliniği',60.5,-10,7,3),
 ('kurs','Kule Kurs Merkezi',61.5,-10,7,3),
 ('yazilim','Kule Yazılım Ofisi',62.5,-10,7,3),
 ('mimarlik','Kule Mimarlık Bürosu',63.5,-10,7,3),
 ('gazete','Jose City Gazetesi',64.5,-10,7,3);
insert into jc.districts(no,need) values (1,25),(2,75),(3,150),(4,300);
-- yonetici_eposta kurulumdan sonra SQL düzenleyiciden bir kez yazılır; depoya konmaz
insert into jc.ayar values ('meslek_degisim','kapali'),('yonetici_eposta','');
insert into jc.offers(id,place,name) values
 ('simit','firin','Simit ve çay al'),('kahve','kitapkahve','Kahve iç'),('sayfa','kitapkahve','Kitap oku'),('alisveris','market','Rafları gez'),('sohbetb','bakkal','Bakkalla sohbet et'),('selam','eczane','Eczacıya selam ver'),('buket','cicek','Çiçekleri kokla'),('buket2','cicek2','Saksı çiçeği seç'),('masa','lokanta','Sofraya otur'),('dene','optik','Gözlük dene'),('lobi','otel','Lobide otur'),('cay','kafe','Çay iç'),('manzara','kafe','Denizi izle'),('pasta','pastane','Pasta ye'),('kulah','dondurma','Dondurma ye'),('tur','bisiklet','Bisikletlere bak'),('ders','kutuphane','Ders çalış'),('oku','kutuphane','Kitap oku'),('seyir','meydan','Fıskiyeyi seyret'),('selamver','meydan','Meydana selam ver'),('yuruyus','park','Parkta gez'),('piknik','park','Piknik yap'),('deniz','sahil','Denizi izle'),('balik','iskele','Balık tut'),('sohbet','avlu','Avluda otur');
insert into jc.jobs(id,name,place) values
 ('garson','Garson','kafe'),
 ('tezgahtar','Tezgâhtar','market'),
 ('firinci','Fırıncı','firin'),
 ('barista','Barista','kitapkahve'),
 ('cicekci','Çiçekçi','cicek'),
 ('asci','Aşçı','lokanta'),
 ('bisikletci','Bisiklet tamircisi','bisiklet'),
 ('kuafor','Kuaför','berber'),
 ('terzi','Terzi','terzi'),
 ('kutuphaneci','Kütüphaneci','kutuphane'),
 ('resepsiyon','Resepsiyonist','otel'),
 ('eczaci','Eczacı','eczane'),
 ('bakkal','Bakkal','bakkal'),
 ('pastaci','Pastacı','pastane'),
 ('dondurmaci','Dondurmacı','dondurma'),
 ('gozlukcu','Gözlükçü','optik'),
 ('doktor','Doktor','klinik'),
 ('ogretmen','Öğretmen','kurs'),
 ('yazilimci','Yazılımcı','yazilim'),
 ('mimar','Mimar','mimarlik'),
 ('gazeteci','Gazeteci','gazete');
insert into jc.katalog(k,id,tier,name) values
 ('cins','kadin','normal','Kadın'),('cins','erkek','normal','Erkek'),
 ('ten','#f0c6a6','normal','Açık'),('ten','#f6d9c4','normal','Porselen'),('ten','#e7b593','normal','Buğday'),('ten','#dba27c','normal','Bal'),('ten','#d39a75','normal','Kum'),('ten','#b47a55','normal','Karamel'),('ten','#9c6442','normal','Tarçın'),('ten','#8c5a3c','normal','Kestane'),('ten','#6b412a','normal','Kahve'),('ten','#4c2d1e','normal','Abanoz'),
 ('sac','kel','normal','Saçsız'),('sac','sifir','normal','Çok kısa'),('sac','kisa','normal','Kısa kesim'),('sac','yan','normal','Yandan ayrık'),('sac','kabarik','normal','Geriye taranmış'),('sac','daginik','normal','Dağınık'),('sac','kivircik_kisa','normal','Kısa kıvırcık'),('sac','afro','normal','Afro'),('sac','pixie','normal','Pixie'),('sac','bob','normal','Küt'),('sac','bob_kahkul','normal','Kâküllü küt'),('sac','orta','normal','Omuz hizası dalgalı'),('sac','uzun','normal','Uzun düz'),('sac','uzun_kahkul','normal','Uzun kâküllü'),('sac','dalgali','normal','Uzun dalgalı'),('sac','kivircik','normal','Uzun kıvırcık'),('sac','at','normal','At kuyruğu'),('sac','topuz','normal','Topuz'),('sac','orgu','normal','İki örgü'),
 ('sacr','#0e0d0d','normal','Simsiyah'),('sacr','#1b1512','normal','Siyah'),('sacr','#3a2618','normal','Koyu kahve'),('sacr','#5c3d22','normal','Kahve'),('sacr','#8a6a3f','normal','Kumral'),('sacr','#b98a4a','normal','Bal'),('sacr','#dcb878','normal','Sarı'),('sacr','#efe0b8','normal','Platin'),('sacr','#8f3f1f','normal','Bakır'),('sacr','#b3401f','normal','Kızıl'),('sacr','#5c1f2a','normal','Şarap'),('sacr','#77726c','normal','Kır'),('sacr','#c9c6c0','normal','Gümüş'),('sacr','#2f5f8f','normal','Mavi'),('sacr','#c25f93','normal','Pembe'),('sacr','#5d4a8c','normal','Mor'),
 ('yuz','oval','normal','Oval'),('yuz','yuvarlak','normal','Yuvarlak'),('yuz','kare','normal','Kare'),('yuz','kalp','normal','Kalp'),('yuz','uzun','normal','Uzun'),('yuz','elmas','normal','Elmas'),
 ('goz','badem','normal','Badem'),('goz','yuvarlak','normal','Yuvarlak'),('goz','cekik','normal','Çekik'),('goz','dusuk','normal','Düşük'),('goz','kisik','normal','Kısık'),('goz','iri','normal','İri'),('goz','kirpikli','normal','Kirpikli'),('goz','eyeliner','normal','Kalemli'),
 ('gozr','#4a2c18','normal','Kahve'),('gozr','#24160e','normal','Koyu kahve'),('gozr','#8a5a22','normal','Ela'),('gozr','#5f7a3a','normal','Yeşil'),('gozr','#3f8a7a','normal','Deniz yeşili'),('gozr','#3f78b0','normal','Mavi'),('gozr','#7fa8c4','normal','Açık mavi'),('gozr','#7a8288','normal','Gri'),
 ('kas','duz','normal','Düz'),('kas','kavisli','normal','Kavisli'),('kas','ince','normal','İnce'),('kas','kalin','normal','Kalın'),('kas','kalkik','normal','Kalkık'),('kas','yumusak','normal','Yumuşak'),('kas','daginik','normal','Doğal'),
 ('burun','kucuk','normal','Küçük'),('burun','duz','normal','Düz'),('burun','kalkik','normal','Kalkık'),('burun','kemerli','normal','Kemerli'),('burun','genis','normal','Geniş'),('burun','uzun','normal','Uzun'),
 ('kulak','normal','normal','Normal'),('kulak','kucuk','normal','Küçük'),('kulak','buyuk','normal','Büyük'),('kulak','kepce','normal','Kepçe'),('kulak','sivri','normal','Sivri'),
 ('dudak','dogal','normal','Doğal'),('dudak','gulen','normal','Gülümseyen'),('dudak','ince','normal','İnce'),('dudak','dolgun','normal','Dolgun'),('dudak','kalp','normal','Kalp'),('dudak','genis','normal','Geniş'),('dudak','gul','normal','Gül ruj'),('dudak','kirmizi','normal','Kırmızı ruj'),
 ('gozluk','yok','normal','Yok'),('gozluk','yuvarlak','normal','Yuvarlak'),('gozluk','kare','normal','Kare'),('gozluk','kemik','normal','Kemik çerçeve'),('gozluk','metal','normal','İnce metal'),('gozluk','kedi','normal','Kedi gözü'),('gozluk','gunes','normal','Güneş gözlüğü'),('gozluk','damla','premium','Pilot'),('gozluk','altin','efsanevi','Altın çerçeve'),
 ('yaks','yok','normal','Yok'),('yaks','cil','normal','Çil'),('yaks','ben','normal','Ben'),('yaks','halka','normal','Halka küpe'),('yaks','inci','normal','İnci küpe'),('yaks','hizma','normal','Hızma'),('yaks','biyik','normal','Bıyık'),('yaks','kirli','normal','Kirli sakal'),('yaks','kisasakal','normal','Kısa sakal'),('yaks','sakal','normal','Dolgun sakal'),
 ('ust','tisort','normal','Bisiklet yaka tişört'),('ust','vyaka','normal','V yaka tişört'),('ust','cizgili','normal','Çizgili uzun kollu'),('ust','atlet','normal','Spor atlet'),('ust','gomlek','normal','Oxford gömlek'),('ust','kazak','normal','Balıkçı yaka kazak'),('ust','kapsonlu','normal','Kapüşonlu'),('ust','esofman','normal','Eşofman üstü'),('ust','ekose','premium','Ekose gömlek'),('ust','kot','premium','Kot ceket'),('ust','blazer','premium','Blazer ceket'),('ust','deri','premium','Deri ceket'),('ust','kolej','premium','Kolej ceketi'),('ust','bluz','premium','Saten bluz'),('ust','kaban','premium','Kruvaze kaban'),('ust','smokin','efsanevi','Kadife smokin'),('ust','kaftan','efsanevi','Sırma işlemeli kaftan'),('ust','yildiz','efsanevi','Yıldız montu'),
 ('ustr','#f4f4f2','normal','Beyaz'),('ustr','#e8e3d8','normal','Krem'),('ustr','#c9b08a','normal','Kum'),('ustr','#8a5a3a','normal','Taba'),('ustr','#4a2f22','normal','Kahve'),('ustr','#1f2326','normal','Siyah'),('ustr','#6d757c','normal','Gri'),('ustr','#8a9bb0','normal','Buz mavisi'),('ustr','#2f4a6b','normal','Lacivert'),('ustr','#2f6fb0','normal','Mavi'),('ustr','#2b8f8f','normal','Turkuaz'),('ustr','#4f7a5f','normal','Yeşil'),('ustr','#6b6b3a','normal','Haki'),('ustr','#d9a441','normal','Hardal'),('ustr','#e07b4a','normal','Turuncu'),('ustr','#b8463a','normal','Kırmızı'),('ustr','#7a2338','normal','Bordo'),('ustr','#c98a9b','normal','Pudra'),('ustr','#d65a8a','normal','Pembe'),('ustr','#6b5a86','normal','Mor'),
 ('alt','kot','normal','Kot pantolon'),('alt','chino','normal','Chino'),('alt','kumas','normal','Kumaş pantolon'),('alt','esofman','normal','Eşofman altı'),('alt','kargo','normal','Kargo pantolon'),('alt','sort','normal','Şort'),('alt','e_pileli','normal','Pileli etek'),('alt','e_kalem','normal','Kalem etek'),('alt','e_uzun','normal','Uzun etek'),('alt','e_kot','normal','Kot etek'),('alt','ispanyol','premium','İspanyol paça'),('alt','deri','premium','Deri pantolon'),('alt','ekose','premium','Ekose pantolon'),('alt','e_ekose','premium','Ekose etek'),('alt','e_tul','premium','Tül etek'),('alt','sirma','efsanevi','Sırma şeritli pantolon'),('alt','yildiz','efsanevi','Yıldız pantolon'),('alt','e_isilti','efsanevi','Işıltılı etek'),
 ('altr','#f4f4f2','normal','Beyaz'),('altr','#e8e3d8','normal','Krem'),('altr','#c9b08a','normal','Kum'),('altr','#8a5a3a','normal','Taba'),('altr','#4a2f22','normal','Kahve'),('altr','#1f2326','normal','Siyah'),('altr','#6d757c','normal','Gri'),('altr','#8a9bb0','normal','Buz mavisi'),('altr','#2f4a6b','normal','Lacivert'),('altr','#2f6fb0','normal','Mavi'),('altr','#2b8f8f','normal','Turkuaz'),('altr','#4f7a5f','normal','Yeşil'),('altr','#6b6b3a','normal','Haki'),('altr','#d9a441','normal','Hardal'),('altr','#e07b4a','normal','Turuncu'),('altr','#b8463a','normal','Kırmızı'),('altr','#7a2338','normal','Bordo'),('altr','#c98a9b','normal','Pudra'),('altr','#d65a8a','normal','Pembe'),('altr','#6b5a86','normal','Mor'),
 ('elbise','yok','normal','Yok'),('elbise','yazlik','normal','Çiçekli yazlık'),('elbise','triko','normal','Triko elbise'),('elbise','gomlek','normal','Gömlek elbise'),('elbise','puantiye','premium','Puantiyeli elbise'),('elbise','kokteyl','premium','Kokteyl elbisesi'),('elbise','kadife','premium','Uzun kadife elbise'),('elbise','gece','efsanevi','Yıldızlı gece elbisesi'),('elbise','altin','efsanevi','Altın sarayı elbisesi'),('elbise','baskan','yonetici','Şehir Başkanı takımı'),
 ('elbiser','#f4f4f2','normal','Beyaz'),('elbiser','#e8e3d8','normal','Krem'),('elbiser','#c9b08a','normal','Kum'),('elbiser','#8a5a3a','normal','Taba'),('elbiser','#4a2f22','normal','Kahve'),('elbiser','#1f2326','normal','Siyah'),('elbiser','#6d757c','normal','Gri'),('elbiser','#8a9bb0','normal','Buz mavisi'),('elbiser','#2f4a6b','normal','Lacivert'),('elbiser','#2f6fb0','normal','Mavi'),('elbiser','#2b8f8f','normal','Turkuaz'),('elbiser','#4f7a5f','normal','Yeşil'),('elbiser','#6b6b3a','normal','Haki'),('elbiser','#d9a441','normal','Hardal'),('elbiser','#e07b4a','normal','Turuncu'),('elbiser','#b8463a','normal','Kırmızı'),('elbiser','#7a2338','normal','Bordo'),('elbiser','#c98a9b','normal','Pudra'),('elbiser','#d65a8a','normal','Pembe'),('elbiser','#6b5a86','normal','Mor'),
 ('ayak','spor','normal','Spor ayakkabı'),('ayak','bez','normal','Bez ayakkabı'),('ayak','loafer','normal','Loafer'),('ayak','babet','normal','Babet'),('ayak','sandalet','normal','Sandalet'),('ayak','bot','normal','Bağcıklı bot'),('ayak','chelsea','premium','Chelsea bot'),('ayak','topuklu','premium','Topuklu ayakkabı'),('ayak','oxford','premium','Oxford ayakkabı'),('ayak','cizme','premium','Uzun çizme'),('ayak','altin','efsanevi','Altın spor ayakkabı'),('ayak','kristal','efsanevi','Kristal topuklu'),
 ('ayakr','#f4f4f2','normal','Beyaz'),('ayakr','#e8e3d8','normal','Krem'),('ayakr','#c9b08a','normal','Kum'),('ayakr','#8a5a3a','normal','Taba'),('ayakr','#4a2f22','normal','Kahve'),('ayakr','#1f2326','normal','Siyah'),('ayakr','#6d757c','normal','Gri'),('ayakr','#8a9bb0','normal','Buz mavisi'),('ayakr','#2f4a6b','normal','Lacivert'),('ayakr','#2f6fb0','normal','Mavi'),('ayakr','#2b8f8f','normal','Turkuaz'),('ayakr','#4f7a5f','normal','Yeşil'),('ayakr','#6b6b3a','normal','Haki'),('ayakr','#d9a441','normal','Hardal'),('ayakr','#e07b4a','normal','Turuncu'),('ayakr','#b8463a','normal','Kırmızı'),('ayakr','#7a2338','normal','Bordo'),('ayakr','#c98a9b','normal','Pudra'),('ayakr','#d65a8a','normal','Pembe'),('ayakr','#6b5a86','normal','Mor'),
 ('sapka','yok','normal','Yok'),('sapka','kep','normal','Kep'),('sapka','bere','normal','Bere'),('sapka','hasir','normal','Hasır şapka'),('sapka','basortu','normal','Başörtüsü'),('sapka','kasket','premium','Kasket'),('sapka','fotr','premium','Fötr şapka'),('sapka','ipek','premium','İpek başörtüsü'),('sapka','defne','efsanevi','Altın defne tacı'),
 ('sapkar','#f4f4f2','normal','Beyaz'),('sapkar','#e8e3d8','normal','Krem'),('sapkar','#c9b08a','normal','Kum'),('sapkar','#8a5a3a','normal','Taba'),('sapkar','#4a2f22','normal','Kahve'),('sapkar','#1f2326','normal','Siyah'),('sapkar','#6d757c','normal','Gri'),('sapkar','#8a9bb0','normal','Buz mavisi'),('sapkar','#2f4a6b','normal','Lacivert'),('sapkar','#2f6fb0','normal','Mavi'),('sapkar','#2b8f8f','normal','Turkuaz'),('sapkar','#4f7a5f','normal','Yeşil'),('sapkar','#6b6b3a','normal','Haki'),('sapkar','#d9a441','normal','Hardal'),('sapkar','#e07b4a','normal','Turuncu'),('sapkar','#b8463a','normal','Kırmızı'),('sapkar','#7a2338','normal','Bordo'),('sapkar','#c98a9b','normal','Pudra'),('sapkar','#d65a8a','normal','Pembe'),('sapkar','#6b5a86','normal','Mor'),
 ('aks','yok','normal','Yok'),('aks','kolye','normal','Kolye'),('aks','atki','normal','Atkı'),('aks','canta','normal','Sırt çantası'),('aks','saat','normal','Kol saati'),('aks','kravat','normal','Kravat'),('aks','papyon','normal','Papyon'),('aks','kulaklik','premium','Kulaklık'),('aks','omuz','premium','Omuz çantası'),('aks','fular','premium','İpek fular'),('aks','zincir','efsanevi','Altın zincir');
insert into jc.buildings(id,name,x,z) values
 ('jose','Jose Apartmanı',-13.2,-24.6),
 ('tugla','Tuğla Apartmanı',12.6,-24.6),
 ('avlu','Avlu Evleri',0,-51.8),
 ('beyaz','Beyaz Apartman',81.8,-9.4),
 ('yelken','Yelken Apartmanı',55.4,51),
 ('marti','Martı Apartmanı',80.6,51),
 ('kule','Liman Kulesi Daireleri',62.5,-10),
 ('villa','Sahil Villası',24,81.5);
insert into jc.units(b,floor,no,kind,w,d) values
 ('jose',1,1,'studyo',6,5),('jose',1,2,'studyo',6,5),('jose',1,3,'studyo',6,5),('jose',1,4,'bir',8,6),('jose',1,5,'bir',8,6),('jose',1,6,'iki',10,7),('jose',2,7,'studyo',6,5),('jose',2,8,'studyo',6,5),('jose',2,9,'studyo',6,5),('jose',2,10,'bir',8,6),('jose',2,11,'bir',8,6),('jose',2,12,'iki',10,7),('jose',3,13,'studyo',6,5),('jose',3,14,'studyo',6,5),('jose',3,15,'studyo',6,5),('jose',3,16,'bir',8,6),('jose',3,17,'bir',8,6),('jose',3,18,'iki',10,7),('jose',4,19,'studyo',6,5),('jose',4,20,'studyo',6,5),('jose',4,21,'studyo',6,5),('jose',4,22,'bir',8,6),('jose',4,23,'bir',8,6),('jose',4,24,'iki',10,7),('jose',5,25,'studyo',6,5),('jose',5,26,'studyo',6,5),('jose',5,27,'studyo',6,5),('jose',5,28,'bir',8,6),('jose',5,29,'bir',8,6),('jose',5,30,'iki',10,7),('tugla',1,1,'studyo',6,5),('tugla',1,2,'studyo',6,5),('tugla',1,3,'studyo',6,5),('tugla',1,4,'bir',8,6),('tugla',1,5,'bir',8,6),('tugla',1,6,'iki',10,7),('tugla',2,7,'studyo',6,5),('tugla',2,8,'studyo',6,5),('tugla',2,9,'studyo',6,5),('tugla',2,10,'bir',8,6),('tugla',2,11,'bir',8,6),('tugla',2,12,'iki',10,7),('tugla',3,13,'studyo',6,5),('tugla',3,14,'studyo',6,5),('tugla',3,15,'studyo',6,5),('tugla',3,16,'bir',8,6),('tugla',3,17,'bir',8,6),('tugla',3,18,'iki',10,7),('tugla',4,19,'studyo',6,5),('tugla',4,20,'studyo',6,5),('tugla',4,21,'studyo',6,5),('tugla',4,22,'bir',8,6),('tugla',4,23,'bir',8,6),('tugla',4,24,'iki',10,7),('avlu',1,1,'studyo',6,5),('avlu',1,2,'studyo',6,5),('avlu',1,3,'studyo',6,5),('avlu',1,4,'bir',8,6),('avlu',1,5,'bir',8,6),('avlu',1,6,'iki',10,7),('avlu',2,7,'studyo',6,5),('avlu',2,8,'studyo',6,5),('avlu',2,9,'studyo',6,5),('avlu',2,10,'bir',8,6),('avlu',2,11,'bir',8,6),('avlu',2,12,'iki',10,7),('avlu',3,13,'studyo',6,5),('avlu',3,14,'studyo',6,5),('avlu',3,15,'studyo',6,5),('avlu',3,16,'bir',8,6),('avlu',3,17,'bir',8,6),('avlu',3,18,'iki',10,7),('beyaz',1,1,'studyo',6,5),('beyaz',1,2,'studyo',6,5),('beyaz',1,3,'studyo',6,5),('beyaz',1,4,'bir',8,6),('beyaz',1,5,'bir',8,6),('beyaz',1,6,'iki',10,7),('beyaz',2,7,'studyo',6,5),('beyaz',2,8,'studyo',6,5),('beyaz',2,9,'studyo',6,5),('beyaz',2,10,'bir',8,6),('beyaz',2,11,'bir',8,6),('beyaz',2,12,'iki',10,7),('beyaz',3,13,'studyo',6,5),('beyaz',3,14,'studyo',6,5),('beyaz',3,15,'studyo',6,5),('beyaz',3,16,'bir',8,6),('beyaz',3,17,'bir',8,6),('beyaz',3,18,'iki',10,7),('beyaz',4,19,'studyo',6,5),('beyaz',4,20,'studyo',6,5),('beyaz',4,21,'studyo',6,5),('beyaz',4,22,'bir',8,6),('beyaz',4,23,'bir',8,6),('beyaz',4,24,'iki',10,7),('beyaz',5,25,'studyo',6,5),('beyaz',5,26,'studyo',6,5),('beyaz',5,27,'studyo',6,5),('beyaz',5,28,'bir',8,6),('beyaz',5,29,'bir',8,6),('beyaz',5,30,'iki',10,7),('beyaz',6,31,'studyo',6,5),('beyaz',6,32,'studyo',6,5),('beyaz',6,33,'studyo',6,5),('beyaz',6,34,'bir',8,6),('beyaz',6,35,'bir',8,6),('beyaz',6,36,'iki',10,7),('beyaz',7,37,'studyo',6,5),('beyaz',7,38,'studyo',6,5),('beyaz',7,39,'studyo',6,5),('beyaz',7,40,'bir',8,6),('beyaz',7,41,'bir',8,6),('beyaz',7,42,'iki',10,7),('yelken',1,1,'studyo',6,5),('yelken',1,2,'studyo',6,5),('yelken',1,3,'studyo',6,5),('yelken',1,4,'bir',8,6),('yelken',1,5,'bir',8,6),('yelken',1,6,'iki',10,7),('yelken',2,7,'studyo',6,5),('yelken',2,8,'studyo',6,5),('yelken',2,9,'studyo',6,5),('yelken',2,10,'bir',8,6),('yelken',2,11,'bir',8,6),('yelken',2,12,'iki',10,7),('yelken',3,13,'studyo',6,5),('yelken',3,14,'studyo',6,5),('yelken',3,15,'studyo',6,5),('yelken',3,16,'bir',8,6),('yelken',3,17,'bir',8,6),('yelken',3,18,'iki',10,7),('yelken',4,19,'studyo',6,5),('yelken',4,20,'studyo',6,5),('yelken',4,21,'studyo',6,5),('yelken',4,22,'bir',8,6),('yelken',4,23,'bir',8,6),('yelken',4,24,'iki',10,7),('marti',1,1,'studyo',6,5),('marti',1,2,'studyo',6,5),('marti',1,3,'studyo',6,5),('marti',1,4,'bir',8,6),('marti',1,5,'bir',8,6),('marti',1,6,'iki',10,7),('marti',2,7,'studyo',6,5),('marti',2,8,'studyo',6,5),('marti',2,9,'studyo',6,5),('marti',2,10,'bir',8,6),('marti',2,11,'bir',8,6),('marti',2,12,'iki',10,7),('marti',3,13,'studyo',6,5),('marti',3,14,'studyo',6,5),('marti',3,15,'studyo',6,5),('marti',3,16,'bir',8,6),('marti',3,17,'bir',8,6),('marti',3,18,'iki',10,7),('marti',4,19,'studyo',6,5),('marti',4,20,'studyo',6,5),('marti',4,21,'studyo',6,5),('marti',4,22,'bir',8,6),('marti',4,23,'bir',8,6),('marti',4,24,'iki',10,7),('marti',5,25,'studyo',6,5),('marti',5,26,'studyo',6,5),('marti',5,27,'studyo',6,5),('marti',5,28,'bir',8,6),('marti',5,29,'bir',8,6),('marti',5,30,'iki',10,7),('kule',1,1,'bir',8,6),('kule',1,2,'iki',10,7),('kule',1,3,'bir',8,6),('kule',1,4,'iki',10,7),('kule',2,5,'bir',8,6),('kule',2,6,'iki',10,7),('kule',2,7,'bir',8,6),('kule',2,8,'iki',10,7),('kule',3,9,'bir',8,6),('kule',3,10,'iki',10,7),('kule',3,11,'bir',8,6),('kule',3,12,'iki',10,7),('kule',4,13,'bir',8,6),('kule',4,14,'iki',10,7),('kule',4,15,'bir',8,6),('kule',4,16,'iki',10,7),('kule',5,17,'bir',8,6),('kule',5,18,'iki',10,7),('kule',5,19,'bir',8,6),('kule',5,20,'iki',10,7),('kule',6,21,'bir',8,6),('kule',6,22,'iki',10,7),('kule',6,23,'bir',8,6),('kule',6,24,'iki',10,7),('kule',7,25,'bir',8,6),('kule',7,26,'iki',10,7),('kule',7,27,'bir',8,6),('kule',7,28,'iki',10,7),('kule',8,29,'bir',8,6),('kule',8,30,'iki',10,7),('kule',8,31,'bir',8,6),('kule',8,32,'iki',10,7),('kule',9,33,'bir',8,6),('kule',9,34,'iki',10,7),('kule',9,35,'bir',8,6),('kule',9,36,'iki',10,7),('kule',10,37,'bir',8,6),('kule',10,38,'iki',10,7),('kule',10,39,'bir',8,6),('kule',10,40,'iki',10,7),('kule',11,41,'bir',8,6),('kule',11,42,'iki',10,7),('kule',11,43,'bir',8,6),('kule',11,44,'iki',10,7),('villa',1,1,'villa',15,9);
commit;
