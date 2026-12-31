const test=require("node:test");
const assert=require("node:assert/strict");
const economy=require("../economy.js");

test("şehir tapularının kira tabloları tanımlı ve sekiz seviyeli",()=>{
 for(const city of ["Adana","Şanlıurfa","Bingöl","Kars","Bitlis","Sinop","Yozgat","Amasya","Çorum","Uşak","Kütahya","Gaziantep","Konya","Kayseri","Samsun","Trabzon","Diyarbakır","Bursa","Antalya","İzmir","Ankara","İstanbul"]){
  const rents=economy.rentTable(city);assert.equal(rents.length,8,city);assert.ok(rents.every(n=>Number.isFinite(n)&&n>=0),city);
 }
});

test("şehir kira tabloları grup fiyatlarına göre doğru",()=>{
 assert.deepEqual(economy.rentTable("Adana"),[20,40,150,300,800,1600,3500,7000]);
 assert.deepEqual(economy.rentTable("Bingöl"),[50,100,300,600,1400,2800,5000,10000]);
 assert.deepEqual(economy.rentTable("İstanbul"),[500,1000,2500,5000,7000,9000,16000,32000]);
});

test("ev yapım maliyetleri her renk grubu için tek kaynaktan gelir",()=>{
 assert.equal(economy.houseCost("Adana"),500);assert.equal(economy.houseCost("Yozgat"),1000);assert.equal(economy.houseCost("Konya"),1500);assert.equal(economy.houseCost("İstanbul"),2000);assert.equal(economy.houseCost("Şans"),null);
});

test("ulaşım kira basamakları ve ipotek hesabı",()=>{
 assert.deepEqual(economy.transportRents,[500,1000,1500,2000]);assert.equal(economy.mortgage(1500),600);assert.equal(economy.mortgage(2000),800);assert.equal(economy.mortgage(0),0);
});


test("renk grupları bir kez oluşturulabilir ve özel alanları dışarıda bırakır",()=>{
 const spaces=[["Başlangıç","","corner"],["Adana","500","","red"],["Şans","","special"],["Şanlıurfa","500","","red"],["Liman","2000","special"]];
 const groups=economy.groupByColor(spaces);
 assert.deepEqual(groups.red.map(x=>x.n),[1,3]);
 assert.equal(groups.red[0].s[0],"Adana");
 assert.equal(groups.blue,undefined);
});


test("kart modülü mevcut Şans ve Kamu Fonu kartlarını tekil kimliklerle taşır",()=>{
 const cards=require("../cards.js");
 assert.equal(cards.chanceCards.length,31);
 assert.equal(cards.publicFundCards.length,20);
 assert.equal(new Set(cards.chanceCards.map(c=>c.id)).size,31);
 assert.equal(new Set(cards.publicFundCards.map(c=>c.id)).size,20);
 assert.equal(cards.chanceCards.find(c=>c.special==="electricBaron")?.id,31);
 assert.equal(cards.publicFundCards.find(c=>c.special==="noSale")?.id,19);
});


test("oyun tahtası 40 kutu ve tanımlı ulaşım alanları içerir",()=>{
 const board=require("../board.js");
 assert.equal(board.spaces.length,40);
 assert.equal(board.spaces.filter(space=>space[3]).length,22);
 assert.deepEqual(board.transportNames,["Liman","Tren Garı","Havalimanı","Otobüs Terminali"]);
 assert.equal(board.spaces.findIndex(space=>space[0]==="BAŞLANGIÇ"),0);
 assert.equal(board.spaces.findIndex(space=>space[0]==="İstanbul"),39);
});


test("sahip olunan tapu sayımı ortaklık, ipotek ve alan filtresini doğru uygular",()=>{
 const spaces=[["Liman","2000"],["Elektrik Santrali","1500"],["Adana","500","","red"],["Şans","","special"]];
 const ownership={
  0:{owner:0},1:{owner:1,coOwner:0},2:{owner:0,mortgaged:true},3:{owner:0}
 };
 const onlyTransport=(index,space)=>space[0]==="Liman";
 assert.equal(economy.countOwned(ownership,0,spaces,onlyTransport),1);
 assert.equal(economy.countOwned(ownership,0,spaces,(index,space)=>space[0]!=="Şans"),2);
 assert.equal(economy.countOwned(ownership,1,spaces,()=>true),1);
 assert.equal(economy.countOwned(ownership,0,spaces,()=>true),3);
});


