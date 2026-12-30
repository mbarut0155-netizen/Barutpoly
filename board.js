(function(root){
 const spaces=[
 ["BAŞLANGIÇ","", "corner"],["Adana","500","", "#c0395b"],["Gelir Vergisi","","special"],["Şanlıurfa","500","", "#c0395b"],["Liman","2.000", "special"],["Bingöl","1.500","", "#00a6c7"],["Kars","1.500","", "#00a6c7"],
 ["HAPİSHANE\nZİYARETÇİ","","corner"],["Elektrik Santrali","1.500","special"],["Bitlis","1.500","", "#00a6c7"],["Sinop","2.000","", "#ed654f"],["Kamu Fonu","","special"],["Vergi","2.000","special"],["Yozgat","2.000","", "#ed654f"],["Tren Garı","2.000","special"],["Amasya","2.000","", "#ed654f"],["Şans","","special"],["Şans","","special"],["Uşak","2.500","", "#d98a25"],
 ["TARLA","","corner"],["Kütahya","2.500","", "#d98a25"],["Su Deposu","1.500","special"],["Çorum","2.500","", "#d98a25"],["Konya","3.000","", "#25885d"],["Kamu Fonu","","special"],["Kayseri","3.000","", "#25885d"],["Havalimanı","2.000","special"],["Gaziantep","3.000","", "#25885d"],["Vergi","2.000","special"],["Samsun","3.500","", "#cf4d91"],["HAPSE GİR","","corner"],["TARLA","","special"],
 ["Trabzon","3.500","", "#cf4d91"],["Diyarbakır","3.500","", "#cf4d91"],["Otobüs Terminali","2.000","special"],["Bursa","4.500","", "#168c86"],["Antalya","4.500","", "#168c86"],["İzmir","4.500","", "#168c86"],["Ankara","5.500","", "#c49a35"],["İstanbul","5.500","", "#c49a35"]
];
 const transportNames=["Liman","Tren Garı","Havalimanı","Otobüs Terminali"];
 const api={spaces,transportNames};
 if(typeof module!=="undefined"&&module.exports) module.exports=api;
 root.BarutpolyBoard=api;
})(typeof window!=="undefined"?window:globalThis);
