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


test("renk grupları bir kez oluşturulabilir ve özel alanları dışarıda bırakır",()=>{\n const spaces=[["Başlangıç","","corner"],["Adana","500","","red"],["Şans","","special"],["Şanlıurfa","500","","red"],["Liman","2000","special"]];\n const groups=economy.groupByColor(spaces);\n assert.deepEqual(groups.red.map(x=>x.n),[1,3]);\n assert.equal(groups.red[0].s[0],"Adana");\n assert.equal(groups.blue,undefined);\n});\n