test("oyuncu geliri toplam kazanılan parayı artırır, nakit iadesi artırmaz",()=>{
 const balances=[15000,15000],earned=[0,0];
 assert.equal(economy.creditIncome(balances,earned,0,1250),1250);
 assert.deepEqual(balances,[16250,15000]);assert.deepEqual(earned,[1250,0]);
 assert.equal(economy.creditCash(balances,0,800),800);
 assert.deepEqual(balances,[17050,15000]);assert.deepEqual(earned,[1250,0]);
 assert.equal(economy.creditIncome(balances,earned,1,-100),0);
 assert.equal(economy.creditCash(balances,1,0),0);
 assert.deepEqual(balances,[17050,15000]);assert.deepEqual(earned,[1250,0]);
});


test("ulaşım tapusu sayımı ipotekli kartları da lojistik sahiplik hesabına dahil eder",()=>{
 const spaces=[["Liman","2000"],["Tren Garı","2000"],["Adana","500","","red"]];
 const ownership={0:{owner:0},1:{owner:0,mortgaged:true},2:{owner:0,mortgaged:true}};
 const isTransport=(index,space)=>["Liman","Tren Garı"].includes(space?.[0]);
 assert.equal(economy.countOwned(ownership,0,spaces,isTransport),1);
 assert.equal(economy.countOwned(ownership,0,spaces,isTransport,true),2);
});


test("tahta fiyatları tek yardımcıyla Türkçe binlik ayıracından güvenle okunur",()=>{
 assert.equal(economy.priceValue("2.000"),2000);
 assert.equal(economy.priceValue("1.500"),1500);
 assert.equal(economy.priceValue("2000"),2000);
 assert.equal(economy.priceValue(null),0);
 assert.equal(economy.priceValue("geçersiz"),0);
});


test("ipotek tutarı şehir, ulaşım ve enerji tapularında aynı yüzde 40 kuralını kullanır",()=>{
 for(const price of [500,1500,2000,4500,10000]) assert.equal(economy.mortgage(price),Math.round(price*0.4));
});


test("ev satış iadesi maliyetin yarısıdır ve geçersiz maliyet güvenle sıfır döner",()=>{
 assert.equal(economy.houseSaleRefund(500),250);
 assert.equal(economy.houseSaleRefund(1000),500);
 assert.equal(economy.houseSaleRefund(1500),750);
 assert.equal(economy.houseSaleRefund(2000),1000);
 assert.equal(economy.houseSaleRefund(null),0);
 assert.equal(economy.houseSaleRefund(-100),0);
});


test("Finans Çırağı ödemeleri tek/çift tutarlarda yukarı yuvarlayarak ikiye böler",()=>{
 assert.deepEqual(economy.splitPayment(1000),[500,500]);
 assert.deepEqual(economy.splitPayment(1001),[501,500]);
 assert.deepEqual(economy.splitPayment(1),[1,0]);
 assert.deepEqual(economy.splitPayment(0),[0,0]);
 assert.deepEqual(economy.splitPayment(-20),[0,0]);
});


test("iki tapulu tam seti birden almak 7000 TL set bonusu hesaplar",()=>{const board=require("../board.js"),spaces=board.spaces,group=economy.groupByColor(spaces)[spaces.find(x=>x[0]==="Adana")[3]],ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.map(x=>x.n));assert.equal(result.bonus,7000);assert.equal(result.completed.length,1);assert.deepEqual(result.completed[0].cities,group.map(x=>x.s[0]));});

test("takas set bonusu tüm renk gruplarında bir kez hesaplanır",()=>{const board=require("../board.js"),spaces=board.spaces,groups=economy.groupByColor(spaces);for(const group of Object.values(groups)){const ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.map(x=>x.n));assert.equal(result.bonus,group.length===2?7000:9000,"Grup: "+group.map(x=>x.s[0]).join(" + "));assert.equal(result.completed.length,1);}});

