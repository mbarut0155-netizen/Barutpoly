const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const app=fs.readFileSync(require.resolve("../app.js"),"utf8");
const css=fs.readFileSync(require.resolve("../styles.css"),"utf8");
const htmlSource=fs.readFileSync(require.resolve("../index.html"),"utf8");
const swSource=fs.readFileSync(require.resolve("../sw.js"),"utf8");
const boardModule=require("../board.js");
const economyModule=require("../economy.js");
const cardsModule=require("../cards.js");
const professionModule=require("../professions.js");
const turnsModule=require("../turns.js");
const playersModule=require("../players.js");
const stateSource=fs.readFileSync(require.resolve("../state.js"),"utf8");
const multiplayerSource=fs.readFileSync(require.resolve("../multiplayer.js"),"utf8");

test("app.js, board.js ve economy.js sözdizimi hatasız",()=>{
 assert.doesNotThrow(()=>new Function(app));
 assert.doesNotThrow(()=>new Function(fs.readFileSync(require.resolve("../board.js"),"utf8")));
 assert.doesNotThrow(()=>new Function(fs.readFileSync(require.resolve("../economy.js"),"utf8")));
 assert.doesNotThrow(()=>new Function(fs.readFileSync(require.resolve("../cards.js"),"utf8")));
 assert.doesNotThrow(()=>new Function(fs.readFileSync(require.resolve("../state.js"),"utf8")));
});

test("tahta 40 kutu ve satın alınabilir türlerin sayısı sabit",()=>{
 const spaces=boardModule.spaces;
 assert.equal(spaces.length,40,"tahta 40 kutu olmalı");
 const cities=spaces.filter(s=>s[3]);
 const transport=spaces.filter(s=>boardModule.transportNames.includes(s[0]));
 const energy=spaces.filter(s=>["Elektrik Santrali","Su Deposu"].includes(s[0]));
 assert.equal(cities.length,22,"22 şehir tapusu olmalı");
 assert.equal(transport.length,4,"4 ulaşım tapusu olmalı");
 assert.equal(energy.length,2,"2 enerji tapusu olmalı");
 assert.equal(cities.length+transport.length+energy.length,28,"28 satın alınabilir kutu olmalı");
});

