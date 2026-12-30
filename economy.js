/* Barutpoly ekonomi kuralları: kira, ev maliyeti ve ipotek için tek kaynak. */
(function(root){
 const RENT_GROUPS={500:["Adana","Şanlıurfa"],1500:["Bingöl","Kars","Bitlis"],2000:["Sinop","Yozgat","Amasya"],2500:["Çorum","Uşak","Kütahya"],3000:["Gaziantep","Konya","Kayseri"],3500:["Samsun","Trabzon","Diyarbakır"],4500:["Bursa","Antalya","İzmir"],5500:["Ankara","İstanbul"]};
 const RENT_TABLES={500:[20,40,150,300,800,1600,3500,7000],1500:[50,100,300,600,1400,2800,5000,10000],2000:[100,200,500,1000,2300,4600,6500,13000],2500:[150,300,700,1400,2700,5400,7300,14600],3000:[200,400,1000,2000,3400,6000,8900,17800],3500:[250,500,1300,2600,3800,6500,9800,19600],4500:[500,1000,2500,5000,7000,9000,16000,32000],5500:[500,1000,2500,5000,7000,9000,16000,32000]};
 const HOUSE_COSTS={500:["Adana","Şanlıurfa","Bingöl","Kars","Bitlis"],1000:["Sinop","Yozgat","Amasya","Çorum","Uşak","Kütahya"],1500:["Gaziantep","Konya","Kayseri","Samsun","Trabzon","Diyarbakır"],2000:["Bursa","Antalya","İzmir","Ankara","İstanbul"]};
 const CITY_TO_PRICE={};Object.keys(RENT_GROUPS).forEach(price=>RENT_GROUPS[price].forEach(city=>CITY_TO_PRICE[city]=Number(price)));
 const CITY_TO_HOUSE={};Object.keys(HOUSE_COSTS).forEach(cost=>HOUSE_COSTS[cost].forEach(city=>CITY_TO_HOUSE[city]=Number(cost)));
 function groupByColor(spaceList){const groups=Object.create(null);spaceList.forEach((space,index)=>{const color=space?.[3];if(!color)return;(groups[color]||(groups[color]=[])).push({s:space,n:index});});return groups;}
 const api={rentTable(city){return RENT_TABLES[CITY_TO_PRICE[city]]||[0,0,0,0,0,0,0,0];},houseCost(city){return CITY_TO_HOUSE[city]??null;},transportRents:[500,1000,1500,2000],mortgage(price){return Math.round((Number(price)||0)*0.4);},cityBasePrice(city){return CITY_TO_PRICE[city]??null;},groupByColor};
 root.BarutpolyEconomy=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
