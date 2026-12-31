const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync(require.resolve("../multiplayer.js"),"utf8");
const app=fs.readFileSync(require.resolve("../app.js"),"utf8");

function createHarness(session){
 const calls={rpc:[],signIns:0,channels:[]};
 const room={id:"room-123",code:"123456",host_id:"host-1",players:[{user_id:"player-2",name:"Oyuncu 2",seat:1,departed:false}],state:{currentPlayer:1},version:17,status:"playing"};
 const client={
  auth:{
   getSession:async()=>({data:{session},error:null}),
   signInAnonymously:async()=>{calls.signIns++;return {data:{user:{id:"new-user"}},error:null};}
  },
  rpc:async(name,args)=>{calls.rpc.push({name,args});return {data:room,error:null};},
  channel:name=>{calls.channels.push(name);return {on(){return this;},subscribe(){return this;}}},
  removeChannel:()=>Promise.resolve()
 };
 const root={
  supabase:{createClient:()=>client},
  BARUTPOLY_SUPABASE_CONFIG:{url:"https://example.supabase.co",anonKey:"sb_publishable_test"},
  setInterval:()=>1,
  clearInterval:()=>{}
 };
 vm.runInNewContext(source,{window:root,globalThis:root,setInterval:root.setInterval,clearInterval:root.clearInterval,console});
 return {root,calls,room};
}

test("sayfa yenilenince kayıtlı Supabase oturumuyla aynı oda geri yüklenir",async()=>{
 const h=createHarness({user:{id:"player-2"}});
 const room=await h.root.BarutpolyMultiplayer.restoreRoom("123456");
 assert.equal(room.id,h.room.id);
 assert.equal(h.root.BarutpolyMultiplayer.user.id,"player-2");
 assert.equal(JSON.stringify(h.calls.rpc),JSON.stringify([{name:"resume_barutpoly_room",args:{p_code:"123456"}}]));
 assert.deepEqual(h.calls.channels,["barutpoly-room-room-123"]);
 assert.equal(h.calls.signIns,0);
});

test("oturum bulunamazsa yeni oyuncu kimliği üretip yanlışlıkla odaya girmez",async()=>{
 const h=createHarness(null);
 await assert.rejects(h.root.BarutpolyMultiplayer.restoreRoom("123456"),error=>error.code==="BARUTPOLY_NO_SESSION");
 assert.equal(h.calls.signIns,0);
 assert.equal(h.calls.rpc.length,0);
});

test("oda kodu yalnızca oyuncu açıkça masadan ayrıldığında silinir",()=>{
 const clearAt=app.indexOf('localStorage.removeItem("barutpolyOnlineRoom")');
 const departureAt=app.indexOf("function finishLocalDeparture()");
 assert.ok(clearAt>departureAt);
 assert.match(app,/void restoreSavedOnlineRoom\(\);/);
 assert.match(app,/BarutpolyMultiplayer\.restoreRoom\(savedCode\)/);
});
