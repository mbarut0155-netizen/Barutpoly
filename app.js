const $ = (id) => document.getElementById(id);
const spaces = [
 ["BAŞLANGIÇ","", "corner"],["Bayburt","500","", "#c0395b"],["Vergi","2.000","special"],["Ardahan","500","", "#c0395b"],["Liman","", "special"],["Bingöl","1.500","", "#00a6c7"],["Kars","1.500","", "#00a6c7"],
 ["HAPİSHANE\nZİYARETÇİ","","corner"],["Elektrik","","special"],["Bitlis","1.500","", "#00a6c7"],["Sinop","2.000","", "#ed654f"],["Kamu Fonu","","special"],["Vergi","2.000","special"],["Yozgat","2.000","", "#ed654f"],["Tren Garı","","special"],["Amasya","2.000","", "#ed654f"],["Şans","","special"],["Şans","","special"],["Uşak","2.500","", "#d98a25"],
 ["TARLA","","corner"],["Kütahya","2.500","", "#d98a25"],["Su Deposu","","special"],["Çorum","2.500","", "#d98a25"],["Konya","3.000","", "#25885d"],["Kamu Fonu","","special"],["Kayseri","3.000","", "#25885d"],["Havalimanı","","special"],["Gaziantep","3.000","", "#25885d"],["Vergi","2.000","special"],["Samsun","3.500","", "#cf4d91"],["HAPSE GİR","","corner"],["TARLA","","special"],
 ["Trabzon","3.500","", "#cf4d91"],["Diyarbakır","3.500","", "#cf4d91"],["Otobüs Terminali","","special"],["Bursa","4.500","", "#168c86"],["Antalya","4.500","", "#168c86"],["İzmir","4.500","", "#168c86"],["Ankara","5.500","", "#c49a35"],["İstanbul","5.500","", "#c49a35"]
];
let tileOrder=spaces.map((_,i)=>i);
try{
 const saved=JSON.parse(localStorage.getItem("barutpolyTileOrder")||"null");
 if(Array.isArray(saved)&&saved.length===spaces.length&&new Set(saved).size===spaces.length&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<spaces.length)) tileOrder=saved;
}catch(e){}
function buildBoard(){
 const board=$("board");
 board.querySelectorAll(".tile").forEach(tile=>tile.remove());
 const positions=[];
 for(let c=11;c>=1;c--) positions.push([11,c]);
 for(let r=10;r>=1;r--) positions.push([r,1]);
 for(let c=2;c<=11;c++) positions.push([1,c]);
 for(let r=2;r<=10;r++) positions.push([r,11]);
 tileOrder.forEach((spaceIndex,slot)=>{
   const s=spaces[spaceIndex];
   const tile=document.createElement("div");
   tile.className="tile "+(s[2]||"")+(s[3]?" property":"")+(s[0]==="TARLA"?" wheat-field-tile":"")+(s[3]?" city-tile":"");
   tile.dataset.slot=String(slot);
   tile.style.gridRow=String(positions[slot][0]);
   tile.style.gridColumn=String(positions[slot][1]);
   if(s[0]==="TARLA"){
     tile.setAttribute("aria-label","Buğday tarlası");
     tile.innerHTML="";
   } else if(s[0]==="Elektrik" || s[0]==="Su Deposu"){
     tile.classList.add(s[0]==="Elektrik"?"power-plant-tile":"dam-tile");
     tile.setAttribute("aria-label",s[0]==="Elektrik"?"Elektrik santrali":"Baraj");
     tile.innerHTML="";
   } else if(s[3]){
     tile.style.setProperty("--group-color",s[3]);
     const cityPhotos={
       "Bayburt":"https://commons.wikimedia.org/wiki/Special:FilePath/Bayburt%2C_69000_Bayburt_Merkez-Bayburt%2C_Turkey_-_panoramio.jpg",
       "Ardahan":"https://restorasyonhabercom.teimg.com/restorasyonhaber-com/uploads/2025/06/agency/iha/ardahan-kalesi-turizme-kazandiriliyor.jpg",
       "Bingöl":"https://bingolkenthabercom.teimg.com/bingolkenthaber-com/uploads/2025/12/bingol-kent-meydani-acildi-5.jpg",
       "Kars":"https://commons.wikimedia.org/wiki/Special:FilePath/Kars_Panorama.JPG",
       "Bitlis":"https://cdn.gezelim.com/2022/12/bitlis-1-1.jpg",
       "Sinop":"https://i.gazeteoksijen.com/storage/files/images/2023/04/20/ysk-sinop-milletvekili-kesin-aday-listesi-XTCc.jpg",
       "Yozgat":"https://sehirgazetesicomtr.teimg.com/crop/1280x720/sehirgazetesi-com-tr/uploads/2023/10/usakta-en-cok-nereli-var-sehirgazetesi-30102023-1-manset.png",
       "Amasya":"https://commons.wikimedia.org/wiki/Special:FilePath/Amasya_city_view.jpg",
       "Uşak":"https://sehirgazetesicomtr.teimg.com/crop/1280x720/sehirgazetesi-com-tr/uploads/2023/10/usakta-en-cok-nereli-var-sehirgazetesi-30102023-1-manset.png",
       "Kütahya":"https://sehirgazetesicomtr.teimg.com/crop/1280x720/sehirgazetesi-com-tr/uploads/2023/10/usakta-en-cok-nereli-var-sehirgazetesi-30102023-1-manset.png",
       "Çorum":"https://www.konyayadayatirim.gov.tr/assets/upload/slider/slider99.jpg",
       "Konya":"https://idsb.tmgrup.com.tr/ly/uploads/images/2026/01/16/thumbs/1200x675/422077.jpg",
       "Kayseri":"https://assets.fis-ski.com/f/252177/fe9eedfca6/82431.jpg",
       "Gaziantep":"https://gaziantepdoguscom.teimg.com/gaziantep-dogus-com/uploads/2026/03/gaziantep-tarihh.png",
       "Samsun":"https://static.faroutturkey.com/admin/destinations/1278/Gallery/samsun%20%283%29.webp",
       "Trabzon":"https://q-xx.bstatic.com/xdata/images/hotel/max1024x768/204841294.jpg?k=c7ae9939d49abc6faa703be0c56836ac66b9fbc4cacad5b558c22863ff2ef959&o=",
       "Diyarbakır":"https://bismilhabercomtr.teimg.com/bismilhaber-com-tr/uploads/2023/08/diyarbakir-efsaneleri.webp",
       "Bursa":"https://commons.wikimedia.org/wiki/Special:FilePath/Panoramic_view_of_Bursa_city_from_Uludag_04.jpg",
       "Antalya":"https://turk.estate/en/uploads/images/2022-04/1200-aerial-view-antalya-downtown.jpg",
       "İzmir":"https://cdn.gazeteilksayfa.com/other/2023/06/29/ankara.jpg",
       "Ankara":"https://cdn.gazeteilksayfa.com/other/2023/06/29/ankara.jpg",
       "İstanbul":"https://turk.estate/en/uploads/images/2022-04/1200-aerial-view-antalya-downtown.jpg"
     };
     tile.style.setProperty("--city-photo",'url("'+(cityPhotos[s[0]]||"")+'")');
     tile.innerHTML='<span class="tile-name">'+s[0]+'</span><span class="price">'+s[1]+' ₺</span>';
   } else {
     const symbols={"BAŞLANGIÇ":"🏁","HAPİSHANE\nZİYARETÇİ":"🏛️","TARLA":"🌾","HAPSE GİR":"🚔","Vergi":"₺","Şans":"✦","Kamu Fonu":"🏛️","Liman":"⚓","Elektrik":"⚡","Su Deposu":"💧","Tren Garı":"🚆","Havalimanı":"✈️","Otobüs Terminali":"🚌"};
     const symbol=symbols[s[0]]||"◆";
     tile.innerHTML=`<span class="tile-symbol">${symbol}</span><span class="tile-name">${s[0]}</span>${s[1]?`<span class="price">${s[1]} ₺</span>`:""}`;
   }
   board.appendChild(tile);
 });
}
buildBoard();
$("createRoom").onclick=()=>showRoom(true);
$("joinRoom").onclick=()=>showRoom(false);
function showRoom(create){
 $("lobby").classList.remove("hidden"); $("game").classList.add("hidden"); $("roomPanel").classList.remove("hidden");
 $("roomTitle").textContent=create?"Oda oluşturuldu":"Odaya katıl";
 $("roomCode").textContent=create?"BARU-27":"KOD BEKLENİYOR";
 $("roomHint").textContent="Bu ilk taslakta oda kodu görsel amaçlıdır. Gerçek internet bağlantısı ve oda eşleştirme sonraki aşamada kurulacak.";
}
$("backLobby").onclick=()=>{$("roomPanel").classList.add("hidden");};
$("rollDice").onclick=()=>{
 const a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6);
 $("diceDisplay").innerHTML=`<span>${["⚀","⚁","⚂","⚃","⚄","⚅"][a-1]}</span><span>${["⚀","⚁","⚂","⚃","⚄","⚅"][b-1]}</span>`;
 $("rollResult").textContent=`${a+b} geldi! Bu zar animasyonu prototipidir.`;
};
$("exitGame").onclick=()=>{$("game").classList.add("hidden");$("lobby").classList.remove("hidden");};
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
