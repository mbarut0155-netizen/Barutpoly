const $ = (id) => document.getElementById(id);
const spaces = [
 ["BAŞLANGIÇ","", "corner"],["Bayburt","500","", "#7a4bb7"],["Vergi","2.000","special"],["Ardahan","500","", "#7a4bb7"],["Liman","", "special"],["Kilis","1.000","", "#8c65bf"],["Şans","","special"],["Adana","1.000","", "#8c65bf"],["Iğdır","1.000","", "#8c65bf"],["Bingöl","1.500","", "#65a6d7"],["Tarla","","special"],["Kars","1.500","", "#65a6d7"],
 ["ZİYARETÇİ","","corner"],["Elektrik","","special"],["Bitlis","1.500","", "#65a6d7"],["Sinop","2.000","", "#d75a5a"],["Şans","","special"],["Kamu Fonu","","special"],["Vergi","2.000","special"],["Yozgat","2.000","", "#d75a5a"],["Tren Garı","","special"],["Amasya","2.000","", "#d75a5a"],["Şans","","special"],["Uşak","2.500","", "#e78b42"],
 ["TARLA","","corner"],["Kütahya","2.500","", "#e78b42"],["Su Deposu","","special"],["Çorum","2.500","", "#e78b42"],["Konya","3.000","", "#4e9c67"],["Kamu Fonu","","special"],["Kayseri","3.000","", "#4e9c67"],["Havalimanı","","special"],["Gaziantep","3.000","", "#4e9c67"],["Vergi","2.000","special"],["Samsun","3.500","", "#d65b9d"],["TARLA","","special"],["HAPSE GİR","","corner"],
 ["Trabzon","3.500","", "#d65b9d"],["Diyarbakır","3.500","", "#d65b9d"],["Otobüs Terminali","","special"],["Eskişehir","4.000","", "#4e83c4"],["Çanakkale","4.000","", "#4e83c4"],["Muğla","4.000","", "#4e83c4"],["Bursa","4.500","", "#368c73"],["Antalya","4.500","", "#368c73"],["İzmir","4.500","", "#368c73"],["Ankara","5.500","", "#b34d3f"],["İstanbul","5.500","", "#b34d3f"]
];
function buildBoard(){
 const board=$("board");
 const positions=[];
 // 13x13 perimeter = 48 unique spaces; 12 spaces between each corner.
 for(let r=13;r>=1;r--) positions.push([r,13]);
 for(let c=12;c>=1;c--) positions.push([1,c]);
 for(let r=2;r<=13;r++) positions.push([r,1]);
 for(let c=2;c<=12;c++) positions.push([13,c]);
 spaces.forEach((s,i)=>{
   const tile=document.createElement("div"); tile.className="tile "+(s[2]||"");
   tile.style.gridRow=positions[i][0]; tile.style.gridColumn=positions[i][1];
   if(s[3]) tile.innerHTML=`<div class="band" style="background:${s[3]}"></div><span>${s[0]}</span><span class="price">${s[1]} ₺</span>`;
   else tile.innerHTML=`<span>${s[0]}</span>${s[1]?`<span class="price">${s[1]} ₺</span>`:""}`;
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
