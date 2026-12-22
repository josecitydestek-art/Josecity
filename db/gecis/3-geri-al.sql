-- JOSE CITY: yalnızca geçişten vazgeçilirse çalıştırılır. Eski sürümü kurar ve jc_yedek içindeki verileri geri yükler. Tek işlemdir.
-- Geçişten sonra şehirde oluşan yeni kayıtlar (yeni mesajlar, evler) geri gelmez; kullanıcı hesapları ve profiller korunur.
begin;
do $$begin if not exists(select 1 from pg_namespace where nspname='jc_yedek') then raise exception 'YEDEK YOK: işlem durduruldu';end if;end$$;
drop policy "Şehir yayınlarını dinler" on realtime.messages;drop trigger ad_kilit on public.profiles;
do $$declare f record;begin for f in select p.oid::regprocedure s from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname~'^(profile|city|notes|look|place|job|home|friends?|chat|report|adm)_' loop execute 'drop function '||f.s;end loop;end$$;
drop schema jc cascade;
-- JOSE CITY – yaşam sistemi. profiles tablosuna dokunmaz; tamamı tek işlemde kurulur, hata olursa hiçbiri kalmaz.

create schema jc;                          -- API'ye kapalı: tablolara site üzerinden doğrudan erişilemez
revoke all on schema jc from public;

create table jc.citizens(
  uid uuid primary key references public.profiles(id) on delete cascade, pid int generated always as identity unique,
  look jsonb, money int not null default 750 check(money>=0), bilgi int not null default 0 check(bilgi between 0 and 100),
  tok real not null default 80, enerji real not null default 80, keyif real not null default 70, nat timestamptz not null default now(),
  ax real not null default 0, az real not null default 34, bx real not null default 0, bz real not null default 34, mt timestamptz not null default now(),
  inside int, seen timestamptz not null default now(), since timestamptz not null default now(), banned timestamptz, muted timestamptz, studyo boolean not null default false);
create index on jc.citizens(seen);
create table jc.ledger(id bigint generated always as identity primary key, uid uuid not null references jc.citizens on delete cascade, amt int not null, note text not null, at timestamptz not null default now());
create index on jc.ledger(uid,id desc);
create table jc.rate(uid uuid, k text, at timestamptz not null, primary key(uid,k));
create table jc.places(id text primary key, name text not null, x real not null, z real not null, r real not null);
create table jc.buildings(id text primary key, name text not null, x real not null, z real not null);
create table jc.offers(id text primary key, place text not null references jc.places, name text not null, price int not null, tok real not null, enerji real not null, keyif real not null, bilgi int not null);
create table jc.jobs(id text primary key, name text not null, place text not null references jc.places, wage int not null, need int not null);
create table jc.shifts(uid uuid primary key references jc.citizens on delete cascade, job text not null references jc.jobs, t0 timestamptz not null default now(), t1 timestamptz not null, pay int not null);
create table jc.biz(id text primary key references jc.places, name text not null, price int not null, rate real not null, cost int not null, owner uuid references jc.citizens on delete set null, stock int not null default 0 check(stock between 0 and 400), cash int not null default 0 check(cash>=0), tarife text not null default 'normal', rem real not null default 0, sold int not null default 0, last timestamptz not null default now());
create index on jc.biz(owner);
create table jc.units(id int generated always as identity primary key, b text not null references jc.buildings, floor int not null, no int not null, kind text not null, price int not null, w real not null, d real not null, owner uuid unique references jc.citizens on delete set null, paid int not null default 0, access text not null default 'arkadas' check(access in('herkes','arkadas','kapali')), duvar text not null default '#efe9dd', zemin text not null default '#b98d5f', unique(b,no));
create table jc.furniture(kind text primary key, name text not null, price int not null, w real not null, d real not null);
create table jc.items(id bigint generated always as identity primary key, uid uuid not null references jc.citizens on delete cascade, kind text not null references jc.furniture, put boolean not null default false, x real not null default 0, z real not null default 0, r real not null default 0);
create index on jc.items(uid);
create table jc.friends(a uuid references jc.citizens on delete cascade, b uuid references jc.citizens on delete cascade, by_a boolean not null, ok boolean not null default false, at timestamptz not null default now(), primary key(a,b), check(a<b));
create index on jc.friends(b);
create table jc.blocks(uid uuid references jc.citizens on delete cascade, other uuid references jc.citizens on delete cascade, primary key(uid,other), check(uid<>other));
create table jc.msgs(id bigint generated always as identity primary key, a uuid not null references jc.citizens on delete cascade, b uuid references jc.citizens on delete cascade, body text not null check(char_length(body) between 1 and 240), at timestamptz not null default now(), read boolean not null default false, gone boolean not null default false);
create index on jc.msgs(id desc) where b is null;create index on jc.msgs(a,b,id desc);create index on jc.msgs(b,read);
create table jc.notes(id bigint generated always as identity primary key, uid uuid not null references jc.citizens on delete cascade, k text not null, d jsonb not null default '{}', at timestamptz not null default now(), read boolean not null default false);
create index on jc.notes(uid,id desc);
create table jc.reports(id bigint generated always as identity primary key, by_uid uuid references jc.citizens on delete set null, target uuid not null references jc.citizens on delete cascade, msg bigint references jc.msgs on delete set null, body text, reason text not null, at timestamptz not null default now(), done boolean not null default false);
create table jc.admins(uid uuid primary key references public.profiles(id) on delete cascade, at timestamptz not null default now());
create table jc.adminlog(id bigint generated always as identity primary key, uid uuid, act text not null, target text, note text, at timestamptz not null default now());
-- ikinci kilit: satır güvenliği açık ve hiçbir kural yok, yani doğrudan erişim tamamen kapalı
do $$declare t record;begin for t in select tablename from pg_tables where schemaname='jc' loop execute format('alter table jc.%I enable row level security',t.tablename);execute format('revoke all on jc.%I from public,anon,authenticated',t.tablename);end loop;end$$;

