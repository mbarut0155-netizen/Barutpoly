CREATE OR REPLACE FUNCTION public.barutpoly_trade_side_value(p_state jsonb, p_receiver integer, p_assets jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
DECLARE v_asset text; v_index integer; v_base bigint; v_value bigint; v_deed jsonb; v_total bigint:=0; v_group integer[]; v_member integer; v_incoming boolean; v_was_complete boolean; v_will_complete boolean; v_has_incoming boolean; v_group_bonus bigint:=0;
BEGIN
 IF jsonb_typeof(p_assets)<>'array' THEN RETURN 0; END IF;
 FOR v_asset IN SELECT jsonb_array_elements_text(p_assets) LOOP
  IF v_asset !~ '^[0-9]{1,2}$' THEN RAISE EXCEPTION 'Takas tapusu geçersiz.'; END IF;
  v_index:=v_asset::integer;
  v_base:=CASE v_index
   WHEN 1 THEN 500 WHEN 3 THEN 500 WHEN 5 THEN 1500 WHEN 6 THEN 1500 WHEN 9 THEN 1500
   WHEN 10 THEN 2000 WHEN 13 THEN 2000 WHEN 15 THEN 2000 WHEN 18 THEN 2500 WHEN 20 THEN 2500 WHEN 22 THEN 2500
   WHEN 23 THEN 3000 WHEN 25 THEN 3000 WHEN 27 THEN 3000 WHEN 29 THEN 3500 WHEN 32 THEN 3500 WHEN 33 THEN 3500
   WHEN 35 THEN 4500 WHEN 36 THEN 4500 WHEN 37 THEN 4500 WHEN 38 THEN 5500 WHEN 39 THEN 5500
   WHEN 4 THEN 2000 WHEN 14 THEN 2000 WHEN 26 THEN 2000 WHEN 34 THEN 2000 WHEN 8 THEN 1500 WHEN 21 THEN 1500 ELSE 0 END;
  IF v_base<=0 THEN RAISE EXCEPTION 'Takas tapusu geçersiz.'; END IF;
  v_deed:=p_state->'propertyOwnership'->v_asset; v_value:=v_base;
  IF v_index IN (1,3,5,6,9,10,13,15,18,20,22,23,25,27,29,32,33,35,36,37,38,39) THEN
   v_value:=greatest(0,v_base+floor(coalesce((v_deed->>'totalRentEarned')::numeric,0)/2500)::bigint*300-coalesce((v_deed->>'valuePenalty')::bigint,0));
  END IF;
  IF coalesce((v_deed->>'mortgaged')::boolean,false) THEN v_value:=round(v_value::numeric*0.4)::bigint; END IF;
  v_total:=v_total+v_value;
 END LOOP;
 FOR v_group IN SELECT ARRAY[1,3] UNION ALL SELECT ARRAY[5,6,9] UNION ALL SELECT ARRAY[10,13,15] UNION ALL SELECT ARRAY[18,20,22] UNION ALL SELECT ARRAY[23,25,27] UNION ALL SELECT ARRAY[29,32,33] UNION ALL SELECT ARRAY[35,36,37] UNION ALL SELECT ARRAY[38,39] LOOP
  v_has_incoming:=false; v_was_complete:=true; v_will_complete:=true;
  FOREACH v_member IN ARRAY v_group LOOP
   v_incoming:=p_assets @> jsonb_build_array(v_member); IF v_incoming THEN v_has_incoming:=true; END IF;
   v_deed:=p_state->'propertyOwnership'->v_member::text;
   IF coalesce((v_deed->>'owner')::integer,-1)<>p_receiver OR coalesce((v_deed->>'mortgaged')::boolean,false) THEN v_was_complete:=false; END IF;
   IF NOT v_incoming AND (coalesce((v_deed->>'owner')::integer,-1)<>p_receiver OR coalesce((v_deed->>'mortgaged')::boolean,false)) THEN v_will_complete:=false;
   ELSIF v_incoming AND coalesce((v_deed->>'mortgaged')::boolean,false) THEN v_will_complete:=false; END IF;
  END LOOP;
  IF v_has_incoming AND v_will_complete AND NOT v_was_complete THEN v_group_bonus:=v_group_bonus+5000; END IF;
 END LOOP;
 RETURN v_total+v_group_bonus;
END;
$function$

REVOKE ALL ON FUNCTION public.barutpoly_trade_side_value(jsonb,integer,jsonb) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.respond_barutpoly_trade(p_room_id uuid, p_offer_id text, p_accept boolean, p_expected_version bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_room public.game_rooms;
  v_state jsonb;
  v_offer jsonb;
  v_requested jsonb;
  v_offered jsonb;
  v_property jsonb;
  v_asset text;
  v_from int;
  v_to int;
  v_count int;
  v_unique int;
  v_level int;
  v_house_cost int;
  v_refund bigint;
  v_requested_value bigint := 0;
  v_offered_value bigint := 0;
  v_proposer_cash bigint := 0;
  v_recipient_cash bigint := 0;
begin
  if auth.uid() is null then raise exception 'Takas yanıtı için oyuncu girişi gerekli.'; end if;
  select * into v_room from public.game_rooms where id=p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'Aktif oyun bulunamadı.'; end if;
  if v_room.state_version <> p_expected_version then raise exception 'Oyun güncellendi. Takas teklifini yeniden kontrol et.'; end if;
  v_state := v_room.state;
  v_offer := v_state->'pendingTrade';
  if jsonb_typeof(v_offer) <> 'object' or v_offer->>'id' is distinct from p_offer_id or v_offer->>'status' is distinct from 'pending' then
    raise exception 'Bu takas teklifi artık geçerli değil.';
  end if;
  v_from := coalesce((v_offer->>'from')::int, -1);
  v_to := coalesce((v_offer->>'to')::int, -1);
  if v_from < 0 or v_from >= jsonb_array_length(v_room.players) or v_to < 0 or v_to >= jsonb_array_length(v_room.players) or v_from = v_to then
    raise exception 'Takas oyuncuları geçersiz.';
  end if;
  if coalesce((v_state->>'currentPlayer')::int, -1) <> v_from then raise exception 'Takas teklifi artık geçerli oyuncunun sırasına ait değil.'; end if;
  if v_room.players->v_to->>'user_id' is distinct from auth.uid()::text then raise exception 'Bu takas teklifini yalnızca teklifin gönderildiği oyuncu yanıtlayabilir.'; end if;
  if coalesce((v_state->'playerAlive'->>v_from)::boolean, false) is not true or coalesce((v_state->'playerAlive'->>v_to)::boolean, false) is not true then
    raise exception 'İflas eden oyuncular takas yapamaz.';
  end if;
  v_requested := v_offer->'requested';
  v_offered := v_offer->'offered';
  if p_accept is true then
    v_requested_value := public.barutpoly_trade_side_value(v_state,v_from,v_requested);
    v_offered_value := public.barutpoly_trade_side_value(v_state,v_to,v_offered);
    if v_requested_value > v_offered_value then v_proposer_cash := v_requested_value-v_offered_value;
    elsif v_offered_value > v_requested_value then v_recipient_cash := v_offered_value-v_requested_value; end if;
    if v_proposer_cash > coalesce((v_state->'pawnBalances'->>v_from)::bigint,0) then raise exception 'Teklif eden oyuncunun nakit farkı yetersiz.'; end if;
    if v_recipient_cash > coalesce((v_state->'pawnBalances'->>v_to)::bigint,0) then raise exception 'Bu takası kabul etmek için nakit farkı ödeyemiyorsun.'; end if;
    if v_proposer_cash > 0 then
      v_state:=jsonb_set(v_state,array['pawnBalances',v_from::text],to_jsonb(coalesce((v_state->'pawnBalances'->>v_from)::bigint,0)-v_proposer_cash),true);
      v_state:=jsonb_set(v_state,array['pawnBalances',v_to::text],to_jsonb(coalesce((v_state->'pawnBalances'->>v_to)::bigint,0)+v_proposer_cash),true);
    elsif v_recipient_cash > 0 then
      v_state:=jsonb_set(v_state,array['pawnBalances',v_to::text],to_jsonb(coalesce((v_state->'pawnBalances'->>v_to)::bigint,0)-v_recipient_cash),true);
      v_state:=jsonb_set(v_state,array['pawnBalances',v_from::text],to_jsonb(coalesce((v_state->'pawnBalances'->>v_from)::bigint,0)+v_recipient_cash),true);
    end if;
    if jsonb_typeof(v_requested) <> 'array' or jsonb_typeof(v_offered) <> 'array'
       or jsonb_array_length(v_requested) < 1 or jsonb_array_length(v_offered) < 1
       or jsonb_array_length(v_requested) > 40 or jsonb_array_length(v_offered) > 40 then
      raise exception 'Takas varlık listesi geçersiz.';
    end if;
    select count(*),count(distinct value) into v_count,v_unique from jsonb_array_elements_text(v_requested) as x(value);
    if v_count <> v_unique then raise exception 'Aynı tapu birden fazla seçilemez.'; end if;
    select count(*),count(distinct value) into v_count,v_unique from jsonb_array_elements_text(v_offered) as x(value);
    if v_count <> v_unique then raise exception 'Aynı tapu birden fazla seçilemez.'; end if;
    if exists (select 1 from jsonb_array_elements_text(v_requested) as requested(value)
      join jsonb_array_elements_text(v_offered) as offered(value) on requested.value=offered.value) then
      raise exception 'Aynı tapu iki tarafta birden takas edilemez.';
    end if;
    for v_asset in select jsonb_array_elements_text(v_requested) loop
      if v_asset !~ '^[0-9]{1,2}$' or v_asset::int > 39 then raise exception 'Takas tapusu geçersiz.'; end if;
      v_property := v_state->'propertyOwnership'->v_asset;
      v_level := coalesce((v_property->>'houses')::int,0);
      if jsonb_typeof(v_property) <> 'object' or coalesce((v_property->>'owner')::int,-1) <> v_to
         or v_property->>'coOwner' is not null or v_level < 0 or v_level > 6
         or (v_level > 0 and v_asset::int not in (1,3,5,6,9,10,13,15,18,20,22,23,25,27,29,32,33,35,36,37,38,39)) then
        raise exception 'Alınmak istenen tapulardan biri artık takasa uygun değil.';
      end if;
      v_house_cost := case v_asset::int when 1 then 500 when 3 then 500 when 5 then 500 when 6 then 500 when 9 then 500 when 10 then 1000 when 13 then 1000 when 15 then 1000 when 18 then 1000 when 20 then 1000 when 22 then 1000 when 23 then 1500 when 25 then 1500 when 27 then 1500 when 29 then 1500 when 32 then 1500 when 33 then 1500 when 35 then 1500 when 36 then 2000 when 37 then 2000 when 38 then 2000 when 39 then 2000 else 0 end;
      v_refund := floor(v_house_cost::numeric / 2) * v_level;
      if v_refund > 0 then
        v_state := jsonb_set(v_state,array['pawnBalances',v_to::text],to_jsonb(coalesce((v_state->'pawnBalances'->>v_to)::bigint,0)+v_refund),true);
        v_state := jsonb_set(v_state,array['propertyOwnership',v_asset,'houses'],'0'::jsonb,true);
      end if;
      v_state := jsonb_set(v_state,array['propertyOwnership',v_asset,'owner'],to_jsonb(v_from),false);
      if coalesce((v_property->>'mortgaged')::boolean,false) then
        v_state := jsonb_set(v_state,array['propertyOwnership',v_asset,'mortgagedBy'],to_jsonb(v_from),true);
      end if;
      if v_state->>'logisticsStarredCard'=v_asset then v_state:=jsonb_set(v_state,'{logisticsStarredCard}','null'::jsonb,true); end if;
    end loop;
    for v_asset in select jsonb_array_elements_text(v_offered) loop
      if v_asset !~ '^[0-9]{1,2}$' or v_asset::int > 39 then raise exception 'Takas tapusu geçersiz.'; end if;
      v_property := v_state->'propertyOwnership'->v_asset;
      v_level := coalesce((v_property->>'houses')::int,0);
      if jsonb_typeof(v_property) <> 'object' or coalesce((v_property->>'owner')::int,-1) <> v_from
         or v_property->>'coOwner' is not null or v_level < 0 or v_level > 6
         or (v_level > 0 and v_asset::int not in (1,3,5,6,9,10,13,15,18,20,22,23,25,27,29,32,33,35,36,37,38,39)) then
        raise exception 'Verilmek istenen tapulardan biri artık takasa uygun değil.';
      end if;
      v_house_cost := case v_asset::int when 1 then 500 when 3 then 500 when 5 then 500 when 6 then 500 when 9 then 500 when 10 then 1000 when 13 then 1000 when 15 then 1000 when 18 then 1000 when 20 then 1000 when 22 then 1000 when 23 then 1500 when 25 then 1500 when 27 then 1500 when 29 then 1500 when 32 then 1500 when 33 then 1500 when 35 then 1500 when 36 then 2000 when 37 then 2000 when 38 then 2000 when 39 then 2000 else 0 end;
      v_refund := floor(v_house_cost::numeric / 2) * v_level;
      if v_refund > 0 then
        v_state := jsonb_set(v_state,array['pawnBalances',v_from::text],to_jsonb(coalesce((v_state->'pawnBalances'->>v_from)::bigint,0)+v_refund),true);
        v_state := jsonb_set(v_state,array['propertyOwnership',v_asset,'houses'],'0'::jsonb,true);
      end if;
      v_state := jsonb_set(v_state,array['propertyOwnership',v_asset,'owner'],to_jsonb(v_to),false);
      if coalesce((v_property->>'mortgaged')::boolean,false) then
        v_state := jsonb_set(v_state,array['propertyOwnership',v_asset,'mortgagedBy'],to_jsonb(v_to),true);
      end if;
      if v_state->>'logisticsStarredCard'=v_asset then v_state:=jsonb_set(v_state,'{logisticsStarredCard}','null'::jsonb,true); end if;
    end loop;
  end if;
  v_state := jsonb_set(v_state,'{pendingTrade}','null'::jsonb,true);
  v_state := jsonb_set(v_state,'{lastTradeResult}',jsonb_build_object(
    'id',p_offer_id,'proposer',v_from,'recipient',v_to,'accepted',coalesce(p_accept,false),
    'requested',coalesce(v_requested,'[]'::jsonb),'offered',coalesce(v_offered,'[]'::jsonb),
    'requestedValue',v_requested_value,'offeredValue',v_offered_value,'proposerCash',v_proposer_cash,'recipientCash',v_recipient_cash
  ),true);
  update public.game_rooms set state=v_state,
    status=case when coalesce((v_state->>'gameFinished')::boolean,false) then 'finished' else 'playing' end,
    state_version=state_version+1,updated_at=now()
  where id=p_room_id returning * into v_room;
  return jsonb_build_object('state',v_room.state,'version',v_room.state_version,'status',v_room.status);
end;
$function$
