(function(root){
 const spaces=[
 ["BAŞLANGIÇ","", "corner"],["Adana","500","", "#c0395b"],["Gelir Vergisi","","special"],["Şanlıurfa","500","", "#c0395b"],["Liman","2.000", "special"],["Bingöl","1.500","", "#00a6c7"],["Kars","1.500","", "#00a6c7"],
 ["HAPİSHANE\nZİYARETÇİ","","corner"],["Elektrik Santrali","1.500","special"],["Bitlis","1.500","", "#00a6c7"],["Sinop","2.000","", "#ed654f"],["Kamu Fonu","","special"],["Vergi","2.000","special"],["Yozgat","2.000","", "#ed654f"],["Tren Garı","2.000","special"],["Amasya","2.000","", "#ed654f"],["Şans","","special"],["Şans","","special"],["Uşak","2.500","", "#d98a25"],
 ["TARLA","","corner"],["Kütahya","2.500","", "#d98a25"],["Su Deposu","1.500","special"],["Çorum","2.500","", "#d98a25"],["Konya","3.000","", "#25885d"],["Kamu Fonu","","special"],["Kayseri","3.000","", "#25885d"],["Havalimanı","2.000","special"],["Gaziantep","3.000","", "#25885d"],["Vergi","2.000","special"],["Samsun","3.500","", "#cf4d91"],["HAPSE GİR","","corner"],["TARLA","","special"],
 ["Trabzon","3.500","", "#cf4d91"],["Diyarbakır","3.500","", "#cf4d91"],["Otobüs Terminali","2.000","special"],["Bursa","4.500","", "#168c86"],["Antalya","4.500","", "#168c86"],["İzmir","4.500","", "#168c86"],["Ankara","5.500","", "#c49a35"],["İstanbul","5.500","", "#c49a35"]
];
 const transportPhotos={
       "Liman":"https://muglapostasicomtr.teimg.com/crop/1280x720/muglapostasi-com-tr/uploads/2024/08/agency/igf/dunyanin-ilk-100unde-4-turk-limani.webp",
       "Tren Garı":"https://adminapi.tcddtasimacilik.gov.tr/img/Ramazan_Bayram%C4%B1_Tatili%E2%80%99nde_Trenlerde_1.jpeg",
       "Havalimanı":"https://antalyatransfer.taxi/images/blog/antalya-airport-aerial-terminal.webp",
       "Otobüs Terminali":"https://24saatgazetesicom.teimg.com/crop/1280x720/24saatgazetesi-com/uploads/2026/03/a-s-t-i-1.jpg"
     };
const cityPhotos={
       "Adana":"https://img.sixt.com/1600/Adana_%7C_in_TYPO_adana-city-content.jpg",
       "Şanlıurfa":"https://www.surkav.org.tr/images/upload/th/20250724091616-53041-72905.jpg",
       "Bingöl":"https://bingolkenthabercom.teimg.com/bingolkenthaber-com/uploads/2025/12/bingol-kent-meydani-acildi-5.jpg",
       "Kars":"https://commons.wikimedia.org/wiki/Special:FilePath/Kars_Panorama.JPG",
       "Bitlis":"https://cdn.gezelim.com/2022/12/bitlis-1-1.jpg",
       "Sinop":"https://i.gazeteoksijen.com/storage/files/images/2023/04/20/ysk-sinop-milletvekili-kesin-aday-listesi-XTCc.jpg",
       "Yozgat":"https://surmelihaber.com/d/news/20150.jpg",
       "Amasya":"https://blog.obilet.com/wp-content/uploads/2019/05/Amasya-25.jpg",
       "Uşak":"https://img.habererk.com/haber/2023/12/usak-hangi-bolgede-pahali-bir-sehir-mi-deniz-var-mi-iklimi-nasil-181752.jpg",
       "Kütahya":"https://univerlist.com/media/images/blog/anadolu-nun-ozeti-kutahya-1.jpg",
       "Çorum":"https://yaylahabercomtr.teimg.com/yaylahaber-com-tr/uploads/2025/06/corumfoto-5.jpg",
       "Konya":"https://idsb.tmgrup.com.tr/ly/uploads/images/2026/01/16/thumbs/1200x675/422077.jpg",
       "Kayseri":"https://assets.fis-ski.com/f/252177/fe9eedfca6/82431.jpg",
       "Gaziantep":"https://img.piri.net/resim/imagecrop/2024/03/05/10/29/resized_e73d7-40dd0626gaziantep1.jpg",
       "Samsun":"https://static.faroutturkey.com/admin/destinations/1278/Gallery/samsun%20%283%29.webp",
       "Trabzon":"https://q-xx.bstatic.com/xdata/images/hotel/max1024x768/204841294.jpg?k=c7ae9939d49abc6faa703be0c56836ac66b9fbc4cacad5b558c22863ff2ef959&o=",
       "Diyarbakır":"https://bismilhabercomtr.teimg.com/bismilhaber-com-tr/uploads/2023/08/diyarbakir-efsaneleri.webp",
       "Bursa":"https://commons.wikimedia.org/wiki/Special:FilePath/Panoramic_view_of_Bursa_city_from_Uludag_04.jpg",
       "Antalya":"https://antalyahakkindacom.teimg.com/crop/1280x720/antalyahakkinda-com/sites/2025/12/06/luks-semtler-antalya.jpg",
       "İzmir":"https://sonmuhurcom.teimg.com/sonmuhur-com/uploads/2026/05/alsancak-10.jpeg",
       "Ankara":"https://cdn.gazeteilksayfa.com/other/2023/06/29/ankara.jpg",
       "İstanbul":"https://kizkulesi.gov.tr/images/galeri/38.jpg"
     };
 const transportNames=["Liman","Tren Garı","Havalimanı","Otobüs Terminali"];
 const symbols={"BAŞLANGIÇ":"🏁","HAPİSHANE\nZİYARETÇİ":"🏛️","TARLA":"🌾","HAPSE GİR":"🚔","Vergi":"₺","Şans":"✦","Kamu Fonu":"🏛️","Liman":"⚓","Elektrik Santrali":"⚡","Su Deposu":"💧","Tren Garı":"🚆","Havalimanı":"✈️","Otobüs Terminali":"🚌"};
 const fieldSpaceIndices=spaces.map((s,i)=>s[0]==="TARLA"?i:-1).filter(i=>i>=0);
 const jailSpaceIndex=spaces.findIndex(s=>s[0]==="HAPİSHANE\nZİYARETÇİ");
 const api={spaces,transportNames,transportPhotos,cityPhotos,symbols,fieldSpaceIndices,jailSpaceIndex};
 if(typeof module!=="undefined"&&module.exports) module.exports=api;
 root.BarutpolyBoard=api;
})(typeof window!=="undefined"?window:globalThis);