/* ---------- iç yardımcılar ---------- */
create function jc.err(c text) returns void language plpgsql set search_path='' as $$begin raise exception using errcode='P0001',message=c;end$$;
create function jc.uname(u uuid) returns text language sql stable set search_path='' as $$select username from public.profiles where id=u$$;
create function jc.send(ev text,p jsonb,topic text) returns void language plpgsql set search_path='' as $$begin perform realtime.send(p,ev,topic,true);exception when others then null;end$$;
create function jc.lim(k0 text,gap interval) returns void language plpgsql set search_path='' as $$
declare n int;begin insert into jc.rate as r(uid,k,at) values(auth.uid(),k0,now()) on conflict(uid,k) do update set at=now() where r.at<=now()-gap;get diagnostics n=row_count;if n=0 then perform jc.err('YAVAS');end if;end$$;
create function jc.pay(u uuid,a int,n text) returns void language plpgsql set search_path='' as $$
begin if a=0 then return;end if;update jc.citizens set money=money+a where uid=u and money+a>=0;if not found then perform jc.err('PARA');end if;insert into jc.ledger(uid,amt,note) values(u,a,n);end$$;
create function jc.note(u uuid,k0 text,d0 jsonb) returns void language plpgsql set search_path='' as $$
begin insert into jc.notes(uid,k,d) values(u,k0,d0);perform jc.send('note',jsonb_build_object('k',k0,'d',d0),'u:'||(select pid from jc.citizens where uid=u));end$$;
create function jc.opensec(t timestamptz) returns numeric language sql immutable set search_path='' as $$ -- 08.00-22.00 arası açık geçen süre
  select floor((extract(epoch from t)+10800)/86400)*50400+least(greatest(mod(extract(epoch from t)+10800,86400)-28800,0),50400)$$;
/* işletme: geçen açık süreye göre stoktan satış */
create function jc.sell(i text) returns int language plpgsql set search_path='' as $$
declare z jc.biz;q numeric;n int;f numeric;m numeric;begin select * into z from jc.biz where id=i for update;if z.owner is null then return 0;end if;
  f:=case z.tarife when 'ucuz' then 1.4 when 'pahali' then .6 else 1 end;m:=case z.tarife when 'ucuz' then 1.5 when 'pahali' then 2.4 else 1.9 end;
  q:=z.rem+z.rate*f*(jc.opensec(now())-jc.opensec(z.last))/3600;n:=least(z.stock,floor(q)::int);
  update jc.biz set last=now(),rem=case when n<floor(q) then 0 else q-n end,stock=stock-n,cash=cash+round(n*cost*m)::int,sold=sold+n where id=i;return n;end$$;
/* ihtiyaçlar zamanla azalır, biten mesai ödenir */
create function jc.settle(u uuid) returns void language plpgsql set search_path='' as $$
declare h real;s jc.shifts;begin perform 1 from jc.citizens where uid=u for update;select extract(epoch from now()-nat)/3600 into h from jc.citizens where uid=u;
  update jc.citizens set tok=greatest(tok-h*3,5),enerji=greatest(enerji-h*2.5,5),keyif=greatest(keyif-h*2.5,5),nat=now() where uid=u;
  delete from jc.shifts where uid=u and t1<=now() returning * into s;if s.uid is not null then perform jc.pay(u,s.pay,'Maaş: '||(select name from jc.jobs where id=s.job));perform jc.note(u,'maas',jsonb_build_object('is',(select name from jc.jobs where id=s.job),'para',s.pay));end if;end$$;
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
create function jc.may_enter(v uuid,n int) returns boolean language sql stable set search_path='' as $$select exists(select 1 from jc.units where id=n and owner is not null and (owner=v or (not jc.engel(owner,v) and (access='herkes' or access='arkadas' and jc.arkadas(owner,v)))))$$;
create function jc.avatar(c jc.citizens) returns jsonb language sql stable set search_path='' as $$select jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look,'a',jsonb_build_array(c.ax,c.az),'b',jsonb_build_array(c.bx,c.bz),'t',extract(epoch from c.mt))$$;
create function jc.mine(c jc.citizens) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look,'money',c.money,'bilgi',c.bilgi,'tok',round(c.tok),'enerji',round(c.enerji),'keyif',round(c.keyif),'a',jsonb_build_array(c.ax,c.az),'b',jsonb_build_array(c.bx,c.bz),'t',extract(epoch from c.mt),'inside',c.inside,'studyo',c.studyo,
  'shift',(select jsonb_build_object('job',job,'t0',extract(epoch from t0),'t1',extract(epoch from t1),'pay',pay) from jc.shifts where uid=c.uid),
  'unit',(select jsonb_build_object('id',u.id,'b',u.b,'floor',u.floor,'no',u.no,'kind',u.kind,'access',u.access) from jc.units u where owner=c.uid),
  'biz',(select coalesce(jsonb_agg(id order by id),'[]') from jc.biz where owner=c.uid),'unread',(select count(*) from jc.msgs where b=c.uid and not read and not gone),'req',(select count(*) from jc.friends where not ok and (a=c.uid and not by_a or b=c.uid and by_a)),
  'admin',exists(select 1 from jc.admins where uid=c.uid))$$;
/* anlık yayın dinleme izni */
create function jc.can_listen(t text) returns boolean language plpgsql stable security definer set search_path='' as $$
declare c jc.citizens;begin select * into c from jc.citizens where uid=auth.uid();if c.uid is null or c.banned>now() then return false;end if;if t='sehir' then return true;end if;if t='u:'||c.pid then return true;end if;if t~'^ev:[0-9]{1,6}$' then return jc.may_enter(c.uid,substr(t,4)::int);end if;return false;end$$;

/* ================= SİTENİN KULLANDIĞI İŞLEVLER ================= */
create function public.city_enter() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;o timestamptz;z record;n int;nw boolean:=false;begin if auth.uid() is null then perform jc.err('GIRIS');end if;if not exists(select 1 from public.profiles where id=auth.uid()) then perform jc.err('PROFIL');end if;
 insert into jc.citizens(uid) values(auth.uid()) on conflict do nothing;nw:=found;if nw then insert into jc.ledger(uid,amt,note) values(auth.uid(),750,'Hoş geldiniz bakiyesi');end if;select seen into o from jc.citizens where uid=auth.uid();c:=jc.me();
 for z in select id,name from jc.biz where owner=c.uid loop n:=jc.sell(z.id);if n>0 then insert into jc.notes(uid,k,d) values(c.uid,'satis',jsonb_build_object('yer',z.name,'adet',n));end if;end loop;
 update jc.citizens set seen=now(),since=case when o<now()-interval '3 minutes' then o else since end,inside=null where uid=c.uid returning * into c;
 perform jc.send('in',jc.avatar(c),'sehir');
 return jsonb_build_object('now',extract(epoch from now()),'new',nw,'me',jc.mine(c),'live',(select coalesce(jsonb_agg(jc.avatar(l)),'[]') from (select * from jc.citizens l where seen>now()-interval '100 seconds' and uid<>c.uid and inside is null and look is not null and not exists(select 1 from jc.shifts s where s.uid=l.uid) limit 200) l),
  'blocks',(select coalesce(jsonb_agg(k.pid),'[]') from jc.blocks b join jc.citizens k on k.uid=b.other where b.uid=c.uid),
  'notes',(select coalesce(jsonb_agg(jsonb_build_object('k',k,'d',d,'at',extract(epoch from at)) order by id),'[]') from (select * from jc.notes where uid=c.uid and not read order by id desc limit 20) q),
  'owners',(select coalesce(jsonb_object_agg(id,jc.uname(owner)),'{}') from jc.biz where owner is not null));end$$;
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
declare c jc.citizens;k text;n jsonb:='{}';begin c:=jc.me();foreach k in array array['sh','pa','sk','ha'] loop if coalesce(l->>k,'')!~'^#[0-9a-f]{6}$' then perform jc.err('VERI');end if;n:=n||jsonb_build_object(k,l->>k);end loop;
 if c.look is not null then if c.look=n then return jc.mine(c);end if;if c.look->>'sk'<>n->>'sk' then perform jc.err('VERI');end if;
  if c.look->>'ha'<>n->>'ha' then perform jc.need_place(c,'berber');perform jc.buy(c.uid,'sac');end if;if c.look->>'sh'<>n->>'sh' or c.look->>'pa'<>n->>'pa' then perform jc.need_place(c,'terzi');perform jc.buy(c.uid,'kiyafet');end if;end if;
 update jc.citizens set look=n where uid=c.uid returning * into c;perform jc.send('in',jc.avatar(c),'sehir');return jc.mine(c);end$$;
