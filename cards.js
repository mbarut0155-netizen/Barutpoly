(function(root){
 const chanceCards=[
 {id:1,title:"Güzellik yarışmasında 1. oldun!",amount:100},
 {id:2,title:"Bugün doğum günün! Her oyuncudan 200₺ al.",birthday:true},
 {id:3,title:"Bir çekilişten küçük ikramiye kazandın.",amount:500},
 {id:4,title:"Eski bir yatırımın değer kazandı.",amount:1500},
 {id:5,title:"İş yerinde başarı primi aldın.",amount:1000},
 {id:6,title:"Unuttuğun bir banka hesabında para buldun.",amount:300},
 {id:7,title:"Bir yarışmada ikinci oldun.",amount:700},
 {id:8,title:"Ektiğin ürünlerden beklenenden fazla verim aldın.",amount:1200},
 {id:9,title:"Bir yakınından hediye aldın.",amount:400},
 {id:10,title:"Yaptığın ticaretten güzel kâr ettin.",amount:2000},
 {id:11,title:"Devletin verdiği başarı ödülünü kazandın.",amount:1800},
 {id:12,title:"Eski bir alacağını tahsil ettin.",amount:900},
 {id:13,title:"Bir bilgi yarışmasında dereceye girdin.",amount:1400},
 {id:14,title:"Kiraya verdiğin mülk için peşin ödeme aldın.",amount:1600},
 {id:15,title:"Trafik cezası aldın.",amount:200,loss:true},
 {id:16,title:"Telefonunu tamir ettirmek zorunda kaldın.",amount:300,loss:true},
 {id:17,title:"Evinde su tesisatı patladı.",amount:400,loss:true},
 {id:18,title:"Beklenmedik sağlık masrafı çıktı.",amount:500,loss:true},
 {id:19,title:"Aracının bakımı beklediğinden pahalıya geldi.",amount:600,loss:true},
 {id:20,title:"İş yerinde maddi zarar ettin.",amount:700,loss:true},
 {id:21,title:"Yanlış bir yatırım yaptın.",amount:800,loss:true},
 {id:22,title:"Evinde büyük bir tadilat gerekti.",amount:1000,loss:true},
 {id:23,title:"Ticaret yaptığın kişi borcunu ödemedi.",amount:1200,loss:true},
 {id:24,title:"Beklenmedik büyük bir hukuki masraf çıktı.",amount:1500,loss:true},
 {id:25,title:"GAYRİMENKUL ÇIRAĞI",special:"realEstateApprentice"},
 {id:26,title:"LOJİSTİK KRALININ ÇIRAĞI",special:"logisticsApprentice"},
 {id:27,title:"FİNANS BARONUNUN ÇIRAĞI",special:"financeApprentice"},
 {id:28,title:"ENERJİ BARONUNUN ÇIRAĞI",special:"energyApprentice"},
 {id:29,title:"TARLA KRALININ ÇIRAĞI",special:"farmApprentice"},
 {id:30,title:"VERİLMİŞ SADAKASI OLAN",special:"charityApprentice"},
 {id:31,title:"ELEKTRİK BARONU",special:"electricBaron"}
];;
 const publicFundCards=[
{id:1,title:"Devlet teşvikinden yararlandın!",amount:1000},{id:2,title:"Esnaf desteği aldın!",amount:500},{id:3,title:"Vergi iadesi kazandın!",amount:800},{id:4,title:"İşsizlik desteği aldın!",amount:1200},{id:5,title:"Devlet sana yatırım hibesi verdi!",amount:2000},{id:6,title:"Tarımsal destek ödemesi aldın!",amount:700},{id:7,title:"Evindeki tadilat için devlet desteği aldın!",amount:1500},{id:8,title:"Mülk değer artışı yaşandı!",perDeed:100},{id:9,title:"Kira gelirinden vergi iadesi aldın!",amount:500},{id:10,title:"Küçük işletme kredin silindi!",amount:1000},
{id:11,title:"Gelir vergisi öde!",amount:1000,payment:true},{id:12,title:"Emlak vergisi geldi!",perDeed:200,payment:true},{id:13,title:"Belediye bakım ücreti!",amount:500,payment:true},{id:14,title:"Ruhsat yenileme cezası!",amount:800,payment:true},{id:15,title:"Kamu hizmeti bedeli!",amount:300,payment:true},{id:16,title:"Trafik cezası aldın!",amount:400,payment:true},
{id:17,title:"Kamu yatırımı sayesinde ilerleme fırsatı!",special:"advance3"},{id:18,title:"Sıkı denetim başladı!",special:"audit"},{id:19,title:"Devlet adam kayırıyor",special:"noSale"},{id:20,title:"Devletin çağrısı!",special:"nearestTax"}
];;
 const api={chanceCards,publicFundCards};root.BarutpolyCards=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
