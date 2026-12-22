-- JOSE CITY: geçişten hemen önce çalıştırılır. Mevcut tabloların kopyasını aynı veritabanında, siteye kapalı bir şemaya alır. Mevcut hiçbir şeyi değiştirmez.
begin;
create schema jc_yedek;revoke all on schema jc_yedek from public;
do $$declare t text;begin foreach t in array array['places','buildings','furniture','jobs','offers','citizens','units','items','biz','shifts','friends','blocks','msgs','notes','reports','ledger','adminlog','rate','admins'] loop execute format('create table jc_yedek.%I as table jc.%I',t,t);execute format('alter table jc_yedek.%I enable row level security',t);end loop;end$$;
create table jc_yedek.profiles as table public.profiles;alter table jc_yedek.profiles enable row level security;
commit;