/* mekândan alışveriş: sahibi olan işletmede para sahibine gider, stoktan düşer */
create function jc.buy(u uuid,o0 text) returns void language plpgsql set search_path='' as $$
declare o jc.offers;z jc.biz;begin select * into o from jc.offers where id=o0;if o.id is null then perform jc.err('YOK');end if;perform jc.sell(o.place) from jc.biz where id=o.place;select * into z from jc.biz where id=o.place for update;
 if z.owner is not null then if z.stock<1 then perform jc.err('STOK');end if;end if;perform jc.pay(u,-o.price,o.name);if z.owner is not null then update jc.biz set stock=stock-1,sold=sold+1,cash=cash+o.price where id=z.id;end if;
 update jc.citizens set tok=least(greatest(tok+o.tok,5),100),enerji=least(greatest(enerji+o.enerji,5),100),keyif=least(greatest(keyif+o.keyif,5),100),bilgi=least(bilgi+o.bilgi,100) where uid=u;end$$;
create function public.place_use(o text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;q jc.offers;begin c:=jc.me();select * into q from jc.offers where id=o;if q.id is null or o in('sac','kiyafet') then perform jc.err('YOK');end if;perform jc.need_place(c,q.place);if q.price=0 then perform jc.lim('b:'||q.id,interval '8 minutes');else perform jc.lim('al',interval '2 seconds');end if;if c.enerji<8 and q.enerji<0 then perform jc.err('YORGUN');end if;
 perform jc.buy(c.uid,o);select * into c from jc.citizens where uid=c.uid;return jc.mine(c);end$$;
create function public.place_info(p text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;z jc.biz;begin c:=jc.me();perform jc.sell(id) from jc.biz where id=p and owner is not null;select * into z from jc.biz where id=p;if z.id is null then return '{}';end if;
 return jsonb_build_object('price',z.price,'owner',jc.uname(z.owner),'mine',coalesce(z.owner=c.uid,false),'acik',z.owner is null or z.stock>0)||case when z.owner=c.uid then jsonb_build_object('stock',z.stock,'cash',z.cash,'tarife',z.tarife,'sold',z.sold,'cost',z.cost,'rate',z.rate) else '{}'::jsonb end;end$$;
/* iş */
create function public.job_start(j text,dk int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;q jc.jobs;p int;begin c:=jc.me();select * into q from jc.jobs where id=j;if q.id is null or dk is null or dk not in(15,60,240,480) then perform jc.err('VERI');end if;perform jc.need_place(c,q.place);if c.bilgi<q.need then perform jc.err('BILGI');end if;if c.enerji<15 then perform jc.err('YORGUN');end if;
 p:=round(q.wage*dk/60.0*(.6+.4*(c.tok+c.enerji+c.keyif)/300)*(1+c.bilgi/250.0));insert into jc.shifts(uid,job,t1,pay) values(c.uid,j,now()+make_interval(mins=>dk),p);update jc.citizens set enerji=greatest(enerji-dk/24.0,5) where uid=c.uid returning * into c;perform jc.send('out',jsonb_build_object('pid',c.pid),'sehir');return jc.mine(c);end$$;
create function public.job_quit() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;s jc.shifts;p int;begin c:=jc.me();delete from jc.shifts where uid=c.uid returning * into s;if s.uid is null then return jc.mine(c);end if;p:=floor(s.pay*.8*extract(epoch from now()-s.t0)/extract(epoch from s.t1-s.t0));perform jc.pay(c.uid,p,'Yarım mesai');select * into c from jc.citizens where uid=c.uid;perform jc.send('in',jc.avatar(c),'sehir');return jc.mine(c);end$$;
/* işletme */
create function public.biz_buy(i text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;z jc.biz;begin c:=jc.me();select * into z from jc.biz where id=i for update;if z.id is null then perform jc.err('YOK');end if;if z.owner is not null then perform jc.err('SAHIPLI');end if;perform jc.need_place(c,i);if (select count(*) from jc.biz where owner=c.uid)>=2 then perform jc.err('SINIR');end if;
 perform jc.pay(c.uid,-z.price,'İşletme: '||z.name);update jc.biz set owner=c.uid,stock=40,cash=0,sold=0,rem=0,last=now(),tarife='normal' where id=i;perform jc.send('biz',jsonb_build_object('id',i,'name',jc.uname(c.uid)),'sehir');return public.place_info(i);end$$;
create function public.biz_manage(i text,act text,v text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;z jc.biz;n int;begin c:=jc.me();perform jc.sell(id) from jc.biz where id=i and owner=c.uid;select * into z from jc.biz where id=i and owner=c.uid for update;if z.id is null then perform jc.err('YETKI');end if;
 if act='stok' then if v is null or v!~'^[0-9]{1,3}$' or v::int<1 then perform jc.err('VERI');end if;n:=v::int;if z.stock+n>400 then perform jc.err('DEPO');end if;perform jc.pay(c.uid,-n*z.cost,'Stok: '||z.name);update jc.biz set stock=stock+n where id=i;
 elsif act='kasa' then update jc.biz set cash=0 where id=i;perform jc.pay(c.uid,z.cash,'Kasa: '||z.name);
 elsif act='tarife' then if v is null or v not in('ucuz','normal','pahali') then perform jc.err('VERI');end if;update jc.biz set tarife=v where id=i;
 elsif act='sat' then update jc.biz set owner=null,stock=0,cash=0 where id=i;perform jc.pay(c.uid,z.cash+round(z.price*.8)::int,'İşletme satışı: '||z.name);perform jc.send('biz',jsonb_build_object('id',i,'name',null),'sehir');
 else perform jc.err('VERI');end if;return public.place_info(i);end$$;
/* konut */
create function public.home_list(b0 text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'floor',floor,'no',no,'kind',kind,'price',price,'owner',jc.uname(owner),'gir',jc.may_enter(c.uid,id)) order by no),'[]') from jc.units where b=b0);end$$;
create function public.home_take(n int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u jc.units;o jc.units;fr boolean;begin c:=jc.me();select * into u from jc.units where id=n for update;if u.id is null then perform jc.err('YOK');end if;if u.owner is not null then perform jc.err('SAHIPLI');end if;select * into o from jc.units where owner=c.uid for update;fr:=o.id is null and u.kind='studyo' and not c.studyo;
 if not fr then perform jc.pay(c.uid,-u.price+coalesce(round(o.paid*.8)::int,0),'Konut: '||(select name from jc.buildings where id=u.b)||' '||u.no);end if;if o.id is not null then update jc.units set owner=null,paid=0,access='arkadas' where id=o.id;update jc.items set put=false where uid=c.uid;end if;
 update jc.units set owner=c.uid,paid=case when fr then 0 else price end,access='arkadas' where id=n;update jc.citizens set studyo=true where uid=c.uid returning * into c;
 if fr then insert into jc.items(uid,kind,put,x,z,r) values(c.uid,'tekyatak',true,-2.3,-1.3,0),(c.uid,'sandalye',true,1.6,.4,0),(c.uid,'lamba',true,2.5,-2,0);end if;return jc.mine(c);end$$;
create function public.home_open(n int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u jc.units;b0 jc.buildings;begin c:=jc.me();if c.look is null then perform jc.err('GORUNUM');end if;if exists(select 1 from jc.shifts where uid=c.uid) then perform jc.err('MESAIDE');end if;if not jc.may_enter(c.uid,n) then perform jc.err('KAPALI');end if;select * into u from jc.units where id=n;select * into b0 from jc.buildings where id=u.b;
 update jc.citizens set inside=n,ax=b0.x,az=b0.z,bx=b0.x,bz=b0.z,mt=now(),seen=now() where uid=c.uid returning * into c;perform jc.send('out',jsonb_build_object('pid',c.pid),'sehir');perform jc.send('hin',jsonb_build_object('pid',c.pid,'name',jc.uname(c.uid),'look',c.look),'ev:'||n);
 if u.owner<>c.uid and not exists(select 1 from jc.notes where uid=u.owner and k='ziyaret' and d->>'kim'=jc.uname(c.uid) and at>now()-interval '30 minutes') then perform jc.note(u.owner,'ziyaret',jsonb_build_object('kim',jc.uname(c.uid)));end if;
 return jsonb_build_object('id',u.id,'b',u.b,'floor',u.floor,'no',u.no,'kind',u.kind,'w',u.w,'d',u.d,'duvar',u.duvar,'zemin',u.zemin,'access',u.access,'owner',jc.uname(u.owner),'mine',u.owner=c.uid,'items',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'k',kind,'put',put,'x',x,'z',z,'r',r)),'[]') from jc.items where uid=u.owner and (put or u.owner=c.uid)),
  'people',(select coalesce(jsonb_agg(jsonb_build_object('pid',pid,'name',jc.uname(uid),'look',look)),'[]') from jc.citizens where inside=n and uid<>c.uid and seen>now()-interval '100 seconds'));end$$;
