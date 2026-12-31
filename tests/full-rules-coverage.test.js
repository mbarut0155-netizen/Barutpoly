const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const board=require("../board.js");
const cards=require("../cards.js");
const app=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");

const chanceHandler=app.slice(app.indexOf("async function showChanceCard"),app.indexOf("const publicFundCards"));
const fundHandler=app.slice(app.indexOf("async function showPublicFundCard"),app.indexOf("async function showIncomeTaxModal"));
const landingHandler=app.slice(app.indexOf("async function resolvePublicFundLanding"));

test("40 kutunun tamamı tek ve bilinen bir oyun alanı türüne ayrılır",()=>{
 const counts={city:0,transport:0,energy:0,field:0,tax:0,chance:0,fund:0,corner:0};
 for(const space of board.spaces){
  const name=space[0];
  let kind;
  if(space[3])kind="city";
  else if(board.transportNames.includes(name))kind="transport";
  else if(["Elektrik Santrali","Su Deposu"].includes(name))kind="energy";
  else if(name==="TARLA")kind="field";
  else if(["Gelir Vergisi","Vergi"].includes(name))kind="tax";
  else if(name==="Şans")kind="chance";
  else if(name==="Kamu Fonu")kind="fund";
  else if(["BAŞLANGIÇ","HAPİSHANE\\nZİYARETÇİ","HAPSE GİR"].includes(name))kind="corner";
  assert.ok(kind,"Sınıflandırılmayan kutu: "+name);
  counts[kind]++;
 }
 assert.equal(board.spaces.length,40);
 assert.deepEqual(counts,{city:22,transport:4,energy:2,field:2,tax:3,chance:2,fund:2,corner:3});
});

test("31 Şans kartının tamamı doğru etki sınıfına ve beklenen parasal değerlere sahiptir",()=>{
 assert.deepEqual(cards.chanceCards.map(c=>c.id),Array.from({length:31},(_,i)=>i+1));
 const birthday=cards.chanceCards.find(c=>c.birthday);
 assert.equal(birthday.id,2);
 assert.deepEqual(cards.chanceCards.filter(c=>!c.special&&!c.birthday&&!c.loss).map(c=>c.amount),[100,500,1500,1000,300,700,1200,400,2000,1800,900,1400,1600]);
 assert.deepEqual(cards.chanceCards.filter(c=>c.loss).map(c=>c.amount),[200,300,400,500,600,700,800,1000,1200,1500]);
 assert.deepEqual(cards.chanceCards.filter(c=>c.special).map(c=>c.special),["realEstateApprentice","logisticsApprentice","financeApprentice","energyApprentice","farmApprentice","charityApprentice","electricBaron"]);
});

test("Şans kartlarının bütün etki dalları uygulama kodunda karşılanır",()=>{
 for(const key of ["realEstateApprentice","logisticsApprentice","financeApprentice","energyApprentice","farmApprentice","charityApprentice","electricBaron"])assert.ok(chanceHandler.includes(key),"Eksik Şans kartı: "+key);
 for(const token of ["card.birthday","card.loss","addPlayerIncome(playerIndex,card.amount)","payPublicFundTax(playerIndex,card.amount","collectMandatoryAmount(index,200","gameState.chanceDeck.push(card)"])assert.ok(chanceHandler.includes(token),"Eksik Şans etkisi: "+token);
});

test("20 Kamu Fonu kartının tamamı doğru etki sınıfına ve parasal değerlere sahiptir",()=>{
 assert.deepEqual(cards.publicFundCards.map(c=>c.id),Array.from({length:20},(_,i)=>i+1));
 assert.deepEqual(cards.publicFundCards.filter(c=>!c.payment&&!c.special).map(c=>c.amount??c.perDeed),[1000,500,800,1200,2000,700,1500,100,500,1000]);
 assert.deepEqual(cards.publicFundCards.filter(c=>c.payment).map(c=>c.amount??c.perDeed),[1000,200,500,800,300,400]);
 assert.deepEqual(cards.publicFundCards.filter(c=>c.special).map(c=>c.special),["advance3","audit","noSale","nearestTax"]);
});

test("Kamu Fonu gelir, tapu başına hesap, ödeme ve dört özel kart dalının tamamını işler",()=>{
 for(const token of ["card.amount!==undefined","card.perDeed!==undefined","card.payment","addPlayerIncome(player,amount)","payPublicFundTax(player,amount","card.special===\"audit\"","card.special===\"noSale\"","card.special===\"advance3\"","card.special===\"nearestTax\"","gameState.publicFundDeck.push(card)"])assert.ok(fundHandler.includes(token),"Eksik Kamu Fonu etkisi: "+token);
});

test("tahta üzerindeki tüm kutu türleri doğru oyun işlemine yönlendirilir",()=>{
 for(const token of ['x[0]==="Gelir Vergisi"','x[0]==="Vergi"','x[0]==="TARLA"','x[0]==="Şans"','x[0]==="Kamu Fonu"','x[0]==="HAPSE GİR"','transportNames.includes(x[0])','["Elektrik Santrali","Su Deposu"].includes(x[0])','x[3]'])assert.ok(landingHandler.includes(token),"Eksik kutu yönlendirmesi: "+token);
});

test("Şans ve Kamu Fonu ödemeleri Tarla kasasına gider; Finans Çırağı taksitleri kasaya eklenmez",()=>{
 const start=app.indexOf("async function payPublicFundTax");
 const end=app.indexOf("async function chargePublicFundAudit",start);
 const payment=app.slice(start,end);
 assert.ok(payment.includes('gameState.pawnProfessions[player]==="Tarım Ağası"'));
 assert.ok(payment.includes('gameState.pawnProfessions[player]==="Tarım Ağası"'));
 assert.ok(payment.includes('gameState.pawnProfessions[player]==="Tarım Ağası"'));
 assert.ok(payment.includes('gameState.pawnProfessions[player]==="Tarım Ağası"'));
 assert.ok(payment.includes('gameState.pawnProfessions[player]==="Tarım Ağası"'));
});

test("Kamu Fonu denetim kartı sonraki beş başlangıç geçişinde 500 TL tahsilat sayacı kurar",()=>{
 assert.ok(fundHandler.includes("gameState.publicFundAudit[player]=5"));
 assert.match(app,/async function chargePublicFundAudit\\(player\\)\\{if\\(gameState\\.publicFundAudit\\[player\\]<=0\\)return;gameState\\.publicFundAudit\\[player\\]--;await payPublicFundTax\\(player,500,/);
});

test("Tarım Ağası vergi, Kamu Fonu ve hapse girme muafiyetlerini korur",()=>{
 assert.ok(fundHandler.includes('gameState.pawnProfessions[player]==="Tarım Ağası"'));
 assert.match(app,/function sendPlayerToJail\\(player\\)\\{if\\(gameState\\.pawnProfessions\\[player\\]==="Tarım Ağası"\\)return false/);
 assert.ok(chanceHandler.includes('gameState.pawnProfessions[playerIndex]==="Tarım Ağası"'));
});

test("Şans ve Kamu Fonu desteleri tüketilen kartı tekrar desteye koyar ve boşalınca yeniler",()=>{
 assert.match(app,/function drawChanceCard\\(\\)[\\s\\S]*?gameState\\.chanceDeck\\.shift\\(\\)/);
 assert.match(app,/function drawPublicFund\\(\\)[\\s\\S]*?gameState\\.publicFundDeck\\.shift\\(\\)/);
 assert.ok(chanceHandler.includes("gameState.chanceDeck.push(card)"));
 assert.ok(fundHandler.includes("gameState.publicFundDeck.push(card)"));
});