test("bir takasta iki farklı tam set alınırsa her set için tek bonus eklenir",()=>{const board=require("../board.js"),spaces=board.spaces,groups=economy.groupByColor(spaces),all=Object.values(groups).slice(0,2),ownership={};all.flat().forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,all.flat().map(x=>x.n));assert.equal(result.bonus,all.reduce((sum,group)=>sum+(group.length===2?7000:9000),0));assert.equal(result.completed.length,2);});

test("alıcı önceden aynı setin bir tapusuna sahipse takasla tamamlamak tek bonus verir",()=>{const board=require("../board.js"),spaces=board.spaces,groups=economy.groupByColor(spaces),group=groups[spaces.find(x=>x[0]==="Adana")[3]],ownership={};group.forEach(({n},i)=>ownership[n]={owner:i===0?1:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.slice(1).map(x=>x.n));assert.equal(result.bonus,5000);assert.equal(result.completed.length,1);});


test("üçlü sette bir tapu zaten alıcıdaysa kalan iki tapuyu almak 7000 TL bonus verir",()=>{const board=require("../board.js"),spaces=board.spaces,groups=economy.groupByColor(spaces),group=Object.values(groups).find(items=>items.length===3),ownership={};group.forEach(({n},i)=>ownership[n]={owner:i===0?1:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.slice(1).map(x=>x.n));assert.equal(result.bonus,7000);assert.equal(result.completed.length,1);assert.equal(result.completed[0].acquiredCount,2);});

test("üçlü sette alıcı son tek tapuyu alarak seti tamamlarsa bonus 5000 TL kalır",()=>{const board=require("../board.js"),spaces=board.spaces,groups=economy.groupByColor(spaces),group=Object.values(groups).find(items=>items.length===3),ownership={};group.forEach(({n},i)=>ownership[n]={owner:i===2?0:1,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,[group[2].n]);assert.equal(result.bonus,5000);assert.equal(result.completed.length,1);assert.equal(result.completed[0].acquiredCount,1);});


test("üçlü gruptan iki tapu alınır ama set tamamlanmazsa 3000 TL ara bonus verilir",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.slice(0,2).map(x=>x.n));assert.equal(result.bonus,3000);assert.equal(result.completed[0].type,"partial");});

test("ikili gruptan yalnızca bir tapu alınırsa 2000 TL ara bonus verilir",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===2),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,[group[0].n]);assert.equal(result.bonus,2000);assert.equal(result.completed[0].type,"partial");});

test("üçlü grupta bir tapu alıcıdaysa ikinci tapuyu alınca 3000 TL ara bonus verilir",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n},i)=>ownership[n]={owner:i===0?1:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,[group[1].n]);assert.equal(result.bonus,3000);assert.equal(result.completed[0].type,"partial");});


test("tamamlanan üçlü sette ara grup bonusu eklenmez, yalnızca set bonusu hesaplanır",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.map(x=>x.n));assert.equal(result.bonus,9000);assert.equal(result.completed.length,1);assert.equal(result.completed[0].type,"complete");});

test("tamamlanan ikili sette ara grup bonusu eklenmez, yalnızca set bonusu hesaplanır",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===2),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.map(x=>x.n));assert.equal(result.bonus,7000);assert.equal(result.completed.length,1);assert.equal(result.completed[0].type,"complete");});


test("enerji tapuları ikili set olarak şehir ikili set bonuslarını kullanır",()=>{const board=require("../board.js"),spaces=board.spaces,group=spaces.map((s,n)=>({s,n})).filter(x=>["Elektrik Santrali","Su Deposu"].includes(x.s[0])),ownership={};group.forEach(({n})=>ownership[n]={owner:0,mortgaged:false});let result=economy.tradeSetBonus(spaces,ownership,1,[group[0].n]);assert.equal(result.bonus,2000);assert.equal(result.completed[0].type,"partial");result=economy.tradeSetBonus(spaces,ownership,1,group.map(x=>x.n));assert.equal(result.bonus,7000);assert.equal(result.completed[0].type,"complete");});

