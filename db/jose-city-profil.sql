-- JOSE CITY: kullanıcı profili tablosu ve güvenlik kuralları
-- Supabase > SQL Editor içine yapıştırıp bir kez çalıştırınız.
begin;

create table public.profiles (
  id          uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  first_name  text not null check (first_name = btrim(first_name) and char_length(first_name) between 1 and 50 and first_name !~ '[<>[:cntrl:]]'),
  last_name   text not null check (last_name  = btrim(last_name)  and char_length(last_name)  between 1 and 50 and last_name  !~ '[<>[:cntrl:]]'),
  username    text not null constraint profiles_username_key unique check (username ~ '^[a-z0-9_]{3,20}$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.profiles is 'JOSE CITY kullanıcı profilleri. Her kullanıcı yalnızca kendi satırını görür ve değiştirir.';

-- Satır düzeyinde güvenlik (RLS)
alter table public.profiles enable row level security;

create policy "Kendi profilini okur" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Kendi profilini oluşturur" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Kendi profilini günceller" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- En az yetki: girişsiz ziyaretçi hiçbir şeye, giriş yapan yalnız gerekli sütunlara erişir
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (first_name, last_name, username) on public.profiles to authenticated;
grant update (first_name, last_name, username) on public.profiles to authenticated;

create function public.profiles_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
revoke all on function public.profiles_touch() from public, anon, authenticated;
create trigger profiles_touch before update on public.profiles for each row execute function public.profiles_touch();

commit;