create function public.home_step(x0 real,z0 real) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();perform jc.lim('yuru',interval '700 milliseconds');if c.inside is null then perform jc.err('UZAK');end if;if x0 is null or z0 is null or abs(x0)>5 or abs(z0)>3.5 then perform jc.err('KONUM');end if;perform jc.send('hmv',jsonb_build_object('pid',c.pid,'x',x0,'z',z0),'ev:'||c.inside);end$$;
create function public.home_leave() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;n int;begin c:=jc.me();n:=c.inside;update jc.citizens set inside=null,seen=now(),mt=now() where uid=c.uid returning * into c;if n is not null then perform jc.send('hout',jsonb_build_object('pid',c.pid),'ev:'||n);perform jc.send('in',jc.avatar(c),'sehir');end if;return jc.mine(c);end$$;
create function public.home_set(k text,v text) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();if v is null then perform jc.err('VERI');end if;if k='access' and v in('herkes','arkadas','kapali') then update jc.units set access=v where owner=c.uid;elsif k='duvar' and v~'^#[0-9a-f]{6}$' then update jc.units set duvar=v where owner=c.uid;elsif k='zemin' and v~'^#[0-9a-f]{6}$' then update jc.units set zemin=v where owner=c.uid;else perform jc.err('VERI');end if;if not found then perform jc.err('YETKI');end if;end$$;
create function public.item_buy(k0 text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;f jc.furniture;i bigint;begin c:=jc.me();select * into f from jc.furniture where kind=k0;if f.kind is null then perform jc.err('YOK');end if;if (select count(*) from jc.items where uid=c.uid)>=60 then perform jc.err('SINIR');end if;perform jc.pay(c.uid,-f.price,f.name);insert into jc.items(uid,kind) values(c.uid,k0) returning id into i;select * into c from jc.citizens where uid=c.uid;return jsonb_build_object('item',i,'me',jc.mine(c));end$$;
create function public.item_put(i bigint,p boolean,x0 real,z0 real,r0 real) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u jc.units;begin c:=jc.me();select * into u from jc.units where owner=c.uid;if u.id is null then perform jc.err('YETKI');end if;if p is null or x0 is null or z0 is null or r0 is null or abs(x0)>u.w/2 or abs(z0)>u.d/2 or abs(r0)>7 then perform jc.err('KONUM');end if;
 update jc.items set put=p,x=x0,z=z0,r=r0 where id=i and uid=c.uid;if not found then perform jc.err('YETKI');end if;perform jc.send('hset',jsonb_build_object('pid',c.pid),'ev:'||u.id);end$$;
create function public.item_sell(i bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;k0 text;begin c:=jc.me();delete from jc.items where id=i and uid=c.uid returning kind into k0;if k0 is null then perform jc.err('YETKI');end if;perform jc.pay(c.uid,(select round(price*.5)::int from jc.furniture where kind=k0),'Eşya satışı');select * into c from jc.citizens where uid=c.uid;return jc.mine(c);end$$;
/* arkadaşlık */
create function public.friends_get() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return jsonb_build_object('list',(select coalesce(jsonb_agg(jsonb_build_object('name',jc.uname(k.uid),'pid',k.pid,'ok',f.ok,'ben',(f.by_a=(f.a=c.uid)),'on',f.ok and k.seen>now()-interval '100 seconds','ev',(select id from jc.units u where u.owner=k.uid and f.ok and jc.may_enter(c.uid,u.id)),'yeni',(select count(*) from jc.msgs m where m.a=k.uid and m.b=c.uid and not m.read and not m.gone)) order by f.ok,k.seen desc),'[]') from jc.friends f join jc.citizens k on k.uid=case when f.a=c.uid then f.b else f.a end where c.uid in(f.a,f.b)),
  'blocks',(select coalesce(jsonb_agg(jc.uname(other)),'[]') from jc.blocks where uid=c.uid));end$$;
create function public.friend_do(who text,act text) returns void language plpgsql security definer set search_path='' as $$
declare c jc.citizens;u uuid;lo uuid;hi uuid;f jc.friends;begin c:=jc.me();u:=jc.byname(who);if u=c.uid then perform jc.err('KENDI');end if;lo:=least(u,c.uid);hi:=greatest(u,c.uid);select * into f from jc.friends where a=lo and b=hi for update;
 if act='istek' then if jc.engel(u,c.uid) then perform jc.err('KISI_YOK');end if;perform jc.lim('istek',interval '3 seconds');if f.a is null then if (select count(*) from jc.friends where not ok and by_a=(a=c.uid) and c.uid in(a,b))>=30 then perform jc.err('SINIR');end if;insert into jc.friends(a,b,by_a) values(lo,hi,lo=c.uid);perform jc.note(u,'istek',jsonb_build_object('kim',jc.uname(c.uid)));elsif not f.ok and f.by_a<>(lo=c.uid) then update jc.friends set ok=true,at=now() where a=lo and b=hi;perform jc.note(u,'kabul',jsonb_build_object('kim',jc.uname(c.uid)));end if;
 elsif act='kabul' then if f.a is null or f.ok or f.by_a=(lo=c.uid) then perform jc.err('YOK');end if;update jc.friends set ok=true,at=now() where a=lo and b=hi;perform jc.note(u,'kabul',jsonb_build_object('kim',jc.uname(c.uid)));
 elsif act='sil' then delete from jc.friends where a=lo and b=hi;
 elsif act='engelle' then delete from jc.friends where a=lo and b=hi;insert into jc.blocks values(c.uid,u) on conflict do nothing;update jc.citizens set inside=null where uid=u and inside=(select id from jc.units where owner=c.uid);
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
create function public.ledger_get() returns jsonb language plpgsql security definer set search_path='' as $$
declare c jc.citizens;begin c:=jc.me();return (select coalesce(jsonb_agg(jsonb_build_object('amt',amt,'note',note,'at',extract(epoch from at)) order by id desc),'[]') from (select * from jc.ledger where uid=c.uid order by id desc limit 30) q);end$$;
/* ================= YÖNETİCİ ================= */
create function jc.adm(act text,tg text default null,nt text default null) returns uuid language plpgsql set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from jc.admins where uid=auth.uid()) then perform jc.err('YETKI');end if;if act is not null then insert into jc.adminlog(uid,act,target,note) values(auth.uid(),act,tg,nt);end if;return auth.uid();end$$;
create function public.adm_home() returns jsonb language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);return jsonb_build_object('uye',(select count(*) from public.profiles),'sakin',(select count(*) from jc.citizens),'cevrimici',(select count(*) from jc.citizens where seen>now()-interval '100 seconds'),'gun',(select count(*) from jc.citizens where seen>now()-interval '1 day'),'para',(select coalesce(sum(money),0) from jc.citizens),'konut',(select count(*) from jc.units where owner is not null),'konut_top',(select count(*) from jc.units),'isletme',(select count(*) from jc.biz where owner is not null),'mesaj',(select count(*) from jc.msgs where b is null and at>now()-interval '1 day'),
 'sikayet',(select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'kim',jc.uname(r.by_uid),'hedef',jc.uname(r.target),'mesaj',r.body,'mid',r.msg,'neden',r.reason,'at',extract(epoch from r.at)) order by r.id),'[]') from (select * from jc.reports where not done order by id limit 50) r),
 'log',(select coalesce(jsonb_agg(jsonb_build_object('kim',jc.uname(l.uid),'is',l.act,'hedef',l.target,'not',l.note,'at',extract(epoch from l.at)) order by l.id desc),'[]') from (select * from jc.adminlog order by id desc limit 40) l));end$$;
