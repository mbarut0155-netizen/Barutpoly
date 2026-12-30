-- Barutpoly online rooms (Supabase)
-- Run this file in Supabase SQL Editor. Enable Anonymous Sign-Ins and Realtime for public.game_rooms.

create table if not exists public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[0-9]{6}$'),
  host_id uuid not null,
  players jsonb not null default '[]'::jsonb,
  state jsonb,
  state_version bigint not null default 0,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.game_rooms enable row level security;
revoke all on table public.game_rooms from anon, authenticated;
grant select on table public.game_rooms to authenticated;
drop policy if exists "room members can read their room" on public.game_rooms;
create policy "room members can read their room" on public.game_rooms
for select to authenticated
using (
  host_id = auth.uid()
  or exists (
    select 1 from jsonb_array_elements(players) p
    where p->>'user_id' = auth.uid()::text
  )
);

create or replace function public.create_barutpoly_room(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
  v_room public.game_rooms;
begin
  if auth.uid() is null then raise exception 'Oturum bulunamadı.'; end if;
  if length(trim(coalesce(p_name,''))) < 2 or length(trim(p_name)) > 20 then
    raise exception 'Oyuncu adı 2-20 karakter olmalı.';
  end if;
  loop
    v_code := lpad((floor(random()*1000000))::int::text,6,'0');
    exit when not exists(select 1 from public.game_rooms where room_code=v_code and status <> 'finished');
  end loop;
  insert into public.game_rooms(room_code,host_id,players)
  values(v_code,auth.uid(),jsonb_build_array(jsonb_build_object('user_id',auth.uid(),'name',trim(p_name),'seat',0)))
  returning * into v_room;
  return jsonb_build_object('id',v_room.id,'code',v_room.room_code,'players',v_room.players,'state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;
$$;

create or replace function public.join_barutpoly_room(p_code text,p_name text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms;
  v_players jsonb;
  v_seat int;
begin
  if auth.uid() is null then raise exception 'Oturum bulunamadı.'; end if;
  if length(trim(coalesce(p_name,''))) < 2 or length(trim(p_name)) > 20 then
    raise exception 'Oyuncu adı 2-20 karakter olmalı.';
  end if;
  select * into v_room from public.game_rooms where room_code=trim(p_code) and status in ('waiting','playing') for update;
  if not found then raise exception 'Oda bulunamadı veya sona ermiş.'; end if;
  if exists(select 1 from jsonb_array_elements(v_room.players) p where p->>'user_id'=auth.uid()::text) then
    return jsonb_build_object('id',v_room.id,'code',v_room.room_code,'players',v_room.players,'state',v_room.state,'version',v_room.state_version,'status',v_room.status);
  end if;
  if v_room.status <> 'waiting' then raise exception 'Oyun başlamış; yeni oyuncu katılamaz.'; end if;
  if jsonb_array_length(v_room.players)>=4 then raise exception 'Oda dolu. En fazla 4 oyuncu katılabilir.'; end if;
  v_seat := jsonb_array_length(v_room.players);
  v_players := v_room.players || jsonb_build_array(jsonb_build_object('user_id',auth.uid(),'name',trim(p_name),'seat',v_seat));
  update public.game_rooms set players=v_players,updated_at=now() where id=v_room.id returning * into v_room;
  return jsonb_build_object('id',v_room.id,'code',v_room.room_code,'players',v_room.players,'state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;
$$;

create or replace function public.start_barutpoly_game(p_room_id uuid,p_initial_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare v_room public.game_rooms;
begin
  select * into v_room from public.game_rooms where id=p_room_id for update;
  if not found or v_room.host_id <> auth.uid() then raise exception 'Yalnızca oda sahibi oyunu başlatabilir.'; end if;
  if jsonb_array_length(v_room.players)<2 then raise exception 'Oyun için en az 2 oyuncu gerekli.'; end if;
  if v_room.status <> 'waiting' then raise exception 'Oyun zaten başlatılmış.'; end if;
  update public.game_rooms set state=p_initial_state,status='playing',state_version=state_version+1,updated_at=now()
  where id=p_room_id returning * into v_room;
  return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status,'players',v_room.players);
end;
$$;

create or replace function public.publish_barutpoly_state(p_room_id uuid,p_state jsonb,p_expected_version bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms;
  v_current_turn int;
  v_submitted_turn int;
  v_active_user text;
  v_next_turn int;
  v_i int;
  v_alive jsonb;
begin
  select * into v_room from public.game_rooms where id=p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'Aktif oyun bulunamadı.'; end if;
  if v_room.state_version <> p_expected_version then raise exception 'Oyun güncellendi. Son durumu yeniden yükleyin.'; end if;
  if jsonb_typeof(v_room.state) <> 'object' or jsonb_typeof(p_state) <> 'object' then
    raise exception 'Geçersiz oyun durumu.';
  end if;

  -- Yetki, istemcinin gönderdiği sıraya değil sunucuda kayıtlı mevcut sıraya göre belirlenir.
  v_current_turn := coalesce((v_room.state->>'currentPlayer')::int,-1);
  if v_current_turn < 0 or v_current_turn >= jsonb_array_length(v_room.players) then
    raise exception 'Sunucudaki oyuncu sırası geçersiz.';
  end if;
  v_active_user := v_room.players->v_current_turn->>'user_id';
  if v_active_user is distinct from auth.uid()::text then
    raise exception 'Sırası olmayan oyuncu oyun durumunu değiştiremez.';
  end if;

  v_submitted_turn := coalesce((p_state->>'currentPlayer')::int,-1);
  if v_submitted_turn < 0 or v_submitted_turn >= jsonb_array_length(v_room.players) then
    raise exception 'Gönderilen oyuncu sırası geçersiz.';
  end if;

  -- Aynı oyuncunun çift zar/ekstra hamle hakkı korunur. Sıra değişiyorsa
  -- sıradaki hayatta olan koltuğa geçilmesine izin verilir.
  if v_submitted_turn <> v_current_turn then
    v_alive := p_state->'playerAlive';
    if jsonb_typeof(v_alive) <> 'array' then
      raise exception 'Oyuncu durumları eksik.';
    end if;
    v_next_turn := -1;
    for v_i in 1..jsonb_array_length(v_room.players) loop
      v_next_turn := (v_current_turn + v_i) % jsonb_array_length(v_room.players);
      if coalesce((v_alive->>v_next_turn)::boolean,false) then exit; end if;
      v_next_turn := -1;
    end loop;
    if v_next_turn <> v_submitted_turn then
      raise exception 'Sıra yalnızca sonraki aktif oyuncuya geçirilebilir.';
    end if;
  end if;

  update public.game_rooms
  set state=p_state,
      status=case when coalesce((p_state->>'gameFinished')::boolean,false) then 'finished' else 'playing' end,
      state_version=state_version+1,updated_at=now()
  where id=p_room_id returning * into v_room;
  return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;
$$;

revoke execute on function public.create_barutpoly_room(text) from public, anon;
grant execute on function public.create_barutpoly_room(text) to authenticated;
revoke execute on function public.join_barutpoly_room(text,text) from public, anon;
grant execute on function public.join_barutpoly_room(text,text) to authenticated;
revoke execute on function public.start_barutpoly_game(uuid,jsonb) from public, anon;
grant execute on function public.start_barutpoly_game(uuid,jsonb) to authenticated;
revoke execute on function public.publish_barutpoly_state(uuid,jsonb,bigint) from public, anon;
grant execute on function public.publish_barutpoly_state(uuid,jsonb,bigint) to authenticated;


-- Hardened policy and function definitions. Keep this section in sync with migrations.
drop policy if exists "room members can read their room" on public.game_rooms;
create policy "room members can read their room" on public.game_rooms
for select to authenticated
using (
  host_id = (select auth.uid())
  or exists (
    select 1 from jsonb_array_elements(players) p
    where p->>'user_id' = (select auth.uid())::text
  )
);

create or replace function public.start_barutpoly_game(p_room_id uuid,p_initial_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms;
  v_i int;
  v_count int;
begin
  select * into v_room from public.game_rooms where id=p_room_id for update;
  if not found or auth.uid() is null or v_room.host_id is distinct from auth.uid() then
    raise exception 'Yalnızca oda sahibi oyunu başlatabilir.';
  end if;
  if jsonb_array_length(v_room.players)<2 then raise exception 'Oyun için en az 2 oyuncu gerekli.'; end if;
  if v_room.status <> 'waiting' then raise exception 'Oyun zaten başlatılmış.'; end if;
  if jsonb_typeof(p_initial_state) <> 'object'
     or coalesce((p_initial_state->>'currentPlayer')::int,-1) <> 0
     or jsonb_typeof(p_initial_state->'playerAlive') <> 'array'
     or jsonb_array_length(p_initial_state->'playerAlive') <> 4 then
    raise exception 'Başlangıç oyun durumu geçersiz.';
  end if;
  v_count := jsonb_array_length(v_room.players);
  for v_i in 0..3 loop
    if coalesce((p_initial_state->'playerAlive'->>v_i)::boolean,false) <> (v_i < v_count) then
      raise exception 'Aktif oyuncu koltukları oda üyeleriyle eşleşmiyor.';
    end if;
  end loop;
  update public.game_rooms set state=p_initial_state,status='playing',state_version=state_version+1,updated_at=now()
  where id=p_room_id returning * into v_room;
  return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status,'players',v_room.players);
end;
$$;

create or replace function public.publish_barutpoly_state(p_room_id uuid,p_state jsonb,p_expected_version bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms;
  v_current_turn int;
  v_submitted_turn int;
  v_active_user text;
  v_next_turn int;
  v_i int;
  v_alive jsonb;
  v_count int;
  v_alive_count int;
begin
  select * into v_room from public.game_rooms where id=p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'Aktif oyun bulunamadı.'; end if;
  if v_room.state_version <> p_expected_version then raise exception 'Oyun güncellendi. Son durumu yeniden yükleyin.'; end if;
  if jsonb_typeof(v_room.state) <> 'object' or jsonb_typeof(p_state) <> 'object'
     or jsonb_typeof(p_state->'playerAlive') <> 'array'
     or jsonb_array_length(p_state->'playerAlive') <> 4
     or jsonb_typeof(p_state->'pawnBalances') <> 'array'
     or jsonb_array_length(p_state->'pawnBalances') <> 4 then
    raise exception 'Geçersiz oyun durumu.';
  end if;
  v_count := jsonb_array_length(v_room.players);
  for v_i in v_count..3 loop
    if coalesce((p_state->'playerAlive'->>v_i)::boolean,false) then
      raise exception 'Oda dışındaki oyuncu etkinleştirilemez.';
    end if;
  end loop;
  select count(*) into v_alive_count
  from jsonb_array_elements(p_state->'playerAlive') as player_alive(value)
  where player_alive.value = 'true'::jsonb;

  v_current_turn := coalesce((v_room.state->>'currentPlayer')::int,-1);
  if v_current_turn < 0 or v_current_turn >= v_count then
    raise exception 'Sunucudaki oyuncu sırası geçersiz.';
  end if;
  v_active_user := v_room.players->v_current_turn->>'user_id';
  if v_active_user is distinct from auth.uid()::text then
    raise exception 'Sırası olmayan oyuncu oyun durumunu değiştiremez.';
  end if;

  v_submitted_turn := coalesce((p_state->>'currentPlayer')::int,-1);
  if v_submitted_turn = -1 and coalesce((p_state->>'gameFinished')::boolean,false) and v_alive_count = 0 then
    null;
  elsif v_submitted_turn < 0 or v_submitted_turn >= v_count then
    raise exception 'Gönderilen oyuncu sırası geçersiz.';
  elsif v_submitted_turn <> v_current_turn then
    v_alive := p_state->'playerAlive';
    v_next_turn := -1;
    for v_i in 1..v_count loop
      v_next_turn := (v_current_turn + v_i) % v_count;
      if coalesce((v_alive->>v_next_turn)::boolean,false) then exit; end if;
      v_next_turn := -1;
    end loop;
    if v_next_turn <> v_submitted_turn then
      raise exception 'Sıra yalnızca sonraki aktif oyuncuya geçirilebilir.';
    end if;
  end if;

  update public.game_rooms
  set state=p_state,
      status=case when coalesce((p_state->>'gameFinished')::boolean,false) then 'finished' else 'playing' end,
      state_version=state_version+1,updated_at=now()
  where id=p_room_id returning * into v_room;
  return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;
$$;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='game_rooms') then
    alter publication supabase_realtime add table public.game_rooms;
  end if;
end $$;
