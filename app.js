const $ = (id) => document.getElementById(id);
const spaces = [
 ["BAŞLANGIÇ","", "corner"],["Bayburt","500","", "#c0395b"],["Vergi","2.000","special"],["Ardahan","500","", "#c0395b"],["Liman","", "special"],["Kilis","1.000","", "#7652d5"],["Şans","","special"],["Adana","1.000","", "#7652d5"],["Iğdır","1.000","", "#7652d5"],["Bingöl","1.500","", "#00a6c7"],["Tarla","","special"],["Kars","1.500","", "#00a6c7"],
 ["HAPİSHANE\nZİYARETÇİ","","corner"],["Elektrik","","special"],["Bitlis","1.500","", "#00a6c7"],["Sinop","2.000","", "#ed654f"],["Şans","","special"],["Kamu Fonu","","special"],["Vergi","2.000","special"],["Yozgat","2.000","", "#ed654f"],["Tren Garı","","special"],["Amasya","2.000","", "#ed654f"],["Şans","","special"],["Uşak","2.500","", "#d98a25"],
 ["TARLA","","corner"],["Kütahya","2.500","", "#d98a25"],["Su Deposu","","special"],["Çorum","2.500","", "#d98a25"],["Konya","3.000","", "#25885d"],["Kamu Fonu","","special"],["Kayseri","3.000","", "#25885d"],["Havalimanı","","special"],["Gaziantep","3.000","", "#25885d"],["Vergi","2.000","special"],["Samsun","3.500","", "#cf4d91"],["TARLA","","special"],["HAPSE GİR","","corner"],
 ["Trabzon","3.500","", "#cf4d91"],["Diyarbakır","3.500","", "#cf4d91"],["Otobüs Terminali","","special"],["Eskişehir","4.000","", "#3678d4"],["Çanakkale","4.000","", "#3678d4"],["Muğla","4.000","", "#3678d4"],["Bursa","4.500","", "#168c86"],["Antalya","4.500","", "#168c86"],["İzmir","4.500","", "#168c86"],["Ankara","5.500","", "#c49a35"],["İstanbul","5.500","", "#c49a35"]
];
function buildBoard(){
 const board=$("board");
 const positions=[];
 // Start sol alt köşede; ilk hamle alt kenarda soldan sağa ilerler.
 // Köşeler: Başlangıç -> Ziyaretçi -> Tarla -> Hapse Gir.
 for(let c=1;c<=13;c++) positions.push([13,c]);
 for(let r=12;r>=1;r--) positions.push([r,13]);
 for(let c=12;c>=1;c--) positions.push([1,c]);
 for(let r=2;r<=12;r++) positions.push([r,1]);
 spaces.forEach((s,i)=>{
   const tile=document.createElement("div");
   tile.className="tile "+(s[2]||"")+(s[3]?" property":"");
   tile.style.gridRow=positions[i][0]; tile.style.gridColumn=positions[i][1];
   if(s[3]){
     tile.style.setProperty("--group-color",s[3]);
     tile.innerHTML=`<div class="band"></div><span class="tile-name">${s[0]}</span><span class="price">${s[1]} ₺</span>`;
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