test("ulaşım takasında verilen tapu sayısına göre 0, 1000, 2000 ve 5000 TL bonus hesaplanır",()=>{const board=require("../board.js"),spaces=board.spaces,group=spaces.map((s,n)=>({s,n})).filter(x=>board.transportNames.includes(x.s[0])),ownership={};group.forEach(({n})=>ownership[n]={owner:0,mortgaged:false});for(const [count,expected] of [[1,0],[2,1000],[3,2000],[4,5000]]){const result=economy.tradeSetBonus(spaces,ownership,1,group.slice(0,count).map(x=>x.n));assert.equal(result.bonus,expected);if(expected)assert.equal(result.completed[0].type,"transport");}});


test("bütün Şans ve Kamu Fonu kartlarının benzersiz kimlikleri ve özel etkilerinin kod karşılıkları vardır",()=>{
 const fs=require("node:fs"),cards=require("../cards.js"),app=fs.readFileSync(require.resolve("../app.js"),"utf8");
 const chance=app.slice(app.indexOf("async function showChanceCard("),app.indexOf("async function showPublicFundCard("));
 const fund=app.slice(app.indexOf("async function showPublicFundCard("),app.indexOf("function nextActivePlayer("));
 assert.equal(cards.chanceCards.length,31);assert.equal(cards.publicFundCards.length,20);
 for(const card of cards.chanceCards){assert.ok(card.id>=1&&card.id<=31);if(card.special)assert.ok(chance.includes(card.special), "Şans kartı etkisi eksik: "+card.special);else if(card.birthday)assert.equal(card.birthday,true,"Doğum günü kartı oyunculardan tahsilat yapar.");else assert.ok(Number.isFinite(card.amount), "Şans kartı tutarı eksik: "+card.id);}
 for(const card of cards.publicFundCards){assert.ok(card.id>=1&&card.id<=20);if(card.special)assert.ok(fund.includes(card.special), "Kamu Fonu kartı etkisi eksik: "+card.special);else assert.ok(Number.isFinite(card.amount)||Number.isFinite(card.perDeed), "Kamu Fonu kartı tutarı eksik: "+card.id);}
 assert.equal(new Set(cards.chanceCards.map(c=>c.id)).size,31);assert.equal(new Set(cards.publicFundCards.map(c=>c.id)).size,20);
});

test("zar algoritması çiftleri yüzde 10, düşük toplamları yüzde 50 ve yüksek toplamları yüzde 40 ağırlıkla seçer",()=>{
 const app=require("node:fs").readFileSync(require.resolve("../app.js"),"utf8");
 assert.match(app,/if\(chance<0\.10\)\{/);
 assert.match(app,/const low=chance<0\.60/);
 assert.match(app,/let a,b;\s*const chance=Math\.random\(\)/);
 assert.match(app,/gameState\.currentPlayer=nextActivePlayer\(rollingPlayer\)/);
});

test("hapishaneye giriş, üç tur sayacı, ücretli çıkış ve çift zar çıkışı kodda bulunur",()=>{
 const app=require("node:fs").readFileSync(require.resolve("../app.js"),"utf8");
 assert.match(app,/function sendPlayerToJail\(player\)/);
 assert.match(app,/gameState\.jailedPlayers\[player\]=true;gameState\.jailTurns\[player\]=0/);
 assert.match(app,/jailTurns\[rollingPlayer\]\+\+/);
 assert.match(app,/jailAction==="double-attempt"&&a===b/);
 assert.match(app,/collectJailFee\(jailPlayer\)/);
});

test("iflas işlemi tapuları serbest bırakır, oyuncuyu eler ve son oyuncuyu kazanan ilan eder",()=>{
 const app=require("node:fs").readFileSync(require.resolve("../app.js"),"utf8");
 const start=app.indexOf("function bankruptCurrentPlayer("),end=app.indexOf("function renderPawns(",start),block=app.slice(start,end);
 assert.match(block,/confirm\(/);assert.match(block,/delete gameState\.propertyOwnership\[key\]/);
 assert.match(block,/gameState\.playerAlive\[eliminated\]=false/);
 assert.match(block,/gameState\.gameFinished=true/);assert.match(block,/gameState\.currentPlayer=-1/);
 assert.match(block,/İflas eden oyuncular izleme modunda/);
});


test("Gayrimenkul Kralı tamamlanmayan üçlü setten her alınan şehir tapusu için 3000 TL alır; ara grup bonusu almaz",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.slice(0,2).map(x=>x.n),"Gayrimenkul Kralı");assert.equal(result.bonus,6000);assert.equal(result.completed.length,1);assert.equal(result.completed[0].type,"real-estate-king");});