create function public.adm_find(q text) returns jsonb language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);return (select coalesce(jsonb_agg(jsonb_build_object('name',p.username,'para',c.money,'son',extract(epoch from c.seen),'yasak',case when c.banned>now() then extract(epoch from c.banned) end,'sus',case when c.muted>now() then extract(epoch from c.muted) end,'admin',exists(select 1 from jc.admins a where a.uid=c.uid)) order by c.seen desc),'[]') from (select * from public.profiles where username like replace(replace(lower(btrim(coalesce(q,''))),'%',''),'_','\_')||'%' limit 200) p join jc.citizens c on c.uid=p.id);end$$;
create function public.adm_do(who text,act text,v int default null,why text default null) returns void language plpgsql security definer set search_path='' as $$
declare u uuid;p int;begin perform jc.adm(null);u:=jc.byname(who);if char_length(btrim(coalesce(why,'')))<3 then perform jc.err('NEDEN');end if;if act in('uzaklastir','sustur') and exists(select 1 from jc.admins where uid=u) then perform jc.err('YETKI');end if;select pid into p from jc.citizens where uid=u;
 if act='uzaklastir' then if v is null or v not between 0 and 8760 then perform jc.err('VERI');end if;update jc.citizens set banned=now()+make_interval(hours=>v),inside=null,seen=now()-interval '2 minutes' where uid=u;if v>0 then perform jc.send('kick',jsonb_build_object('why',why),'u:'||p);perform jc.send('out',jsonb_build_object('pid',p),'sehir');end if;
 elsif act='sustur' then if v is null or v not between 0 and 8760 then perform jc.err('VERI');end if;update jc.citizens set muted=now()+make_interval(hours=>v) where uid=u;
 elsif act='para' then if v is null or abs(v)>100000 then perform jc.err('VERI');end if;perform jc.pay(u,v,'Yönetici: '||why);else perform jc.err('VERI');end if;perform jc.adm(act||coalesce(' '||v,''),who,why);end$$;