test("şehir tapularında fiyat ve renk tanımı mevcut",()=>{
 for(const s of boardModule.spaces.filter(s=>s[3])) {
  assert.ok(Number(String(s[1]).replace(/\\./g,""))>0,s[0]+" fiyatı");
  assert.match(s[3],/^#[0-9a-f]{6}$/i,s[0]+" renk kodu");
 }
});

test("oyuncu ve hapishane durumları tek gameState altında tutulur",()=>{
 for(const name of ["pawnPositions","jailedPlayers","jailTurns"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("oyuncu bakiyeleri ve kazanç toplamları gameState içinde tutulur",()=>{
 for(const name of ["pawnBalances","totalEarned"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("gökdelen ve otel satışı her işlemde yalnızca bir seviye düşürür",()=>{
 assert.match(app,/own\.houses=Math\.max\(0,houses-1\)/);
 assert.doesNotMatch(app,/if\(houses>=5\)\{own\.houses=4;\}/);
});

test("çevrim içi KURTAR yalnızca kendi sırası gelen oyuncunun kendi mesleğini kullanır ve eşitlenir",()=>{
 assert.match(app,/rescue\.disabled=onlineState\.isOnlineGame&&\(onlineState\.onlineSeat!==i\|\|onlineState\.onlineSeat!==gameState\.currentPlayer\)/);
 assert.match(app,/if\(useCharityRescue\(i\)\)await syncOnlineMutation\(\)/);
});

test("çevrim içi tapu profili işlemleri (ipotek, ev alım/satım ve ulaşım yıldızı) anında eşitlenir",()=>{
 assert.match(app,/async function syncOnlineMutation\(\)/);
 assert.match(app,/toggleAssetMortgage["']\)\.addEventListener\("click",async/);
 assert.match(app,/sellAssetHouse["']\)\.addEventListener\("click",async/);
 assert.match(app,/buildAssetHouse["']\)\.addEventListener\("click",async/);
 assert.match(app,/selectLogisticsStar\(i\).*syncOnlineMutation\(\)/);
 assert.ok((app.match(/await syncOnlineMutation\(\)/g)||[]).length>=3);
});

test("oyun sırası ve bitiş durumu gameState içinde tutulur",()=>{
 for(const name of ["currentPlayer","gameFinished"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("hareket kilidi ve zorunlu tur sonu gameState içinde tutulur",()=>{
 for(const name of ["moving","forcedTurnEndThisMove"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("oyuncu hayatta kalma, tarla kasası ve başlangıç geçişleri gameState içindedir",()=>{
 for(const name of ["playerAlive","fieldTaxPool","startPassCounts"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("tapu sahipliği ve bekleyen ortak tapu işlemi gameState içindedir",()=>{
 for(const name of ["propertyOwnership","pendingCoOwnership"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("taksit borçları, zar toplamı ve bekleyen ödeme işlemleri gameState içindedir",()=>{
 for(const name of ["installmentDebts","lastDiceTotal","activeAgreement","pendingDeedPayment"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("meslek ve meslek teklifi durumları gameState içindedir",()=>{
 for(const name of ["financeApprenticeActive","pawnProfessions","charityRescueUsed","charityProfessionClaimed","electricBaronClaimed","farmApprenticeBonus","professionOfferShown","realEstateKingClaimed","logisticsKingClaimed","logisticsOfferShown","logisticsOfferRejected","logisticsStarredCard","fieldKingClaimed","fieldKingOfferShown"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("şans ve kamu fonu desteleri ile kart etkileri gameState içindedir",()=>{
 for(const name of ["chanceDeck","publicFundDeck","publicFundNoSale","publicFundAudit"]) {
  assert.match(app,new RegExp("gameState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("tahta sırası ve tapu ekranı seçimi ayrı durum nesnelerinde tutulur",()=>{
 for(const name of ["tileOrder"]) {
  assert.match(app,new RegExp("boardState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
 for(const name of ["assetsPlayerIndex","selectedAssetIndex"]) {
  assert.match(app,new RegExp("uiState\\."+name+"\\b"));
  assert.doesNotMatch(app,new RegExp("^(?:const|let|var)\\s+"+name+"\\b","m"));
 }
});

test("merkezi durum modülü ayrıdır ve uygulamadan önce yüklenir",()=>{
 const state=fs.readFileSync(require.resolve("../state.js"),"utf8");
 assert.doesNotThrow(()=>new Function(state));
 assert.match(state,/const gameState=\{/);
 assert.match(state,/const boardState=\{/);
 assert.match(state,/const uiState=\{/);
 for(const name of ["gameState","boardState","uiState"]) assert.doesNotMatch(app,new RegExp("const\\s+"+name+"\\s*="));
});

test("board, economy, cards ve state modülleri doğru sırayla birlikte başlatılır",()=>{
 const context=vm.createContext({BarutpolyBoard:boardModule});
 for(const file of ["economy.js","cards.js","state.js"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../"+file),"utf8"),context,{filename:file});
 }
 assert.equal(vm.runInContext("BarutpolyBoard.spaces.length",context),40);
 assert.ok(vm.runInContext("BarutpolyEconomy.rentTable('Adana')[0]",context)>0);
 assert.ok(vm.runInContext("BarutpolyCards.chanceCards.length",context)>0);
 assert.equal(vm.runInContext("gameState.pawnBalances.join(',')",context),"15000,15000,15000,15000");
 assert.equal(vm.runInContext("gameState.pawnPositions.length",context),4);
 assert.equal(vm.runInContext("boardState.tileOrder.length",context),40);
 assert.equal(vm.runInContext("uiState.selectedAssetIndex",context),null);
});

test("index ve servis çalışanı aynı sürümdeki tüm dosyaları yükler",()=>{
 const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
 const sw=fs.readFileSync(require.resolve("../sw.js"),"utf8");
 const names=["board.js","economy.js","cards.js","professions.js","state.js","turns.js","players.js","app.js"];
 const positions=names.map(name=>html.indexOf(name));
 assert.ok(positions.every(p=>p>=0));
 assert.deepEqual([...positions],[...positions].sort((a,b)=>a-b));
 const version=html.match(/app\.js\?v=(\d+)/)?.[1];
 assert.ok(version,"index sürüm numarası");
 assert.match(sw,new RegExp("const CACHE='barutpoly-v"+version+"'"));
 for(const name of names) assert.ok(sw.includes("./"+name+"?v="+version),name+" cache sürümü");
 assert.match(app,/Ödenecek tutar:/,"Şans ve Kamu Fonu ödemelerinde tutar açıkça gösterilmeli");
 assert.match(app,/Ödenecek toplam tutar:/,"Finans Çırağı taksitli ödeme toplamını göstermeli");
 assert.match(app,/anonymous_provider_disabled/,"Anonim giriş kapalıysa oda hatası anlaşılır gösterilmeli");
});

test("ekonomi tabloları ve ulaşım kiraları belirlenen kurallarla eşleşir",()=>{
 assert.deepEqual(economyModule.rentTable("Adana"),[20,40,150,300,800,1600,3500,7000]);
 assert.deepEqual(economyModule.rentTable("Bingöl"),[50,100,300,600,1400,2800,5000,10000]);
 assert.deepEqual(economyModule.rentTable("Sinop"),[100,200,500,1000,2300,4600,6500,13000]);
 assert.deepEqual(economyModule.rentTable("Bursa"),[500,1000,2500,5000,7000,9000,16000,32000]);
 assert.equal(economyModule.houseCost("Adana"),500);
 assert.equal(economyModule.houseCost("Sinop"),1000);
 assert.equal(economyModule.houseCost("Gaziantep"),1500);
 assert.equal(economyModule.houseCost("Bursa"),2000);
 assert.deepEqual(economyModule.transportRents,[500,1000,1500,2000]);
 assert.equal(economyModule.mortgage(2000),800);
});

test("şans ve kamu fonu kart desteleri eksiksiz ve benzersiz kimliklidir",()=>{
 assert.equal(cardsModule.chanceCards.length,31);
 assert.equal(cardsModule.publicFundCards.length,20);
 assert.deepEqual(cardsModule.chanceCards.map(c=>c.id),Array.from({length:31},(_,i)=>i+1));
 assert.deepEqual(cardsModule.publicFundCards.map(c=>c.id),Array.from({length:20},(_,i)=>i+1));
 assert.equal(cardsModule.chanceCards.filter(c=>c.birthday).length,1);
 assert.equal(cardsModule.publicFundCards.filter(c=>c.special==="noSale").length,1);
});

test("boşalan meslekler reddeden eski sahibine kapanır, diğer uygun oyunculara açılır",()=>{
 assert.match(app,/professionRules\.canOffer\(gameState,playerIndex,profession\)/);
 assert.match(app,/professionRules\.reject\(gameState,playerIndex,previous\)/);
 assert.match(app,/professionRules\.canOffer\(gameState,p,"Lojistik Kralı"\)/);
 assert.match(app,/gameState\.logisticsOfferRejected\[playerIndex\]=true/);
 assert.match(app,/gameState\.fieldKingOfferRejected\[playerIndex\]=true/);
 assert.doesNotMatch(app,/gameState\[offerFlag\]\[playerIndex\]=false/);
 assert.match(fs.readFileSync(require.resolve("../profession-rules.js"),"utf8"),/professionPermanentlyClosed/);
});

test("oyundaki tüm mesleklerin piyon simgeleri ve CSS sınıfları tanımlıdır",()=>{
 const expected=["Gayrimenkul Kralı","Lojistik Kralı","Finans Baronu","Enerji Baronu","Tarım Ağası","Verilmiş Sadakası Olan"];
 assert.deepEqual(Object.keys(professionModule.icons),expected);
 for(const name of expected) {
  const meta=professionModule.icons[name];
  assert.ok(meta.icon,name+" simgesi");
  assert.ok(meta.className,name+" CSS sınıfı");
 }
 assert.match(app,/const professionIcons=BarutpolyProfessions\.icons/);
});

test("şehir ve ulaşım görselleri tahta veri modülünde eksiksiz tanımlıdır",()=>{
 const cities=boardModule.spaces.filter(space=>space[3]).map(space=>space[0]).sort();
 const transports=boardModule.transportNames.slice().sort();
 assert.deepEqual(Object.keys(boardModule.cityPhotos).sort(),cities);
 assert.deepEqual(Object.keys(boardModule.transportPhotos).sort(),transports);
 for(const url of Object.values(boardModule.cityPhotos)) assert.match(url,/^https:\/\//);
 for(const url of Object.values(boardModule.transportPhotos)) assert.match(url,/^https:\/\//);
 assert.match(app,/BarutpolyBoard\.cityPhotos/);
 assert.match(app,/BarutpolyBoard\.transportPhotos/);
});

test("tahta kutu simgeleri ve ulaşım listesi tek kaynakta tutulur",()=>{
 assert.deepEqual(boardModule.transportNames,["Liman","Tren Garı","Havalimanı","Otobüs Terminali"]);
 for(const name of ["BAŞLANGIÇ","HAPİSHANE\nZİYARETÇİ","TARLA","HAPSE GİR","Vergi","Şans","Kamu Fonu","Liman","Elektrik Santrali","Su Deposu","Tren Garı","Havalimanı","Otobüs Terminali"]) {
  assert.ok(boardModule.symbols[name],name+" simgesi");
 }
 assert.match(app,/BarutpolyBoard\.symbols/);
 assert.doesNotMatch(app,/const transportNames=\["Liman","Tren Garı","Havalimanı","Otobüs Terminali"\]/);
});

test("ortak tapu sahipliği ve ipotek tutarı ekonomi modülünde tek kaynaktan hesaplanır",()=>{
 assert.equal(economyModule.isDeedOwner({owner:0},0),true);
 assert.equal(economyModule.isDeedOwner({owner:0,coOwner:1},1),true);
 assert.equal(economyModule.isDeedOwner({owner:0,coOwner:1},2),false);
 assert.equal(economyModule.isDeedOwner(null,0),false);
 assert.equal(economyModule.mortgage(1500),600);
 assert.equal(economyModule.mortgage(2000),800);
});

test("şehir kirası tam renk grubu ve ev seviyesine göre doğru hesaplanır",()=>{
 const rents=economyModule.rentTable("Adana");
 assert.equal(economyModule.cityRent(rents,0,false),20);
 assert.equal(economyModule.cityRent(rents,0,true),40);
 assert.equal(economyModule.cityRent(rents,1,true),150);
 assert.equal(economyModule.cityRent(rents,4,true),1600);
 assert.equal(economyModule.cityRent(rents,5,true),3500);
 assert.equal(economyModule.cityRent(rents,6,true),7000);
 assert.equal(economyModule.cityRent(rents,0,false),20);
});

test("tapu değeri her 2500₺ kira için 300₺ artar ve 700₺ değer cezasını doğru hesaplar",()=>{
 assert.equal(economyModule.currentDeedValue(1500,{totalRentEarned:2499,valuePenalty:0}),1500);
 assert.equal(economyModule.currentDeedValue(1500,{totalRentEarned:2500,valuePenalty:0}),1800);
 assert.equal(economyModule.currentDeedValue(1500,{totalRentEarned:5000,valuePenalty:0}),2100);
 assert.equal(economyModule.currentDeedValue(1500,{totalRentEarned:5000,valuePenalty:700}),1400);
 assert.equal(economyModule.currentDeedValue(500,{totalRentEarned:0,valuePenalty:700}),-200);
});

test("otel yalnızca tapu değeri başlangıç değerinin iki katına ulaştığında gökdelene yükselir",()=>{
 assert.equal(economyModule.shouldUpgradeToSkyscraper(500,{houses:5,totalRentEarned:5000},700),false);
 assert.equal(economyModule.shouldUpgradeToSkyscraper(500,{houses:5,totalRentEarned:12500},1000),true);
 assert.equal(economyModule.shouldUpgradeToSkyscraper(500,{houses:4,totalRentEarned:12500},1000),false);
 assert.equal(economyModule.shouldUpgradeToSkyscraper(500,{houses:6,totalRentEarned:20000},1300),false);
});

test("tur sırası iflas eden oyuncuları atlar ve son oyuncuyu belirler",()=>{
 assert.equal(turnsModule.nextActivePlayer(0,[true,true,true,true]),1);
 assert.equal(turnsModule.nextActivePlayer(0,[true,false,true,true]),2);
 assert.equal(turnsModule.nextActivePlayer(3,[true,true,false,true]),0);
 assert.equal(turnsModule.nextActivePlayer(1,[false,false,true,false]),2);
 assert.equal(turnsModule.nextActivePlayer(0,[false,false,false,false]),-1);
 assert.equal(turnsModule.remainingPlayers([true,false,true,false]),2);
 assert.equal(turnsModule.remainingPlayers([false,false,false,false]),0);
 assert.match(app,/BarutpolyTurns\.nextActivePlayer/);
 assert.match(app,/BarutpolyTurns\.remainingPlayers/);
});

test("dört oyuncunun başlangıç adları ve piyon renkleri tanımlıdır",()=>{
 assert.deepEqual(playersModule.names,["Barut","Oyuncu 2","Oyuncu 3","Oyuncu 4"]);
 assert.deepEqual(playersModule.colors,["blue","red","green","gold"]);
 assert.equal(playersModule.names.length,4);
 assert.equal(new Set(playersModule.colors).size,4);
 assert.match(app,/BarutpolyPlayers\.names/);
 assert.match(app,/BarutpolyPlayers\.colors/);
});

test("ortak tapuda kira, ödeme yapan ortağa değil diğer ortağa gider",()=>{
 const deed={owner:0,coOwner:1};
 assert.deepEqual(economyModule.deedRentShares(deed,0,500),[{recipient:1,amount:500}]);
 assert.deepEqual(economyModule.deedRentShares(deed,1,500),[{recipient:0,amount:500}]);
 assert.deepEqual(economyModule.deedRentShares(deed,2,501),[{recipient:0,amount:250},{recipient:1,amount:251}]);
 assert.deepEqual(economyModule.deedRentShares({owner:2},0,700),[{recipient:2,amount:700}]);
 assert.deepEqual(economyModule.deedRentShares(null,0,700),[]);
});

test("tarla ve hapishane kutularının indeksleri tahta modülünden gelir",()=>{
 const expectedFields=boardModule.spaces.map((space,index)=>space[0]==="TARLA"?index:-1).filter(index=>index>=0);
 assert.deepEqual(boardModule.fieldSpaceIndices,expectedFields);
 assert.equal(boardModule.fieldSpaceIndices.length,2);
 assert.equal(boardModule.jailSpaceIndex,boardModule.spaces.findIndex(space=>space[0]==="HAPİSHANE\nZİYARETÇİ"));
 assert.match(app,/BarutpolyBoard\.fieldSpaceIndices/);
 assert.match(app,/BarutpolyBoard\.jailSpaceIndex/);
});

test("app.js içinde merkezî durum dışında üst düzey let/var değişkeni kalmamıştır",()=>{
 assert.doesNotMatch(app,/^(?:let|var)\s/m);
 for(const name of ["gameState","boardState","uiState"]) assert.match(app,new RegExp(name+"\."));
});


test("oyuncular arası tapu takası iki aşamalı teklif ve alıcı onayıyla çalışacak şekilde bağlanır",()=>{
 assert.match(stateSource,/pendingTrade:null/);
 assert.match(stateSource,/lastTradeResult:null/);
 assert.match(app,/openTradeButton/);
 assert.match(app,/showTradePlayerPicker/);
 assert.match(app,/renderTradeAssetSelection/);
 assert.match(app,/showIncomingTrade/);
 assert.match(app,/showTradeResult/);
 assert.match(app,/respondToTrade/);
 assert.match(app,/coOwner===undefined\|\|deed\.coOwner===null/);
 assert.match(app,/level\*BarutpolyEconomy\.houseSaleRefund/);
 assert.match(app,/deed\.houses=0/);
 assert.match(app,/Şehir tapuları takas edilebilir/);
 assert.doesNotMatch(app,/\(!Number\(deed\.houses\)\|\|!!spaces\[i\]\?\.\[3\]\)/);
 assert.match(multiplayerSource,/respond_barutpoly_trade/);
 assert.match(multiplayerSource,/respondToTrade/);
});


test("takas varlık değerleri, set bonusu ve nakit farkı hesaplanıp anında tahsil edilir",()=>{
 assert.match(app,/function tradeValueOfAsset/);assert.match(app,/function tradeSetBonus\(receiver,incoming\)\{return BarutpolyEconomy\.tradeSetBonus\(spaces,gameState\.propertyOwnership,receiver,incoming,gameState\.pawnProfessions\[receiver\]\);\}/);assert.equal(typeof economyModule.tradeSetBonus,"function");assert.match(app,/function tradeValuation/);assert.match(app,/recipientCash:Math\.max/);assert.match(app,/recipientCanPay=valuation\.recipientCash<=gameState\.pawnBalances\[offer\.to\]/);assert.match(app,/pawnBalances\[offer\.to\]-=valuation\.recipientCash/);assert.match(app,/pawnBalances\[offer\.from\]-=valuation\.proposerCash/);assert.match(app,/nakit fark hemen tahsil edilir/);
});

test("Gayrimenkul Kralı set tamamlanana kadar tapu başına en fazla 3 ev diker; set tamamlanınca normal denge kuralı uygulanır",()=>{
 const block=app.slice(app.indexOf("function colorSetIsComplete"),app.indexOf("function openPlayerAssets"));
 const context={spaces:boardModule.spaces,gameState:{propertyOwnership:{},pawnProfessions:["Gayrimenkul Kralı"],pawnBalances:[50000],financeApprenticeActive:[false],playerAlive:[true],currentPlayer:0},BarutpolyEconomy:economyModule,houseBuildCost:()=>500,cityColorGroup:(i)=>boardModule.spaces.map((s,n)=>s[3]===boardModule.spaces[i][3]?{n}:null).filter(Boolean)};
 vm.createContext(context);vm.runInContext(block,context);
 const adana=boardModule.spaces.findIndex(s=>s[0]==="Adana"),sanliurfa=boardModule.spaces.findIndex(s=>s[0]==="Şanlıurfa"),state=context.gameState;
 state.propertyOwnership[adana]={owner:0,houses:0,mortgaged:false};
 for(let n=0;n<3;n++){assert.equal(context.houseBuildStatus(adana,0).ok,true);state.propertyOwnership[adana].houses++;}
 assert.equal(context.houseBuildStatus(adana,0).ok,false,"set tamamlanmadan 4. ev engellenmeli");
 state.propertyOwnership[sanliurfa]={owner:0,houses:0,mortgaged:false};
 assert.equal(context.houseBuildStatus(adana,0).ok,false,"set tamamlanınca önce düşük seviyeli tapu geliştirilmeli");
 for(let n=0;n<3;n++){assert.equal(context.houseBuildStatus(sanliurfa,0).ok,true);state.propertyOwnership[sanliurfa].houses++;}
 assert.equal(context.houseBuildStatus(adana,0).ok,true,"diğer tapu 3 eve ulaşınca 4. ev mümkün olmalı");
});

test("Gayrimenkul Kralı renk setinden tapu verince kalan tapudaki gökdelen 3 eve düşer ve fazla yapılar için para iade edilir",()=>{
 const start=app.indexOf("function canTransferTradeAsset("),end=app.indexOf("function sendTradeOffer(",start);
 const block=app.slice(start,end);
 const groups={};
 boardModule.spaces.forEach((s,n)=>{if(s[3])(groups[s[3]]||(groups[s[3]]=[])).push({n});});
 const state={propertyOwnership:{1:{owner:0,houses:6,mortgaged:false},3:{owner:0,houses:6,mortgaged:false}},pawnProfessions:["Gayrimenkul Kralı","Normal"],pawnBalances:[0,0],logisticsStarredCard:null};
 const context={gameState:state,spaces:boardModule.spaces,CITY_GROUPS:groups,BarutpolyEconomy:{houseSaleRefund:()=>250},houseBuildCost:()=>500,addPlayerCash:(player,amount)=>{state.pawnBalances[player]+=amount;},tradeValuation:()=>({proposerCash:0,recipientCash:0}),colorSetIsComplete:(group,owner)=>group.every(({n})=>state.propertyOwnership[n]&&(state.propertyOwnership[n].owner===owner||state.propertyOwnership[n].coOwner===owner)&&!state.propertyOwnership[n].mortgaged)};
 vm.createContext(context);vm.runInContext(block,context);
 const apply=context.applyTradeOwnership;
 assert.equal(apply({from:0,to:1,requested:[],offered:[3]},{proposerCash:0,recipientCash:0}),true);
 assert.equal(state.propertyOwnership[3].owner,1);
 assert.equal(state.propertyOwnership[3].houses,0,"devredilen tapudaki yapılar eski sahibine satılmalı");
 assert.equal(state.propertyOwnership[1].houses,3,"set bozulunca kalan tapudaki gökdelen 3 eve düşmeli");
 assert.equal(state.pawnBalances[0],2250,"devredilen tapunun 6 seviyesi ve kalan tapunun fazla 3 seviyesi iade edilmeli");
});


test("piyon çizimi mevcut DOM öğelerini korur ve hareket sırasında yalnızca taşınan piyonu animasyonla taşır",()=>{
 assert.match(app,/function renderPawns\(animate=false,movingPlayerIndex=-1\)/);
 assert.match(app,/marker\.animate\(/);
 assert.doesNotMatch(app,/querySelectorAll\("\.pawn-stack"\)\.forEach\(stack=>stack\.remove\(\)\)/);
 const start=app.indexOf("function renderPawns(animate=false)"),end=app.indexOf("function updatePlayerPanels",start);
 assert.doesNotMatch(app.slice(start,end),/updateFieldBanks\(\)/);
});

test("zar atma kilidi zar animasyonundan önce devreye girer ve görünür animasyon çalışır",()=>{
 const start=app.indexOf('$("rollDice").onclick=async()=>{'),end=app.indexOf('const localRollHandler',start),block=app.slice(start,end);
 assert.ok(block.indexOf("gameState.moving=true")<block.indexOf("checkRealEstateKingOffer"));
 assert.match(block,/dice\.classList\.toggle\("dice-rolling",rolling\)/);
 assert.match(block,/dice\.classList\.remove\("dice-rolling"\)/);
 assert.match(block,/setTimeout\(resolve,280\)/);
 assert.match(css,/\.dice-display\.dice-rolling/);
});

test("dosya ve servis çalışanı sürümleri birbiriyle uyumludur",()=>{
 const version=htmlSource.match(/app\.js\?v=(\d+)/)?.[1];
 assert.ok(version,"index sürüm numarası");
 assert.match(swSource,new RegExp("const CACHE='barutpoly-v"+version+"'"));
 for(const name of ["board.js","economy.js","cards.js","styles.css","professions.js","profession-rules.js","state.js","turns.js","players.js","multiplayer-config.js","multiplayer.js","app.js"])assert.ok(swSource.includes("./"+name+"?v="+version),name);
});


test("yalnızca kararlaştırılan altı meslek tanımlıdır; eski meslek adları kaldırılmıştır",()=>{
 const expected=["Gayrimenkul Kralı","Lojistik Kralı","Finans Baronu","Enerji Baronu","Tarım Ağası","Verilmiş Sadakası Olan"];
 assert.deepEqual(Object.keys(professionModule.icons),expected);
 assert.doesNotMatch(app,/Tarla Kralı|Tarım Kralı|Elektrik Baronu/);
});

test("Finans Baronu teklifi ilk üç Başlangıç geçişinde sunulur ve geçiş sayımı her iki hareket yolunda kontrol edilir",()=>{
 const start=app.indexOf("async function checkFinanceBaronOffer(");
 const end=app.indexOf("async function checkRealEstateKingOffer(",start);
 const offer=app.slice(start,end);
 assert.match(offer,/startPassCounts\[playerIndex\]>3/);
 assert.match(offer,/canOffer\(gameState,playerIndex,"Finans Baronu"\)/);
 assert.match(app,/checkFinanceBaronOffer\(rollingPlayer\)/);
 assert.match(app,/checkFinanceBaronOffer\(player\)/);
});

test("meslek teklif paneli seçilen mesleğin doğru adını ve avantajını gösterir",()=>{
 const start=app.indexOf("function showProfessionOffer(");
 const end=app.indexOf("async function checkFinanceBaronOffer(",start);
 const offer=app.slice(start,end);
 assert.match(offer,/professionOfferTitle.*profession\.toLocaleUpperCase/);
 assert.match(offer,/if\(profession==="Finans Baronu"\)/);
 assert.match(offer,/kira veya vergi öderken, ev yaparken/);
});
