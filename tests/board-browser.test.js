const test=require("node:test");
const assert=require("node:assert/strict");
const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright");
const board=require("../board.js");

const root=path.resolve(__dirname,"..");
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".webmanifest":"application/manifest+json",".jpg":"image/jpeg",".png":"image/png"};
let server,browser,page,baseUrl;

test("gerçek Chromium tarayıcısında 40 kutu çizilir ve her kutu doğru oyun işlemine yönlendirilir",async t=>{
 server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
  const requested=pathname==="/"?"/index.html":pathname;
  const file=path.resolve(root,"."+requested);
  if(!file.startsWith(root)){res.writeHead(403).end();return;}
  fs.readFile(file,(error,data)=>{
   if(error){res.writeHead(404).end("Not found");return;}
   res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-store"}).end(data);
  });
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 baseUrl="http://127.0.0.1:"+server.address().port;
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext();
 page=await context.newPage();
 const pageErrors=[];
 page.on("pageerror",error=>pageErrors.push(error.message));
 await page.goto(baseUrl,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelectorAll("#board .tile").length===40,{timeout:15000});

 const rendered=await page.evaluate(()=>({
  count:document.querySelectorAll("#board .tile").length,
  slots:[...document.querySelectorAll("#board .tile")].map(tile=>Number(tile.dataset.slot)).sort((a,b)=>a-b),
  city:document.querySelectorAll("#board .tile.city-tile").length,
  transport:document.querySelectorAll("#board .tile.transport-tile").length,
  energy:document.querySelectorAll("#board .tile.power-plant-tile,#board .tile.dam-tile").length,
  fields:document.querySelectorAll("#board .tile.wheat-field-tile").length,
  chance:document.querySelectorAll("#board .tile.chance-tile").length,
  jail:document.querySelectorAll("#board .tile.jail-tile,#board .tile.go-jail-tile").length,
  balances:[...gameState.pawnBalances]
 }));
 assert.equal(rendered.count,40);
 assert.deepEqual(rendered.slots,Array.from({length:40},(_,i)=>i));
 assert.equal(rendered.city,22);
 assert.equal(rendered.transport,4);
 assert.equal(rendered.energy,2);
 assert.equal(rendered.fields,2);
 assert.equal(rendered.chance,2);
 assert.equal(rendered.jail,2);
 assert.deepEqual(rendered.balances,[25000,25000,25000,25000]);

 const setup=await page.evaluate(()=>{
  const calls=[];
  const spy=name=>(...args)=>{calls.push({name,args});return Promise.resolve(name==="sendPlayerToJail"?true:undefined);};
  for(const name of ["showTaxExemption","showIncomeTaxModal","payPublicFundTax","showTaxPaymentCard","checkFieldKingOffer","handleFieldKingLanding","showChanceCard","showPublicFundCard","showDeedCard","checkLogisticsKingOffer","showTransportCard","showEnergyCard","showJailExemption","sendPlayerToJail"])window[name]=spy(name);
  window.__landingCalls=calls;
  window.__resetLandingCalls=()=>{calls.length=0;};
  return {hasHandler:typeof window.resolvePublicFundLanding==="function",spaceCount:window.BarutpolyBoard.spaces.length};
 });
 assert.equal(setup.hasHandler,true,"Gerçek kutu yönlendirme fonksiyonu tarayıcıdan erişilebilir olmalı");
 assert.equal(setup.spaceCount,40);

 const expected=(space)=>{
  const name=space[0];
  if(name==="Gelir Vergisi")return ["showIncomeTaxModal"];
  if(name==="Vergi")return ["showTaxPaymentCard"];
  if(name==="TARLA")return ["checkFieldKingOffer","handleFieldKingLanding"];
  if(name==="Şans")return ["showChanceCard"];
  if(name==="Kamu Fonu")return ["showPublicFundCard"];
  if(name==="HAPSE GİR")return ["sendPlayerToJail"];
  if(space[3])return ["showDeedCard"];
  if(board.transportNames.includes(name))return ["checkLogisticsKingOffer","showTransportCard"];
  if(["Elektrik Santrali","Su Deposu"].includes(name))return ["showEnergyCard"];
  return [];
 };
 for(let index=0;index<board.spaces.length;index++){
  await t.test((index+1)+". kutu: "+board.spaces[index][0].replace(/\n/g," "),async()=>{
   await page.evaluate(async index=>{
    window.__resetLandingCalls();
    gameState.playerAlive[0]=true;
    gameState.pawnProfessions[0]=null;
    await window.resolvePublicFundLanding(0,index);
   },index);
   const calls=await page.evaluate(()=>window.__landingCalls.map(call=>call.name));
   assert.deepEqual(calls,expected(board.spaces[index]),"Yanlış kutu işlemi: "+board.spaces[index][0]);
  });
 }

 await t.test("Tarım Ağası Gelir Vergisi ve Vergi kutularında muafiyet alır",async()=>{
  await page.evaluate(async()=>{
   gameState.playerAlive[0]=true;
   gameState.pawnProfessions[0]="Tarım Ağası";
   window.__resetLandingCalls();
   await window.resolvePublicFundLanding(0,2);
   await window.resolvePublicFundLanding(0,12);
  });
  const calls=await page.evaluate(()=>window.__landingCalls.map(call=>call.name));
  assert.deepEqual(calls,["showTaxExemption","showTaxExemption"]);
 });
 await t.test("Tarım Ağası Hapse Gir kutusunda hapse gönderilmez ve muafiyet gösterilir",async()=>{
  await page.evaluate(async()=>{
   gameState.playerAlive[0]=true;
   gameState.pawnProfessions[0]="Tarım Ağası";
   window.__resetLandingCalls();
   window.sendPlayerToJail=()=>false;
   await window.resolvePublicFundLanding(0,30);
  });
  const calls=await page.evaluate(()=>window.__landingCalls.map(call=>call.name));
  assert.deepEqual(calls,["showJailExemption"]);
 });
 await t.test("Finans Baronu teklifi oyuncuya yalnızca bir kez gösterilir",async()=>{
  const result=await page.evaluate(async()=>{
   let count=0;window.showProfessionOffer=async()=>{count++;return false;};
   gameState.financeOfferShown=[false,false,false,false];gameState.startPassCounts[0]=1;
   gameState.playerAlive=[true,true,true,true];gameState.pawnProfessions=[null,null,null,null];
   gameState.professionRejected["Finans Baronu"]=[false,false,false,false];gameState.professionPermanentlyClosed["Finans Baronu"]=false;
   await window.checkFinanceBaronOffer(0);await window.checkFinanceBaronOffer(0);
   return {count,shown:gameState.financeOfferShown[0]};
  });
  assert.equal(result.count,1);assert.equal(result.shown,true);
 });
 await t.test("şehir animasyonu kaldırılmıştır ve tarla kasası tüm oyunculara görünür",async()=>{
  const result=await page.evaluate(()=>({city:document.getElementById("cityBackdrop"),fields:[...document.querySelectorAll("#board .wheat-field-tile .field-bank")].map(x=>x.textContent),background:getComputedStyle(document.body).backgroundImage,pawns:document.querySelectorAll("#board .board-pawn.pawn-3d .pawn-3d-model").length}));
  assert.equal(result.city,null,"şehir animasyonu yüklenmemeli");
  assert.ok(!result.background.includes("city-map.svg"),"şehir SVG arka planı yüklenmemeli");
  assert.equal(result.fields.length,2,"iki tarla kutusunda da kasa görünmeli");
  assert.ok(result.fields.every(x=>x.includes("0 ₺")),"boş kasalar da sıfır göstermeli");
  assert.equal(result.pawns,4,"dört piyon görünmeli");
 });
 await t.test("oyun girişi ve kart panelleri sinematik animasyon alır",async()=>{
  const names=await page.evaluate(()=>{
   const game=document.querySelector("#game");game.classList.add("is-entering");
   const hero=document.querySelector(".hero");
   const tile=document.querySelector("#board .tile");
   const chance=document.querySelector("#chanceCardModal");chance.classList.remove("hidden");
   const chancePanel=chance.querySelector(".chance-card-panel");
   const chanceArt=chance.querySelector(".chance-card-art");
   const deed=document.querySelector(".deed-overlay");deed?.classList.remove("hidden");
   const deedCard=deed?.querySelector(".deed-card");
   const result={
    hero:getComputedStyle(hero).animationName,
    tile:getComputedStyle(tile).animationName,
    chance:getComputedStyle(chancePanel).animationName,
    chanceArt:getComputedStyle(chanceArt).animationName,
    deed:deedCard?getComputedStyle(deedCard).animationName:""
   };
   chance.classList.add("hidden");deed?.classList.add("hidden");game.classList.remove("is-entering");
   return result;
  });
  assert.equal(names.hero,"bp-hero-arrive","Lobi açılış animasyonu tanımlı olmalı");
  assert.equal(names.tile,"bp-tile-rise","Oyun tahtası kutuları girişte canlanmalı");
  assert.equal(names.chance,"bp-card-flip-in","Şans kartı paneli 3D dönerek açılmalı");
  assert.equal(names.chanceArt,"bp-card-art-flip","Kart görseli ayrıca dönerek görünmeli");
  assert.equal(names.deed,"bp-card-flip-in","Tapu kartı paneli 3D dönerek açılmalı");
 });
 assert.deepEqual(pageErrors,[],"Tarayıcıda yakalanmamış JavaScript hatası olmamalı");
});

test.after(async()=>{
 if(page)await page.close().catch(()=>{});
 if(browser)await browser.close().catch(()=>{});
 if(server)await new Promise(resolve=>server.close(resolve));
});
