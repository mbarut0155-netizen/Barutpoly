const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const app=fs.readFileSync(require.resolve("../app.js"),"utf8");
const cards=require("../cards.js");

test("beklenmeyen tur hatası hareket kilidini kaldırıp zarın yeniden denenmesine izin verir",()=>{
 assert.match(app,/catch\(error\)\{\s*\/\/ Bekleyen bir kart\/ödeme penceresi hata verirse tur kilidi açık kalmasın\.\s*gameState\.moving=false;\s*syncTurnUI\(\);/);
});

test("meslek ve çırak kartlarında yalnızca geçerli Tarım Ağası adı kullanılır",()=>{
 assert.ok(cards.chanceCards.some(card=>card.special==="farmApprentice"&&card.title==="TARIM AĞASININ ÇIRAĞI"));
 assert.doesNotMatch(app,/TARLA KRALI/);
 assert.doesNotMatch(app,/Tarla Kralı/);
});

test("dört bot yalnızca test otomasyonunda bulunur; üretim sayfasına eklenmez",()=>{
 const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
 assert.match(html,/app\.js\?v=\d+/);
 assert.doesNotMatch(html,/four-bot-playthrough/);
 assert.match(fs.readFileSync(require.resolve("./four-bot-playthrough.js"),"utf8"),/chromium\.launch/);
});

test("son oyuncu kaldığında oyun biter ve aktif sıra -1 olur",()=>{
 assert.match(app,/const winner=gameState\.playerAlive\.findIndex\(Boolean\);\s*gameState\.gameFinished=true;\s*gameState\.currentPlayer=-1;/);
});


test("beşinci bağımsız tarayıcı istemcisi oda kapasitesi ve yeniden katılım sınırlarını test eder",()=>{
 const harness=fs.readFileSync(require.resolve("./four-bot-playthrough.js"),"utf8");
 assert.match(harness,/fifthContext=await browser\.newContext\(\)/);
 assert.match(harness,/Oda dolu\|En fazla 4 oyuncu/);
 assert.match(harness,/oyun başlamış\|Oda bulunamadı/);
 assert.match(harness,/Bu oyundan ayrıldığın için tekrar katılamazsın/);
 assert.match(harness,/BEŞ İSTEMCİLİ KAPSAMLI ÇEVRİM İÇİ TESTİ BAŞARILI/);
});


test("takas değerlemesi her tapunun alıcısının mesleğini ekonomi bonus fonksiyonuna iletir",()=>{
 assert.match(app,/function tradeSetBonus\(receiver,incoming\)\{return BarutpolyEconomy\.tradeSetBonus\(spaces,gameState\.propertyOwnership,receiver,incoming,gameState\.pawnProfessions\[receiver\]\);\}/);
});
