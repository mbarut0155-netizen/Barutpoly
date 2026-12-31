-- Players who leave are marked as departed; seats stay stable so the remaining
-- players keep their existing game-state indexes. Started rooms are immutable
-- with respect to membership: no one can join after the host starts the game.

create or replace function public.join_barutpoly_room(p_code text,p_name text)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_room public.game_rooms; v_players jsonb; v_seat int; v_existing jsonb;
begin
 if auth.uid() is null then raise exception 'Oturum bulunamadı.'; end if;
 if length(trim(coalesce(p_name,'')))<2 or length(trim(p_name))>20 then raise exception 'Oyuncu adı 2-20 karakter olmalı.'; end if;
 select * into v_room from public.game_rooms where room_code=trim(p_code) and status='waiting' for update;
 if not found then raise exception 'Oda bulunamadı veya oyun başlamış. Başlamış oyunlara sonradan katılınamaz.'; end if;
 select p.value into v_existing from jsonb_array_elements(v_room.players) p(value) where p.value->>'user_id'=auth.uid()::text limit 1;
 if v_existing is not null then
  if coalesce((v_existing->>'departed')::boolean,false) then raise exception 'Bu oyundan ayrıldığın için tekrar katılamazsın.'; end if;
  return jsonb_build_object('id',v_room.id,'code',v_room.room_code,'host_id',v_room.host_id,'players',v_room.players,'state',v_room.state,'version',v_room.state_version,'status',v_room.status);
 end if;
 if jsonb_array_length(v_room.players)>=4 then raise exception 'Oda dolu. En fazla 4 oyuncu katılabilir.'; end if;
 v_seat:=jsonb_array_length(v_room.players);
 v_players:=v_room.players||jsonb_build_array(jsonb_build_object('user_id',auth.uid(),'name',trim(p_name),'seat',v_seat,'departed',false));
 update public.game_rooms set players=v_players,updated_at=now() where id=v_room.id returning * into v_room;
 return jsonb_build_object('id',v_room.id,'code',v_room.room_code,'host_id',v_room.host_id,'players',v_room.players,'state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;$function$;

create or replace function public.start_barutpoly_game(p_room_id uuid,p_initial_state jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_room public.game_rooms; v_i int; v_active int; v_expected boolean; v_first_seat int;
begin
 select * into v_room from public.game_rooms where id=p_room_id for update;
 if not found or auth.uid() is null or v_room.host_id is distinct from auth.uid() then raise exception 'Yalnızca oda sahibi oyunu başlatabilir.'; end if;
 select count(*),min(coalesce((p.value->>'seat')::int,p.ordinality::int-1)) into v_active,v_first_seat
 from jsonb_array_elements(v_room.players) with ordinality p(value,ordinality)
 where not coalesce((p.value->>'departed')::boolean,false);
 if v_active<2 then raise exception 'Oyun için en az 2 oyuncu gerekli.'; end if;
 if v_room.status<>'waiting' then raise exception 'Oyun zaten başlatılmış.'; end if;
 if jsonb_typeof(p_initial_state)<>'object' or coalesce((p_initial_state->>'currentPlayer')::int,-1)<>v_first_seat or jsonb_typeof(p_initial_state->'playerAlive')<>'array' or jsonb_array_length(p_initial_state->'playerAlive')<>4 then raise exception 'Başlangıç oyun durumu geçersiz.'; end if;
 for v_i in 0..3 loop
  select exists(select 1 from jsonb_array_elements(v_room.players) with ordinality p(value,ordinality) where coalesce((p.value->>'seat')::int,p.ordinality::int-1)=v_i and not coalesce((p.value->>'departed')::boolean,false)) into v_expected;
  if coalesce((p_initial_state->'playerAlive'->>v_i)::boolean,false)<>v_expected then raise exception 'Aktif oyuncu koltukları oda üyeleriyle eşleşmiyor.'; end if;
 end loop;
 update public.game_rooms set state=p_initial_state,status='playing',state_version=state_version+1,updated_at=now() where id=p_room_id returning * into v_room;
 return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status,'players',v_room.players);
end;$function$;

create or replace function public.leave_barutpoly_room(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_room public.game_rooms; v_players jsonb; v_state jsonb; v_seat int; v_i int; v_alive int; v_next int;
begin
 if auth.uid() is null then raise exception 'Oturum bulunamadı.'; end if;
 select * into v_room from public.game_rooms where id=p_room_id for update;
 if not found then raise exception 'Oda bulunamadı.'; end if;
 select coalesce((p.value->>'seat')::int,p.ordinality::int-1) into v_seat
 from jsonb_array_elements(v_room.players) with ordinality p(value,ordinality)
 where p.value->>'user_id'=auth.uid()::text and not coalesce((p.value->>'departed')::boolean,false) limit 1;
 if v_seat is null then raise exception 'Bu oyuncu zaten odadan ayrılmış.'; end if;
 select jsonb_agg(case when p.value->>'user_id'=auth.uid()::text then jsonb_set(p.value,'{departed}','true'::jsonb,true) else p.value end order by p.ordinality)
 into v_players from jsonb_array_elements(v_room.players) with ordinality p(value,ordinality);
 v_state:=v_room.state;
 if v_room.status='playing' and jsonb_typeof(v_state)='object' and jsonb_typeof(v_state->'playerAlive')='array' then
  v_state:=jsonb_set(v_state,ARRAY['playerAlive',v_seat::text],'false'::jsonb,true);
  select count(*) into v_alive from jsonb_array_elements(v_state->'playerAlive') x(value) where x.value='true'::jsonb;
  if v_alive<=1 then
   v_state:=jsonb_set(v_state,'{gameFinished}','true'::jsonb,true);
   v_state:=jsonb_set(v_state,'{currentPlayer}','-1'::jsonb,true);
  elsif coalesce((v_state->>'currentPlayer')::int,-1)=v_seat then
   v_next:=-1;
   for v_i in 1..4 loop
    v_next:=(v_seat+v_i)%4;
    if coalesce((v_state->'playerAlive'->>v_next)::boolean,false) then exit; end if;
    v_next:=-1;
   end loop;
   v_state:=jsonb_set(v_state,'{currentPlayer}',to_jsonb(v_next),true);
  end if;
 end if;
 update public.game_rooms
 set players=v_players,state=v_state,
     status=case when v_room.status='playing' and coalesce((v_state->>'gameFinished')::boolean,false) then 'finished' else v_room.status end,
     host_id=case when host_id=auth.uid() and v_room.status='waiting' then coalesce((select (p.value->>'user_id')::uuid from jsonb_array_elements(v_players) p(value) where not coalesce((p.value->>'departed')::boolean,false) order by (p.value->>'seat')::int limit 1),host_id) else host_id end,
     state_version=state_version+1,updated_at=now()
 where id=p_room_id returning * into v_room;
 return jsonb_build_object('id',v_room.id,'players',v_room.players,'state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;$function$;

create or replace function public.publish_barutpoly_state(p_room_id uuid,p_state jsonb,p_expected_version bigint)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_room public.game_rooms; v_current_turn int; v_submitted_turn int; v_active_user text; v_next_turn int; v_i int; v_alive jsonb; v_count int; v_alive_count int; v_seat int;
begin
 select * into v_room from public.game_rooms where id=p_room_id for update;
 if not found or v_room.status<>'playing' then raise exception 'Aktif oyun bulunamadı.'; end if;
 if v_room.state_version<>p_expected_version then raise exception 'Oyun güncellendi. Son durumu yeniden yükleyin.'; end if;
 if jsonb_typeof(v_room.state)<>'object' or jsonb_typeof(p_state)<>'object' or jsonb_typeof(p_state->'playerAlive')<>'array' or jsonb_array_length(p_state->'playerAlive')<>4 or jsonb_typeof(p_state->'pawnBalances')<>'array' or jsonb_array_length(p_state->'pawnBalances')<>4 then raise exception 'Geçersiz oyun durumu.'; end if;
 v_count:=jsonb_array_length(v_room.players);
 for v_i in v_count..3 loop
  if coalesce((p_state->'playerAlive'->>v_i)::boolean,false) then raise exception 'Oda dışındaki oyuncu etkinleştirilemez.'; end if;
 end loop;
 for v_i in 0..v_count-1 loop
  v_seat:=coalesce((v_room.players->v_i->>'seat')::int,v_i);
  if coalesce((v_room.players->v_i->>'departed')::boolean,false) and coalesce((p_state->'playerAlive'->>v_seat)::boolean,false) then raise exception 'Masadan ayrılan oyuncu yeniden etkinleştirilemez.'; end if;
 end loop;
 select count(*) into v_alive_count from jsonb_array_elements(p_state->'playerAlive') as player_alive(value) where player_alive.value='true'::jsonb;
 v_current_turn:=coalesce((v_room.state->>'currentPlayer')::int,-1);
 if v_current_turn<0 or v_current_turn>=v_count then raise exception 'Sunucudaki oyuncu sırası geçersiz.'; end if;
 v_active_user:=v_room.players->v_current_turn->>'user_id';
 if v_active_user is distinct from auth.uid()::text or coalesce((v_room.players->v_current_turn->>'departed')::boolean,false) then raise exception 'Sırası olmayan oyuncu oyun durumunu değiştiremez.'; end if;
 v_submitted_turn:=coalesce((p_state->>'currentPlayer')::int,-1);
 if v_submitted_turn=-1 and coalesce((p_state->>'gameFinished')::boolean,false) and v_alive_count<=1 then null;
 elsif v_submitted_turn<0 or v_submitted_turn>=v_count then raise exception 'Gönderilen oyuncu sırası geçersiz.';
 elsif v_submitted_turn<>v_current_turn then
  v_alive:=p_state->'playerAlive';v_next_turn:=-1;
  for v_i in 1..v_count loop
   v_next_turn:=(v_current_turn+v_i)%v_count;
   if coalesce((v_alive->>v_next_turn)::boolean,false) then exit; end if;
   v_next_turn:=-1;
  end loop;
  if v_next_turn<>v_submitted_turn then raise exception 'Sıra yalnızca sonraki aktif oyuncuya geçirilebilir.'; end if;
 end if;
 update public.game_rooms set state=p_state,status=case when coalesce((p_state->>'gameFinished')::boolean,false) then 'finished' else 'playing' end,state_version=state_version+1,updated_at=now() where id=p_room_id returning * into v_room;
 return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;$function$;

revoke all on function public.leave_barutpoly_room(uuid) from public,anon;
grant execute on function public.leave_barutpoly_room(uuid) to authenticated;
drop function if exists public.close_barutpoly_room(uuid);
