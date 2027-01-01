const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const source=fs.readFileSync(require.resolve("../multiplayer.js"),"utf8");

function createHarness(){
 const calls=[];
 const timers=[];
 const room={
  id:"room-1",code:"123456",version:0,status:"waiting",
  players:[{user_id:"host-1",name:"Barut",seat:0}]
 };
 const row={id:room.id,room_code:room.code,host_id:"host-1",players:room.players,state:null,state_version:0,status:"waiting"};
 const client={
  auth:{
   getSession:async()=>({data:{session:null},error:null}),
   signInAnonymously:async()=>({data:{user:{id:"host-1"}},error:null})
  },
  rpc:async(name,args)=>{
   calls.push({name,args});
   if(name==="publish_barutpoly_state")return {data:{version:1,state:args.p_state},error:null};
   if(name==="start_barutpoly_game")return {data:{version:1,state:args.p_initial_state},error:null};
   return {data:room,error:null};
  },
  channel:()=>({on(){return this;},subscribe(callback){if(callback)callback("SUBSCRIBED");return this;}}),
  removeChannel:()=>{},
  from:()=>({select:()=>({eq:()=>({single:async()=>({data:row,error:null})})})})
 };
 const root={
  BARUTPOLY_SUPABASE_CONFIG:{url:"https://example.supabase.co",anonKey:"sb_publishable_test"},
  supabase:{createClient:()=>client},
  setInterval:(fn,ms)=>{timers.push({fn,ms,cleared:false});return timers.length;},
  clearInterval:id=>{if(timers[id-1])timers[id-1].cleared=true;}
 };
 vm.runInNewContext(source,{window:root,globalThis:root});
 return {api:root.BarutpolyMultiplayer,calls,timers,row};
}

test("oda oluşturma anonim oturum açar ve oda RPC'sini çağırır",async()=>{
 const {api,calls}=createHarness();
 const room=await api.createRoom("Barut");
 assert.equal(room.code,"123456");
 assert.equal(api.user.id,"host-1");
 assert.equal(calls[0].name,"create_barutpoly_room");
 assert.equal(calls[0].args.p_name,"Barut");
});

test("oda kodu yalnızca rakamlara indirgenerek katılma RPC'sine gönderilir",async()=>{
 const {api,calls}=createHarness();
 await api.joinRoom("12-34 56","Oyuncu 2");
 const join=calls.find(call=>call.name==="join_barutpoly_room");
 assert.equal(join.args.p_code,"123456");
 assert.equal(join.args.p_name,"Oyuncu 2");
});

test("oyun durumu sürüm numarasıyla yayımlanır",async()=>{
 const {api,calls}=createHarness();
 await api.createRoom("Barut");
 await api.publishState("room-1",{currentPlayer:0,playerAlive:[true,false,false,false]});
 const publish=calls.find(call=>call.name==="publish_barutpoly_state");
 assert.equal(publish.args.p_expected_version,0);
 assert.equal(api.version,1);
});

test("oda üyeliği ve oyun durumu için Realtime gecikmesine karşı 6 saniyelik görünür sekme yenilemesi kurulur",async()=>{
 const {api,timers}=createHarness();
 await api.createRoom("Barut");
 assert.equal(timers.length,1);
 assert.equal(timers[0].ms,6000);
 assert.equal(timers[0].cleared,false);
 api.disconnect();
 assert.equal(timers[0].cleared,true);
});

test("gecikmiş oda yenilemesi daha yeni oyun durumunu ve sürümünü geri alamaz",async()=>{
 const {api,row}=createHarness();
 await api.createRoom("Barut");
 api.version=5;
 api.room.state={currentPlayer:2};
 api.room.updated_at="2026-12-31T01:00:00.000Z";
 row.state_version=4;
 row.state={currentPlayer:1};
 row.updated_at="2026-12-31T01:01:00.000Z";
 row.players=[...row.players,{user_id:"player-2",name:"Yeni oyuncu",seat:1}];
 await api.refreshRoom("room-1");
 assert.equal(api.version,5);
 assert.deepEqual(api.room.state,{currentPlayer:2});
 assert.equal(api.room.players.length,2);
 row.state={currentPlayer:0};
 row.updated_at="2026-12-31T00:59:00.000Z";
 row.players=[row.players[0]];
 await api.refreshRoom("room-1");
 assert.equal(api.version,5);
 assert.deepEqual(api.room.state,{currentPlayer:2});
 assert.equal(api.room.players.length,2);
});

test("aynı sürümlü oda yenilemesi bekleyen yerel hamleyi ezmez",async()=>{
 const {api,row}=createHarness();
 await api.createRoom("Barut");
 api.version=5;
 api.room.state={currentPlayer:2};
 api.room.state_version=5;
 api.room.updated_at="2026-12-31T01:00:00.000Z";
 row.state_version=5;
 row.state={currentPlayer:1};
 row.updated_at="2026-12-31T01:01:00.000Z";
 row.players=[...row.players,{user_id:"player-2",name:"Yeni oyuncu",seat:1}];
 await api.refreshRoom("room-1");
 assert.equal(api.version,5);
 assert.deepEqual(api.room.state,{currentPlayer:2});
 assert.equal(api.room.players.length,2);
});

test("ödeme anlaşması yanıtı ilk tapu sahibinin RPC onayına gönderilir",async()=>{
 const {api,calls}=createHarness();
 await api.createRoom("Barut");
 const result=await api.respondToPaymentAgreement("room-1","agreement-1",true);
 const response=calls.find(call=>call.name==="respond_barutpoly_agreement");
 assert.ok(response,"Ödeme anlaşması RPC çağrılmalı");
 assert.equal(JSON.stringify(response.args),JSON.stringify({p_room_id:"room-1",p_offer_id:"agreement-1",p_accept:true,p_expected_version:0}));
 assert.equal(api.version,1);
 assert.equal(typeof result,"object");
});
