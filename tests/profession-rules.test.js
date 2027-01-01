const test=require("node:test");
const assert=require("node:assert/strict");
const rules=require("../profession-rules.js");
const makeState=(alive=[true,true,true,true])=>({
 playerAlive:alive,
 pawnProfessions:[null,null,null,null],
 professionRejected:{},
 professionPermanentlyClosed:{}
});

test("aynı meslek aynı anda yalnızca tek oyuncuya teklif edilebilir",()=>{
 const state=makeState();
 state.pawnProfessions[0]="Lojistik Kralı";
 assert.equal(rules.canOffer(state,1,"Lojistik Kralı"),false);
 assert.equal(rules.canOffer(state,1,"Gayrimenkul Kralı"),true);
});

test("reddedilen meslek aynı oyuncuya yeniden teklif edilmez",()=>{
 const state=makeState();
 assert.equal(rules.reject(state,0,"Lojistik Kralı"),false);
 assert.equal(rules.canOffer(state,0,"Lojistik Kralı"),false);
 assert.equal(rules.canOffer(state,1,"Lojistik Kralı"),true);
});

test("meslek değiştirince bırakılan meslek eski sahibine kapanır, diğer oyunculara açılır",()=>{
 const state=makeState();
 state.pawnProfessions[0]="Lojistik Kralı";
 state.pawnProfessions[0]="Finans Baronu";
 rules.reject(state,0,"Lojistik Kralı");
 assert.equal(rules.canOffer(state,0,"Lojistik Kralı"),false);
 assert.equal(rules.canOffer(state,1,"Lojistik Kralı"),true);
});

test("tüm aktif oyuncular reddederse meslek oyun sonuna kadar kapanır",()=>{
 const state=makeState([true,true,false,false]);
 rules.reject(state,0,"Tarım Ağası");
 assert.equal(rules.isClosed(state,"Tarım Ağası"),false);
 rules.reject(state,1,"Tarım Ağası");
 assert.equal(rules.isClosed(state,"Tarım Ağası"),true);
 assert.equal(rules.canOffer(state,0,"Tarım Ağası"),false);
 assert.equal(rules.canOffer(state,1,"Tarım Ağası"),false);
});

test("yeni oyunun temiz durumu tüm meslekleri yeniden açar",()=>{
 const previous=makeState();
 rules.reject(previous,0,"Enerji Baronu");
 rules.reject(previous,1,"Enerji Baronu");
 rules.reject(previous,2,"Enerji Baronu");
 rules.reject(previous,3,"Enerji Baronu");
 assert.equal(rules.isClosed(previous,"Enerji Baronu"),true);
 const next=makeState();
 assert.equal(rules.canOffer(next,0,"Enerji Baronu"),true);
});

test("altı mesleğin her biri aynı reddetme ve kapanma sistemini kullanır",()=>{
 const state=makeState();
 for(const name of rules.names){
  rules.reject(state,0,name);
  assert.equal(rules.canOffer(state,0,name),false,name);
  assert.equal(rules.canOffer(state,1,name),true,name);
 }
});

test("her meslek teklifi aynı oyuncuya oyun boyunca yalnızca bir kez gösterilir",()=>{
 const state=makeState();
 for(const name of rules.names){
  assert.equal(rules.hasBeenOffered(state,0,name),false,name);
  assert.equal(rules.markOffered(state,0,name),true,name);
  assert.equal(rules.hasBeenOffered(state,0,name),true,name);
  assert.equal(rules.markOffered(state,0,name),false,name);
  assert.equal(rules.hasBeenOffered(state,1,name),false,name+" diğer oyuncuya açık kalmalı");
 }
});