test("Gayrimenkul Kralı tamamlanmayan ikili setten yalnızca seçtiği tek şehir tapusu için 3000 TL alır",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===2),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,[group[0].n],"Gayrimenkul Kralı");assert.equal(result.bonus,3000);assert.equal(result.completed[0].type,"real-estate-king");});

test("Gayrimenkul Kralı seti tamamladığında 3000 TL tapu bedeli eklenmez; yalnızca set bonusu ödenir",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.map(x=>x.n),"Gayrimenkul Kralı");assert.equal(result.bonus,9000);assert.equal(result.completed.length,1);assert.deepEqual(result.completed.map(x=>x.type),["complete"]);});

test("Gayrimenkul Kralı'nın 3000 TL şehir tapusu bedeli enerji ve ulaşım bonuslarını değiştirmez",()=>{const board=require("../board.js"),spaces=board.spaces,energy=spaces.map((s,n)=>({s,n})).filter(x=>["Elektrik Santrali","Su Deposu"].includes(x.s[0])),transport=spaces.map((s,n)=>({s,n})).filter(x=>board.transportNames.includes(x.s[0])),ownership={};[...energy,...transport].forEach(({n})=>ownership[n]={owner:0,mortgaged:false});const e=economy.tradeSetBonus(spaces,ownership,1,energy.map(x=>x.n),"Gayrimenkul Kralı");const t=economy.tradeSetBonus(spaces,ownership,1,transport.slice(0,2).map(x=>x.n),"Gayrimenkul Kralı");assert.equal(e.bonus,7000);assert.equal(e.completed.some(x=>x.type==="real-estate-king"),false);assert.equal(t.bonus,1000);});

test("Gayrimenkul Kralı olmayan oyuncuların mevcut eksik set bonusları değişmez",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,mortgaged:false});const result=economy.tradeSetBonus(spaces,ownership,1,group.slice(0,2).map(x=>x.n),"Finans Baronu");assert.equal(result.bonus,3000);assert.equal(result.completed[0].type,"partial");});


test("Gayrimenkul Kralı seçtiği ipotekli şehir tapusu için de 3000 TL ek tapu bedeli öder",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,houses:0,mortgaged:true});const result=economy.tradeSetBonus(spaces,ownership,1,[group[0].n],"Gayrimenkul Kralı");assert.equal(result.bonus,3000);assert.equal(result.completed[0].type,"real-estate-king");});


test("Gayrimenkul Kralı ipotekli şehir tapusunu da seçtiğinde 3000 TL tapu bedeli öder; ipotekli tapu seti tamamlamaz",()=>{const board=require("../board.js"),spaces=board.spaces,group=Object.values(economy.groupByColor(spaces)).find(items=>items.length===3),ownership={};group.forEach(({n})=>ownership[n]={owner:0,mortgaged:false});ownership[group[0].n].mortgaged=true;const result=economy.tradeSetBonus(spaces,ownership,1,[group[0].n],"Gayrimenkul Kralı");assert.equal(result.bonus,3000);assert.equal(result.completed.length,1);assert.equal(result.completed[0].type,"real-estate-king");});

test("Finans Baronu tüm zorunlu ödemeleri iki eşit taksite böler; diğer meslekler bölmez",()=>{
 assert.deepEqual(economy.professionPaymentSplit("Finans Baronu",2000),[1000,1000]);
 assert.deepEqual(economy.professionPaymentSplit("Finans Baronu",1001),[501,500]);
 assert.deepEqual(economy.professionPaymentSplit("Finans Baronu",1),[1,0]);
 assert.equal(economy.professionPaymentSplit("Lojistik Kralı",2000),null);
 assert.equal(economy.professionPaymentSplit(null,2000),null);
});

test("Finans Baronu taksiti aynı Başlangıç geçişinde değil sonraki geçişte vadesi gelir",()=>{
 const debt={dueStartPass:4};
 assert.equal(economy.isInstallmentDue(debt,3),false);
 assert.equal(economy.isInstallmentDue(debt,4),true);
 assert.equal(economy.isInstallmentDue({remaining:[500]},4),true);
});
