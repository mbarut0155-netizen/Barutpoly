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
let arranging=false, selectedTile=null;
function buildBoard(){
 const board=$("board");
 board.querySelectorAll(".tile").forEach(tile=>tile.remove());
 const positions=[];
 for(let c=21;c>=1;c-=2) positions.push([21,c]);
 for(let r=19;r>=1;r-=2) positions.push([r,1]);
 for(let c=3;c<=21;c+=2) positions.push([1,c]);
 for(let r=3;r<=19;r+=2) positions.push([r,21]);
 tileOrder.forEach((spaceIndex,slot)=>{
   const s=spaces[spaceIndex];
   const tile=document.createElement("div");
   tile.className="tile "+(s[2]||"")+(s[3]?" property":"")+(s[0]==="TARLA"?" wheat-field-tile":"");
   tile.dataset.slot=String(slot);
   tile.style.gridRow=`${positions[slot][0]} / span 2`;
   tile.style.gridColumn=`${positions[slot][1]} / span 2`;
   if(s[0]==="TARLA"){
     tile.setAttribute("aria-label","Buğday tarlası");
     tile.innerHTML="";
   } else if(s[3]){
     tile.style.setProperty("--group-color",s[3]);
     tile.innerHTML=`<div class="band"></div><span class="tile-name">${s[0]}</span><span class="price">${s[1]} ₺</span>`;
   } else {
     const symbols={"BAŞLANGIÇ":"🏁","HAPİSHANE\nZİYARETÇİ":"🏛️","TARLA":"🌾","HAPSE GİR":"🚔","Vergi":"₺","Şans":"✦","Kamu Fonu":"🏛️","Liman":"⚓","Elektrik":"⚡","Su Deposu":"💧","Tren Garı":"🚆","Havalimanı":"✈️","Otobüs Terminali":"🚌"};
     const symbol=symbols[s[0]]||"◆";
     tile.innerHTML=`<span class="tile-symbol">${symbol}</span><span class="tile-name">${s[0]}</span>${s[1]?`<span class="price">${s[1]} ₺</span>`:""}`;
   }
   tile.addEventListener("click",()=>{
     if(!arranging) return;
     const slot=Number(tile.dataset.slot);
     if(selectedTile===null){
       selectedTile=slot; tile.classList.add("tile-selected");
       $("arrangeHint").textContent="Şimdi bu kutunun taşınacağı kutuya dokun.";
     }else if(selectedTile===slot){
       selectedTile=null; buildBoard();
       $("arrangeHint").textContent="Taşımak istediğin kutuya dokun.";
     }else{
       [tileOrder[selectedTile],tileOrder[slot]]=[tileOrder[slot],tileOrder[selectedTile]];
       selectedTile=null; buildBoard();
       $("arrangeHint").textContent="Kutuların yerini değiştirmeye devam edebilirsin.";
     }
   });
   if(arranging&&selectedTile===slot) tile.classList.add("tile-selected");
   board.appendChild(tile);
 });
}
function setArrangeMode(enabled){
 arranging=enabled; selectedTile=null;
 $("board").classList.toggle("arranging",enabled);
 $("arrangePanel").classList.toggle("hidden",!enabled);
 $("arrangeButton").textContent=enabled?"Tamam":"Düzenle";
 $("arrangeHint").textContent="Taşımak istediğin kutuya dokun, sonra yeni yerindeki kutuya dokun.";
 buildBoard();
 if(!enabled){
   try{localStorage.setItem("barutpolyTileOrder",JSON.stringify(tileOrder));}catch(e){}
 }
}
$("arrangeButton").onclick=()=>setArrangeMode(!arranging);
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