create function public.adm_msg(m bigint,r bigint default null) returns void language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);if m is not null then update jc.msgs set gone=true where id=m;perform jc.send('del',jsonb_build_object('id',m),'sehir');perform jc.adm('mesaj sil',m::text);end if;if r is not null then update jc.reports set done=true where id=r;perform jc.adm('şikâyet kapat',r::text);end if;end$$;
create function public.adm_say(t text) returns void language plpgsql security definer set search_path='' as $$
begin perform jc.adm(null);if char_length(btrim(coalesce(t,''))) not between 3 and 240 then perform jc.err('VERI');end if;perform jc.send('duyuru',jsonb_build_object('body',btrim(t)),'sehir');perform jc.adm('duyuru',null,btrim(t));end$$;

/* ---------- izinler: yalnızca giriş yapmış kullanıcı, yalnızca public işlevler ---------- */
do $$declare f record;begin for f in select p.oid::regprocedure s,n.nspname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='jc' or (n.nspname='public' and p.proname~'^(city|notes|look|place|job|biz|home|item|friends?|chat|report|ledger|adm)_') loop execute 'revoke all on function '||f.s||' from public,anon,authenticated';if f.nspname='public' then execute 'grant execute on function '||f.s||' to authenticated';end if;end loop;end$$;
grant usage on schema jc to authenticated;grant execute on function jc.can_listen(text) to authenticated;
create policy "Şehir yayınlarını dinler" on realtime.messages for select to authenticated using (extension='broadcast' and (select jc.can_listen(realtime.topic())));
-- kullanıcıların kanala doğrudan yayın yapmasına izin veren kural bilerek yok: yayını yalnızca sunucu yapar
insert into jc.places(id,name,x,z,r) values
 ('firin','Defne Fırını',-21.7,-8.2,7),
 ('kitapkahve','Kitap ve Kahve',-16,-8.2,7),
 ('market','Jose Market',-10.4,-8.2,7),
 ('eczane','Mavi Eczane',-4.7,-8.2,7),
 ('cicek','Çiçek Evi',4.1,-8.2,7),
 ('lokanta','Nar Lokantası',9.8,-8.2,7),
 ('berber','Berber Can',15.4,-8.2,7),
 ('optik','Işık Optik',21,-8.2,7),
 ('otel','Liman Otel',57.6,-10,7),
 ('kafe','Sahil Kafe',13.4,21.2,7),
 ('pastane','Deniz Pastanesi',47.3,8.2,7),
 ('dondurma','Ada Dondurma',55.2,8.2,7),
 ('bisiklet','Bisiklet Dükkânı',63.1,8.2,7),
 ('bakkal','Zeytin Bakkal',71,8.2,7),
 ('terzi','Terzi Hanım',78.9,8.2,7),
 ('cicek2','Çiçek Evi Çarşı',86.8,8.2,7),
 ('kutuphane','Jose City Kütüphanesi',-2.4,30,7),
 ('meydan','Meydan',-1,37,15),
 ('park','Çınar Parkı',-57,33,22),
 ('sahil','Sahil',8,78,28),
 ('iskele','İskele',-30,106,14),
 ('avlu','Yeşil avlu',0,-30.6,15);
insert into jc.biz(id,name,price,rate,cost) values
 ('firin','Defne Fırını',6000,9,9),
 ('kitapkahve','Kitap ve Kahve',7000,9,11),
 ('market','Jose Market',9000,14,9),
 ('eczane','Mavi Eczane',9000,8,16),
 ('cicek','Çiçek Evi',5000,6,12),
 ('lokanta','Nar Lokantası',10000,10,16),
 ('berber','Berber Can',5000,5,13),
 ('optik','Işık Optik',6000,4,22),
 ('kafe','Sahil Kafe',12000,15,12),
 ('pastane','Deniz Pastanesi',7000,9,11),
 ('dondurma','Ada Dondurma',5000,10,7),
 ('bisiklet','Bisiklet Dükkânı',8000,4,30),
 ('bakkal','Zeytin Bakkal',6000,12,8),
 ('terzi','Terzi Hanım',6000,5,18),
 ('cicek2','Çiçek Evi Çarşı',5000,6,12);
insert into jc.offers(id,place,name,price,tok,enerji,keyif,bilgi) values
 ('simit','firin','Simit ve çay',14,22,4,3,0),
 ('kahvalti','firin','Kahvaltı tabağı',38,55,8,8,0),
 ('kahve','kitapkahve','Filtre kahve',18,2,24,6,0),
 ('sayfa','kitapkahve','Kitap okuma saati',12,0,-4,14,2),
 ('sandvic','market','Hazır sandviç',20,30,2,1,0),
 ('meyve','bakkal','Mevsim meyvesi',12,18,5,3,0),
 ('vitamin','eczane','Vitamin',24,0,30,0,0),
 ('buket','cicek','Çiçek buketi',26,0,0,22,0),
 ('buket2','cicek2','Saksı çiçeği',22,0,0,18,0),
 ('corba','lokanta','Günün çorbası',24,38,6,6,0),
 ('tabak','lokanta','Nar usulü akşam yemeği',58,80,10,14,0),
 ('sac','berber','Saç değişikliği',40,0,0,12,0),
 ('kiyafet','terzi','Yeni kıyafet',45,0,0,14,0),
 ('muayene','optik','Göz muayenesi',30,0,6,4,0),
 ('dinlen','otel','Lobide dinlenme',25,4,34,8,0),
 ('cay','kafe','Demli çay',10,3,14,8,0),
 ('tost','kafe','Tost ve ayran',32,45,6,8,0),
 ('pasta','pastane','Dilim pasta',28,24,4,20,0),
 ('kulah','dondurma','Dondurma külahı',15,10,2,22,0),
 ('tur','bisiklet','Bisiklet turu',35,-6,-8,40,0),
 ('ders','kutuphane','Ders çalış',0,-3,-5,2,4),
 ('oku','kutuphane','Kitap oku',0,-2,-2,8,2),
 ('seyir','meydan','Fıskiyeyi seyret',0,0,4,10,0),
 ('yuruyus','park','Park yürüyüşü',0,-3,4,14,0),
 ('deniz','sahil','Denizi izle',0,0,6,14,0),
 ('balik','iskele','Balık tut',0,4,-3,16,0),
 ('sohbet','avlu','Avluda dinlen',0,0,10,8,0);
insert into jc.jobs(id,name,place,wage,need) values
 ('garson','Garson','kafe',110,0),
 ('tezgahtar','Tezgâhtar','market',105,0),
 ('firinci','Fırıncı','firin',120,3),
 ('barista','Barista','kitapkahve',120,5),
 ('cicekci','Çiçekçi','cicek',118,5),
 ('asci','Aşçı','lokanta',150,15),
 ('bisikletci','Bisiklet tamircisi','bisiklet',150,18),
 ('kuafor','Kuaför','berber',155,20),
 ('terzi','Terzi','terzi',160,24),
 ('kutuphaneci','Kütüphaneci','kutuphane',170,32),
 ('resepsiyon','Resepsiyonist','otel',175,36),
 ('eczaci','Eczacı','eczane',230,60);
