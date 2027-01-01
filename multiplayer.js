/* Barutpoly multiplayer transport. Requires Supabase JS v2 and multiplayer-config.js. */
(function(root){
 "use strict";
 const api={client:null,user:null,room:null,subscription:null,pollTimer:null,version:0,onRoomChange:null};
 function config(){return root.BARUTPOLY_SUPABASE_CONFIG||{};}
 function ready(){
  const c=config();
  if(!root.supabase?.createClient||!c.url||!c.anonKey||c.url.includes("YOUR_")||c.anonKey.includes("YOUR_"))
   throw new Error("Çevrim içi oyun için Supabase adresi ve anon anahtarı henüz ayarlanmamış.");
  if(!api.client)api.client=root.supabase.createClient(c.url,c.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  return api.client;
 }
 async function signIn(){
  const client=ready();
  const {data,error}=await client.auth.getSession();
  if(error)throw error;
  if(data.session){api.user=data.session.user;return api.user;}
  const result=await client.auth.signInAnonymously();
  if(result.error)throw result.error;
  api.user=result.data.user;
  return api.user;
 }
 async function rpc(name,args){
  const client=ready();
  const result=await client.rpc(name,args);
  if(result.error)throw result.error;
  return result.data;
 }
 async function restoreRoom(code){
  const client=ready();
  const {data,error}=await client.auth.getSession();
  if(error)throw error;
  if(!data.session){
   const missing=new Error("Bu tarayıcıda kayıtlı oyuncu oturumu bulunamadı. Oda kodu korundu; aynı tarayıcı oturumunu geri yükleyip tekrar deneyin.");
   missing.code="BARUTPOLY_NO_SESSION";
   throw missing;
  }
  api.user=data.session.user;
  const room=await rpc("resume_barutpoly_room",{p_code:String(code).replace(/\D/g,"")});
  api.room=room;
  api.version=Number(room.version)||0;
  attach(room.id);
  return room;
 }
 async function createRoom(name){
  await signIn();
  const room=await rpc("create_barutpoly_room",{p_name:name});
  api.room=room;api.room.host_id=room.host_id||room.players?.find(p=>!p.departed)?.user_id;api.version=Number(room.version)||0;attach(room.id);return room;
 }
 async function joinRoom(code,name){
  await signIn();
  const room=await rpc("join_barutpoly_room",{p_code:String(code).replace(/\D/g,""),p_name:name});
  api.room=room;api.room.host_id=room.host_id||room.players?.find(p=>!p.departed)?.user_id;api.version=Number(room.version)||0;attach(room.id);return room;
 }
 function acceptRow(row){
  if(!row)return;
  const sameRoom=api.room&&api.room.id===row.id;
  const incomingVersion=Number(row.state_version)||0;
  const currentVersion=Number(api.version)||0;
  const incomingTime=Date.parse(row.updated_at||"")||0;
  const currentTime=Date.parse(api.room?.updated_at||"")||0;
  if(sameRoom&&incomingTime&&currentTime&&incomingTime<currentTime&&incomingVersion<=currentVersion)return;
  const stateChanged=!sameRoom||!api.room.state||incomingVersion>currentVersion||row.status!==api.room.status;
  const nextState=stateChanged?row.state:api.room.state;
  const playersChanged=!sameRoom||JSON.stringify(row.players)!==JSON.stringify(api.room.players);
  const roomChanged=stateChanged||playersChanged||row.status!==api.room.status;
  api.room={...api.room,id:row.id,code:row.room_code,host_id:row.host_id,players:row.players,state:nextState,status:row.status,updated_at:row.updated_at||api.room?.updated_at,state_version:Math.max(currentVersion,incomingVersion)};
  api.version=Math.max(currentVersion,incomingVersion);
  if(roomChanged&&typeof api.onRoomChange==="function")api.onRoomChange(api.room,{stateChanged});
 }
 async function refreshRoom(roomId){
  const result=await ready().from("game_rooms").select("*").eq("id",roomId).single();
  if(result.error)throw result.error;
  acceptRow(result.data);
  return api.room;
 }
 function attach(roomId){
  const client=ready();
  if(api.subscription)client.removeChannel(api.subscription);
  api.subscription=client.channel("barutpoly-room-"+roomId)
   .on("postgres_changes",{event:"UPDATE",schema:"public",table:"game_rooms",filter:"id=eq."+roomId},payload=>acceptRow(payload.new))
   .subscribe(status=>{if(status==="SUBSCRIBED")refreshRoom(roomId).catch(()=>{});});
  // Realtime teslimatı gecikirse oda üyeleri ve sıra durumu ekranda takılı kalmasın.
  api.pollTimer=root.setInterval(()=>{
   if(api.room&&api.room.id===roomId&&(!root.document||root.document.visibilityState!=="hidden"))refreshRoom(roomId).catch(()=>{});
  },6000);
 }
 async function startGame(roomId,state){
  const result=await rpc("start_barutpoly_game",{p_room_id:roomId,p_initial_state:state});
  api.version=Number(result.version)||0;
  if(api.room){api.room.state=state;api.room.state_version=api.version;}
  return result;
 }
 async function publishState(roomId,state){
  const result=await rpc("publish_barutpoly_state",{p_room_id:roomId,p_state:state,p_expected_version:api.version});
  api.version=Number(result.version)||api.version+1;
  if(api.room){api.room.state=state;api.room.state_version=api.version;}
  return result;
 }
 async function leaveRoom(roomId){
   const result=await rpc("leave_barutpoly_room",{p_room_id:roomId});
   if(api.room){api.room.players=result.players;api.room.state=result.state;api.room.status=result.status;api.room.state_version=Number(result.version)||api.version;}
   return result;
  }
  async function respondToTrade(roomId,offerId,accept){
  const result=await rpc("respond_barutpoly_trade",{p_room_id:roomId,p_offer_id:String(offerId),p_accept:!!accept,p_expected_version:api.version});
  api.version=Number(result.version)||api.version+1;
  if(api.room){api.room.state=result.state;api.room.status=result.status||api.room.status;api.room.state_version=api.version;}
  return result;
 }
 async function respondToPaymentAgreement(roomId,offerId,accept){
  const result=await rpc("respond_barutpoly_agreement",{p_room_id:roomId,p_offer_id:String(offerId),p_accept:!!accept,p_expected_version:api.version});
  api.version=Number(result.version)||api.version+1;
  if(api.room){api.room.state=result.state;api.room.status=result.status||api.room.status;api.room.state_version=api.version;}
  return result;
 }
 function disconnect(){
  if(api.client&&api.subscription)api.client.removeChannel(api.subscription);
  if(api.pollTimer){root.clearInterval(api.pollTimer);api.pollTimer=null;}
  api.subscription=null;api.room=null;api.version=0;
 }
 Object.assign(api,{ready,signIn,createRoom,joinRoom,restoreRoom,refreshRoom,startGame,publishState,leaveRoom,respondToTrade,respondToPaymentAgreement,disconnect});
 root.BarutpolyMultiplayer=api;
})(typeof window!=="undefined"?window:globalThis);
