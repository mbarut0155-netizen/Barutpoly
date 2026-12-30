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
   v_value:=(v_base+floor(coalesce((v_deed->>'totalRentEarned')::numeric,0)/2500)::bigint*300-coalesce((v_deed->>'valuePenalty')::bigint,0));
  END IF;
  IF coalesce((v_deed->>'mortgaged')::boolean,false) THEN v_value:=round(v_value::numeric*0.4)::bigint; END IF;
  v_total:=v_total+v_value;
 END LOOP;
 FOR v_group IN SELECT ARRAY[1,3] UNION ALL SELECT ARRAY[5,6,9] UNION ALL SELECT ARRAY[10,13,15] UNION ALL SELECT ARRAY[18,20,22] UNION ALL SELECT ARRAY[23,25,27] UNION ALL SELECT ARRAY[29,32,33] UNION ALL SELECT ARRAY[35,36,37] UNION ALL SELECT ARRAY[38,39] LOOP
  v_has_incoming:=false; v_was_complete:=true; v_will_complete:=true;
  FOREACH v_member IN ARRAY v_group LOOP
   v_incoming:=p_assets @> jsonb_build_array(v_member); IF v_incoming THEN v_has_incoming:=true; END IF;
   v_deed:=p_state->'propertyOwnership'->v_member::text;
   IF (coalesce((v_deed->>'owner')::integer,-1)<>p_receiver AND coalesce((v_deed->>'coOwner')::integer,-1)<>p_receiver) OR coalesce((v_deed->>'mortgaged')::boolean,false) THEN v_was_complete:=false; END IF;
   IF NOT v_incoming AND ((coalesce((v_deed->>'owner')::integer,-1)<>p_receiver AND coalesce((v_deed->>'coOwner')::integer,-1)<>p_receiver) OR coalesce((v_deed->>'mortgaged')::boolean,false)) THEN v_will_complete:=false;
   ELSIF v_incoming AND coalesce((v_deed->>'mortgaged')::boolean,false) THEN v_will_complete:=false; END IF;
  END LOOP;
  IF v_has_incoming AND v_will_complete AND NOT v_was_complete THEN v_group_bonus:=v_group_bonus+5000; END IF;
 END LOOP;
 RETURN v_total+v_group_bonus;
END;
$function$