insert into jc.furniture(kind,name,price,w,d) values
 ('yatak','Çift kişilik yatak',320,1.7,2.1),
 ('tekyatak','Tek kişilik yatak',180,1,2.1),
 ('kanepe','Kanepe',290,2.1,0.95),
 ('koltuk','Koltuk',150,0.9,0.9),
 ('sehpa','Orta sehpa',70,1.1,0.6),
 ('hali','Dokuma halı',90,2.4,1.7),
 ('masa','Yemek masası',160,1.5,0.9),
 ('sandalye','Sandalye',40,0.48,0.5),
 ('calisma','Çalışma masası',170,1.3,0.65),
 ('kitaplik','Kitaplık',180,1.1,0.35),
 ('dolap','Gardırop',240,1.5,0.62),
 ('tv','Televizyon ünitesi',420,1.7,0.42),
 ('lamba','Ayaklı lamba',80,0.42,0.42),
 ('bitki','Salon bitkisi',55,0.55,0.55),
 ('tezgah','Mutfak tezgâhı',380,2.2,0.65),
 ('buzdolabi','Buzdolabı',350,0.7,0.7);
insert into jc.buildings(id,name,x,z) values
 ('jose','Jose Apartmanı',-13.2,-24.6),
 ('tugla','Tuğla Apartmanı',12.6,-24.6),
 ('avlu','Avlu Evleri',0,-51.8),
 ('beyaz','Beyaz Apartman',81.8,-9.4),
 ('yelken','Yelken Apartmanı',55.4,51),
 ('marti','Martı Apartmanı',80.6,51),
 ('kule','Liman Kulesi Daireleri',62.5,-10);
insert into jc.units(b,floor,no,kind,price,w,d) values
 ('jose',1,1,'studyo',1550,6,5),('jose',1,2,'studyo',1550,6,5),('jose',1,3,'studyo',1550,6,5),('jose',1,4,'bir',4700,8,6),('jose',1,5,'bir',4700,8,6),('jose',1,6,'iki',9350,10,7),('jose',2,7,'studyo',1600,6,5),('jose',2,8,'studyo',1600,6,5),('jose',2,9,'studyo',1600,6,5),('jose',2,10,'bir',4850,8,6),('jose',2,11,'bir',4850,8,6),('jose',2,12,'iki',9700,10,7),('jose',3,13,'studyo',1700,6,5),('jose',3,14,'studyo',1700,6,5),('jose',3,15,'studyo',1700,6,5),('jose',3,16,'bir',5050,8,6),('jose',3,17,'bir',5050,8,6),('jose',3,18,'iki',10100,10,7),('jose',4,19,'studyo',1750,6,5),('jose',4,20,'studyo',1750,6,5),('jose',4,21,'studyo',1750,6,5),('jose',4,22,'bir',5200,8,6),('jose',4,23,'bir',5200,8,6),('jose',4,24,'iki',10450,10,7),('jose',5,25,'studyo',1800,6,5),('jose',5,26,'studyo',1800,6,5),('jose',5,27,'studyo',1800,6,5),('jose',5,28,'bir',5400,8,6),('jose',5,29,'bir',5400,8,6),('jose',5,30,'iki',10800,10,7),('tugla',1,1,'studyo',1550,6,5),('tugla',1,2,'studyo',1550,6,5),('tugla',1,3,'studyo',1550,6,5),('tugla',1,4,'bir',4700,8,6),('tugla',1,5,'bir',4700,8,6),('tugla',1,6,'iki',9350,10,7),('tugla',2,7,'studyo',1600,6,5),('tugla',2,8,'studyo',1600,6,5),('tugla',2,9,'studyo',1600,6,5),('tugla',2,10,'bir',4850,8,6),('tugla',2,11,'bir',4850,8,6),('tugla',2,12,'iki',9700,10,7),('tugla',3,13,'studyo',1700,6,5),('tugla',3,14,'studyo',1700,6,5),('tugla',3,15,'studyo',1700,6,5),('tugla',3,16,'bir',5050,8,6),('tugla',3,17,'bir',5050,8,6),('tugla',3,18,'iki',10100,10,7),('tugla',4,19,'studyo',1750,6,5),('tugla',4,20,'studyo',1750,6,5),('tugla',4,21,'studyo',1750,6,5),('tugla',4,22,'bir',5200,8,6),('tugla',4,23,'bir',5200,8,6),('tugla',4,24,'iki',10450,10,7),('avlu',1,1,'studyo',1550,6,5),('avlu',1,2,'studyo',1550,6,5),('avlu',1,3,'studyo',1550,6,5),('avlu',1,4,'bir',4700,8,6),('avlu',1,5,'bir',4700,8,6),('avlu',1,6,'iki',9350,10,7),('avlu',2,7,'studyo',1600,6,5),('avlu',2,8,'studyo',1600,6,5),('avlu',2,9,'studyo',1600,6,5),('avlu',2,10,'bir',4850,8,6),('avlu',2,11,'bir',4850,8,6),('avlu',2,12,'iki',9700,10,7),('avlu',3,13,'studyo',1700,6,5),('avlu',3,14,'studyo',1700,6,5),('avlu',3,15,'studyo',1700,6,5),('avlu',3,16,'bir',5050,8,6),('avlu',3,17,'bir',5050,8,6),('avlu',3,18,'iki',10100,10,7),('beyaz',1,1,'studyo',1550,6,5),('beyaz',1,2,'studyo',1550,6,5),('beyaz',1,3,'studyo',1550,6,5),('beyaz',1,4,'bir',4700,8,6),('beyaz',1,5,'bir',4700,8,6),('beyaz',1,6,'iki',9350,10,7),('beyaz',2,7,'studyo',1600,6,5),('beyaz',2,8,'studyo',1600,6,5),('beyaz',2,9,'studyo',1600,6,5),('beyaz',2,10,'bir',4850,8,6),('beyaz',2,11,'bir',4850,8,6),('beyaz',2,12,'iki',9700,10,7),('beyaz',3,13,'studyo',1700,6,5),('beyaz',3,14,'studyo',1700,6,5),('beyaz',3,15,'studyo',1700,6,5),('beyaz',3,16,'bir',5050,8,6),('beyaz',3,17,'bir',5050,8,6),('beyaz',3,18,'iki',10100,10,7),('beyaz',4,19,'studyo',1750,6,5),('beyaz',4,20,'studyo',1750,6,5),('beyaz',4,21,'studyo',1750,6,5),('beyaz',4,22,'bir',5200,8,6),('beyaz',4,23,'bir',5200,8,6),('beyaz',4,24,'iki',10450,10,7),('beyaz',5,25,'studyo',1800,6,5),('beyaz',5,26,'studyo',1800,6,5),('beyaz',5,27,'studyo',1800,6,5),('beyaz',5,28,'bir',5400,8,6),('beyaz',5,29,'bir',5400,8,6),('beyaz',5,30,'iki',10800,10,7),('beyaz',6,31,'studyo',1850,6,5),('beyaz',6,32,'studyo',1850,6,5),('beyaz',6,33,'studyo',1850,6,5),('beyaz',6,34,'bir',5600,8,6),('beyaz',6,35,'bir',5600,8,6),('beyaz',6,36,'iki',11150,10,7),('beyaz',7,37,'studyo',1900,6,5),('beyaz',7,38,'studyo',1900,6,5),('beyaz',7,39,'studyo',1900,6,5),('beyaz',7,40,'bir',5750,8,6),('beyaz',7,41,'bir',5750,8,6),('beyaz',7,42,'iki',11500,10,7),('yelken',1,1,'studyo',1850,6,5),('yelken',1,2,'studyo',1850,6,5),('yelken',1,3,'studyo',1850,6,5),('yelken',1,4,'bir',5600,8,6),('yelken',1,5,'bir',5600,8,6),('yelken',1,6,'iki',11250,10,7),('yelken',2,7,'studyo',1950,6,5),('yelken',2,8,'studyo',1950,6,5),('yelken',2,9,'studyo',1950,6,5),('yelken',2,10,'bir',5850,8,6),('yelken',2,11,'bir',5850,8,6),('yelken',2,12,'iki',11650,10,7),('yelken',3,13,'studyo',2000,6,5),('yelken',3,14,'studyo',2000,6,5),('yelken',3,15,'studyo',2000,6,5),('yelken',3,16,'bir',6050,8,6),('yelken',3,17,'bir',6050,8,6),('yelken',3,18,'iki',12100,10,7),('yelken',4,19,'studyo',2100,6,5),('yelken',4,20,'studyo',2100,6,5),('yelken',4,21,'studyo',2100,6,5),('yelken',4,22,'bir',6250,8,6),('yelken',4,23,'bir',6250,8,6),('yelken',4,24,'iki',12550,10,7),('marti',1,1,'studyo',1850,6,5),('marti',1,2,'studyo',1850,6,5),('marti',1,3,'studyo',1850,6,5),('marti',1,4,'bir',5600,8,6),('marti',1,5,'bir',5600,8,6),('marti',1,6,'iki',11250,10,7),('marti',2,7,'studyo',1950,6,5),('marti',2,8,'studyo',1950,6,5),('marti',2,9,'studyo',1950,6,5),('marti',2,10,'bir',5850,8,6),('marti',2,11,'bir',5850,8,6),('marti',2,12,'iki',11650,10,7),('marti',3,13,'studyo',2000,6,5),('marti',3,14,'studyo',2000,6,5),('marti',3,15,'studyo',2000,6,5),('marti',3,16,'bir',6050,8,6),('marti',3,17,'bir',6050,8,6),('marti',3,18,'iki',12100,10,7),('marti',4,19,'studyo',2100,6,5),('marti',4,20,'studyo',2100,6,5),('marti',4,21,'studyo',2100,6,5),('marti',4,22,'bir',6250,8,6),('marti',4,23,'bir',6250,8,6),('marti',4,24,'iki',12550,10,7),('marti',5,25,'studyo',2150,6,5),('marti',5,26,'studyo',2150,6,5),('marti',5,27,'studyo',2150,6,5),('marti',5,28,'bir',6500,8,6),('marti',5,29,'bir',6500,8,6),('marti',5,30,'iki',12950,10,7),('kule',1,1,'bir',7000,8,6),('kule',1,2,'iki',14050,10,7),('kule',1,3,'bir',7000,8,6),('kule',1,4,'iki',14050,10,7),('kule',2,5,'bir',7300,8,6),('kule',2,6,'iki',14600,10,7),('kule',2,7,'bir',7300,8,6),('kule',2,8,'iki',14600,10,7),('kule',3,9,'bir',7550,8,6),('kule',3,10,'iki',15100,10,7),('kule',3,11,'bir',7550,8,6),('kule',3,12,'iki',15100,10,7),('kule',4,13,'bir',7850,8,6),('kule',4,14,'iki',15650,10,7),('kule',4,15,'bir',7850,8,6),('kule',4,16,'iki',15650,10,7),('kule',5,17,'bir',8100,8,6),('kule',5,18,'iki',16200,10,7),('kule',5,19,'bir',8100,8,6),('kule',5,20,'iki',16200,10,7),('kule',6,21,'bir',8350,8,6),('kule',6,22,'iki',16750,10,7),('kule',6,23,'bir',8350,8,6),('kule',6,24,'iki',16750,10,7),('kule',7,25,'bir',8650,8,6),('kule',7,26,'iki',17300,10,7),('kule',7,27,'bir',8650,8,6),('kule',7,28,'iki',17300,10,7),('kule',8,29,'bir',8900,8,6),('kule',8,30,'iki',17800,10,7),('kule',8,31,'bir',8900,8,6),('kule',8,32,'iki',17800,10,7),('kule',9,33,'bir',9200,8,6),('kule',9,34,'iki',18350,10,7),('kule',9,35,'bir',9200,8,6),('kule',9,36,'iki',18350,10,7),('kule',10,37,'bir',9450,8,6),('kule',10,38,'iki',18900,10,7),('kule',10,39,'bir',9450,8,6),('kule',10,40,'iki',18900,10,7),('kule',11,41,'bir',9700,8,6),('kule',11,42,'iki',19450,10,7),('kule',11,43,'bir',9700,8,6),('kule',11,44,'iki',19450,10,7);

-- eski veriler
truncate jc.places,jc.buildings,jc.furniture,jc.jobs,jc.offers,jc.citizens,jc.units,jc.items,jc.biz,jc.shifts,jc.friends,jc.blocks,jc.msgs,jc.notes,jc.reports,jc.ledger,jc.adminlog,jc.rate,jc.admins;
do $$declare t text;k record;begin foreach t in array array['places','buildings','furniture','jobs','offers','citizens','units','items','biz','shifts','friends','blocks','msgs','notes','reports','ledger','adminlog','rate','admins'] loop execute format('insert into jc.%I overriding system value select * from jc_yedek.%I',t,t);
 for k in select column_name c from information_schema.columns where table_schema='jc' and table_name=t and is_identity='YES' loop execute format('select setval(pg_get_serial_sequence(%L,%L),coalesce(max(%I),0)+1,false) from jc.%I','jc.'||t,k.c,k.c,t);end loop;end loop;end$$;
commit;
