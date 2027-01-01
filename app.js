const $ = (id) => document.getElementById(id);
const spaces=BarutpolyBoard.spaces;
const professionRules=BarutpolyProfessionRules;
professionRules.ensure(gameState);
const initialGameSnapshot=JSON.parse(JSON.stringify(gameState));
const onlineState={isOnlineGame:false,onlineSeat:-1,onlinePlayerCount:4,activeOnlineRoom:null,lastSyncedOnlineState:null,onlineRoomMode:"create"};
const agreementSnapshotState={lastIncomingOfferId:null,lastProcessedOfferId:null};
const CITY_GROUPS=BarutpolyEconomy.groupByColor(spaces);

try{
 const saved=JSON.parse(localStorage.getItem("barutpolyTileOrder")||"null");
 if(Array.isArray(saved)&&saved.length===spaces.length&&new Set(saved).size===spaces.length&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<spaces.length)) boardState.tileOrder=saved;
}catch(e){}
function buildBoard(){
 const board=$("board");
 board.querySelectorAll(".tile").forEach(tile=>tile.remove());
 const positions=[];
 for(let c=11;c>=1;c--) positions.push([11,c]);
 for(let r=10;r>=1;r--) positions.push([r,1]);
 for(let c=2;c<=11;c++) positions.push([1,c]);
 for(let r=2;r<=10;r++) positions.push([r,11]);
 boardState.tileOrder.forEach((spaceIndex,slot)=>{
   const s=spaces[spaceIndex];
   const tile=document.createElement("div");
   tile.className="tile "+(s[2]||"")+(s[3]?" property":"")+(s[0]==="TARLA"?" wheat-field-tile":"")+(s[3]?" city-tile":"")+((["Gaziantep","Diyarbakır","Şanlıurfa"].includes(s[0]))?" city-name-compact":"")+((["Liman","Tren Garı","Havalimanı","Otobüs Terminali"].includes(s[0]))?" transport-tile":"");
   tile.dataset.slot=String(slot);
   tile.style.gridRow=String(positions[slot][0]);
   tile.style.gridColumn=String(positions[slot][1]);
   if(s[0]==="HAPİSHANE\nZİYARETÇİ"){
     tile.classList.add("jail-tile");
     tile.setAttribute("aria-label","Hapishane ve ziyaretçi bölümü");
     tile.innerHTML='<div class="jail-cell"><span>HAPİSHANE</span></div><div class="jail-visitor"><span>ZİYARETÇİ</span></div>';
   } else if(s[0]==="HAPSE GİR"){
     tile.classList.add("go-jail-tile");
     tile.setAttribute("aria-label","Hapse Gir - Polis kontrol noktası");
     tile.innerHTML='<span class="tile-name">HAPSE GİR</span>';
   } else if(s[0]==="TARLA"){
     tile.setAttribute("aria-label","Buğday tarlası");
     tile.innerHTML="";
   } else if(s[0]==="Elektrik Santrali" || s[0]==="Su Deposu"){
     tile.classList.add(s[0]==="Elektrik Santrali"?"power-plant-tile":"dam-tile");
     tile.setAttribute("aria-label",s[0]==="Elektrik Santrali"?"Elektrik Santrali":"Su Deposu");
     tile.innerHTML='<span class="tile-name">'+s[0]+'</span><span class="price">'+s[1]+' ₺</span>';
   } else if(s[0]==="Şans"){
     tile.classList.add("chance-tile");
     tile.setAttribute("aria-label","Şans - Altın sandığı");
     tile.innerHTML='<span class="tile-name">Şans</span>';
   } else if(["Liman","Tren Garı","Havalimanı","Otobüs Terminali"].includes(s[0])){
     const transportPhotos=BarutpolyBoard.transportPhotos;;
     tile.style.setProperty("--transport-photo",'url("'+transportPhotos[s[0]]+'")');
     tile.setAttribute("aria-label",s[0]);
     tile.innerHTML='<span class="tile-name">'+s[0]+'</span><span class="price">'+s[1]+' ₺</span>';
   } else if(s[3]){
     tile.style.setProperty("--group-color",s[3]);
     const cityPhotos=BarutpolyBoard.cityPhotos;;
     tile.style.setProperty("--city-photo",'url("'+(cityPhotos[s[0]]||"")+'")');
     tile.innerHTML='<span class="tile-name">'+s[0]+'</span><span class="price">'+s[1]+' ₺</span>';
   } else if(s[0]==="Kamu Fonu"){
     tile.classList.add("public-fund-tile");
     tile.style.setProperty("--fund-photo",'url("https://image.dunya.com/rcman/Cw820h546q95gm/storage/files/images/2026/03/06/4-mtts.jpg")');
     tile.setAttribute("aria-label","Kamu Fonu - Banka kasaları");
     tile.innerHTML='<span class="tile-name">Kamu Fonu</span>';
    } else if(s[0]==="Gelir Vergisi"){
     tile.classList.add("income-tax-tile","tax-office-tile");
     tile.style.setProperty("--tax-photo",'url("https://i.haberglobal.com/storage/files/images/2024/04/03/gelir-vergisi-beyaninda-bulunmayanlara-idari-yaptirim-dc5k.jpg")');
     tile.setAttribute("aria-label","Gelir Vergisi - Kazancın yüzde 10'u");
     tile.innerHTML='<span class="tile-name">Gelir Vergisi</span>';
   } else if(s[0]==="Vergi"){
     tile.classList.add("tax-office-tile");
     tile.style.setProperty("--tax-photo",'url("https://i.haberglobal.com/storage/files/images/2024/04/03/gelir-vergisi-beyaninda-bulunmayanlara-idari-yaptirim-dc5k.jpg")');
     tile.setAttribute("aria-label","Vergi Dairesi Başkanlığı - Vergi Öde - "+s[1]+" TL");
     tile.innerHTML='<span class="tile-name">Vergi Öde</span><span class="price">'+s[1]+' ₺</span>';
   } else {
      const symbols=BarutpolyBoard.symbols;
     const symbol=symbols[s[0]]||"◆";
     tile.innerHTML=`<span class="tile-symbol">${symbol}</span><span class="tile-name">${s[0]}</span>${s[1]?`<span class="price">${s[1]} ₺</span>`:""}`;
   }
   board.appendChild(tile);
 });
}

buildBoard();
// Hareketli şehir arka planı kaldırıldı; mobil cihazlarda SVG animasyonu ve ek indirme yapılmaz.

function pawnVisualMarkup(playerIndex,professionName,instance){
 const palette={blue:["#c9f0ff","#278fe8","#073e80"],red:["#ffe0d9","#ed4653","#741020"],green:["#dcffe5","#42c875","#0d512b"],gold:["#fff5c7","#efb832","#7d4b08"]};
 const c=palette[pawnColors[playerIndex]]||palette.blue,id="pawn-metal-"+playerIndex+"-"+instance;
 const shapes={
  "Gayrimenkul Kralı":'<g stroke="#f8e8c1" stroke-width=".8" stroke-linejoin="round"><path d="M10 47V19L24 9 38 19V47Z" fill="url(#'+id+'-main)"/><path d="M24 9 38 19V47H24Z" fill="#102f55" opacity=".35"/><path d="M10 19 24 9 38 19" fill="none" stroke="#fff2c5" stroke-width="1.5"/><path d="M16 23h5v6h-5zm11 0h5v6h-5zM16 34h5v6h-5zm11 0h5v6h-5z" fill="#ffe8a3" stroke="#9b6b2d" stroke-width=".5"/><path d="M21 47V37h6v10" fill="#6e421c"/><path d="M19 8 24 3 29 8" fill="none" stroke="#ffe8a3" stroke-width="1.5"/></g>',
  "Lojistik Kralı":'<g stroke="#f5e9d4" stroke-width=".8" stroke-linejoin="round"><path d="M5 20Q5 18 8 18H29V42H5Z" fill="url(#'+id+'-main)"/><path d="M29 26H37L43 33V42H29Z" fill="#e2a33d"/><path d="M32 28h4l4 5h-8Z" fill="#b9e7f5"/><path d="M8 22h18v16H8Z" fill="#fff" opacity=".13"/><path d="M11 25h14M11 29h14M11 33h14" stroke="#fff4d8" opacity=".5"/><circle cx="13" cy="43" r="4.2" fill="#202832" stroke="#c7d1da" stroke-width="1.2"/><circle cx="35" cy="43" r="4.2" fill="#202832" stroke="#c7d1da" stroke-width="1.2"/><circle cx="13" cy="43" r="1.5" fill="#dce6ef"/><circle cx="35" cy="43" r="1.5" fill="#dce6ef"/><path d="M6 38h37" stroke="#fff0b2" stroke-width="1"/></g>',
  "Finans Baronu":'<g stroke="#f7e6bf" stroke-width=".8" stroke-linejoin="round"><path d="M9 17 14 11H35L40 17V45L35 50H14L9 45Z" fill="url(#'+id+'-main)"/><path d="M14 11H35L40 17H9Z" fill="#fff1c2" opacity=".35"/><path d="M14 18H35V44H14Z" fill="#17283d" opacity=".3"/><circle cx="24.5" cy="31" r="8.5" fill="url(#'+id+'-gold)" stroke="#fff0ba" stroke-width="1.4"/><circle cx="24.5" cy="31" r="5.2" fill="#72501d" stroke="#ffe8a4"/><path d="M22 26v10m5-10v10M20 28h9m-9 6h9" stroke="#fff0b4" stroke-width="1.2"/><circle cx="12" cy="20" r="1.2" fill="#fff2c6"/><circle cx="36" cy="20" r="1.2" fill="#fff2c6"/><circle cx="12" cy="42" r="1.2" fill="#fff2c6"/><circle cx="36" cy="42" r="1.2" fill="#fff2c6"/></g>',
  "Enerji Baronu":'<g stroke="#fff0c3" stroke-width=".8" stroke-linejoin="round"><path d="M7 25 12 18H35L41 25V42H7Z" fill="url(#'+id+'-main)"/><path d="M12 18h23l6 7H7Z" fill="#fff" opacity=".18"/><path d="M11 27h8v7h-8zm12 0h8v7h-8z" fill="#bce9f4" stroke="#dff7ff"/><path d="M34 28h4v6h-4Z" fill="#fff0a6"/><circle cx="15" cy="43" r="4" fill="#202832" stroke="#cbd7e3" stroke-width="1.2"/><circle cx="34" cy="43" r="4" fill="#202832" stroke="#cbd7e3" stroke-width="1.2"/><path d="m25 19-5 10h5l-2 9 8-12h-5l3-7Z" fill="#ffe36b" stroke="#fff8cb" stroke-width=".8"/></g>',
  "Tarım Ağası":'<g stroke="#f6e7c1" stroke-width=".8" stroke-linejoin="round"><circle cx="15" cy="38" r="9" fill="#202a24" stroke="#d9e0cb" stroke-width="1.4"/><circle cx="15" cy="38" r="4" fill="#b8c5b5"/><circle cx="36" cy="40" r="5.5" fill="#202a24" stroke="#d9e0cb" stroke-width="1.2"/><circle cx="36" cy="40" r="2.3" fill="#b8c5b5"/><path d="M9 26 15 21H31L37 28V36H25L22 31H9Z" fill="url(#'+id+'-main)"/><path d="M19 21V15H30L34 21Z" fill="#d7e9f3" stroke="#fff"/><path d="M17 15H33L37 18H15Z" fill="#f2bd4b"/><path d="M28 14V7h2v7" stroke="#d5e4ef" stroke-width="1.8"/><path d="M11 29h11" stroke="#fff3c2" stroke-width="1.4"/><path d="M24 32h8" stroke="#fff3c2" stroke-width="1.4"/></g>',
  "Verilmiş Sadakası Olan":'<g stroke="#f8e7c4" stroke-width=".8" stroke-linejoin="round"><path d="M8 23 13 17H35L40 23V44L35 49H13L8 44Z" fill="url(#'+id+'-main)"/><path d="M13 17H35L40 23H8Z" fill="#fff3c9" opacity=".4"/><path d="M15 25H33V43H15Z" fill="#3b2b22" opacity=".45"/><path d="M20 29h9l-1 4h-7Z" fill="#ffe9a8"/><path d="M24.5 36c-1.8-2.2-5-1.2-5 1.2 0 2.3 5 5.4 5 5.4s5-3.1 5-5.4c0-2.4-3.2-3.4-5-1.2Z" fill="#f46e72" stroke="#fff0d3"/><path d="M18 17v-4h13v4" fill="none" stroke="#ffe8ad" stroke-width="1.5"/></g>'
 };
 const generic='<g><path d="M18 46C18 41 21 38 21 33V25C16 23 13 19 13 14 13 7 18 3 24 3S35 7 35 14c0 5-3 9-8 11v8c0 5 3 8 3 13Z" fill="url(#'+id+'-main)" stroke="#f4f0e8" stroke-width="1"/></g>';
 const body=shapes[professionName]||generic;
 return '<svg class="pawn-3d-model profession-model-'+(professionName?professionIcons[professionName]?.className||"generic":"generic")+'" viewBox="0 0 48 64" aria-hidden="true" focusable="false"><defs><linearGradient id="'+id+'-main" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset=".42" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient><linearGradient id="'+id+'-gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b7"/><stop offset=".48" stop-color="#d5a34d"/><stop offset="1" stop-color="#704516"/></linearGradient><filter id="'+id+'-shadow" x="-40%" y="-30%" width="180%" height="190%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><ellipse cx="24" cy="58" rx="18" ry="3.5" fill="#000" opacity=".4" filter="url(#'+id+'-shadow)"/><path d="M7 49Q7 46 13 45H35Q41 46 41 49L38 55Q24 62 10 55Z" fill="url(#'+id+'-gold)" stroke="#fff0b6" stroke-width=".8"/><ellipse cx="24" cy="48" rx="17" ry="4.2" fill="url(#'+id+'-main)" stroke="#f5dfad" stroke-width=".8"/>'+body+'<path d="M9 50Q24 55 39 50" fill="none" stroke="#fff0bd" stroke-width="1.1" opacity=".75"/></svg>';
}

// Şehir tapuları için kart modeli. Mali değerler daha sonra girilecek.
function groupProgressMarkup(spaceIndex,playerIndex=gameState.currentPlayer){
 const s=spaces[spaceIndex],name=s?.[0]||"",own=getPropertyOwner(spaceIndex);
 let items=[],label="",color="#d6ad59",type="";
 if(s?.[3]){items=CITY_GROUPS[s[3]]||[];label="RENK GRUBU";color=s[3];type="city";}
 else if(transportNames.includes(name)){items=spaces.map((item,n)=>({s:item,n})).filter(x=>transportNames.includes(x.s[0]));label="ULAŞIM";color="#65a9d8";type="transport";}
 else if(["Elektrik Santrali","Su Deposu"].includes(name)){items=spaces.map((item,n)=>({s:item,n})).filter(x=>["Elektrik Santrali","Su Deposu"].includes(x.s[0]));label="ENERJİ";color="#e0a344";type="energy";}
 else return "";
 const owned=items.filter(item=>{const deed=gameState.propertyOwnership[item.n];return deed&&BarutpolyEconomy.isDeedOwner(deed,playerIndex);}).length;
 const already=own&&BarutpolyEconomy.isDeedOwner(own,playerIndex),projected=owned+(already?0:1),total=items.length,complete=projected>=total;
 return '<div class="deed-group-meta deed-group-'+type+'" style="--meta-color:'+color+'"><span class="deed-group-dot"></span><b>'+label+'</b><span>Sende '+owned+'/'+total+'</span><span class="deed-group-projection">Alırsan '+projected+'/'+total+(complete?' · SET TAMAM':' · SET EKSİK')+'</span></div>';
}
function updateCardGroupMeta(modal,spaceIndex){
 const content=modal.querySelector(".deed-content"),title=content?.querySelector("h2");if(!content||!title)return;
 content.querySelector(".deed-group-meta")?.remove();title.insertAdjacentHTML("afterend",groupProgressMarkup(spaceIndex));
}
function refreshBoardGroupBadges(){
 return;
 document.querySelectorAll(".tile[data-slot]").forEach(tile=>{
  const index=boardState.tileOrder[Number(tile.dataset.slot)],s=spaces[index],name=s?.[0]||"",meta=groupProgressMarkup(index);
  tile.querySelector(".tile-group-progress")?.remove();if(!meta)return;
  const parsed=document.createElement("div");parsed.innerHTML=meta;const data=parsed.firstElementChild;if(!data)return;
  const badge=document.createElement("span");badge.className="tile-group-progress";badge.style.setProperty("--meta-color",data.style.getPropertyValue("--meta-color"));
  const count=data.querySelector("span:nth-of-type(2)")?.textContent.match(/(\d+\/\d+)/)?.[1]||"";
  badge.textContent=(s[3]?"● ":name==="Elektrik Santrali"||name==="Su Deposu"?"⚡ ":"↗ ")+count;badge.title=data.textContent.trim();tile.appendChild(badge);
 });
}
const deedModal=document.createElement("div");
deedModal.id="deedModal";
deedModal.className="deed-overlay hidden";
deedModal.innerHTML=`
 <section class="deed-card" role="dialog" aria-modal="true" aria-labelledby="deedTitle">
  <div class="deed-photo" id="deedPhoto"></div>
  <div class="deed-content">
   <div class="deed-kicker">BARUTPOLY • ŞEHİR TAPUSU</div>
   <h2 id="deedTitle"></h2>
   <div class="deed-section-title">KİRA BEDELLERİ</div>
   <div class="deed-rent-grid">
    <div><span>Taban kira</span><b>— ₺</b></div>
    <div><span>Renk grubu tamamlanınca</span><b>— ₺</b></div>
    <div><span>1 ev ile</span><b>— ₺</b></div>
    <div><span>2 ev ile</span><b>— ₺</b></div>
    <div><span>3 ev ile</span><b>— ₺</b></div>
    <div><span>4 ev ile</span><b>— ₺</b></div>
    <div class="deed-hotel"><span>Otel ile</span><b>— ₺</b></div><div class="deed-skyscraper"><span>Gökdelen ile</span><b>— ₺</b></div>
   </div>
   <div class="deed-costs">
    <div><span>Ev yapım bedeli</span><b>— ₺</b></div>
    <div><span>İpotek bedeli</span><b id="deedMortgage">— ₺</b></div>
   </div>
   <div class="deed-actions">
    <button class="deed-buy" id="deedBuy" disabled>— ₺ <small>SATIN AL</small></button>
    <button class="deed-pass" id="deedPass" disabled>ANLAŞ</button>
   </div>
   <p class="deed-note">Tapu fiyatları ve kira değerleri daha sonra belirlenecek.</p>
  </div>
 </section>`;
document.body.appendChild(deedModal);
function showDeedCard(spaceIndex){
 const s=spaces[spaceIndex];
 const tile=document.querySelector('.tile[data-slot="'+gameState.pawnPositions[gameState.currentPlayer]+'"]');
 const photo=tile?tile.style.getPropertyValue("--city-photo"):"";
 $("deedTitle").textContent=s[0];updateCardGroupMeta(deedModal,spaceIndex);
 const rentGrid=deedModal.querySelector(".deed-rent-grid");
 const rents=BarutpolyEconomy.rentTable(s[0]);
 if(rents){
  rentGrid.innerHTML=[
   ["Taban kira",rents[0]],["Renk grubu tamamlanınca",rents[1]],
   ["1 ev ile",rents[2]],["2 ev ile",rents[3]],["3 ev ile",rents[4]],
   ["4 ev ile",rents[5]],["Otel ile",rents[6]],["Gökdelen ile",rents[7]]
  ].map((item,i)=>'<div'+(i===6?' class="deed-hotel"':i===7?' class="deed-skyscraper"':'')+'><span>'+item[0]+'</span><b>'+item[1].toLocaleString("tr-TR")+' ₺</b></div>').join("");
 }else{
  rentGrid.innerHTML='<div><span>Taban kira</span><b>— ₺</b></div><div><span>Renk grubu tamamlanınca</span><b>— ₺</b></div><div><span>1 ev ile</span><b>— ₺</b></div><div><span>2 ev ile</span><b>— ₺</b></div><div><span>3 ev ile</span><b>— ₺</b></div><div><span>4 ev ile</span><b>— ₺</b></div><div class="deed-hotel"><span>Otel ile</span><b>— ₺</b></div>';
 }
 const houseCost=BarutpolyEconomy.houseCost(s[0]);
 deedModal.querySelector(".deed-costs div:first-child b").textContent=houseCost===null?"— ₺":houseCost.toLocaleString("tr-TR")+" ₺";
 const purchasePrice=deedCurrentPrice(spaceIndex,getPropertyOwner(spaceIndex));
 const mortgage=BarutpolyEconomy.mortgage(purchasePrice);
 $("deedBuy").innerHTML=purchasePrice.toLocaleString("tr-TR")+" ₺ <small>SATIN AL</small>";
 $("deedMortgage").textContent=mortgage.toLocaleString("tr-TR")+" ₺";
 const own=getPropertyOwner(spaceIndex);setPropertyCardVisual($("deedPhoto"),photo,own);const payable=own&&!own.mortgaged&&(!BarutpolyEconomy.isDeedOwner(own,gameState.currentPlayer)||own.coOwner!==undefined&&own.coOwner!==null)?cityRentFor(spaceIndex,own.owner):0;
 deedModal.classList.remove("hidden");
 return new Promise(resolve=>{window.__barutpolyResolveCard=resolve;configurePropertyAction(spaceIndex,purchasePrice,payable,"city");});
}
const transportModal=document.createElement("div");
transportModal.id="transportModal";
transportModal.className="deed-overlay hidden";
transportModal.innerHTML=`
 <section class="deed-card transport-card" role="dialog" aria-modal="true" aria-labelledby="transportTitle">
  <div class="deed-photo" id="transportPhoto"></div>
  <div class="deed-content">
   <div class="deed-kicker">BARUTPOLY • ULAŞIM ŞİRKETİ</div>
   <h2 id="transportTitle"></h2>
   <div class="deed-section-title">İSTASYON SAYISINA GÖRE KİRA</div>
   <div class="deed-rent-grid transport-rent-grid">
    <div><span>1 istasyon</span><b>— ₺</b></div>
    <div><span>2 istasyon</span><b>— ₺</b></div>
    <div><span>3 istasyon</span><b>— ₺</b></div>
    <div><span>4 istasyon</span><b>— ₺</b></div>
   </div>
   <div class="deed-costs"><div><span>İpotek bedeli</span><b id="transportMortgage">— ₺</b></div></div>
   <div class="deed-actions">
    <button class="deed-buy" disabled>— ₺ <small>SATIN AL</small></button>
    <button class="deed-pass" id="transportPass" disabled>ANLAŞ</button>
   </div>
   <p class="deed-note">Satın alma, kira ve ipotek değerleri daha sonra belirlenecek.</p>
  </div>
 </section>`;
document.body.appendChild(transportModal);
function showTransportCard(spaceIndex){
 const s=spaces[spaceIndex];
 const tile=document.querySelector('.tile[data-slot="'+gameState.pawnPositions[gameState.currentPlayer]+'"]');
 const photo=tile?tile.style.getPropertyValue("--transport-photo"):"";
 $("transportTitle").textContent=s[0];updateCardGroupMeta(transportModal,spaceIndex);
 const transportRents=BarutpolyEconomy.transportRents;
 transportModal.querySelector(".transport-rent-grid").innerHTML=transportRents.map((rent,index)=>`<div><span>${index+1} istasyon</span><b>${rent.toLocaleString("tr-TR")} ₺</b></div>`).join("");
 const basePrice=BarutpolyEconomy.priceValue(s[1]);
 const heldCount=transportOwnedCount(gameState.currentPlayer);
 const purchasePrice=gameState.pawnProfessions[gameState.currentPlayer]==="Lojistik Kralı"?(heldCount+1)*basePrice:basePrice;
 const mortgage=BarutpolyEconomy.mortgage(basePrice);
 transportModal.querySelector(".deed-buy").innerHTML=purchasePrice.toLocaleString("tr-TR")+" ₺ <small>SATIN AL</small>";
 $("transportMortgage").textContent=mortgage.toLocaleString("tr-TR")+" ₺";
 const own=getPropertyOwner(spaceIndex);setPropertyCardVisual($("transportPhoto"),photo,own);const count=own?countOwned(own.owner,(idx,item)=>transportNames.includes(item[0])):0;const logisticsPlayer=gameState.pawnProfessions.findIndex(x=>x==="Lojistik Kralı"),logisticsOwn=!!own&&logisticsPlayer>=0&&BarutpolyEconomy.isDeedOwner(own,logisticsPlayer);let payable=own&&!own.mortgaged&&(!BarutpolyEconomy.isDeedOwner(own,gameState.currentPlayer)||own.coOwner!==undefined&&own.coOwner!==null)?transportRents[Math.max(0,count-1)]:0;if(logisticsOwn)payable*=2;if(logisticsOwn&&gameState.logisticsStarredCard===spaceIndex)payable*=2;if(own&&own.nextRentDouble)payable*=2;transportModal.classList.toggle("transport-card-starred",gameState.logisticsStarredCard===spaceIndex&&logisticsOwn);
 transportModal.classList.remove("hidden");
 return new Promise(resolve=>{window.__barutpolyResolveCard=resolve;configurePropertyAction(spaceIndex,purchasePrice,payable,"transport",basePrice);});
}
const energyModal=document.createElement("div");
energyModal.id="energyModal";
energyModal.className="deed-overlay hidden";
energyModal.innerHTML=`
 <section class="deed-card energy-card" role="dialog" aria-modal="true" aria-labelledby="energyTitle">
  <div class="deed-photo" id="energyPhoto"></div>
  <div class="deed-content">
   <div class="deed-kicker">BARUTPOLY • ENERJİ ŞİRKETİ</div>
   <h2 id="energyTitle"></h2>
   <div class="deed-section-title">KİRA KURALI</div>
   <div class="energy-description">
    <p>Enerji kartlarından <strong>birine</strong> sahipsen kira, atılan zarın <strong>40 katıdır.</strong></p>
    <p>Enerji kartlarının <strong>ikisine de</strong> sahipsen kira, atılan zarın <strong>100 katıdır.</strong></p>
   </div>
   <div class="deed-costs"><div><span>İpotek bedeli</span><b id="energyMortgage">— ₺</b></div></div>
   <div class="deed-actions">
    <button class="deed-buy" disabled>— ₺ <small>SATIN AL</small></button>
    <button class="deed-pass" id="energyPass" disabled>ANLAŞ</button>
   </div>
   <p class="deed-note">İpotek bedeli daha sonra belirlenecek.</p>
  </div>
 </section>`;
document.body.appendChild(energyModal);
function showEnergyCard(spaceIndex){
 const s=spaces[spaceIndex];
 const tile=document.querySelector('.tile[data-slot="'+gameState.pawnPositions[gameState.currentPlayer]+'"]');
 const photo=tile?getComputedStyle(tile).backgroundImage:"";
 $("energyTitle").textContent=s[0];updateCardGroupMeta(energyModal,spaceIndex);
 const purchasePrice=BarutpolyEconomy.priceValue(s[1]);
 const mortgage=BarutpolyEconomy.mortgage(purchasePrice);
 energyModal.querySelector(".deed-buy").innerHTML=purchasePrice.toLocaleString("tr-TR")+" ₺ <small>SATIN AL</small>";
 $("energyMortgage").textContent=mortgage.toLocaleString("tr-TR")+" ₺";
 const own=getPropertyOwner(spaceIndex);setPropertyCardVisual($("energyPhoto"),photo,own);const count=own?countOwned(own.owner,(idx,item)=>["Elektrik Santrali","Su Deposu"].includes(item[0])):0;const electricBaronPlayer=gameState.pawnProfessions.findIndex(x=>x==="Enerji Baronu"),electricBaronOwn=!!own&&electricBaronPlayer>=0&&BarutpolyEconomy.isDeedOwner(own,electricBaronPlayer);let energyDice=gameState.lastDiceTotal;if(electricBaronOwn){energyDice+=Object.keys(gameState.propertyOwnership).reduce((points,key)=>{const deed=gameState.propertyOwnership[key];if(!deed||!BarutpolyEconomy.isDeedOwner(deed,gameState.currentPlayer)||!spaces[Number(key)]?.[3])return points;return points+2+(deed.houses||0);},0);}const payable=own&&!own.mortgaged&&(!BarutpolyEconomy.isDeedOwner(own,gameState.currentPlayer)||own.coOwner!==undefined&&own.coOwner!==null)?energyDice*(count>=2?100:40):0;
 energyModal.classList.remove("hidden");
 return new Promise(resolve=>{window.__barutpolyResolveCard=resolve;configurePropertyAction(spaceIndex,purchasePrice,payable,"energy");});
}



const jailSpaceIndex=BarutpolyBoard.jailSpaceIndex;

const jailExemptionModal=document.createElement("div");
jailExemptionModal.className="chance-card-overlay hidden";
jailExemptionModal.innerHTML='<section class="chance-card-panel" role="dialog" aria-modal="true"><div class="chance-card-art field-king-art"><span>🌾</span></div><div class="chance-card-kicker">BARUTPOLY • TARIM AĞASI</div><h2>HAPİSHANE MUAFİYETİ</h2><p>Tarım Ağası olduğunuz için hapishaneden muafsınız. Hapse gönderilmeyeceksiniz.</p><button type="button" id="closeJailExemption">KAPAT</button></section>';
document.body.appendChild(jailExemptionModal);
function showJailExemption(){jailExemptionModal.classList.remove("hidden");return new Promise(resolve=>{$("closeJailExemption").onclick=()=>{jailExemptionModal.classList.add("hidden");resolve();};});}

const jailChoiceModal=document.createElement("div");
jailChoiceModal.className="chance-card-overlay hidden";
jailChoiceModal.innerHTML='<section class="chance-card-panel" role="dialog" aria-modal="true"><div class="chance-card-art jail-choice-card-art"></div><div class="chance-card-kicker">BARUTPOLY • HAPİSHANE</div><h2>HAPİSHANEDE BEKLİYORSUN</h2><p id="jailChoiceText"></p><div class="jail-choice-actions"><button type="button" id="payJailFee">500 ₺ ÖDE VE ÇIK</button><button type="button" id="rollForJail">ZAR AT</button></div></section>';
document.body.appendChild(jailChoiceModal);
function showJailChoice(player){
 $("jailChoiceText").textContent="Hapishaneden çıkmak için 500 ₺ ödeyebilir veya çift zar atmayı deneyebilirsin. Çift gelmezse bu tur ilerleyemezsin.";
 jailChoiceModal.classList.remove("hidden");
 return new Promise(resolve=>{const done=value=>{jailChoiceModal.classList.add("hidden");resolve(value);};$("payJailFee").style.display="";$("payJailFee").onclick=()=>done("pay");$("rollForJail").onclick=()=>done("roll");});
}
async function collectJailFee(player){
 return await payPublicFundTax(player,500,"Hapishane çıkış ücreti");
}

const pawnColors=BarutpolyPlayers.colors;
const pawnNames=BarutpolyPlayers.names;

function addPlayerIncome(player,amount){return BarutpolyEconomy.creditIncome(gameState.pawnBalances,gameState.totalEarned,player,amount);}
function addPlayerCash(player,amount){return BarutpolyEconomy.creditCash(gameState.pawnBalances,player,amount);}

function applyFinanceApprenticePayment(player,amount,recipient=null,spaceIndex=null){
 if(!gameState.financeApprenticeActive[player]||amount<=0)return false;
 const [first,second]=BarutpolyEconomy.splitPayment(amount);
 if(gameState.pawnBalances[player]<first)return false;
 gameState.financeApprenticeActive[player]=false;
 gameState.pawnBalances[player]-=first;
 if(recipient!==null&&spaceIndex!==null)creditInstallment({recipients:Array.isArray(recipient)?recipient:[recipient],spaceIndex},first);
 if(second>0)gameState.installmentDebts[player].push({recipient:Array.isArray(recipient)?null:recipient,recipients:Array.isArray(recipient)?recipient:undefined,spaceIndex,propertyName:spaceIndex===null?"Para işlemi":spaces[spaceIndex][0],remaining:[second]});
 $("rollResult").textContent="Finans Baronunun Çırağı: "+first.toLocaleString("tr-TR")+" ₺ hemen ödendi; "+second.toLocaleString("tr-TR")+" ₺ sonraki Başlangıç geçişinde ödenecek.";
 return true;
}

function updateFieldBanks(){
 fieldSpaceIndices.forEach(i=>{
  const tile=document.querySelector('.tile[data-slot="'+boardState.tileOrder.indexOf(i)+'"]');if(!tile)return;
  let bank=tile.querySelector(".field-bank");if(!bank){bank=document.createElement("span");bank.className="field-bank";tile.appendChild(bank);}
  bank.textContent=gameState.fieldTaxPool.toLocaleString("tr-TR")+" ₺";
 });
}
function addFieldTax(amount){const value=Math.max(0,Number(amount)||0);if(value){gameState.fieldTaxPool+=value;updateFieldBanks();}}
function collectFieldBank(playerIndex){
 if(gameState.pawnProfessions[playerIndex]!=="Tarım Ağası"||gameState.fieldTaxPool<=0)return 0;
 const amount=gameState.fieldTaxPool;gameState.fieldTaxPool=0;addPlayerIncome(playerIndex,amount);updateFieldBanks();updatePlayerPanels();
 $("rollResult").textContent=pawnNames[playerIndex]+" Tarım Ağası olarak tarlalarda biriken "+amount.toLocaleString("tr-TR")+" ₺ vergiyi topladı.";return amount;
}
function refreshBoardDevelopment(){
 refreshBoardGroupBadges();
 document.querySelectorAll(".tile .development-marker").forEach(el=>el.remove());
 Object.keys(gameState.propertyOwnership).forEach(key=>{
  const own=gameState.propertyOwnership[key],level=own?.houses||0;
  if(!own||level<=0)return;
  const slot=boardState.tileOrder.indexOf(Number(key)),tile=document.querySelector('.tile[data-slot="'+slot+'"]');
  if(!tile)return;
  const marker=document.createElement("span");
  marker.className="development-marker "+(level>=6?"development-skyscraper":level===5?"development-hotel":"development-houses");
  marker.textContent=level>=6?"🏙️":level===5?"🏨":"🏠"+(level>1?"×"+level:"");
  marker.setAttribute("aria-label",level>=6?"Gökdelen":level===5?"Otel":level+" ev");
  tile.appendChild(marker);
 });
}
function getPropertyOwner(i){return gameState.propertyOwnership[i]||null;}
function deedCurrentPrice(i,owner){const base=BarutpolyEconomy.priceValue(spaces[i][1]);const value=BarutpolyEconomy.currentDeedValue(base,owner);if(BarutpolyEconomy.shouldUpgradeToSkyscraper(base,owner,value)){owner.houses=6;if(typeof refreshBoardDevelopment==="function")refreshBoardDevelopment();}return value;}
function countDeedLap(i,playerIndex){const own=gameState.propertyOwnership[i];if(!own||own.owner!==playerIndex)return;own.lapProgress=(own.lapProgress||0)+1;if(own.lapProgress<2)return;own.lapProgress=0;const required=Math.round(deedCurrentPrice(i,own)*0.15);if((own.rentSinceReview||0)<required)own.valuePenalty=(own.valuePenalty||0)+700;own.rentSinceReview=0;if(deedCurrentPrice(i,own)<0){delete gameState.propertyOwnership[i];refreshBoardDevelopment();}}

function countOwned(owner,predicate){return BarutpolyEconomy.countOwned(gameState.propertyOwnership,owner,spaces,predicate);}
function collectDeedRent(i,payer,total){const own=gameState.propertyOwnership[i];if(!own||own.mortgaged)return;BarutpolyEconomy.deedRentShares(own,payer,total).forEach(({recipient,amount})=>addPlayerIncome(recipient,amount));own.income=(own.income||0)+total;own.totalRentEarned=(own.totalRentEarned||0)+total;own.rentSinceReview=(own.rentSinceReview||0)+total;deedCurrentPrice(i,own);}
function cityRentFor(i,owner){const s=spaces[i],rents=BarutpolyEconomy.rentTable(s[0]),own=gameState.propertyOwnership[i];const group=CITY_GROUPS[s[3]]||[];const complete=group.length>0&&group.every(x=>gameState.propertyOwnership[x.n]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[x.n],owner)&&!gameState.propertyOwnership[x.n].mortgaged);return BarutpolyEconomy.cityRent(rents,own?.houses||0,complete);}
function setPropertyCardVisual(element,photo,owner){if(owner&&owner.mortgaged){element.style.backgroundImage='none';element.innerHTML='<div class="mortgage-banner">İPOTEKTE</div><div class="mortgage-owner">İpoteğe veren: '+(pawnNames[owner.mortgagedBy??owner.owner]||'Bilinmiyor')+'</div>';}else{element.innerHTML='';element.style.backgroundImage=photo||"linear-gradient(135deg,#6b5945,#25232a)";}}
const agreementMenu=document.createElement("div");
agreementMenu.id="agreementMenu";
agreementMenu.className="deed-overlay hidden";
agreementMenu.innerHTML=`
 <section class="agreement-menu-card" role="dialog" aria-modal="true" aria-labelledby="agreementMenuTitle">
  <div class="deed-kicker">BARUTPOLY • ÖDEME ANLAŞMASI</div>
  <h2 id="agreementMenuTitle">Anlaşma seçenekleri</h2>
  <p id="agreementMenuDescription">Ödeme şeklini seç.</p>
  <button type="button" id="installmentPayment" class="agreement-menu-option">TAKSİTLİ ÖDEME <small>3 taksit • Toplam bedelin 2 katı</small></button>
  <button type="button" id="deedPaymentOption" class="agreement-menu-option">TAPUYLA ÖDE <small>Tapularını seç, karşı oyuncu onaylasın</small></button>
  <button type="button" id="coOwnOption" class="agreement-menu-option">ORTAK ET <small>Bir tapunun %50 hissesini teklif et</small></button>
  <button type="button" id="agreementMenuBack" class="agreement-menu-back">GERİ DÖN</button>
 </section>`;
document.body.appendChild(agreementMenu);

function consumeAgreementRentBonus(a){const own=a&&gameState.propertyOwnership[a.spaceIndex];if(a?.kind==="transport"&&own?.nextRentDouble)delete own.nextRentDouble;}
$("agreementMenuBack").addEventListener("click",()=>agreementMenu.classList.add("hidden"));
$("deedPaymentOption").addEventListener("click",showDeedPaymentSelection);
$("coOwnOption").addEventListener("click",showCoOwnershipSelection);
const deedPaymentSelection=document.createElement("div");
deedPaymentSelection.className="deed-overlay hidden";
deedPaymentSelection.id="deedPaymentSelection";
deedPaymentSelection.innerHTML=`
 <section class="agreement-menu-card deed-payment-card" role="dialog" aria-modal="true">
  <div class="deed-kicker">BARUTPOLY • TAPUYLA ÖDEME</div>
  <h2>Ödenecek tapuları seç</h2>
  <p id="deedPaymentSelectionDescription"></p>
  <div id="deedPaymentOwnedList" class="deed-payment-list"></div>
  <div class="installment-approval-actions">
   <button type="button" id="sendDeedPayment">TEKLİFİ GÖNDER</button>
   <button type="button" id="cancelDeedPayment">VAZGEÇ</button>
  </div>
 </section>`;
document.body.appendChild(deedPaymentSelection);
const deedPaymentApproval=document.createElement("div");
deedPaymentApproval.className="deed-overlay hidden";
deedPaymentApproval.id="deedPaymentApproval";
deedPaymentApproval.innerHTML=`
 <section class="agreement-menu-card" role="dialog" aria-modal="true">
  <div class="deed-kicker">BARUTPOLY • TAPU DEVİR TEKLİFİ</div>
  <h2>Tapuyla ödeme teklifi</h2>
  <p id="deedPaymentApprovalDescription"></p>
  <div class="installment-approval-actions">
   <button type="button" id="acceptDeedPayment">KABUL ET</button>
   <button type="button" id="rejectDeedPayment">REDDET</button>
  </div>
 </section>`;
document.body.appendChild(deedPaymentApproval);

function showDeedPaymentSelection(){
 const a=gameState.activeAgreement;
 if(!a||!gameState.playerAlive[a.payer]||!gameState.playerAlive[a.recipient])return;
 
 const owned=Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]?.owner===a.payer&&(gameState.propertyOwnership[i]?.coOwner===undefined||gameState.propertyOwnership[i]?.coOwner===null));
 $("deedPaymentSelectionDescription").textContent=pawnNames[a.payer]+" oyuncusu, "+a.amount.toLocaleString("tr-TR")+" ₺ borcuna karşılık devretmek istediği tapuları seçsin. Seçilen tapular karşı oyuncunun onayına sunulacak.";
 $("deedPaymentOwnedList").innerHTML=owned.length?groupedAssetMarkup(owned,{owner:a.payer,mode:"checkbox"}):'<p>Üzerine kayıtlı tapu bulunmuyor.</p>';
 agreementMenu.classList.add("hidden");
 deedPaymentSelection.classList.remove("hidden");
}
$("cancelDeedPayment").addEventListener("click",()=>{deedPaymentSelection.classList.add("hidden");agreementMenu.classList.remove("hidden");});
$("sendDeedPayment").addEventListener("click",()=>{
 const a=gameState.activeAgreement;
 if(!a||!gameState.playerAlive[a.payer]||!gameState.playerAlive[a.recipient])return;
 const selected=[...$("deedPaymentOwnedList").querySelectorAll('input[type="checkbox"]:checked')].map(x=>Number(x.value)).filter(i=>gameState.propertyOwnership[i]?.owner===a.payer&&(gameState.propertyOwnership[i]?.coOwner===undefined||gameState.propertyOwnership[i]?.coOwner===null));
 if(!selected.length){$("deedPaymentSelectionDescription").textContent="En az bir tapu seçmelisin.";return;}
 gameState.pendingDeedPayment={payer:a.payer,recipient:a.approver??a.recipient,spaceIndex:a.spaceIndex,propertyName:a.propertyName,amount:a.amount,modal:a.modal,selected};
 if(onlineState.isOnlineGame){void submitAgreementOffer("deed",{selected});return;}
 const names=selected.map(i=>spaces[i][0]).join(", ");
 $("deedPaymentApprovalDescription").textContent=pawnNames[a.payer]+" oyuncusu "+a.amount.toLocaleString("tr-TR")+" ₺ borcuna karşılık şu tapuları devretmek istiyor: "+names+". Tapuları kabul ediyor musun?";
 deedPaymentSelection.classList.add("hidden");
 deedPaymentApproval.classList.remove("hidden");
});
$("acceptDeedPayment").addEventListener("click",()=>{
 if(onlineState.isOnlineGame){void respondToAgreement(true);return;}
 const offer=gameState.pendingDeedPayment;
 if(!offer||!gameState.playerAlive[offer.payer]||!gameState.playerAlive[offer.recipient])return;
 const valid=offer.selected.filter(i=>gameState.propertyOwnership[i]?.owner===offer.payer&&(gameState.propertyOwnership[i]?.coOwner===undefined||gameState.propertyOwnership[i]?.coOwner===null));
 if(!valid.length){$("deedPaymentApprovalDescription").textContent="Seçilen tapular artık devredilemiyor.";return;}
 valid.forEach(i=>{
  gameState.propertyOwnership[i].owner=offer.recipient;
  if(gameState.propertyOwnership[i].mortgaged)gameState.propertyOwnership[i].mortgagedBy=offer.recipient;
 });
 consumeAgreementRentBonus(gameState.activeAgreement);
 deedPaymentApproval.classList.add("hidden");
 offer.modal.classList.add("hidden");
 refreshBoardDevelopment();refreshTransportStars();updatePlayerPanels();
 $("rollResult").textContent=pawnNames[offer.recipient]+" tapu teklifini kabul etti. "+valid.map(i=>spaces[i][0]).join(", ")+" devredildi; "+pawnNames[offer.payer]+" oyuncusunun "+offer.amount.toLocaleString("tr-TR")+" ₺ borcu kapandı.";
 const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;
 gameState.pendingDeedPayment=null;gameState.activeAgreement=null;
 if(done)done();
});
$("rejectDeedPayment").addEventListener("click",()=>{
 if(onlineState.isOnlineGame){void respondToAgreement(false);return;}
 const offer=gameState.pendingDeedPayment;
 deedPaymentApproval.classList.add("hidden");
 gameState.pendingDeedPayment=null;
 if(offer&&gameState.activeAgreement){
  $("rollResult").textContent=pawnNames[offer.recipient]+" tapuyla ödeme teklifini reddetti. Borçlu başka ödeme yöntemi seçebilir.";
  agreementMenu.classList.remove("hidden");
 }
});
const coOwnershipSelection=document.createElement("div");
coOwnershipSelection.className="deed-overlay hidden";
coOwnershipSelection.id="coOwnershipSelection";
coOwnershipSelection.innerHTML=`
 <section class="agreement-menu-card deed-payment-card" role="dialog" aria-modal="true">
  <div class="deed-kicker">BARUTPOLY • ORTAK TAPU</div>
  <h2>Ortak edilecek tapuyu seç</h2>
  <p id="coOwnershipSelectionDescription"></p>
  <div id="coOwnershipOwnedList" class="deed-payment-list"></div>
  <div class="installment-approval-actions">
   <button type="button" id="sendCoOwnership">ORTAKLIK TEKLİFİNİ GÖNDER</button>
   <button type="button" id="cancelCoOwnership">VAZGEÇ</button>
  </div>
 </section>`;
document.body.appendChild(coOwnershipSelection);
const coOwnershipApproval=document.createElement("div");
coOwnershipApproval.className="deed-overlay hidden";
coOwnershipApproval.id="coOwnershipApproval";
coOwnershipApproval.innerHTML=`
 <section class="agreement-menu-card" role="dialog" aria-modal="true">
  <div class="deed-kicker">BARUTPOLY • ORTAKLIK TEKLİFİ</div>
  <h2>Tapu ortaklığı teklifi</h2>
  <p id="coOwnershipApprovalDescription"></p>
  <div class="installment-approval-actions">
   <button type="button" id="acceptCoOwnership">KABUL ET</button>
   <button type="button" id="rejectCoOwnership">REDDET</button>
  </div>
 </section>`;
document.body.appendChild(coOwnershipApproval);
function showCoOwnershipSelection(){
 const a=gameState.activeAgreement;
 if(!a||!gameState.playerAlive[a.payer]||!gameState.playerAlive[a.recipient])return;
 
 const owned=Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]?.owner===a.payer&&(gameState.propertyOwnership[i]?.coOwner===undefined||gameState.propertyOwnership[i]?.coOwner===null)&&!gameState.propertyOwnership[i]?.mortgaged);
 $("coOwnershipSelectionDescription").textContent=pawnNames[a.payer]+" oyuncusu, "+a.amount.toLocaleString("tr-TR")+" ₺ kira borcuna karşılık kendi tapularından birinin %50 hissesini "+pawnNames[a.recipient]+" oyuncusuna teklif edebilir. Ortak tapuya üçüncü kişi eklenemez.";
 $("coOwnershipOwnedList").innerHTML=owned.length?groupedAssetMarkup(owned,{owner:a.payer,mode:"radio",status:false}):'<p>Ortaklığa açabileceğin ipoteksiz ve tek sahipli tapun bulunmuyor.</p>';
 agreementMenu.classList.add("hidden");
 coOwnershipSelection.classList.remove("hidden");
}
$("cancelCoOwnership").addEventListener("click",()=>{coOwnershipSelection.classList.add("hidden");agreementMenu.classList.remove("hidden");});
$("sendCoOwnership").addEventListener("click",()=>{
 const a=gameState.activeAgreement;
 if(!a||!gameState.playerAlive[a.payer]||!gameState.playerAlive[a.recipient])return;
 const selected=Number(document.querySelector('input[name="coOwnershipDeed"]:checked')?.value);
 if(!Number.isInteger(selected)||gameState.propertyOwnership[selected]?.owner!==a.payer||(gameState.propertyOwnership[selected]?.coOwner!==undefined&&gameState.propertyOwnership[selected]?.coOwner!==null)||gameState.propertyOwnership[selected]?.mortgaged){
  $("coOwnershipSelectionDescription").textContent="Ortaklık için tek sahipli, ipoteksiz bir tapu seçmelisin.";return;
 }
 gameState.pendingCoOwnership={payer:a.payer,recipient:a.approver??a.recipient,amount:a.amount,modal:a.modal,selected};
 if(onlineState.isOnlineGame){void submitAgreementOffer("coOwnership",{selected});return;}
 $("coOwnershipApprovalDescription").textContent=pawnNames[a.payer]+" oyuncusu, "+spaces[selected][0]+" tapusunun %50 hissesini sana teklif ediyor. Kabul ederseniz tapu iki kişiye %50-%50 ait olacak ve mevcut "+a.amount.toLocaleString("tr-TR")+" ₺ kira borcu bu anlaşmayla kapanacak. Kabul ediyor musun?";
 coOwnershipSelection.classList.add("hidden");
 coOwnershipApproval.classList.remove("hidden");
});
$("acceptCoOwnership").addEventListener("click",()=>{
 if(onlineState.isOnlineGame){void respondToAgreement(true);return;}
 const offer=gameState.pendingCoOwnership;
 if(!offer||!gameState.playerAlive[offer.payer]||!gameState.playerAlive[offer.recipient])return;
 const deed=gameState.propertyOwnership[offer.selected];
 if(!deed||deed.owner!==offer.payer||(deed.coOwner!==undefined&&deed.coOwner!==null)||deed.mortgaged){
  $("coOwnershipApprovalDescription").textContent="Bu tapu artık ortaklığa uygun değil.";return;
 }
 deed.coOwner=offer.recipient;
 consumeAgreementRentBonus(gameState.activeAgreement);
 coOwnershipApproval.classList.add("hidden");
 offer.modal.classList.add("hidden");
 refreshBoardDevelopment();refreshTransportStars();updatePlayerPanels();
 $("rollResult").textContent=pawnNames[offer.payer]+" ve "+pawnNames[offer.recipient]+" oyuncuları "+spaces[offer.selected][0]+" tapusuna %50-%50 ortak oldu. Kira borcu anlaşmayla kapandı.";
 const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;
 gameState.pendingCoOwnership=null;gameState.activeAgreement=null;
 if(done)done();
});
$("rejectCoOwnership").addEventListener("click",()=>{
 if(onlineState.isOnlineGame){void respondToAgreement(false);return;}
 const offer=gameState.pendingCoOwnership;
 coOwnershipApproval.classList.add("hidden");gameState.pendingCoOwnership=null;
 if(offer&&gameState.activeAgreement){
  $("rollResult").textContent=pawnNames[offer.recipient]+" ortaklık teklifini reddetti. Borçlu başka ödeme yöntemi seçebilir.";
  agreementMenu.classList.remove("hidden");
 }
});
const installmentApproval=document.createElement("div");
installmentApproval.className="deed-overlay hidden";
installmentApproval.id="installmentApproval";
installmentApproval.innerHTML=`
 <section class="agreement-menu-card" role="dialog" aria-modal="true" aria-labelledby="installmentApprovalTitle">
  <div class="deed-kicker">BARUTPOLY • ÖDEME ONAYI</div>
  <h2 id="installmentApprovalTitle">Taksitli ödeme talebi</h2>
  <p id="installmentApprovalDescription"></p>
  <div class="installment-approval-actions">
   <button type="button" id="acceptInstallments">KABUL ET</button>
   <button type="button" id="rejectInstallments">REDDET</button>
  </div>
 </section>`;
document.body.appendChild(installmentApproval);
async function finishInstallmentAgreement(){
 const a=gameState.activeAgreement,recipients=a?(a.recipients||[a.recipient]):[];
 if(!a||!gameState.playerAlive[a.payer]||recipients.some(p=>!gameState.playerAlive[p]))return;
 const total=a.amount*2,base=Math.floor(total/3),remainder=total%3;
 const installments=[base+(remainder>0?1:0),base+(remainder>1?1:0),base];
 const first=installments[0],recipientData={recipient:recipients.length===1?recipients[0]:null,recipients:recipients.length>1?recipients:undefined,spaceIndex:a.spaceIndex,propertyName:a.propertyName};
 if(gameState.financeApprenticeActive[a.payer]){
  if(!applyFinanceApprenticePayment(a.payer,first,recipients,a.spaceIndex)){
   const [firstHalf,secondHalf]=BarutpolyEconomy.splitPayment(first);gameState.financeApprenticeActive[a.payer]=false;
   const paid=await collectMandatoryAmount(a.payer,firstHalf,recipients,a.spaceIndex,a.propertyName+" ilk taksiti");
   if(!paid){installmentApproval.classList.add("hidden");if(a.modal?.classList)a.modal.classList.add("hidden");gameState.activeAgreement=null;const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;if(done)done();return;}
   const remaining=[...(secondHalf>0?[secondHalf]:[]),...installments.slice(1)];
   if(remaining.length)gameState.installmentDebts[a.payer].push({...recipientData,remaining});
  }else if(installments.slice(1).length)gameState.installmentDebts[a.payer].push({...recipientData,remaining:installments.slice(1)});
 }else{
  const paid=await collectMandatoryAmount(a.payer,first,recipients,a.spaceIndex,a.propertyName+" ilk taksiti");
  if(!paid){installmentApproval.classList.add("hidden");a.modal.classList.add("hidden");gameState.activeAgreement=null;const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;if(done)done();return;}
  if(installments.slice(1).length)gameState.installmentDebts[a.payer].push({...recipientData,remaining:installments.slice(1)});
 }
 consumeAgreementRentBonus(a);
 updatePlayerPanels();
 installmentApproval.classList.add("hidden");
 if(a.modal?.classList)a.modal.classList.add("hidden");
 const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;
 $("rollResult").textContent=pawnNames[a.approver??a.recipient]+" taksitli ödemeyi kabul etti. "+pawnNames[a.payer]+" ilk taksiti "+first.toLocaleString("tr-TR")+" ₺ ödedi; kalan taksitler sonraki Başlangıç geçişlerinde tahsil edilecek.";
 gameState.activeAgreement=null;
 if(done)done();
}
$("installmentPayment").addEventListener("click",()=>{
 const a=gameState.activeAgreement,recipients=a?(a.recipients||[a.recipient]):[];
 if(!a||!gameState.playerAlive[a.payer]||recipients.some(p=>!gameState.playerAlive[p]))return;
 if(onlineState.isOnlineGame){void submitAgreementOffer("installment");return;}
 agreementMenu.classList.add("hidden");
 $("installmentApprovalDescription").textContent=pawnNames[a.payer]+" oyuncusu, "+a.propertyName+" mülkünün "+a.amount.toLocaleString("tr-TR")+" ₺ kirasını toplam "+(a.amount*2).toLocaleString("tr-TR")+" ₺ olarak üç taksitte ödemek istiyor. Yönetim kurulu olan ilk tapu sahibi "+pawnNames[a.approver??a.recipient]+" olarak kabul ediyor musun?";
 installmentApproval.classList.remove("hidden");
});
$("acceptInstallments").addEventListener("click",()=>{
 if(onlineState.isOnlineGame){void respondToAgreement(true);return;}
 const a=gameState.activeAgreement;if(!a)return;
 finishInstallmentAgreement();
});
$("rejectInstallments").addEventListener("click",()=>{
 if(onlineState.isOnlineGame){void respondToAgreement(false);return;}
 const a=gameState.activeAgreement;
 installmentApproval.classList.add("hidden");
 if(a){
  $("rollResult").textContent=pawnNames[(a.recipients||[a.recipient])[a.approvalIndex||0]]+" taksitli ödeme teklifini reddetti. Normal kira ödemesi devam ediyor.";
  a.modal.classList.remove("hidden");
  const done=window.__barutpolyResolveCard;
  // Kart açık kalır; borçlu normal ÖDE seçeneğini kullanabilir.
 }
 gameState.activeAgreement=null;
});
function creditInstallment(debt,amount){
 const recipients=(Array.isArray(debt.recipients)?debt.recipients:(debt.recipient===null||debt.recipient===undefined?[]:[debt.recipient])).filter(p=>gameState.playerAlive[p]);
 if(recipients.length){const share=Math.floor(amount/recipients.length);recipients.forEach((p,index)=>addPlayerIncome(p,index===recipients.length-1?amount-share*(recipients.length-1):share));}
 if(debt.fieldBank)addFieldTax(amount);
 const own=gameState.propertyOwnership[debt.spaceIndex];
 if(own){own.income=(own.income||0)+amount;own.totalRentEarned=(own.totalRentEarned||0)+amount;own.rentSinceReview=(own.rentSinceReview||0)+amount;deedCurrentPrice(debt.spaceIndex,own);}
}
async function collectMandatoryAmount(player,amount,recipients=null,spaceIndex=null,label="Zorunlu ödeme",options={}){
 const list=Array.isArray(recipients)?recipients:(recipients===null||recipients===undefined?[]:[recipients]);
 if(amount<=0)return true;
 const apprenticeSplit=!options.skipProfessionSplit&&gameState.financeApprenticeActive[player];
 const split=options.skipProfessionSplit?null:apprenticeSplit?BarutpolyEconomy.splitPayment(amount):BarutpolyEconomy.professionPaymentSplit(gameState.pawnProfessions[player],amount);
 if(apprenticeSplit)gameState.financeApprenticeActive[player]=false;
 if(split){
  const [first,second]=split;
  const paidFirst=await collectMandatoryAmount(player,first,recipients,spaceIndex,label+" ilk yarısı",{skipProfessionSplit:true});
  if(!paidFirst)return false;
  if(second>0)gameState.installmentDebts[player].push({recipient:list.length===1?list[0]:null,recipients:list.length>1?list:undefined,spaceIndex,propertyName:label+(apprenticeSplit?" (Finans Çırağı)":" (Finans Baronu)"),dueStartPass:gameState.startPassCounts[player]+1,remaining:[second]});
  updatePlayerPanels();
  $("rollResult").textContent=(apprenticeSplit?"Finans Çırağı":"Finans Baronu")+" avantajı: "+first.toLocaleString("tr-TR")+" ₺ şimdi, "+second.toLocaleString("tr-TR")+" ₺ sonraki Başlangıç geçişinde ödenecek.";
  return true;
 }
 const paid=Math.min(Math.max(0,gameState.pawnBalances[player]),amount);
 if(paid){gameState.pawnBalances[player]-=paid;creditInstallment({recipient:list.length===1?list[0]:null,recipients:list.length>1?list:undefined,spaceIndex},paid);}
 const remaining=amount-paid;
 if(remaining>0){
  const debt={recipient:list.length===1?list[0]:null,recipients:list.length>1?list:undefined,spaceIndex,propertyName:label,remaining:[remaining]};
  let potential=0;
  Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]?.owner===player).forEach(i=>{const v=forcedAssetValue(i,gameState.propertyOwnership[i]);potential+=v.mortgage+v.houses;});
  if(potential<remaining||!(await openForcedInstallmentCollection(player,debt,remaining))){
   bankruptCurrentPlayer(true,player);forcedBankruptcyNotice(player);updatePlayerPanels();return false;
  }
 }
 updatePlayerPanels();return gameState.playerAlive[player];
}
function forcedBankruptcyNotice(playerIndex){
 const notice=document.createElement("div");notice.className="forced-bankruptcy-notice";
 notice.innerHTML='<div><strong>İFLAS</strong><p>Taksitlerinizi ödeyemediğiniz için iflas ettiniz.</p></div>';
 document.body.appendChild(notice);
 setTimeout(()=>notice.remove(),4500);
}
function canForceSellHouse(i,playerIndex){
 const own=gameState.propertyOwnership[i],level=own?.houses||0,space=spaces[i];
 if(!own||own.owner!==playerIndex||own.coOwner!==undefined&&own.coOwner!==null||own.mortgaged||!space?.[3]||level<=0)return false;
 if(level>=5)return true;
 const group=cityColorGroup(i);
 if(gameState.pawnProfessions[playerIndex]==="Gayrimenkul Kralı"&&!colorSetIsComplete(group,playerIndex))return true;
 const levels=group.map(x=>gameState.propertyOwnership[x.n]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[x.n],playerIndex)&&!gameState.propertyOwnership[x.n].mortgaged?(gameState.propertyOwnership[x.n].houses||0):0);
 return level===Math.max(...levels);
}
function forcedAssetValue(i,own){
 const s=spaces[i];
 const base=transportNames.includes(s[0])||["Elektrik Santrali","Su Deposu"].includes(s[0])?BarutpolyEconomy.priceValue(s[1]):deedCurrentPrice(i,own);
 const mortgage=own.mortgaged||own.coOwner!==undefined&&own.coOwner!==null?0:BarutpolyEconomy.mortgage(base);
 const houseCost=houseBuildCost(s[0]);
 const houses=canForceSellHouse(i,own.owner)?Math.max(0,own.houses||0)*BarutpolyEconomy.houseSaleRefund(houseCost):0;
 return {mortgage,houseCost,houseRefund:BarutpolyEconomy.houseSaleRefund(houseCost),houses};
}
function openForcedInstallmentCollection(playerIndex,debt,shortfall){
 const overlay=document.createElement("div");overlay.className="deed-overlay forced-installment-overlay";
 const card=document.createElement("section");card.className="forced-installment-card";card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");
 overlay.appendChild(card);document.body.appendChild(overlay);
 return new Promise(resolve=>{
  const render=()=>{
   const owned=Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]?.owner===playerIndex);
   let potential=0;
   const rows=owned.map(i=>{
    const own=gameState.propertyOwnership[i],v=forcedAssetValue(i,own);potential+=v.mortgage+v.houses;
    return {i,own,v};
   });
   const remaining=debt.remaining[0];
   card.innerHTML='<div class="forced-installment-kicker">BARUTPOLY • ZORUNLU TAHSİLAT</div><h2>ZORUNLU ÖDEME</h2><p class="forced-installment-reason">Ödeme nedeni: '+(debt.propertyName||"Zorunlu ödeme")+'</p><p class="forced-installment-player">'+pawnNames[playerIndex]+'</p><div class="forced-installment-amount">Kalan borç: <b>'+remaining.toLocaleString("tr-TR")+' ₺</b></div><p class="forced-installment-instruction">Borç kapanmadan oyuna devam edemezsin. Tapularını ipotek et veya evlerini sat. İşlemden gelen para otomatik olarak takside aktarılır.</p><div class="forced-installment-assets">'+(rows.length?groupedForcedAssetMarkup(rows,playerIndex):'<p>Satılabilir varlık bulunamadı.</p>')+'</div><div class="forced-installment-footer"><span>Mevcut bakiye: <b>'+gameState.pawnBalances[playerIndex].toLocaleString("tr-TR")+' ₺</b></span><span>Karşılanabilir varlık: <b>'+potential.toLocaleString("tr-TR")+' ₺</b></span></div>';
   if(potential<remaining){
    overlay.remove();
    resolve(false);
    return;
   }
   card.querySelectorAll("[data-mortgage]").forEach(button=>button.onclick=()=>{
    const i=Number(button.dataset.mortgage),own=gameState.propertyOwnership[i];if(!own||!BarutpolyEconomy.isDeedOwner(own,playerIndex)||own.mortgaged||own.coOwner!==undefined&&own.coOwner!==null)return;
    const value=forcedAssetValue(i,own).mortgage;if(!value)return;
    own.mortgaged=true;own.mortgagedBy=playerIndex;addPlayerCash(playerIndex,value);
    const paid=Math.min(gameState.pawnBalances[playerIndex],debt.remaining[0]);gameState.pawnBalances[playerIndex]-=paid;debt.remaining[0]-=paid;if(debt.remaining[0]<=0){creditInstallment(debt,paid);debt.remaining.shift();overlay.remove();resolve(true);return;}
    creditInstallment(debt,paid);refreshBoardDevelopment();updatePlayerPanels();render();
   });
   card.querySelectorAll("[data-sell-house]").forEach(button=>button.onclick=()=>{
    const i=Number(button.dataset.sellHouse),own=gameState.propertyOwnership[i];if(!own||!canForceSellHouse(i,playerIndex))return;
    const v=forcedAssetValue(i,own),refund=v.houseRefund;if(!refund)return;
    own.houses=Math.max(0,(own.houses||0)-1);addPlayerCash(playerIndex,refund);
    const paid=Math.min(gameState.pawnBalances[playerIndex],debt.remaining[0]);gameState.pawnBalances[playerIndex]-=paid;debt.remaining[0]-=paid;
    creditInstallment(debt,paid);
    if(debt.remaining[0]<=0){debt.remaining.shift();overlay.remove();refreshBoardDevelopment();updatePlayerPanels();resolve(true);return;}
    refreshBoardDevelopment();updatePlayerPanels();render();
   });
  };
  render();
 });
}
async function processInstallments(playerIndex){
 const debts=gameState.installmentDebts[playerIndex]||[];
 for(let d=0;d<debts.length&&gameState.playerAlive[playerIndex];){
  const debt=debts[d],amount=debt.remaining[0]||0;
  if(!BarutpolyEconomy.isInstallmentDue(debt,gameState.startPassCounts[playerIndex])){d++;continue;}
  if(gameState.financeApprenticeActive[playerIndex]&&amount>0){
   if(!applyFinanceApprenticePayment(playerIndex,amount,Array.isArray(debt.recipients)?debt.recipients:(debt.recipient===null||debt.recipient===undefined?null:debt.recipient),debt.spaceIndex)){
    const [first,second]=BarutpolyEconomy.splitPayment(amount);gameState.financeApprenticeActive[playerIndex]=false;
    const paid=await collectMandatoryAmount(playerIndex,first,Array.isArray(debt.recipients)?debt.recipients:(debt.recipient===null||debt.recipient===undefined?null:debt.recipient),debt.spaceIndex,debt.propertyName||"Taksit ödemesi",{skipProfessionSplit:true});
    if(!paid)return false;
    if(second>0)debt.remaining[0]=second;else debt.remaining.shift();
   }else debt.remaining.shift();
   if(!debt.remaining.length)debts.splice(d,1);return "turn-ended";
  }
  const available=Math.min(gameState.pawnBalances[playerIndex],amount);
  if(available>0){gameState.pawnBalances[playerIndex]-=available;debt.remaining[0]-=available;creditInstallment(debt,available);}
  if(debt.remaining[0]<=0){debt.remaining.shift();if(!debt.remaining.length)debts.splice(d,1);else d++;continue;}
  const shortfall=debt.remaining[0];
  let potential=0;
  Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]?.owner===playerIndex).forEach(i=>{const v=forcedAssetValue(i,gameState.propertyOwnership[i]);potential+=v.mortgage+v.houses;});
  if(potential<shortfall){
   bankruptCurrentPlayer(true);forcedBankruptcyNotice(playerIndex);updatePlayerPanels();return false;
  }
  const paid=await openForcedInstallmentCollection(playerIndex,debt,shortfall);
  if(!paid){
   bankruptCurrentPlayer(true);forcedBankruptcyNotice(playerIndex);updatePlayerPanels();return false;
  }
  if(!debt.remaining.length)debts.splice(d,1);
  updatePlayerPanels();
  // Zorunlu tahsilat ekranında borç kapandıysa bu oyuncunun turu hemen biter.
  return "turn-ended";
 }
 $("rollResult").textContent+=" • Vadesi gelen taksitler ödendi.";
 return gameState.playerAlive[playerIndex];
}
function configurePropertyAction(i,price,rent,kind,mortgageBasePrice=price){const modal=kind==='city'?deedModal:kind==='transport'?transportModal:energyModal;const buy=modal.querySelector('.deed-buy');const agreement=modal.querySelector('.deed-pass');const owner=getPropertyOwner(i);const own=!!owner&&BarutpolyEconomy.isDeedOwner(owner,gameState.currentPlayer);const owes=!!owner&&!owner.mortgaged&&(!own||owner.coOwner!==undefined&&owner.coOwner!==null);const due=own?Math.ceil(rent/2):rent;const canRelease=own&&owner.owner===gameState.currentPlayer&&(owner.coOwner===undefined||owner.coOwner===null)&&owner.mortgaged;const canMortgage=own&&owner.owner===gameState.currentPlayer&&(owner.coOwner===undefined||owner.coOwner===null)&&!owner.mortgaged;const purchaseOpportunity=!owner||(!own&&owner.mortgaged);const blockedPurchase=!!gameState.publicFundNoSale[gameState.currentPlayer]&&purchaseOpportunity;if(blockedPurchase)gameState.publicFundNoSale[gameState.currentPlayer]=false;const mortgage=BarutpolyEconomy.mortgage(mortgageBasePrice);buy.classList.toggle('rent-due',owes);buy.classList.toggle('mortgage-release',canRelease);buy.disabled=owes?false:canRelease?gameState.pawnBalances[gameState.currentPlayer]<(gameState.financeApprenticeActive[gameState.currentPlayer]?Math.ceil(mortgageBasePrice/2):mortgageBasePrice):canMortgage?false:owner&&!owner.mortgaged?true:gameState.pawnBalances[gameState.currentPlayer]<(gameState.financeApprenticeActive[gameState.currentPlayer]?Math.ceil(price/2):price);if(blockedPurchase)buy.disabled=true;buy.innerHTML=blockedPurchase?'DEVLET SATIŞI ENGELLEDİ':owes?(due.toLocaleString('tr-TR')+' ₺ <small>ÖDE</small>'):canRelease?(mortgageBasePrice.toLocaleString('tr-TR')+' ₺ <small>İPOTEĞİ KALDIR</small>'):canMortgage?(mortgage.toLocaleString('tr-TR')+' ₺ <small>İPOTEK ET</small>'):(!owner||(!own&&owner.mortgaged)?(price.toLocaleString('tr-TR')+' ₺ <small>SATIN AL</small>'):'İŞLEM YOK');agreement.textContent=owes?'ANLAŞ':'PAS GEÇ';agreement.disabled=false;agreement.onclick=()=>{if(owes){const recipients=owner.coOwner!==undefined&&owner.coOwner!==null?(own?[gameState.currentPlayer===owner.owner?owner.coOwner:owner.owner]:[owner.owner,owner.coOwner]):[owner.owner];gameState.activeAgreement={payer:gameState.currentPlayer,recipient:recipients[0],approver:owner.owner,recipients,amount:due,spaceIndex:i,propertyName:spaces[i][0],kind,modal};$("agreementMenuDescription").textContent=spaces[i][0]+" için normal kira "+rent.toLocaleString("tr-TR")+" ₺. Taksitli ödeme seçilirse toplam "+(rent*2).toLocaleString("tr-TR")+" ₺, üç taksite bölünür.";agreementMenu.classList.remove("hidden");}else{modal.classList.add('hidden');const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;if(done)done();}};const note=modal.querySelector('.deed-note');note.textContent=blockedPurchase?'Devlet adam kayırıyor: Bu tapu sana satılmayacak.':owes?(pawnNames[owner.owner]+' oyuncusuna '+rent.toLocaleString('tr-TR')+' ₺ kira ödeyeceksin.'):canRelease?'Bu tapunun ipoteğini '+mortgageBasePrice.toLocaleString('tr-TR')+' ₺ ödeyerek kaldırabilirsin.':canMortgage?'Tapunu ipotek ederek '+mortgage.toLocaleString('tr-TR')+' ₺ alabilirsin.':owner&&owner.mortgaged?(pawnNames[owner.mortgagedBy??owner.owner]+' tarafından ipotek edilmiş. İpotekli tapu normal satış bedeliyle satın alınabilir.'):owner?'Bu kart sana ait.':'Bu kart henüz satılmadı. Satın alma bedeli: '+price.toLocaleString('tr-TR')+' ₺.';buy.onclick=async()=>{if(blockedPurchase)return;if(owes){const recipients=owner.coOwner!==undefined&&owner.coOwner!==null?(gameState.currentPlayer===owner.owner?[owner.coOwner]:gameState.currentPlayer===owner.coOwner?[owner.owner]:[owner.owner,owner.coOwner]):[owner.owner];if(gameState.financeApprenticeActive[gameState.currentPlayer]){if(!applyFinanceApprenticePayment(gameState.currentPlayer,due,recipients,i)){const first=Math.ceil(due/2),second=due-first;gameState.financeApprenticeActive[gameState.currentPlayer]=false;const paid=await collectMandatoryAmount(gameState.currentPlayer,first,recipients,i,spaces[i][0]+" kira ödemesi",{skipProfessionSplit:true});if(paid&&second>0)gameState.installmentDebts[gameState.currentPlayer].push({recipient:recipients.length===1?recipients[0]:null,recipients:recipients.length>1?recipients:undefined,spaceIndex:i,propertyName:spaces[i][0]+" kira ödemesi",remaining:[second]});}}else await collectMandatoryAmount(gameState.currentPlayer,due,recipients,i,spaces[i][0]+" kira ödemesi");if(kind==="transport"&&owner.nextRentDouble)delete owner.nextRentDouble;}else if(canRelease){if(gameState.financeApprenticeActive[gameState.currentPlayer]){if(!applyFinanceApprenticePayment(gameState.currentPlayer,mortgageBasePrice))return;}else if(gameState.pawnProfessions[gameState.currentPlayer]==="Finans Baronu"){if(!await collectMandatoryAmount(gameState.currentPlayer,mortgageBasePrice,null,null,spaces[i][0]+" ipotek kaldırma bedeli"))return;}else{if(gameState.pawnBalances[gameState.currentPlayer]<mortgageBasePrice)return;gameState.pawnBalances[gameState.currentPlayer]-=mortgageBasePrice;}owner.mortgaged=false;delete owner.mortgagedBy;}else if(canMortgage){addPlayerCash(gameState.currentPlayer,mortgage);owner.mortgaged=true;owner.mortgagedBy=gameState.currentPlayer;}else if(!owner||(!own&&owner.mortgaged)){if(gameState.financeApprenticeActive[gameState.currentPlayer]){if(!applyFinanceApprenticePayment(gameState.currentPlayer,price))return;}else if(gameState.pawnProfessions[gameState.currentPlayer]==="Finans Baronu"){if(!await collectMandatoryAmount(gameState.currentPlayer,price,null,null,spaces[i][0]+" satın alma bedeli"))return;}else{if(gameState.pawnBalances[gameState.currentPlayer]<price)return;gameState.pawnBalances[gameState.currentPlayer]-=price;}gameState.propertyOwnership[i]={...(owner||{}),owner:gameState.currentPlayer,houses:owner?.houses||0,mortgaged:false,income:0,totalRentEarned:owner?.totalRentEarned||0,valuePenalty:owner?.valuePenalty||0,rentSinceReview:owner?.rentSinceReview||0,lapProgress:owner?.lapProgress||0};delete gameState.propertyOwnership[i].mortgagedBy;}else return;updatePlayerPanels();refreshTransportStars();modal.classList.add('hidden');const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;const offerPlayer=gameState.currentPlayer;await checkRealEstateKingOffer(offerPlayer);if(done)done();};}
// Meslek kazanan oyuncunun piyonu, mesleğine ait simgeye dönüşür.
const professionIcons=BarutpolyProfessions.icons;











const fieldSpaceIndices=BarutpolyBoard.fieldSpaceIndices;
updateFieldBanks();
const transportNames=BarutpolyBoard.transportNames;
function transportOwnedCount(p){return BarutpolyEconomy.countOwned(gameState.propertyOwnership,p,spaces,(index,space)=>transportNames.includes(space?.[0]),true);}
function selectLogisticsStar(i){const p=gameState.pawnProfessions.findIndex(x=>x==="Lojistik Kralı");if(p<0||gameState.currentPlayer!==p||transportOwnedCount(p)!==4||gameState.propertyOwnership[i]?.owner!==p){$("rollResult").textContent="Yıldız seçmek için dört ulaşım kartının tamamına sahip olmalısın.";return false;}gameState.logisticsStarredCard=i;refreshTransportStars();syncOnlineMutation();$("rollResult").textContent=spaces[i][0]+" yıldızlı kartın oldu.";return true;}
function refreshTransportStars(){transportNames.forEach(name=>{const i=spaces.findIndex(s=>s[0]===name),tile=document.querySelector('.tile[data-slot="'+boardState.tileOrder.indexOf(i)+'"]');if(!tile)return;const b=tile.querySelector(".transport-star-button"),p=gameState.pawnProfessions.findIndex(x=>x==="Lojistik Kralı"),star=gameState.logisticsStarredCard===i&&p>=0;tile.classList.remove("transport-starred");if(b){b.textContent=star?"★":"☆";b.classList.toggle("is-starred",star);b.disabled=p<0||gameState.currentPlayer!==p||transportOwnedCount(p)!==4||gameState.propertyOwnership[i]?.owner!==p;}});}

/* Şans kartları: her kart destede bir kez çıkar, deste bitince yeniden karıştırılır. */
const chanceCards=BarutpolyCards.chanceCards;

function drawChanceCard(){
 if(!gameState.chanceDeck.length){
  gameState.chanceDeck=chanceCards.filter(item=>!(item.special==="charityApprentice"&&(gameState.charityProfessionClaimed||professionRules.isClosed(gameState,"Verilmiş Sadakası Olan")))&&!(item.special==="electricBaron"&&(gameState.electricBaronClaimed||professionRules.isClosed(gameState,"Enerji Baronu"))));
  for(let i=gameState.chanceDeck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[gameState.chanceDeck[i],gameState.chanceDeck[j]]=[gameState.chanceDeck[j],gameState.chanceDeck[i]];}
 }
 return gameState.chanceDeck.shift();
}
const chanceCardModal=document.createElement("div");
chanceCardModal.id="chanceCardModal";
chanceCardModal.className="chance-card-overlay hidden";
chanceCardModal.innerHTML=`
 <section class="chance-card-panel" role="dialog" aria-modal="true" aria-labelledby="chanceCardTitle">
  <div class="chance-card-art" id="chanceCardArt" role="img" aria-label="Altın hazine sandığı"></div>
  <div class="chance-card-kicker">BARUTPOLY • ŞANS KARTI</div>
  <h2 id="chanceCardTitle"></h2>
  <p id="chanceCardDescription"></p>
  <div id="chanceCardChoices" class="chance-card-choices"></div>
  <button type="button" id="closeChanceCard">KAPAT</button>
 </section>`;
document.body.appendChild(chanceCardModal);

const sharedCardOverlay=document.createElement("div");
sharedCardOverlay.className="chance-card-overlay hidden shared-card-viewer";
sharedCardOverlay.innerHTML='<section class="chance-card-panel" role="dialog" aria-modal="true"><div class="chance-card-art" data-shared-art></div><div class="chance-card-kicker" data-shared-kicker></div><h2 data-shared-title></h2><p data-shared-description></p><button type="button" data-shared-close>KAPAT</button></section>';
document.body.appendChild(sharedCardOverlay);
sharedCardOverlay.querySelector("[data-shared-close]").addEventListener("click",()=>{sharedCardOverlay.dataset.dismissedCardKey=sharedCardOverlay.dataset.cardKey||"";sharedCardOverlay.classList.add("hidden");});
function renderSharedCardNotice(notice){
 if(!notice||!onlineState.isOnlineGame||notice.player===onlineState.onlineSeat){sharedCardOverlay.classList.add("hidden");return;}
 const key=notice.key||String(notice.player)+":"+String(notice.title||"");if(sharedCardOverlay.dataset.dismissedCardKey===key)return;sharedCardOverlay.dataset.cardKey=key;
 sharedCardOverlay.querySelector("[data-shared-kicker]").textContent=notice.kicker||"BARUTPOLY • KART";
 sharedCardOverlay.querySelector("[data-shared-title]").textContent=notice.title||"";
 sharedCardOverlay.querySelector("[data-shared-description]").textContent=notice.description||"";
 sharedCardOverlay.querySelector("[data-shared-art]").innerHTML=notice.art||"";
 sharedCardOverlay.classList.remove("hidden");
}
const sharedCardObserver=new MutationObserver(()=>{
 if(!onlineState.isOnlineGame)return;
 if(chanceCardModal.classList.contains("hidden")){
  if(gameState.sharedCardNotice?.player===onlineState.onlineSeat){gameState.sharedCardNotice=null;syncOnlineMutation();}
  return;
 }
 const notice={key:String(onlineState.onlineSeat)+":"+String(Date.now()),player:onlineState.onlineSeat,kicker:chanceCardModal.querySelector(".chance-card-kicker")?.textContent||"",title:$("chanceCardTitle").textContent,description:$("chanceCardDescription").textContent,art:$("chanceCardArt").innerHTML};
 if(JSON.stringify(gameState.sharedCardNotice)!==JSON.stringify(notice)){gameState.sharedCardNotice=notice;syncOnlineMutation();}
});
sharedCardObserver.observe(chanceCardModal,{attributes:true,childList:true,subtree:true,characterData:true,attributeFilter:["class"]});

const farmApprenticeDestinationModal=document.createElement("div");
farmApprenticeDestinationModal.className="farm-destination-overlay hidden";
farmApprenticeDestinationModal.innerHTML='<section class="farm-destination-panel" role="dialog" aria-modal="true" aria-labelledby="farmDestinationTitle"><h2 id="farmDestinationTitle">TARLA SEÇ</h2><p>Haritadan gitmek istediğin tarla kutusunu seç. Işınlanmak istemiyorsan iptal edebilirsin.</p><div id="farmDestinationChoices" class="farm-destination-choices"></div><button type="button" id="cancelFarmTeleport" class="farm-destination-cancel">IŞINLANMAKTAN VAZGEÇ / İPTAL</button></section>';
document.body.appendChild(farmApprenticeDestinationModal);
function showFarmApprenticeDestination(playerIndex){
 const choices=$("farmDestinationChoices");choices.innerHTML="";
 const fields=spaces.map((s,i)=>s[0]==="TARLA"?i:-1).filter(i=>i>=0);
 fields.forEach(i=>{
  const button=document.createElement("button");button.type="button";button.className="farm-destination-choice";button.textContent="🌾 Tarla kutusu";
  button.addEventListener("click",()=>{
   gameState.pawnPositions[playerIndex]=boardState.tileOrder.indexOf(i);
   renderPawns();
   finish();
  });
  choices.appendChild(button);
 });
 farmApprenticeDestinationModal.classList.remove("hidden");
 return new Promise(resolve=>{
  let completed=false;
  const finish=()=>{
   if(completed)return;completed=true;
   farmApprenticeDestinationModal.classList.add("hidden");
   $("cancelFarmTeleport").removeEventListener("click",cancel);
   resolve();
  };
  const cancel=()=>finish();
  $("cancelFarmTeleport").addEventListener("click",cancel,{once:true});
 });
}
const taxExemptionModal=document.createElement("div");
taxExemptionModal.className="chance-card-overlay hidden";
taxExemptionModal.innerHTML='<section class="chance-card-panel" role="dialog" aria-modal="true"><div class="chance-card-art field-king-art"><span>🌾</span></div><div class="chance-card-kicker">BARUTPOLY • TARIM AĞASI</div><h2>VERGİ MUAFİYETİ</h2><p>Tarım Ağası olduğunuz için devlet vergilerinden muafsınız. Bu vergiyi ödemeniz gerekmiyor.</p><button type="button" id="closeTaxExemption">KAPAT</button></section>';
document.body.appendChild(taxExemptionModal);
function showTaxExemption(){taxExemptionModal.classList.remove("hidden");return new Promise(resolve=>{$("closeTaxExemption").onclick=()=>{taxExemptionModal.classList.add("hidden");resolve();};});}
async function showTaxPaymentCard(player,amount,label){
 const paid=await payPublicFundTax(player,amount,label);
 const overlay=document.createElement("div");overlay.className="chance-card-overlay";
 overlay.innerHTML='<section class="chance-card-panel" role="dialog" aria-modal="true"><div class="chance-card-art"><span>🏛️</span></div><div class="chance-card-kicker">BARUTPOLY • VERGİ DAİRESİ</div><h2>VERGİ ÖDEMESİ</h2><p>'+tradeEscape(label||"Vergi")+'</p><strong class="income-earned">'+amount.toLocaleString("tr-TR")+' ₺</strong><p>'+(paid?"Vergi ödemesi tamamlandı.":"Vergi ödemesi tamamlanamadı.")+'</p><button type="button" class="tax-payment-close">KAPAT</button></section>';
 document.body.appendChild(overlay);await new Promise(resolve=>overlay.querySelector(".tax-payment-close").onclick=()=>{overlay.remove();resolve();});return paid;
}
const fieldTeleportModal=document.createElement("div");
fieldTeleportModal.className="farm-destination-overlay hidden";
fieldTeleportModal.innerHTML='<section class="farm-destination-panel field-king-teleport-panel" role="dialog" aria-modal="true"><h2>TARLA IŞINLANMASI</h2><p>Tarım Ağası olarak diğer tarla kutusuna geçebilirsin.</p><button type="button" id="teleportOtherField" class="farm-destination-choice">🌾 DİĞER TARLAYA IŞINLAN</button><button type="button" id="stayOnField" class="farm-destination-cancel">KAPAT</button></section>';
document.body.appendChild(fieldTeleportModal);
async function handleFieldKingLanding(playerIndex,landedSpaceIndex){
 if(spaces[landedSpaceIndex]?.[0]!=="TARLA"||gameState.pawnProfessions[playerIndex]!=="Tarım Ağası")return;
 collectFieldBank(playerIndex);
 const other=fieldSpaceIndices.find(i=>i!==landedSpaceIndex);if(other===undefined)return;
 fieldTeleportModal.classList.remove("hidden");
 await new Promise(resolve=>{
  const finish=()=>{fieldTeleportModal.classList.add("hidden");$("teleportOtherField").removeEventListener("click",teleport);$("stayOnField").removeEventListener("click",finish);resolve();};
  const teleport=()=>{gameState.pawnPositions[playerIndex]=boardState.tileOrder.indexOf(other);renderPawns();collectFieldBank(playerIndex);finish();};
  $("teleportOtherField").addEventListener("click",teleport,{once:true});$("stayOnField").addEventListener("click",finish,{once:true});
 });
}
async function showChanceCard(playerIndex){
 const card=drawChanceCard();
 const apprenticeProfession={
  realEstateApprentice:"Gayrimenkul Kralı",
  logisticsApprentice:"Lojistik Kralı",
  financeApprentice:"Finans Baronu",
  energyApprentice:"Enerji Baronu",
  farmApprentice:"Tarım Ağası"
 };
 if(apprenticeProfession[card.special]===gameState.pawnProfessions[playerIndex]||(card.special==="electricBaron"&&gameState.pawnProfessions[playerIndex]==="Enerji Baronu")){
  $("chanceCardTitle").textContent=card.title;
  $("chanceCardDescription").textContent="Bu mesleğe zaten sahip olduğunuz için kendi mesleğinizin çırağı olamazsınız. Şans kartından yararlanamadınız.";
  $("chanceCardArt").classList.remove("charity-apprentice-card-art","energy-apprentice-card-art","farm-apprentice-card-art");
  $("chanceCardArt").innerHTML='<div class="public-fund-symbol">🚫</div>';
  $("chanceCardChoices").innerHTML="";
  $("closeChanceCard").textContent="KAPAT";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{$("closeChanceCard").onclick=()=>{chanceCardModal.classList.add("hidden");gameState.chanceDeck.push(card);$("chanceCardArt").innerHTML="";$("closeChanceCard").textContent="KAPAT";updatePlayerPanels();resolve();};});
 }
 if(card.special==="electricBaron"&&(!professionRules.canOffer(gameState,playerIndex,"Enerji Baronu")||professionRules.hasBeenOffered(gameState,playerIndex,"Enerji Baronu"))){
   $("chanceCardTitle").textContent="ENERJİ BARONU TEKLİFİ";
   $("chanceCardDescription").textContent="Bu meslek şu anda başka bir oyuncuda veya senin için bu oyun boyunca kapalı.";
   $("chanceCardArt").innerHTML='<div class="public-fund-symbol">🚫</div>';$("chanceCardChoices").innerHTML="";$("closeChanceCard").textContent="KAPAT";chanceCardModal.classList.remove("hidden");
   return new Promise(resolve=>{$("closeChanceCard").onclick=()=>{chanceCardModal.classList.add("hidden");if(!professionRules.isClosed(gameState,"Enerji Baronu"))gameState.chanceDeck.push(card);$("chanceCardArt").innerHTML="";resolve();};});
  }
  if(card.special==="electricBaron"){
  professionRules.markOffered(gameState,playerIndex,"Enerji Baronu");
  $("chanceCardTitle").textContent="ELEKTRİK BARONU";
  $("chanceCardDescription").textContent="Enerji Baronu mesleğini edinirsiniz. Elektrik Santrali ve Su Deposu tapularından kira alırken, ödeme yapan oyuncunun her tapusu 2 puan, her ev/seviye 1 puan olarak atılan zar toplamına eklenir. Başlangıçtan her geçişinizde 4.000 ₺ alırsınız. Meslek yalnızca bir oyuncuya verilir.";
  $("chanceCardArt").classList.add("charity-apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Enerji Baronu mesleği");
  $("chanceCardArt").innerHTML='<svg viewBox="0 0 640 330" role="img" aria-hidden="true"><defs><linearGradient id="electricSky" x2="0" y2="1"><stop stop-color="#17374b"/><stop offset="1" stop-color="#10171d"/></linearGradient><linearGradient id="electricGold" x2="0" y2="1"><stop stop-color="#fff0a6"/><stop offset="1" stop-color="#b18a32"/></linearGradient></defs><rect width="640" height="330" fill="url(#electricSky)"/><circle cx="320" cy="150" r="125" fill="#e7c45e" opacity=".12"/><path d="M355 45 245 175H320L280 285 410 145H335Z" fill="url(#electricGold)" stroke="#fff0b1" stroke-width="7" stroke-linejoin="round"/><text x="320" y="315" fill="#f6dda0" font-size="20" text-anchor="middle" letter-spacing="4">ELEKTRİK BARONU</text></svg>';
  const choices=$("chanceCardChoices");choices.innerHTML="";
  const accept=document.createElement("button");accept.type="button";accept.className="charity-accept";accept.textContent="MESLEĞİ KABUL ET";
  const reject=document.createElement("button");reject.type="button";reject.className="charity-reject";reject.textContent="REDDET";
  choices.append(accept,reject);$("closeChanceCard").style.display="none";chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const finish=accepted=>{
    if(accepted){
     if(!gameState.electricBaronClaimed&&setPlayerProfession(playerIndex,"Enerji Baronu")){
      gameState.electricBaronClaimed=true;gameState.chanceDeck=gameState.chanceDeck.filter(item=>item.special!=="electricBaron");
      $("rollResult").textContent=pawnNames[playerIndex]+" artık Enerji Baronu! Başlangıç geçişi 4.000 ₺, enerji kira zarına tapu ve ev puanları eklenir.";
     }else{if(!professionRules.isClosed(gameState,"Enerji Baronu"))gameState.chanceDeck.push(card);$("rollResult").textContent="Enerji Baronu mesleği başka oyuncuya verildiği için edinilemedi.";}
    }else{const closed=professionRules.reject(gameState,playerIndex,"Enerji Baronu");if(closed){gameState.electricBaronClaimed=true;gameState.chanceDeck=gameState.chanceDeck.filter(item=>item.special!=="electricBaron");}else gameState.chanceDeck.push(card);$("rollResult").textContent=closed?"Bütün oyuncular Enerji Baronu mesleğini reddetti. Meslek bu oyun için kapandı.":pawnNames[playerIndex]+" Enerji Baronu teklifini reddetti.";}
    chanceCardModal.classList.add("hidden");$("chanceCardArt").classList.remove("charity-apprentice-card-art");$("chanceCardArt").innerHTML="";$("chanceCardChoices").innerHTML="";$("closeChanceCard").style.display="";$("closeChanceCard").textContent="KAPAT";updatePlayerPanels();resolve();
   };
   accept.addEventListener("click",()=>finish(true),{once:true});reject.addEventListener("click",()=>finish(false),{once:true});
  });
 }
 if(card.special==="charityApprentice"&&(!professionRules.canOffer(gameState,playerIndex,"Verilmiş Sadakası Olan")||professionRules.hasBeenOffered(gameState,playerIndex,"Verilmiş Sadakası Olan"))){
   $("chanceCardTitle").textContent="VERİLMİŞ SADAKASI OLAN TEKLİFİ";
   $("chanceCardDescription").textContent="Bu mesleği daha önce reddettiğin veya mesleğin bu oyun için kapandığı için teklif sana yeniden sunulmayacak.";
   $("chanceCardArt").innerHTML='<div class="public-fund-symbol">🚫</div>';$("chanceCardChoices").innerHTML="";$("closeChanceCard").textContent="KAPAT";chanceCardModal.classList.remove("hidden");
   return new Promise(resolve=>{$("closeChanceCard").onclick=()=>{chanceCardModal.classList.add("hidden");if(!professionRules.isClosed(gameState,"Verilmiş Sadakası Olan"))gameState.chanceDeck.push(card);$("chanceCardArt").innerHTML="";resolve();};});
  }
  if(card.special==="charityApprentice"){
  professionRules.markOffered(gameState,playerIndex,"Verilmiş Sadakası Olan");
  $("chanceCardTitle").textContent="VERİLMİŞ SADAKASI OLAN";
  $("chanceCardDescription").textContent="Verilmiş Sadakası Olan mesleğini edindiniz. Bir kereliğine mahsus KURTAR butonuna bastığınızda o ana kadar birikmiş tüm taksitli ödemelerinizi ve sonraki taksitlerinizi banka karşılar. Kendi bakiyenizden ödeme yapmaz, mallarınızı ipotek etmezsiniz. Ayrıca banka hesabınıza 2.000 ₺ yatırır.";
  $("chanceCardArt").classList.add("charity-apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Verilmiş Sadakası Olan mesleği, koruyucu can simidi ve altın ışıklar");
  $("chanceCardArt").innerHTML='<svg viewBox="0 0 640 330" role="img" aria-hidden="true"><defs><linearGradient id="charitySky" x2="0" y2="1"><stop stop-color="#183b43"/><stop offset="1" stop-color="#10171d"/></linearGradient><linearGradient id="charityGold" x2="0" y2="1"><stop stop-color="#fff0b1"/><stop offset="1" stop-color="#b98232"/></linearGradient></defs><rect width="640" height="330" fill="url(#charitySky)"/><circle cx="320" cy="150" r="130" fill="#d9b66e" opacity=".08"/><circle cx="320" cy="155" r="94" fill="none" stroke="url(#charityGold)" stroke-width="24"/><circle cx="320" cy="155" r="62" fill="#1d4248" stroke="#fff0b1" stroke-width="5"/><path d="M320 105v100M270 155h100" stroke="url(#charityGold)" stroke-width="23" stroke-linecap="round"/><path d="M320 35 338 70 378 54 365 94 405 110 365 130M320 275 302 240 262 256 275 216 235 200 275 180" fill="none" stroke="#f1d28b" stroke-width="7" stroke-linecap="round"/><text x="320" y="28" fill="#f6dda0" font-size="18" font-family="Georgia,serif" text-anchor="middle" letter-spacing="4">VERİLMİŞ SADAKASI OLAN</text><path d="M55 295H585" stroke="url(#charityGold)" stroke-width="5"/></svg>';
  const choices=$("chanceCardChoices");choices.innerHTML="";
  const accept=document.createElement("button");accept.type="button";accept.className="charity-accept";accept.textContent="MESLEĞİ KABUL ET";
  const reject=document.createElement("button");reject.type="button";reject.className="charity-reject";reject.textContent="REDDET";
  choices.append(accept,reject);
  $("closeChanceCard").style.display="none";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const finish=accepted=>{
    if(accepted){
     if(setPlayerProfession(playerIndex,"Verilmiş Sadakası Olan")){
      gameState.charityProfessionClaimed=true;
      gameState.charityRescueUsed[playerIndex]=false;
      gameState.chanceDeck=gameState.chanceDeck.filter(item=>item.special!=="charityApprentice");
      $("rollResult").textContent=pawnNames[playerIndex]+" Verilmiş Sadakası Olan mesleğini kabul etti. KURTAR hakkı hazır.";
     }else{
      gameState.chanceDeck.push(card);
      $("rollResult").textContent="Meslek şu anda başka bir oyuncuda olduğu için teklif uygulanamadı.";
     }
    }else{
     gameState.chanceDeck.push(card);
     $("rollResult").textContent=pawnNames[playerIndex]+" Verilmiş Sadakası Olan mesleğini reddetti. Kart Şans destesine geri döndü.";
    }
    chanceCardModal.classList.add("hidden");
    $("chanceCardArt").classList.remove("charity-apprentice-card-art");
    $("chanceCardArt").innerHTML="";
    $("chanceCardChoices").innerHTML="";
    $("closeChanceCard").style.display="";
    $("closeChanceCard").textContent="KAPAT";
    updatePlayerPanels();
    resolve();
   };
   accept.addEventListener("click",()=>finish(true),{once:true});
   reject.addEventListener("click",()=>finish(false),{once:true});
  });
 }

 let description="";
 if(card.special==="farmApprentice"){
  $("chanceCardTitle").textContent="TARIM AĞASININ ÇIRAĞI";
  $("chanceCardDescription").textContent="Tarım Ağası'nın Çırağı seçildiniz! İsterseniz herhangi bir TARLA kutusuna ışınlanabilirsiniz. Bir sonraki Başlangıç geçişinizde 2.000 ₺ yerine 3.000 ₺ kazanacaksınız. Işınlanmak zorunlu değildir.";
  $("chanceCardArt").classList.add("farm-apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Tarım Ağasının çırağı, altın buğday tarlası ve çiftlik görseli");
  $("chanceCardArt").innerHTML='<svg viewBox="0 0 640 330" role="img" aria-hidden="true"><defs><linearGradient id="farmSky" x2="0" y2="1"><stop stop-color="#34452b"/><stop offset="1" stop-color="#121b18"/></linearGradient><linearGradient id="farmGold" x2="0" y2="1"><stop stop-color="#fff0a6"/><stop offset="1" stop-color="#b18a32"/></linearGradient></defs><rect width="640" height="330" fill="url(#farmSky)"/><circle cx="510" cy="65" r="48" fill="#f6d994" opacity=".2"/><path d="M0 210 120 170 220 205 340 145 460 205 560 155 640 190V330H0Z" fill="#253d27"/><path d="M0 250Q160 190 320 250T640 230V330H0Z" fill="#425b2d"/><g stroke="url(#farmGold)" stroke-width="9" stroke-linecap="round" fill="none"><path d="M80 315Q130 245 115 175M140 315Q185 250 175 165M205 315Q245 240 230 170M280 315Q320 245 305 160M355 315Q390 240 380 165M430 315Q465 245 450 170M505 315Q540 240 525 165"/></g><g fill="#f6dda0"><path d="M110 180l-35-20 30 45zM115 170l35-25-25 48zM170 170l-35-20 30 45zM175 160l35-25-25 48zM230 175l-35-20 30 45zM305 165l-35-20 30 45zM380 170l-35-20 30 45zM450 175l-35-20 30 45zM525 170l-35-20 30 45z"/></g><path d="M70 292H570" stroke="url(#farmGold)" stroke-width="5"/><text x="320" y="34" fill="#f6dda0" font-size="18" font-family="Georgia,serif" text-anchor="middle" letter-spacing="4">TARIM AĞASININ ÇIRAĞI</text></svg>';
  $("chanceCardChoices").innerHTML="";
  $("closeChanceCard").textContent="KAPAT";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const close=()=>{
    gameState.chanceDeck.push(card);
    gameState.farmApprenticeBonus[playerIndex]=true;
    chanceCardModal.classList.add("hidden");
    $("chanceCardArt").classList.remove("farm-apprentice-card-art");
    $("chanceCardArt").innerHTML="";
    $("chanceCardChoices").innerHTML="";
    $("closeChanceCard").removeEventListener("click",close);
    showFarmApprenticeDestination(playerIndex).then(resolve);
   };
   $("closeChanceCard").addEventListener("click",close,{once:true});
  });
 }
 if(card.special==="energyApprentice"){
  let returnedToDeck=false,paidTotal=0;const paymentResults=[];
  $("chanceCardTitle").textContent="ENERJİ BARONUNUN ÇIRAĞI";
  $("chanceCardDescription").textContent="Enerji Baronunun Çırağı seçildiniz! Kartı çeken oyuncunun arsaları ve evleri hesaba katılmaz. Diğer her oyuncu için yalnızca kendi sahip olduğu arsalar 2 puan, evler 1 puan sayılır. Her oyuncu kendi puan toplamının 50 katını kartı çeken oyuncuya öder. Kart kullanıldıktan sonra Şans destesine geri döner.";
  $("chanceCardArt").classList.add("energy-apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Enerji Baronunun çırağı, elektrik santrali ve altın enerji şimşekleri");
  $("chanceCardArt").innerHTML=[
   '<svg viewBox="0 0 640 330" role="img" aria-hidden="true">',
   '<defs><linearGradient id="enSky" x2="0" y2="1"><stop stop-color="#183b48"/><stop offset="1" stop-color="#101820"/></linearGradient><linearGradient id="enGold" x2="0" y2="1"><stop stop-color="#fff2a8"/><stop offset="1" stop-color="#bb8028"/></linearGradient></defs>',
   '<rect width="640" height="330" fill="url(#enSky)"/><circle cx="500" cy="65" r="55" fill="#f6d994" opacity=".16"/>',
   '<path d="M0 260 105 215 205 245 320 170 430 240 535 185 640 230V330H0Z" fill="#172c34"/>',
   '<g transform="translate(100 85)"><path d="M0 185V65L70 20 140 65V185Z" fill="#304a50" stroke="url(#enGold)" stroke-width="6"/><path d="M30 90h80M30 125h80M30 160h80" stroke="#d9c08a" stroke-width="7"/><path d="M155 185V35h95v150Z" fill="#233c45" stroke="url(#enGold)" stroke-width="6"/><path d="M175 65h55M175 100h55M175 135h55" stroke="#d9c08a" stroke-width="7"/></g>',
   '<path d="M420 55 350 175h65l-35 105 125-155h-72l42-70Z" fill="url(#enGold)" stroke="#fff1b5" stroke-width="7" stroke-linejoin="round"/>',
   '<path d="M45 295H595" stroke="url(#enGold)" stroke-width="5"/><text x="320" y="30" fill="#f6dda0" font-size="18" font-family="Georgia,serif" text-anchor="middle" letter-spacing="4">ENERJİ BARONUNUN ÇIRAĞI</text></svg>'
  ].join("");
  $("chanceCardChoices").innerHTML="";
  $("closeChanceCard").textContent="ÖDEMELERİ AL";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const close=async()=>{
    if(!returnedToDeck){
     for(const opponent of gameState.playerAlive.map((alive,index)=>alive?index:-1).filter(index=>index>=0)){
      if(opponent===playerIndex)continue;
      let points=0;
      Object.keys(gameState.propertyOwnership).forEach(key=>{
       const deed=gameState.propertyOwnership[key],space=spaces[Number(key)];
       if(!deed||!space||!space[3])return;
       if(deed.owner===opponent||deed.coOwner===opponent)points+=2;
       if(deed.owner===opponent)points+=(deed.houses||0);
      });
      const amount=points*50;
      const split=BarutpolyEconomy.professionPaymentSplit(gameState.pawnProfessions[opponent],amount);
      const immediate=split?split[0]:amount;
      const collected=await collectMandatoryAmount(opponent,amount,[playerIndex],null,"Enerji Baronunun Çırağı");
      if(collected)paidTotal+=immediate;
      paymentResults.push(pawnNames[opponent]+": "+(collected?immediate.toLocaleString("tr-TR")+" ₺ ödedi"+(split&&split[1]?" ("+split[1].toLocaleString("tr-TR")+" ₺ sonraki Başlangıçta)":""):"ödeyemedi"));
     }
     gameState.chanceDeck.push(card);returnedToDeck=true;
     updatePlayerPanels();
     $("chanceCardDescription").textContent="Enerji Baronunun Çırağı etkisi tamamlandı. "+paymentResults.join(" • ")+". Toplam tahsilat: "+paidTotal.toLocaleString("tr-TR")+" ₺. Tahsil edilemeyen tutarlar için iflas işlemi uygulandı. Kart Şans destesine geri döndü.";
    }
    $("chanceCardArt").classList.remove("energy-apprentice-card-art");
    $("chanceCardArt").innerHTML="";
    $("chanceCardChoices").innerHTML="";
    $("closeChanceCard").textContent="KAPAT";
    $("closeChanceCard").removeEventListener("click",close);
    chanceCardModal.classList.add("hidden");
    resolve();
   };
   $("closeChanceCard").addEventListener("click",close,{once:true});
  });
 }
 if(card.special==="financeApprentice"){
  let returnedToDeck=false;
  $("chanceCardTitle").textContent="FİNANS BARONUNUN ÇIRAĞI";
  $("chanceCardDescription").textContent="Tebrikler! Finans Baronunun yanında çırak olarak işe kabul edildin! Yapacağın bir sonraki para işlemi iki eşit taksite bölünecek. İlk yarısını hemen, ikinci yarısını başlangıç çizgisini bir sonraki geçişinde ödeyeceksin. Mülk alımı, kira, vergi, ceza ve diğer ödemeler dahildir. Tek kullanımlıktır.";
  $("chanceCardArt").classList.add("finance-apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Finans Baronunun çırağı, altın para ve finans belgeleri görseli");
  $("chanceCardArt").innerHTML=[
   '<svg viewBox="0 0 640 330" role="img" aria-hidden="true">',
   '<defs><linearGradient id="finSky" x2="0" y2="1"><stop stop-color="#243b4b"/><stop offset="1" stop-color="#121a24"/></linearGradient><linearGradient id="finGold" x2="0" y2="1"><stop stop-color="#fff0b3"/><stop offset="1" stop-color="#b17b2d"/></linearGradient></defs>',
   '<rect width="640" height="330" fill="url(#finSky)"/><circle cx="510" cy="70" r="48" fill="#f7d994" opacity=".16"/>',
   '<path d="M0 270 110 220 220 250 330 185 450 245 550 190 640 235V330H0Z" fill="#172a32"/>',
   '<g transform="translate(90 80)"><rect x="0" y="20" width="280" height="180" rx="12" fill="#e5d4ad" stroke="url(#finGold)" stroke-width="7"/><path d="M35 65h205M35 105h205M35 145h130" stroke="#7b6848" stroke-width="9" stroke-linecap="round"/><path d="M195 145h45" stroke="#7b6848" stroke-width="9" stroke-linecap="round"/></g>',
   '<g transform="translate(420 160)"><circle r="92" fill="url(#finGold)" stroke="#fff0c4" stroke-width="7"/><circle r="70" fill="none" stroke="#8f6229" stroke-width="5"/><text y="27" text-anchor="middle" font-size="92" font-family="Georgia,serif" font-weight="bold" fill="#76501f">₺</text></g>',
   '<path d="M55 292H585" stroke="url(#finGold)" stroke-width="5"/><text x="320" y="34" fill="#f6dda0" font-size="18" font-family="Georgia,serif" text-anchor="middle" letter-spacing="4">FİNANS BARONUNUN ÇIRAĞI</text></svg>'
  ].join("");
  $("chanceCardChoices").innerHTML="";
  $("closeChanceCard").textContent="KAPAT";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const close=()=>{
    if(!returnedToDeck){gameState.chanceDeck.push(card);returnedToDeck=true;}
    gameState.financeApprenticeActive[playerIndex]=true;
    $("chanceCardDescription").textContent="Kartın etkisi aktif! Yapacağın ilk para ödemesi iki eşit taksite bölünecek.";
    $("chanceCardArt").classList.remove("finance-apprentice-card-art");
    $("chanceCardArt").innerHTML="";
    $("chanceCardChoices").innerHTML="";
    chanceCardModal.classList.add("hidden");
    $("closeChanceCard").textContent="KAPAT";
    $("closeChanceCard").removeEventListener("click",close);
    resolve();
   };
   $("closeChanceCard").addEventListener("click",close,{once:true});
  });
 }
 if(card.special==="logisticsApprentice"){
  let returnedToDeck=false;
  const eligible=Object.keys(gameState.propertyOwnership).map(Number).filter(i=>{
   const own=gameState.propertyOwnership[i],space=spaces[i];
   return own&&own.owner===playerIndex&&!own.mortgaged&&space&&transportNames.includes(space[0]);
  });
  $("chanceCardTitle").textContent="LOJİSTİK KRALININ ÇIRAĞI";
  $("chanceCardDescription").textContent="Tebrikler! Lojistik Kralı'nın yanında çırak olarak işe kabul edildin! Sahip olduğun ulaşım noktalarından birini seç. O ulaşım noktasının bir sonraki kira gelirini iki katına çıkar. Tek kullanımlıktır.";
  $("chanceCardArt").classList.add("logistics-apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Lojistik Kralı'nın çırağı, altın renkli nakliye kamyonu ve ulaşım ağı görseli");
  $("chanceCardArt").innerHTML=[
   '<svg viewBox="0 0 640 330" role="img" aria-hidden="true">',
   '<defs><linearGradient id="logSky" x2="0" y2="1"><stop stop-color="#17384a"/><stop offset="1" stop-color="#101820"/></linearGradient><linearGradient id="logGold" x2="0" y2="1"><stop stop-color="#ffe7a0"/><stop offset="1" stop-color="#a86e25"/></linearGradient></defs>',
   '<rect width="640" height="330" fill="url(#logSky)"/><circle cx="510" cy="62" r="45" fill="#f6d994" opacity=".18"/>',
   '<path d="M0 245 110 190 210 235 325 155 430 225 535 165 640 220V330H0Z" fill="#172b35"/>',
   '<path d="M0 280H640" stroke="#d7ad5e" stroke-width="5" stroke-dasharray="18 12"/>',
   '<g transform="translate(100 105)"><rect x="0" y="35" width="270" height="115" rx="10" fill="url(#logGold)" stroke="#ffe9b5" stroke-width="5"/><path d="M270 70h92l70 62v18H270Z" fill="#6d9cad" stroke="#ffe9b5" stroke-width="5"/><path d="M292 84h58l49 43h-107Z" fill="#c6e4ed"/><path d="M24 62h218v65H24Z" fill="#77502b" opacity=".55"/><path d="M48 76h54v38H48zm70 0h54v38h-54zm70 0h38v38h-38z" fill="#f8e4b7" opacity=".8"/><circle cx="82" cy="158" r="28" fill="#101820" stroke="#e8d29b" stroke-width="8"/><circle cx="345" cy="158" r="28" fill="#101820" stroke="#e8d29b" stroke-width="8"/></g>',
   '<g fill="#d9b66e" stroke="#fff0c4" stroke-width="3"><path d="M450 220V125h45v95Z"/><path d="M440 125 472 90l33 35Z"/><path d="M520 220V145h45v75Z"/><path d="M510 145 542 110l33 35Z"/></g>',
   '<path d="M70 290H570" stroke="url(#logGold)" stroke-width="5"/><text x="320" y="34" fill="#f6dda0" font-size="18" font-family="Georgia,serif" text-anchor="middle" letter-spacing="4">LOJİSTİK KRALININ ÇIRAĞI</text></svg>'
  ].join("");
  const choices=$("chanceCardChoices");choices.innerHTML="";
  if(!eligible.length){
   $("chanceCardDescription").textContent+=" Uygun bir ulaşım noktan olmadığı için kart Şans destesine geri döndü.";
   gameState.chanceDeck.push(card);returnedToDeck=true;
  }else{
   const label=document.createElement("div");label.className="chance-choice-label";label.textContent="Bir sonraki kirası iki katına çıkacak ulaşım noktasını seç:";choices.appendChild(label);
   eligible.forEach(i=>{
    const own=gameState.propertyOwnership[i],button=document.createElement("button");button.type="button";button.className="chance-property-choice";
    button.textContent=spaces[i][0]+(own.nextRentDouble?" • Zaten seçili":" • Sonraki kira ×2");
    button.disabled=!!own.nextRentDouble;
    button.addEventListener("click",()=>{
     const selected=gameState.propertyOwnership[i];
     if(!selected||selected.owner!==playerIndex||selected.mortgaged||selected.nextRentDouble)return;
     selected.nextRentDouble=true;
     gameState.chanceDeck.push(card);returnedToDeck=true;
     $("chanceCardDescription").textContent=spaces[i][0]+" seçildi. Bu ulaşım noktasının bir sonraki kira geliri iki katına çıkacak. Kart kullanıldı ve Şans destesine geri döndü.";
     choices.innerHTML="";
     updatePlayerPanels();
     $("closeChanceCard").focus();
    });
    choices.appendChild(button);
   });
  }
  $("closeChanceCard").textContent="KAPAT";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const close=()=>{if(!returnedToDeck){gameState.chanceDeck.push(card);returnedToDeck=true;}chanceCardModal.classList.add("hidden");$("chanceCardArt").classList.remove("logistics-apprentice-card-art");$("chanceCardArt").innerHTML="";$("chanceCardChoices").innerHTML="";$("closeChanceCard").textContent="KAPAT";$("closeChanceCard").removeEventListener("click",close);resolve();};
   $("closeChanceCard").addEventListener("click",close,{once:true});
  });
 }
 if(card.special==="realEstateApprentice"){
  let returnedToDeck=false;
  const eligible=Object.keys(gameState.propertyOwnership).map(Number).filter(i=>{
   const own=gameState.propertyOwnership[i],space=spaces[i];
   return own&&own.owner===playerIndex&&(own.coOwner===undefined||own.coOwner===null)&&!own.mortgaged&&space&&space[3]&&(own.houses||0)<4;
  });
  $("chanceCardTitle").textContent="GAYRİMENKUL ÇIRAĞI";
  $("chanceCardDescription").textContent="Tebrikler! Gayrimenkul Kralı'nın yanında çırak olarak işe kabul edildin! Sahip olduğun arsaların arasından birini seç ve üzerine ücretsiz bir ev inşa et. Renk grubunun tamamına sahip olman gerekmez. Tek kullanımlıktır.";
  $("chanceCardArt").classList.add("apprentice-card-art");
  $("chanceCardArt").setAttribute("aria-label","Gayrimenkul Kralı'nın yanında çalışan çırak, şehir ve ev görseli");
  $("chanceCardArt").innerHTML=[
   '<svg viewBox="0 0 640 330" role="img" aria-hidden="true">',
   '<defs><linearGradient id="apSky" x2="0" y2="1"><stop stop-color="#263e48"/><stop offset="1" stop-color="#111c25"/></linearGradient><linearGradient id="apGold" x2="0" y2="1"><stop stop-color="#ffe8a8"/><stop offset="1" stop-color="#a87932"/></linearGradient></defs>',
   '<rect width="640" height="330" fill="url(#apSky)"/><circle cx="510" cy="66" r="42" fill="#f4d995" opacity=".2"/>',
   '<path d="M0 270 85 200 155 245 245 155 330 230 420 145 520 230 590 180 640 220V330H0Z" fill="#172b2d"/>',
   '<g fill="#344d48" stroke="#cda75d" stroke-width="4"><path d="M60 275V145l65-48 65 48v130Z"/><path d="M185 275V115l80-58 80 58v160Z"/><path d="M355 275V155l65-45 65 45v120Z"/></g>',
   '<g fill="#f5d995"><path d="M82 174h18v28H82zm43 0h18v28h-18zm43 0h18v28h-18zM220 145h22v32h-22zm48 0h22v32h-22zm-48 62h22v32h-22zm48 0h22v32h-22zM385 180h18v27h-18zm42 0h18v27h-18z"/></g>',
   '<g transform="translate(455 120)"><path d="M0 75 75 12l75 63v100H0Z" fill="#b88742" stroke="#f6dda0" stroke-width="5"/><path d="M-12 78 75 0l87 78" fill="none" stroke="#ffe8ae" stroke-width="13"/><rect x="58" y="105" width="35" height="70" rx="15" fill="#30251a"/><path d="M24 95h28v28H24zm75 0h28v28H99z" fill="#f6dfa5"/></g>',
   '<g transform="translate(285 190)"><circle cx="0" cy="-35" r="25" fill="#d5a06f"/><path d="M-27-39q27-38 54 0v-18q-27-30-54 0Z" fill="#35251e"/><path d="M-42 75q2-76 42-76t42 76Z" fill="#b77b36" stroke="#f1d18b" stroke-width="4"/><path d="M-22 5h44l-22 35Z" fill="#f3d89b"/><path d="M-16 75v-31h32v31" fill="#17242b"/></g>',
   '<path d="M30 300H610" stroke="url(#apGold)" stroke-width="5"/><text x="320" y="28" fill="#f6dda0" font-size="17" font-family="Georgia,serif" text-anchor="middle" letter-spacing="5">GAYRİMENKUL ÇIRAĞI</text></svg>'
  ].join("");
  const choices=$("chanceCardChoices");choices.innerHTML="";
  if(!eligible.length){
   $("chanceCardDescription").textContent+=" Uygun bir arsan olmadığı için kart Şans destesine geri döndü.";
   gameState.chanceDeck.push(card);returnedToDeck=true;
  }else{
   const label=document.createElement("div");label.className="chance-choice-label";label.textContent="Ücretsiz ev koyacağın arsayı seç:";choices.appendChild(label);
   eligible.forEach(i=>{
    const own=gameState.propertyOwnership[i],button=document.createElement("button");button.type="button";button.className="chance-property-choice";
    button.textContent=spaces[i][0]+" • "+(own.houses||0)+" ev";
    button.addEventListener("click",()=>{
     if(!gameState.propertyOwnership[i]||gameState.propertyOwnership[i].owner!==playerIndex||gameState.propertyOwnership[i].mortgaged||(gameState.propertyOwnership[i].houses||0)>=4)return;
     gameState.propertyOwnership[i].houses=(gameState.propertyOwnership[i].houses||0)+1;
     deedCurrentPrice(i,gameState.propertyOwnership[i]);refreshBoardDevelopment();updatePlayerPanels();
     gameState.chanceDeck.push(card);returnedToDeck=true;
     $("chanceCardDescription").textContent="Tebrikler! "+spaces[i][0]+" arsana ücretsiz 1 ev inşa edildi. Kart kullanıldı ve Şans destesine geri döndü.";
     choices.innerHTML="";
     $("closeChanceCard").focus();
    });
    choices.appendChild(button);
   });
  }
  updatePlayerPanels();
  $("closeChanceCard").textContent="KAPAT";
  chanceCardModal.classList.remove("hidden");
  return new Promise(resolve=>{
   const close=()=>{if(!returnedToDeck){gameState.chanceDeck.push(card);returnedToDeck=true;}chanceCardModal.classList.add("hidden");$("chanceCardArt").classList.remove("apprentice-card-art");$("chanceCardArt").innerHTML="";$("chanceCardChoices").innerHTML="";$("closeChanceCard").textContent="KAPAT";$("closeChanceCard").removeEventListener("click",close);resolve();};
   $("closeChanceCard").addEventListener("click",close,{once:true});
  });
 }
 $("chanceCardArt").classList.remove("apprentice-card-art");
 $("chanceCardArt").innerHTML="";
 $("chanceCardChoices").innerHTML="";
 $("closeChanceCard").textContent="KAPAT";
 if(card.birthday){
  const others=gameState.playerAlive.map((alive,index)=>alive&&index!==playerIndex?index:-1).filter(index=>index>=0);
  for(const index of others)await collectMandatoryAmount(index,200,[playerIndex],null,"Doğum günü ödemesi");
  description=others.length
   ? "Doğum günü hediyesi olarak diğer "+others.length+" oyuncudan toplam "+(others.length*200).toLocaleString("tr-TR")+" ₺ tahsil edildi."
   : "Oyunda senden başka aktif oyuncu kalmadığı için ödeme yapılmadı.";
 }else if(card.loss){
  if(gameState.pawnProfessions[playerIndex]==="Tarım Ağası"){
   description="Tarım Ağası olduğunuz için bu ödemeden muafsınız. Herhangi bir ücret ödemeyeceksiniz.";
   $("chanceCardTitle").textContent="VERGİ MUAFİYETİ";
   $("chanceCardDescription").textContent="Tarım Ağası olduğunuz için bu Şans kartı ödemesinden muafsınız. Ödeme yapmanız gerekmiyor.";
   $("chanceCardArt").classList.add("field-king-art");
   $("chanceCardArt").innerHTML="<span>🌾</span>";
   $("chanceCardChoices").innerHTML="";
   $("closeChanceCard").textContent="KAPAT";
   chanceCardModal.classList.remove("hidden");
   return new Promise(resolve=>{const close=()=>{gameState.chanceDeck.push(card);chanceCardModal.classList.add("hidden");$("chanceCardArt").classList.remove("field-king-art");$("chanceCardArt").innerHTML="";$("closeChanceCard").removeEventListener("click",close);resolve();};$("closeChanceCard").addEventListener("click",close,{once:true});});
  }else{
   const wasFinance=gameState.financeApprenticeActive[playerIndex]&&card.amount>0;
   const [firstInstallment,secondInstallment]=BarutpolyEconomy.splitPayment(card.amount);
   const paymentInfo=wasFinance
    ?"Ödenecek toplam tutar: "+card.amount.toLocaleString("tr-TR")+" ₺. Finans Çırağı nedeniyle "+firstInstallment.toLocaleString("tr-TR")+" ₺ şimdi, "+secondInstallment.toLocaleString("tr-TR")+" ₺ sonraki Başlangıç geçişinde ödenecek."
    :"Ödenecek tutar: "+card.amount.toLocaleString("tr-TR")+" ₺. Ödeme yapılacak.";
   const paid=await payPublicFundTax(playerIndex,card.amount,"Şans kartı ödemesi");
   description=paymentInfo+" "+(paid?(wasFinance?"Ödeme taksitlendirildi veya zorunlu tahsilatla tamamlandı.":"Ödeme tamamlandı."):"Ödeme tamamlanamadı; oyuncu diskalifiye edildi.");
  }
 }else{
  addPlayerIncome(playerIndex,card.amount);
  description=card.amount.toLocaleString("tr-TR")+" ₺ kasadan hesabına aktarıldı.";
 }
 updatePlayerPanels();
 $("chanceCardTitle").textContent=card.title;
 $("chanceCardDescription").textContent=description;
 chanceCardModal.classList.remove("hidden");
 return new Promise(resolve=>{
  const close=()=>{gameState.chanceDeck.push(card);chanceCardModal.classList.add("hidden");$("closeChanceCard").removeEventListener("click",close);resolve();};
  $("closeChanceCard").addEventListener("click",close,{once:true});
 });
}


const publicFundCards=BarutpolyCards.publicFundCards;


function drawPublicFund(){if(!gameState.publicFundDeck.length){gameState.publicFundDeck=publicFundCards.slice();for(let i=gameState.publicFundDeck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[gameState.publicFundDeck[i],gameState.publicFundDeck[j]]=[gameState.publicFundDeck[j],gameState.publicFundDeck[i]];}}return gameState.publicFundDeck.shift();}
async function payPublicFundTax(player,amount,label,forceFieldBank=false){
 if(amount<=0||gameState.pawnProfessions[player]==="Tarım Ağası")return true;
 if(gameState.pawnProfessions[player]==="Finans Baronu"&&!gameState.financeApprenticeActive[player]&&amount>0){
  const [first,second]=BarutpolyEconomy.professionPaymentSplit("Finans Baronu",amount);
  const collected=await collectMandatoryAmount(player,first,null,null,(label||"Kamu Fonu ödemesi")+" ilk yarısı",{skipProfessionSplit:true});
  if(!collected)return false;
  if(first>0)addFieldTax(first);
  if(second>0)gameState.installmentDebts[player].push({recipient:null,spaceIndex:null,fieldBank:true,propertyName:label||"Kamu Fonu ödemesi",dueStartPass:gameState.startPassCounts[player]+1,remaining:[second]});
  updatePlayerPanels();
  $("rollResult").textContent="Finans Baronu avantajı: "+first.toLocaleString("tr-TR")+" ₺ şimdi, "+second.toLocaleString("tr-TR")+" ₺ sonraki Başlangıç geçişinde ödenecek.";
  return true;
 }
 if(!forceFieldBank&&gameState.financeApprenticeActive[player]){
  if(applyFinanceApprenticePayment(player,amount))return true;
  const [first,second]=BarutpolyEconomy.splitPayment(amount);gameState.financeApprenticeActive[player]=false;
  const collected=await collectMandatoryAmount(player,first,null,null,label||"Kamu Fonu ödemesi",{skipProfessionSplit:true});
  if(!collected)return false;
  if(second>0)gameState.installmentDebts[player].push({recipient:null,spaceIndex:null,propertyName:label||"Kamu Fonu ödemesi",remaining:[second]});
  return true;
 }
 let paid=Math.min(Math.max(0,gameState.pawnBalances[player]),amount);
 if(paid){gameState.pawnBalances[player]-=paid;addFieldTax(paid);}
 let remaining=amount-paid;
 if(remaining>0){
  const debt={recipient:null,propertyName:label||"Kamu Fonu ödemesi",remaining:[remaining]};
  let potential=0;
  Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]?.owner===player).forEach(i=>{const v=forcedAssetValue(i,gameState.propertyOwnership[i]);potential+=v.mortgage+v.houses;});
  if(potential<remaining||!(await openForcedInstallmentCollection(player,debt,remaining))){
   bankruptCurrentPlayer(true,player);forcedBankruptcyNotice(player);updatePlayerPanels();return false;
  }
  addFieldTax(remaining);
 }
 updatePlayerPanels();return true;
}
async function chargePublicFundAudit(player){if(gameState.publicFundAudit[player]<=0)return;gameState.publicFundAudit[player]--;await payPublicFundTax(player,500,"Sıkı denetim vergisi",true);}
async function publicFundMove(player,steps){let passed=false;for(let n=0;n<steps;n++){const next=(gameState.pawnPositions[player]+1)%boardState.tileOrder.length;if(next===0)passed=true;gameState.pawnPositions[player]=next;}renderPawns();if(!gameState.playerAlive[player])return;if(passed){gameState.startPassCounts[player]++;const reward=gameState.pawnProfessions[player]==="Enerji Baronu"?4000:(gameState.farmApprenticeBonus[player]?3000:2000);gameState.farmApprenticeBonus[player]=false;addPlayerIncome(player,reward);await chargePublicFundAudit(player);if(!gameState.playerAlive[player])return;await checkFinanceBaronOffer(player);await checkRealEstateKingOffer(player);const installmentResult=await processInstallments(player);if(!installmentResult)return;if(installmentResult==="turn-ended"){gameState.forcedTurnEndThisMove=true;return;}}if(gameState.playerAlive[player])await resolvePublicFundLanding(player,boardState.tileOrder[gameState.pawnPositions[player]]);}
async function showIncomeTaxModal(player,earned,taxAmount){
 const overlay=document.createElement("div");overlay.className="modal income-tax-modal";
 overlay.innerHTML='<div class="income-tax-panel"><div class="income-tax-emblem">🏛️</div><div class="income-tax-kicker">T.C. • GELİR İDARESİ</div><h2>GELİR VERGİSİ</h2><p>Şu ana kadar oyun boyunca kazandığınız toplam para:</p><strong class="income-earned">'+earned.toLocaleString("tr-TR")+' ₺</strong><div class="income-tax-equation"><span>Ödenecek vergi (%10)</span><b>'+taxAmount.toLocaleString("tr-TR")+' ₺</b></div><p class="income-tax-note">Kazancınızın yüzde 10\'unu Vergi olarak ödüyorsunuz.</p><button type="button" class="income-tax-pay">VERGİYİ ÖDE</button></div>';
 document.body.appendChild(overlay);const button=overlay.querySelector(".income-tax-pay");
 if(gameState.financeApprenticeActive[player]&&taxAmount>0)overlay.querySelector(".income-tax-note").textContent="Finans Çırağı sayesinde vergi iki taksitte ödenecek; taksitler Ortak havuza aktarılmaz.";
 return await new Promise(resolve=>{button.addEventListener("click",async()=>{
  button.disabled=true;button.textContent="İŞLEM YAPILIYOR...";let success=true;
  if(taxAmount>0)success=await payPublicFundTax(player,taxAmount,"Gelir vergisi");
  overlay.remove();resolve(success);
 },{once:true});});
}
function sendPlayerToJail(player){if(gameState.pawnProfessions[player]==="Tarım Ağası")return false;gameState.jailedPlayers[player]=true;gameState.jailTurns[player]=0;const slot=boardState.tileOrder.indexOf(jailSpaceIndex);if(slot>=0)gameState.pawnPositions[player]=slot;renderPawns();return true;}
async function resolvePublicFundLanding(player,index){const x=spaces[index];if(!x||!gameState.playerAlive[player])return;if(x[0]==="Gelir Vergisi"){const earned=gameState.totalEarned[player],taxAmount=Math.floor(earned*0.10);if(gameState.pawnProfessions[player]==="Tarım Ağası")await showTaxExemption();else await showIncomeTaxModal(player,earned,taxAmount);updatePlayerPanels();}else if(x[0]==="Vergi"){if(gameState.pawnProfessions[player]==="Tarım Ağası")await showTaxExemption();else await showTaxPaymentCard(player,2000,"Vergi Dairesi ödemesi");updatePlayerPanels();}else if(x[0]==="TARLA"){await checkFieldKingOffer(player,index);await handleFieldKingLanding(player,index);}else if(x[0]==="Şans")await showChanceCard(player);else if(x[0]==="Kamu Fonu")await showPublicFundCard(player);else if(x[0]==="HAPSE GİR"){if(!sendPlayerToJail(player))await showJailExemption();}else if(x[3])await showDeedCard(index);else if(transportNames.includes(x[0])){await checkLogisticsKingOffer(player);await showTransportCard(index);}else if(["Elektrik Santrali","Su Deposu"].includes(x[0]))await showEnergyCard(index);}
async function showPublicFundCard(player){
 const card=drawPublicFund(),kicker=chanceCardModal.querySelector(".chance-card-kicker"),old=kicker.textContent;
 kicker.textContent="BARUTPOLY • KAMU FONU KARTI";$("chanceCardTitle").textContent=card.title;
 $("chanceCardArt").classList.remove("charity-apprentice-card-art","farm-apprentice-card-art","energy-apprentice-card-art","finance-apprentice-card-art","logistics-apprentice-card-art","field-king-art");
 $("chanceCardArt").classList.remove("charity-apprentice-card-art","farm-apprentice-card-art","energy-apprentice-card-art","finance-apprentice-card-art","logistics-apprentice-card-art","field-king-art","apprentice-card-art");$("chanceCardArt").classList.add("public-fund-card-art");$("chanceCardArt").innerHTML='<span class="public-fund-symbol">🏛️</span>';$("chanceCardChoices").innerHTML="";$("closeChanceCard").textContent="KAPAT";
 let desc="";
 if(card.amount!==undefined||card.perDeed!==undefined){let amount=card.amount||0;if(card.perDeed){amount=Object.keys(gameState.propertyOwnership).filter(k=>gameState.propertyOwnership[k]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[k],player)).length*card.perDeed;}
  if(card.payment){
   if(gameState.pawnProfessions[player]==="Tarım Ağası")desc="Ödenecek tutar: "+amount.toLocaleString("tr-TR")+" ₺. Tarım Ağası olduğun için bu ödemeden muafsın.";
   else{
    const wasFinance=gameState.financeApprenticeActive[player]&&amount>0;
    const [firstInstallment,secondInstallment]=BarutpolyEconomy.splitPayment(amount);
    const paymentInfo=wasFinance
     ?"Ödenecek toplam tutar: "+amount.toLocaleString("tr-TR")+" ₺. Finans Çırağı nedeniyle "+firstInstallment.toLocaleString("tr-TR")+" ₺ şimdi, "+secondInstallment.toLocaleString("tr-TR")+" ₺ sonraki Başlangıç geçişinde ödenecek. Taksitler Ortak havuza eklenmez."
     :"Ödenecek tutar: "+amount.toLocaleString("tr-TR")+" ₺. Ödeme yapılacak.";
    const paid=await payPublicFundTax(player,amount,card.title);
    desc=paymentInfo+" "+(paid?"Ödeme tamamlandı.":"Ödeme tamamlanamadı; oyuncu diskalifiye edildi.");
   }
  }
  else{addPlayerIncome(player,amount);desc=amount.toLocaleString("tr-TR")+" ₺ bankadan hesabına aktarıldı.";}updatePlayerPanels();
 }else if(card.special==="audit"){gameState.publicFundAudit[player]=5;desc="Sonraki 5 Başlangıç geçişinde 500 ₺ vergi ödeyeceksin.";}
 else if(card.special==="noSale"){gameState.publicFundNoSale[player]=true;desc="Bir sonraki satın alınabilir arsa, ulaşım veya enerji tapusu sana satılmayacak.";}
 else if(card.special==="advance3")desc="3 kare ileri gideceksin.";
 else if(card.special==="nearestTax")desc="En yakın Vergi Dairesine git. Kutudaki 2.000 ₺ ödeme otomatik yapılacak.";
 $("chanceCardDescription").textContent=desc;chanceCardModal.classList.remove("hidden");
 return new Promise(resolve=>{const close=async()=>{chanceCardModal.classList.add("hidden");$("chanceCardArt").classList.remove("public-fund-card-art");$("chanceCardArt").removeAttribute("style");$("closeChanceCard").removeEventListener("click",close);if(card.special==="advance3")await publicFundMove(player,3);if(card.special==="nearestTax"){let d=1;while(d<=boardState.tileOrder.length&&spaces[boardState.tileOrder[(gameState.pawnPositions[player]+d)%boardState.tileOrder.length]]?.[0]!=="Vergi")d++;if(d<=boardState.tileOrder.length)await publicFundMove(player,d);}gameState.publicFundDeck.push(card);kicker.textContent=old;$("chanceCardArt").innerHTML="";$("closeChanceCard").textContent="KAPAT";updatePlayerPanels();resolve();};$("closeChanceCard").addEventListener("click",close,{once:true});});
}

function nextActivePlayer(from){return BarutpolyTurns.nextActivePlayer(from,gameState.playerAlive);}
function syncTurnUI(){
 const finished=gameState.gameFinished||gameState.currentPlayer<0||!gameState.playerAlive[gameState.currentPlayer];
 $("turnName").textContent=finished?"Oyun bitti":pawnNames[gameState.currentPlayer];
 $("rollDice").textContent=finished?"Oyun tamamlandı":"🎲 "+pawnNames[gameState.currentPlayer]+" zar at";
 $("rollDice").disabled=finished;
 document.querySelectorAll(".player").forEach((panel,i)=>panel.classList.toggle("active",!finished&&i===gameState.currentPlayer));
 const tradeWaiting=!!gameState.pendingTrade;$("rollDice").disabled=finished||gameState.moving||tradeWaiting;$("bankruptPlayer").disabled=finished||gameState.moving||tradeWaiting;
 if(onlineState.isOnlineGame){const localTurn=!finished&&onlineState.onlineSeat===gameState.currentPlayer;$("rollDice").disabled=!localTurn||gameState.moving||tradeWaiting;$("bankruptPlayer").disabled=!localTurn||gameState.moving||tradeWaiting;$("rollDice").textContent=finished?"Oyun tamamlandı":(tradeWaiting?"🤝 Takas yanıtı bekleniyor":(localTurn?"🎲 Zar at":"Sıra: "+pawnNames[gameState.currentPlayer]));}
}
function bankruptCurrentPlayer(force=false,targetPlayer=gameState.currentPlayer){
 if((gameState.moving&&!force)||gameState.pendingTrade||gameState.gameFinished||targetPlayer<0||!gameState.playerAlive[targetPlayer])return;
 const eliminated=targetPlayer;
 if(!force&&!confirm(pawnNames[eliminated]+" iflas edecek. Tüm tapuları ve mal varlığı bankaya dönecek. Bu işlem geri alınamaz. Onaylıyor musun?"))return;
 if(force){
  (gameState.installmentDebts[eliminated]||[]).forEach(debt=>{const total=(debt.remaining||[]).reduce((sum,n)=>sum+n,0);if(total>0)creditInstallment(debt,total);});
  gameState.installmentDebts[eliminated]=[];
 }
 Object.keys(gameState.propertyOwnership).forEach(key=>{const deed=gameState.propertyOwnership[key];if(!deed)return;if(deed.owner===eliminated){if(deed.coOwner!==undefined&&deed.coOwner!==null){deed.owner=deed.coOwner;delete deed.coOwner;if(deed.mortgaged)deed.mortgagedBy=deed.owner;}else delete gameState.propertyOwnership[key];}else if(deed.coOwner===eliminated)delete deed.coOwner;});
 refreshBoardDevelopment();
 gameState.pawnBalances[eliminated]=0;
 gameState.financeApprenticeActive[eliminated]=false;
 if(gameState.pawnProfessions[eliminated]==="Lojistik Kralı"){gameState.logisticsStarredCard=null;refreshTransportStars();}
 gameState.pawnProfessions[eliminated]=null;
 refreshTransportStars();
 gameState.playerAlive[eliminated]=false;
 renderPawns();
 updatePlayerPanels();
 const remaining=BarutpolyTurns.remainingPlayers(gameState.playerAlive);
 if(remaining<=1){
  const winner=gameState.playerAlive.findIndex(Boolean);
  gameState.gameFinished=true;
  gameState.currentPlayer=-1;
  $("rollResult").textContent=remaining===1?pawnNames[winner]+" oyunu kazandı! İflas eden oyuncular izleme modunda.":"Tüm oyuncular iflas etti. Oyun sona erdi.";
 }else{
  gameState.currentPlayer=nextActivePlayer(eliminated);
  $("rollResult").textContent=pawnNames[eliminated]+" iflas etti. Mal varlığı bankaya döndü; izleme modunda. Sıradaki: "+pawnNames[gameState.currentPlayer];
 }
 syncTurnUI();
}
function renderPawns(){
 const board=$("board");
 const existing=new Map();
 board.querySelectorAll(".board-pawn[data-player-index]").forEach(marker=>existing.set(Number(marker.dataset.playerIndex),marker));
 const groups=new Map();
 gameState.pawnPositions.forEach((position,playerIndex)=>{
  if(!gameState.playerAlive[playerIndex])return;
  if(!groups.has(position))groups.set(position,[]);
  groups.get(position).push(playerIndex);
 });
 const active=new Set();
 groups.forEach((players,position)=>{
  const tile=board.querySelector('.tile[data-slot="'+position+'"]');
  if(!tile)return;
  let stack=tile.querySelector(".pawn-stack");
  if(!stack){stack=document.createElement("div");stack.className="pawn-stack";tile.appendChild(stack);}
  stack.setAttribute("aria-label",players.map(i=>pawnNames[i]).join(", "));
  players.forEach(playerIndex=>{
   active.add(playerIndex);
   let marker=existing.get(playerIndex);

   if(!marker){marker=document.createElement("span");marker.dataset.playerIndex=String(playerIndex);}
   const profession=gameState.pawnProfessions[playerIndex],info=profession?professionIcons[profession]:null;
   marker.className="board-pawn "+pawnColors[playerIndex]+(info?" profession-pawn "+info.className:"");
   marker.setAttribute("aria-label",pawnNames[playerIndex]+(profession?" - "+profession:""));
   marker.title=pawnNames[playerIndex]+(profession?" • "+profession:"");
   marker.classList.add("pawn-3d");marker.innerHTML=pawnVisualMarkup(playerIndex,profession,"board");
   if(marker.parentElement!==stack){
    stack.appendChild(marker);
   }
  });
 });
 existing.forEach((marker,playerIndex)=>{if(!active.has(playerIndex))marker.remove();});
 board.querySelectorAll(".pawn-stack").forEach(stack=>{if(!stack.childElementCount)stack.remove();});
}
function updatePlayerPanels(){
 document.querySelectorAll(".player").forEach((panel,i)=>{
   panel.style.display=onlineState.isOnlineGame&&i>=onlineState.onlinePlayerCount?"none":"";
   const playerLabel=panel.querySelector("b");if(playerLabel)playerLabel.textContent=pawnNames[i];
   const money=panel.querySelector("small");
   panel.classList.toggle("player-eliminated",!gameState.playerAlive[i]);
   if(money)money.textContent=gameState.playerAlive[i]?gameState.pawnBalances[i].toLocaleString("tr-TR")+" ₺":"İFLAS ETTİ";
   const marker=panel.querySelector(".pawn");
   const profession=gameState.pawnProfessions[i];
   const info=profession?professionIcons[profession]:null;
   if(marker){
     marker.style.visibility=gameState.playerAlive[i]?"visible":"hidden";
     marker.className="pawn "+pawnColors[i]+(info?" profession-pawn "+info.className:"");marker.classList.add("pawn-3d");
     marker.innerHTML=pawnVisualMarkup(i,profession,"panel");
     marker.title=profession||"Mesleksiz oyuncu";
     marker.setAttribute("aria-label",profession||"Mesleksiz oyuncu");
   }
   let job=panel.querySelector(".player-profession");
   let rescue=panel.querySelector(".charity-rescue-button");
   if(profession==="Verilmiş Sadakası Olan"&&!gameState.charityRescueUsed[i]&&gameState.playerAlive[i]){
     if(!rescue){rescue=document.createElement("button");rescue.type="button";rescue.className="charity-rescue-button";panel.querySelector("div").appendChild(rescue);}
     rescue.textContent="🛟 KURTAR";
     rescue.disabled=onlineState.isOnlineGame&&(onlineState.onlineSeat!==i||onlineState.onlineSeat!==gameState.currentPlayer);
     rescue.onclick=async event=>{event.stopPropagation();if(onlineState.isOnlineGame&&(onlineState.onlineSeat!==i||onlineState.onlineSeat!==gameState.currentPlayer))return;if(useCharityRescue(i))await syncOnlineMutation();};
   }else if(rescue){rescue.remove();}
   if(profession){
     if(!job){job=document.createElement("em");job.className="player-profession";panel.querySelector("div").appendChild(job);}
     job.textContent=profession;
   }else if(job){job.remove();}
 });
 if(typeof refreshBoardGroupBadges==="function")refreshBoardGroupBadges();
}
// Meslek edinme kuralı eklendiğinde bu fonksiyon çağrılır.

const playerAssetsModal=document.createElement("div");
playerAssetsModal.id="playerAssetsModal";
playerAssetsModal.className="deed-overlay hidden";
playerAssetsModal.innerHTML=`
<section class="player-assets-card" role="dialog" aria-modal="true" aria-labelledby="playerAssetsTitle">
<header class="player-assets-head"><div><h2 id="playerAssetsTitle">Oyuncu bilgileri</h2><p id="playerAssetsBalance"></p></div><div class="player-assets-head-actions"><button type="button" id="openTradeButton" class="player-trade-button hidden">🤝 TAKAS</button><button type="button" id="closePlayerAssets">✕</button></div></header>
<div class="player-assets-layout"><div class="player-assets-list" id="playerAssetsList"></div><div class="player-asset-preview" id="playerAssetPreview"><p>Bir tapu seçerek kartını görüntüle.</p></div></div>
</section>`;
document.body.appendChild(playerAssetsModal);

const tradeModal=document.createElement("div");
tradeModal.id="tradeModal";tradeModal.className="deed-overlay hidden";
document.body.appendChild(tradeModal);
const tradeWizard={target:null,requested:[],offered:[],step:""};
const tradeSnapshotState={lastIncomingTradeId:null,lastHandledTradeResultId:null};
function tradeEscape(value){return String(value??"").replace(/[&<>\"\']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\'":"&#39;"}[ch]));}
function assetGroupInfo(index){
 const space=spaces[index],name=space?.[0]||"Varlık",color=space?.[3];
 if(color)return {key:"city-"+color,title:CITY_GROUPS[color]?.map(x=>x.s[0]).join(" • ")||"Şehir tapuları",type:"city",color};
 if(transportNames.includes(name))return {key:"transport",title:"ULAŞIM KARTLARI",type:"transport",color:"#4f91c7"};
 if(["Elektrik Santrali","Su Deposu"].includes(name))return {key:"energy",title:"ENERJİ TESİSLERİ",type:"energy",color:"#d69a3a"};
 return {key:"other",title:"DİĞER VARLIKLAR",type:"other",color:"#9b8caa"};
}
function groupedAssetMarkup(indices,{owner=null,selected=[],mode="button",status=true}={}){
 const groups=new Map();
 indices.forEach(index=>{const info=assetGroupInfo(index);if(!groups.has(info.key))groups.set(info.key,{...info,items:[]});groups.get(info.key).items.push(index);});
 const sorted=[...groups.values()].sort((a,b)=>({city:0,transport:1,energy:2,other:3}[a.type]-({city:0,transport:1,energy:2,other:3}[b.type])));
 return sorted.map(group=>'<section class="asset-group asset-group-'+group.type+'" style="--asset-group-color:'+tradeEscape(group.color)+'"><header class="asset-group-head"><span class="asset-group-swatch"></span><b>'+tradeEscape(group.title)+'</b><small>'+group.items.length+' varlık</small></header><div class="asset-group-items">'+group.items.map(i=>{
  const deed=gameState.propertyOwnership[i],name=tradeEscape(spaces[i][0]),mortgaged=!!deed?.mortgaged,shared=deed?.coOwner!==undefined&&deed?.coOwner!==null,level=Math.max(0,Number(deed?.houses)||0),state=(mortgaged?"İPOTEKTE":"İPOTEKSİZ")+(shared?" • ORTAK":"")+(level?" • "+(level>=6?"GÖKDELEN":level===5?"OTEL":level+" EV"):"");
  if(mode==="checkbox"||mode==="radio")return '<label class="trade-asset-row asset-group-row asset-kind-'+group.type+'"><input type="'+mode+'" '+(mode==="radio"?'name="coOwnershipDeed" ':'')+'value="'+i+'" '+(selected.includes(i)?"checked":"")+'><span><b>'+name+'</b>'+(status?'<small>'+tradeEscape(state)+'</small>':'')+'</span><em>'+tradeEscape(group.type==="city"?"TAPU":group.type==="transport"?"ULAŞIM":"ENERJİ")+'</em></label>';
  return '<button type="button" class="player-asset-option asset-group-row asset-kind-'+group.type+'" data-asset="'+i+'" aria-pressed="false"><span><b>'+name+'</b>'+(status?'<small>'+tradeEscape(state)+'</small>':'')+'</span><em>'+tradeEscape(group.type==="city"?"TAPU":group.type==="transport"?"ULAŞIM":"ENERJİ")+'</em></button>';
 }).join("")+'</div></section>').join("");
}
function groupedForcedAssetMarkup(rows,playerIndex){
 const groups=new Map();
 rows.forEach(row=>{const info=assetGroupInfo(row.i);if(!groups.has(info.key))groups.set(info.key,{...info,rows:[]});groups.get(info.key).rows.push(row);});
 const order={city:0,transport:1,energy:2,other:3};
 return [...groups.values()].sort((a,b)=>order[a.type]-order[b.type]).map(group=>'<section class="asset-group asset-group-'+group.type+'" style="--asset-group-color:'+tradeEscape(group.color)+'"><header class="asset-group-head"><span class="asset-group-swatch"></span><b>'+tradeEscape(group.title)+'</b><small>'+group.rows.length+' varlık</small></header><div class="asset-group-items">'+group.rows.map(({i,own,v})=>'<article class="forced-installment-asset asset-group-row"><b>'+tradeEscape(spaces[i][0])+'</b><small>'+(own.mortgaged?'İPOTEKTE':'İPOTEKSİZ')+' • '+(own.houses||0)+' ev/seviye</small><div>'+(v.mortgage?'<button data-mortgage="'+i+'">İPOTEK ET · '+v.mortgage.toLocaleString("tr-TR")+' ₺</button>':'')+(v.houses&&canForceSellHouse(i,playerIndex)?'<button data-sell-house="'+i+'">EV SAT · '+v.houseRefund.toLocaleString("tr-TR")+' ₺</button>':'')+((!v.mortgage&&!v.houses)?'<small>Satılabilir varlık yok</small>':'')+'</div></article>').join("")+'</div></section>').join("");
}
function tradeAssetList(owner){return Object.keys(gameState.propertyOwnership).map(Number).filter(i=>{const deed=gameState.propertyOwnership[i];return deed&&deed.owner===owner&&(deed.coOwner===undefined||deed.coOwner===null);}).sort((x,y)=>x-y);}
function tradeAssetStatus(i){const deed=gameState.propertyOwnership[i];return deed?.mortgaged?"İPOTEKLİ":"İPOTEKSİZ";}
function tradeValueOfAsset(i){
 const deed=gameState.propertyOwnership[i],base=BarutpolyEconomy.priceValue(spaces[i]?.[1]);
 if(!deed||!base)return 0;
 const value=spaces[i]?.[3]?BarutpolyEconomy.currentDeedValue(base,deed):base;
 return deed.mortgaged?BarutpolyEconomy.mortgage(value):value;
}
function tradeSetBonus(receiver,incoming){return BarutpolyEconomy.tradeSetBonus(spaces,gameState.propertyOwnership,receiver,incoming,gameState.pawnProfessions[receiver]);}
function tradeSideValue(receiver,incoming){
 const assets=(incoming||[]).reduce((sum,index)=>sum+tradeValueOfAsset(index),0);
 const set=tradeSetBonus(receiver,incoming);
 return {assets,bonus:set.bonus,total:assets+set.bonus,completed:set.completed};
}
function tradeValuation(offer){
 const requested=tradeSideValue(offer.from,offer.requested||[]);
 const offered=tradeSideValue(offer.to,offer.offered||[]);
 return {requested,offered,proposerCash:Math.max(0,requested.total-offered.total),recipientCash:Math.max(0,offered.total-requested.total)};
}
function tradeMoney(amount){return Math.max(0,Number(amount)||0).toLocaleString("tr-TR")+" ₺";}
function tradeValuationMarkup(summary){
 const setText=sets=>sets.length?'<small class="trade-set-bonus">'+sets.map(x=>{const label=(x.label|| (x.type==="partial"?"grup bonusu":"set bonusu"))+" (";return "+"+tradeMoney(x.bonus)+" "+label+x.cities.join(" + ")+")";}).join(" / ")+'</small>':'';
 const payer=summary.proposerCash?'<p class="trade-cash-difference">Teklif eden oyuncu '+tradeMoney(summary.proposerCash)+' ödeyecek.</p>':summary.recipientCash?'<p class="trade-cash-difference">Takası kabul eden oyuncu hemen '+tradeMoney(summary.recipientCash)+' ödeyecek.</p>':'<p class="trade-cash-difference">Nakit farkı yok.</p>';
 return '<div class="trade-valuation"><div><span>İstenen tapuların değeri</span><b>'+tradeMoney(summary.requested.total)+'</b>'+setText(summary.requested.completed)+'</div><div><span>Verilen tapuların değeri</span><b>'+tradeMoney(summary.offered.total)+'</b>'+setText(summary.offered.completed)+'</div>'+payer+'</div>';
}
function tradeSelectionPreview(isRequested,selected){
 if(!isRequested){
  const summary=tradeValuation({from:gameState.currentPlayer,to:tradeWizard.target,requested:tradeWizard.requested,offered:selected});
  return '<div class="trade-selection-preview">'+tradeValuationMarkup(summary)+(summary.proposerCash>gameState.pawnBalances[gameState.currentPlayer]?'<p class="trade-cash-warning">Nakit farkı '+tradeMoney(summary.proposerCash)+'; bakiyen bu teklifi göndermeye yetmiyor.</p>':'')+'</div>';
 }
 const receiver=isRequested?gameState.currentPlayer:tradeWizard.target;
 const summary=tradeSideValue(receiver,selected);
 const details=summary.completed.length?'<small class="trade-set-bonus">'+summary.completed.map(x=>'+'+tradeMoney(x.bonus)+' '+tradeEscape(x.label||"set bonusu")+' · '+x.cities.map(tradeEscape).join(" + ")).join(' / ')+'</small>':'<small class="trade-set-bonus">Bu seçimle henüz set bonusu oluşmuyor.</small>';
 return '<div class="trade-selection-preview"><div class="trade-selection-value"><span>'+(isRequested?'İstenen tapuların değeri':'Verdiğin tapuların değeri')+'</span><b>'+tradeMoney(summary.total)+'</b>'+details+'</div></div>';
}
function showTradePlayerPicker(){
 const current=gameState.currentPlayer,targets=gameState.playerAlive.map((alive,index)=>alive&&index!==current?index:-1).filter(index=>index>=0);
 tradeModal.innerHTML='<section class="agreement-menu-card trade-card" role="dialog" aria-modal="true"><div class="trade-kicker">BARUTPOLY • TAKAS</div><h2>OYUNCU SEÇ</h2><p>Hangi oyuncuyla takas yapmak istiyorsun?</p><div class="trade-player-list">' + targets.map(index=>'<button type="button" class="trade-player-choice" data-trade-player="' + index + '">' + tradeEscape(pawnNames[index]) + '<span>›</span></button>').join("") + '</div><button type="button" class="agreement-menu-back" id="cancelTrade">VAZGEÇ</button></section>';
 tradeModal.classList.remove("hidden");
 tradeModal.querySelectorAll("[data-trade-player]").forEach(button=>button.addEventListener("click",()=>{tradeWizard.target=Number(button.dataset.tradePlayer);tradeWizard.requested=[];tradeWizard.offered=[];tradeWizard.step="requested";renderTradeAssetSelection();}));
 $("cancelTrade").onclick=()=>tradeModal.classList.add("hidden");
}
function renderTradeAssetSelection(){
 const step=tradeWizard.step,isRequested=step==="requested",owner=isRequested?tradeWizard.target:gameState.currentPlayer;
 const title=isRequested?"ALMAK İSTEDİKLERİN":"VERECEKLERİN";
 const subtitle=isRequested?pawnNames[owner]+" oyuncusunun takasa uygun tapuları":"Kendi takas edeceğin tapuları seç";
 const assets=tradeAssetList(owner),selected=isRequested?tradeWizard.requested:tradeWizard.offered;
 tradeModal.innerHTML='<section class="agreement-menu-card trade-card" role="dialog" aria-modal="true"><div class="trade-kicker">BARUTPOLY • TAKAS</div><h2>'+title+'</h2><p>'+tradeEscape(subtitle)+'</p><div class="trade-asset-list">' +(assets.length?groupedAssetMarkup(assets,{owner,selected,mode:"checkbox"}):'<p class="player-assets-empty">Bu oyuncunun takasa uygun tapusu yok. Ortak tapular takas edilemez.</p>')+'</div>'+tradeSelectionPreview(isRequested,selected)+'<p class="trade-footnote">İpotekli tapular ipotekleriyle devredilir. Ortak tapular takasa uygun değildir. Şehir tapuları takas edilebilir. Üzerindeki ev, otel veya gökdelen otomatik satılır; satış bedeli eski sahibine ödenir ve tapu boş olarak devredilir. Gayrimenkul Kralı\'nın seti takasla bozulursa geride kalan tapularındaki 3 evi aşan yapılar da otomatik satılır.</p><div class="trade-actions"><button type="button" class="agreement-menu-back" id="tradeBack">GERİ</button><button type="button" class="agreement-menu-option" id="tradeDone" '+(selected.length?"":"disabled")+'>TAMAM</button></div></section>';
 const list=tradeModal.querySelector(".trade-asset-list");
 list.querySelectorAll('input[type="checkbox"]').forEach(input=>input.addEventListener("change",()=>{const values=[...list.querySelectorAll('input:checked')].map(x=>Number(x.value));if(isRequested)tradeWizard.requested=values;else tradeWizard.offered=values;const preview=tradeModal.querySelector(".trade-selection-preview");if(preview)preview.outerHTML=tradeSelectionPreview(isRequested,values);$("tradeDone").disabled=values.length===0;}));
 $("tradeBack").onclick=()=>{if(isRequested)showTradePlayerPicker();else{tradeWizard.step="requested";renderTradeAssetSelection();}};
 $("tradeDone").onclick=()=>{if(isRequested){if(!tradeWizard.requested.length)return;tradeWizard.step="offered";renderTradeAssetSelection();}else{tradeWizard.offered=[...list.querySelectorAll('input:checked')].map(x=>Number(x.value));if(!tradeWizard.offered.length)return;sendTradeOffer();}};
}
function canTransferTradeAsset(index,owner){const deed=gameState.propertyOwnership[index];return !!deed&&deed.owner===owner&&(deed.coOwner===undefined||deed.coOwner===null);}
function applyTradeOwnership(offer,valuation=tradeValuation(offer)){
 const transfers=[...(offer.requested||[]).map(index=>({index,from:offer.to,to:offer.from})),...(offer.offered||[]).map(index=>({index,from:offer.from,to:offer.to}))];
 if(!transfers.length||transfers.some(item=>!canTransferTradeAsset(item.index,item.from)))return false;
 if(valuation.proposerCash>gameState.pawnBalances[offer.from]||valuation.recipientCash>gameState.pawnBalances[offer.to])return false;
 if(valuation.proposerCash){gameState.pawnBalances[offer.from]-=valuation.proposerCash;addPlayerCash(offer.to,valuation.proposerCash);}
 if(valuation.recipientCash){gameState.pawnBalances[offer.to]-=valuation.recipientCash;addPlayerCash(offer.from,valuation.recipientCash);}
 const affectedKingGroups=new Map();
 transfers.forEach(({index,from,to})=>{
  const deed=gameState.propertyOwnership[index],color=spaces[index]?.[3],group=CITY_GROUPS[color]||[];
  if(group.length&&gameState.pawnProfessions[from]==="Gayrimenkul Kralı")affectedKingGroups.set(from+":"+color,{owner:from,group});
  const level=Math.max(0,Number(deed.houses)||0);
  if(level){const refund=level*BarutpolyEconomy.houseSaleRefund(houseBuildCost(spaces[index][0]));addPlayerCash(from,refund);deed.houses=0;}
  deed.owner=to;if(deed.mortgaged)deed.mortgagedBy=to;
 });
 affectedKingGroups.forEach(({owner,group})=>{
  if(colorSetIsComplete(group,owner))return;
  group.forEach(({n})=>{
   const deed=gameState.propertyOwnership[n],level=Math.max(0,Number(deed?.houses)||0);
   if(!deed||deed.owner!==owner||deed.coOwner!==undefined&&deed.coOwner!==null||level<=3)return;
   const refund=(level-3)*BarutpolyEconomy.houseSaleRefund(houseBuildCost(spaces[n][0]));
   if(refund>0)addPlayerCash(owner,refund);
   deed.houses=3;
  });
 });
 if(transfers.some(item=>item.index===gameState.logisticsStarredCard))gameState.logisticsStarredCard=null;
 return true;
}
function sendTradeOffer(){
 if(gameState.moving||gameState.gameFinished||gameState.currentPlayer<0||gameState.pendingTrade||!gameState.playerAlive[gameState.currentPlayer])return;
 const from=gameState.currentPlayer,to=tradeWizard.target;
 if(!gameState.playerAlive[to]||to===from||!tradeWizard.requested.length||!tradeWizard.offered.length)return;
 if(tradeWizard.requested.some(i=>!canTransferTradeAsset(i,to))||tradeWizard.offered.some(i=>!canTransferTradeAsset(i,from))){$("rollResult").textContent="Takas seçimi geçersiz; tapu sahipliği değişmiş olabilir.";tradeModal.classList.add("hidden");return;}
 const offer={id:(window.crypto&&typeof window.crypto.randomUUID==="function"?window.crypto.randomUUID():"trade-"+Date.now()+"-"+Math.random().toString(36).slice(2)),from,to,requested:[...tradeWizard.requested],offered:[...tradeWizard.offered],status:"pending"};
 const valuation=tradeValuation(offer);
 if(valuation.proposerCash>gameState.pawnBalances[from]){$("rollResult").textContent="Bu takas için "+tradeMoney(valuation.proposerCash)+" nakit fark gerekiyor; bakiyen yetersiz.";return;}
 Object.assign(offer,{requestedValue:valuation.requested.total,offeredValue:valuation.offered.total,proposerCash:valuation.proposerCash,recipientCash:valuation.recipientCash});
 const before=serializeOnlineState();gameState.pendingTrade=offer;gameState.lastTradeResult=null;tradeModal.classList.add("hidden");playerAssetsModal.classList.add("hidden");syncTurnUI();
 if(onlineState.isOnlineGame&&onlineState.activeOnlineRoom){
  if(onlineState.onlineSeat!==from){applyOnlineSnapshot(before);return;}
  BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState()).then(()=>{onlineState.lastSyncedOnlineState=serializeOnlineState();$("rollResult").textContent=pawnNames[to]+" oyuncusuna takas teklifi gönderildi. Yanıt bekleniyor.";}).catch(error=>{applyOnlineSnapshot(before);$("rollResult").textContent="Takas teklifi gönderilemedi: "+(error.message||"Bağlantı hatası.");});
 }else{showIncomingTrade(offer,false);}
}
function tradeOfferMarkup(offer){
 const names=(list)=>list.map(i=>'<li>'+tradeEscape(spaces[i]?.[0]||"Bilinmeyen tapu")+(gameState.propertyOwnership[i]?.mortgaged?" • İpotekli":"")+(gameState.propertyOwnership[i]?.houses?" • Yapılı":"")+'</li>').join("");
 return '<div class="trade-offer-columns"><div><b>Senden almak istedikleri</b><ul>'+names(offer.requested||[])+'</ul></div><div><b>Sana verecekleri</b><ul>'+names(offer.offered||[])+'</ul></div></div>';
}
function showIncomingTrade(offer,online){
 if(!offer||offer.status!=="pending")return;
 const valuation=tradeValuation(offer),recipientCanPay=valuation.recipientCash<=gameState.pawnBalances[offer.to];
 tradeModal.innerHTML='<section class="agreement-menu-card trade-card" role="dialog" aria-modal="true"><div class="trade-kicker">BARUTPOLY • TAKAS TEKLİFİ</div><h2>'+tradeEscape(pawnNames[offer.from])+' SANA TAKAS ÖNERİYOR</h2><p>'+tradeEscape(pawnNames[offer.from])+' senden aşağıdaki tapuları almak, karşılığında belirtilen tapuları vermek istiyor.</p>'+tradeOfferMarkup(offer)+tradeValuationMarkup(valuation)+'<div class="trade-actions"><button type="button" class="agreement-menu-back" id="rejectTrade">REDDET</button><button type="button" class="agreement-menu-option" id="acceptTrade" '+(recipientCanPay?"":"disabled")+'>KABUL ET</button></div>'+(recipientCanPay?'':'<p class="trade-cash-warning">Bu takası kabul etmek için '+tradeMoney(valuation.recipientCash)+' ödemen gerekiyor. Bakiyen yetersiz; takası kabul edemezsin.</p>')+'<p class="trade-footnote">Kabul edersen nakit fark hemen tahsil edilir. Üzerindeki ev, otel veya gökdelen otomatik satılır; satış bedeli mevcut sahibine ödenir ve tapu yeni sahibine boş geçer.</p></section>';
 tradeModal.classList.remove("hidden");
 const answer=async accepted=>{
  const acceptButton=$("acceptTrade"),rejectButton=$("rejectTrade");if(accepted&&!recipientCanPay)return;acceptButton.disabled=true;rejectButton.disabled=true;
  if(online&&onlineState.isOnlineGame&&onlineState.activeOnlineRoom){
   try{const result=await BarutpolyMultiplayer.respondToTrade(onlineState.activeOnlineRoom.id,offer.id,accepted);tradeModal.classList.add("hidden");applyOnlineSnapshot(result.state);}
   catch(error){acceptButton.disabled=false;rejectButton.disabled=false;await BarutpolyMultiplayer.refreshRoom(onlineState.activeOnlineRoom.id);$("rollResult").textContent="Takas yanıtı gönderilemedi: "+(error.message||"Bağlantı hatası.");}
  }else{
   if(accepted&&!applyTradeOwnership(offer,valuation)){acceptButton.disabled=false;rejectButton.disabled=false;$("rollResult").textContent="Takas yapılamadı; tapu sahipliği veya nakit bakiyesi değişmiş olabilir.";return;}
   gameState.pendingTrade=null;gameState.lastTradeResult={id:offer.id,proposer:offer.from,recipient:offer.to,accepted,requested:[...offer.requested],offered:[...offer.offered],proposerCash:valuation.proposerCash,recipientCash:valuation.recipientCash,requestedValue:valuation.requested.total,offeredValue:valuation.offered.total};
   tradeModal.classList.add("hidden");updatePlayerPanels();renderPawns();refreshBoardDevelopment();refreshTransportStars();syncTurnUI();
   showTradeResult(gameState.lastTradeResult,offer.from===gameState.currentPlayer);
  }
 };
 $("acceptTrade").onclick=()=>answer(true);$("rejectTrade").onclick=()=>answer(false);
}
function showTradeResult(result,asProposer){
 const title=result.accepted?(asProposer?"ANLAŞMA KABUL EDİLDİ":"TAKAS TAMAMLANDI"):(asProposer?"ANLAŞMA KABUL EDİLMEDİ":"TAKAS REDDEDİLDİ");
 const description=result.accepted?"İki oyuncunun seçtiği tapular el değiştirdi. Nakit farkı varsa hemen tahsil edildi.":tradeEscape(pawnNames[result.recipient])+" oyuncusu takas teklifini reddetti. Hiçbir tapu el değiştirmedi.";
 tradeModal.innerHTML='<section class="agreement-menu-card trade-card" role="dialog" aria-modal="true"><div class="trade-kicker">BARUTPOLY • TAKAS SONUCU</div><h2>'+title+'</h2><p>'+description+'</p><button type="button" class="agreement-menu-option" id="closeTradeResult">KAPAT</button></section>';
 tradeModal.classList.remove("hidden");$("closeTradeResult").onclick=()=>tradeModal.classList.add("hidden");
}
function handleTradeSnapshot(){
 const offer=gameState.pendingTrade,result=gameState.lastTradeResult;
 if(onlineState.isOnlineGame&&offer?.status==="pending"&&offer.to===onlineState.onlineSeat&&tradeSnapshotState.lastIncomingTradeId!==offer.id){tradeSnapshotState.lastIncomingTradeId=offer.id;playerAssetsModal.classList.add("hidden");showIncomingTrade(offer,true);}
 if(onlineState.isOnlineGame&&result?.id&&tradeSnapshotState.lastHandledTradeResultId!==result.id){
  if(result.proposer===onlineState.onlineSeat){tradeSnapshotState.lastHandledTradeResultId=result.id;tradeModal.classList.add("hidden");showTradeResult(result,true);}
  else if(result.recipient===onlineState.onlineSeat&&result.accepted){tradeSnapshotState.lastHandledTradeResultId=result.id;tradeModal.classList.add("hidden");showTradeResult(result,false);}
 }
}
$("openTradeButton").addEventListener("click",()=>{if(uiState.assetsPlayerIndex!==gameState.currentPlayer||gameState.pendingTrade)return;playerAssetsModal.classList.add("hidden");showTradePlayerPicker();});
tradeModal.addEventListener("click",event=>{if(event.target===tradeModal&& !gameState.pendingTrade)tradeModal.classList.add("hidden");});

function houseBuildCost(cityName){return BarutpolyEconomy.houseCost(cityName);}
function cityColorGroup(i){return CITY_GROUPS[spaces[i]?.[3]]||[];}
function colorSetIsComplete(group,playerIndex){
 return group.length>0&&group.every(x=>gameState.propertyOwnership[x.n]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[x.n],playerIndex)&&!gameState.propertyOwnership[x.n].mortgaged);
}
function houseBuildStatus(i,playerIndex){
 const s=spaces[i],own=gameState.propertyOwnership[i],cost=houseBuildCost(s[0]);
 if(!own||own.owner!==playerIndex||own.mortgaged||!s[3]||cost===null)return {ok:false,reason:"Bu tapuya ev dikilemez.",cost};
 const isRealEstateKing=gameState.pawnProfessions[playerIndex]==="Gayrimenkul Kralı";
 const group=cityColorGroup(i),setComplete=colorSetIsComplete(group,playerIndex),level=own.houses||0;
 if(level>=5)return {ok:false,reason:level===5?"Bu tapuda otel var; gökdelen için tapu değerinin başlangıç değerinin iki katına ulaşması gerekiyor.":"Bu tapu gökdelene yükseltilmiş.",cost};
 if(isRealEstateKing&&!setComplete){
  if(level>=3)return {ok:false,reason:"Gayrimenkul Kralı olarak set tamamlanana kadar bu tapuya en fazla 3 ev dikebilirsin.",cost};
  if(gameState.pawnBalances[playerIndex]<((gameState.financeApprenticeActive[playerIndex]||gameState.pawnProfessions[playerIndex]==="Finans Baronu")?Math.ceil(cost/2):cost))return {ok:false,reason:"Ev dikmek için bakiyen yetersiz.",cost};
  return {ok:true,reason:"Gayrimenkul Kralı avantajı: renk seti tamamlanana kadar bu tapuya en fazla 3 ev dikebilirsin.",cost,hotelReady:false,group:[{n:i}]};
 }
 if(!setComplete)return {ok:false,reason:"Önce aynı renk grubundaki tüm şehirleri almalısın.",cost};
 const levels=group.map(x=>gameState.propertyOwnership[x.n].houses||0);
 if(level>Math.min(...levels))return {ok:false,reason:"Evleri dengeli dağıtmalısın. Önce sette en az evi bulunan tapuya ev dikmelisin.",cost};
 const hotelReady=level===4&&levels.every(n=>n===4);
 if(level===4&&!hotelReady)return {ok:false,reason:"Önce setteki diğer tüm tapuları 4 eve tamamlamalısın.",cost};
 if(gameState.pawnBalances[playerIndex]<(gameState.financeApprenticeActive[playerIndex]?Math.ceil(cost/2):cost))return {ok:false,reason:"Ev dikmek için bakiyen yetersiz.",cost};
 return {ok:true,reason:hotelReady?"Bu tapu 4 evden otele yükseltilecek.":"Evleri dengeli şekilde dikmeye hazırsın.",cost,hotelReady,group};
}
function canSellHouse(i,playerIndex){
 const own=gameState.propertyOwnership[i],level=own?.houses||0,s=spaces[i];
 if(!own||own.owner!==playerIndex||own.coOwner!==undefined&&own.coOwner!==null||own.mortgaged||!s[3]||!gameState.playerAlive[playerIndex]||playerIndex!==gameState.currentPlayer||level<=0)return false;
 if(level>=5)return true;
 const group=cityColorGroup(i);
 if(gameState.pawnProfessions[playerIndex]==="Gayrimenkul Kralı"&&!colorSetIsComplete(group,playerIndex))return true;
 const levels=group.map(x=>gameState.propertyOwnership[x.n]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[x.n],playerIndex)&&!gameState.propertyOwnership[x.n].mortgaged?(gameState.propertyOwnership[x.n].houses||0):0);
 return level===Math.max(...levels);
}
function openPlayerAssets(playerIndex){
 uiState.assetsPlayerIndex=playerIndex;uiState.selectedAssetIndex=null;
 $("playerAssetsTitle").textContent=pawnNames[playerIndex]+" • Tapular";
 $("playerAssetsBalance").textContent=gameState.playerAlive[playerIndex]?gameState.pawnBalances[playerIndex].toLocaleString("tr-TR")+" ₺":"İFLAS ETTİ";
 const tradeButton=$("openTradeButton");const canOpenTrade=gameState.playerAlive[playerIndex]&&playerIndex===gameState.currentPlayer&&!gameState.moving&&!gameState.gameFinished&&!gameState.pendingTrade&&(!onlineState.isOnlineGame||onlineState.onlineSeat===playerIndex);tradeButton.classList.toggle("hidden",!canOpenTrade);
 const list=$("playerAssetsList");
 const owned=Object.keys(gameState.propertyOwnership).map(Number).filter(i=>gameState.propertyOwnership[i]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[i],playerIndex));
 list.innerHTML=owned.length?groupedAssetMarkup(owned,{owner:playerIndex,mode:"button"}):'<p class="player-assets-empty">Bu oyuncunun henüz tapusu yok.</p>';
 list.querySelectorAll('button[data-asset]').forEach(option=>{
  option.addEventListener("click",()=>{
   uiState.selectedAssetIndex=Number(option.dataset.asset);
   list.querySelectorAll('button[data-asset]').forEach(other=>{
    const active=other===option;
    other.classList.toggle("is-selected",active);
    other.setAttribute("aria-pressed",String(active));
   });
   renderSelectedAsset();
  });
 });
 $("playerAssetPreview").innerHTML='<p>Görüntülemek istediğin tapuya dokun.</p>';
 playerAssetsModal.classList.remove("hidden");
}
function renderSelectedAsset(){
 const preview=$("playerAssetPreview"),i=uiState.selectedAssetIndex,own=i===null?null:gameState.propertyOwnership[i];
 if(!own||!BarutpolyEconomy.isDeedOwner(own,uiState.assetsPlayerIndex)){preview.innerHTML='<p>Görüntülemek istediğin tapuya dokun.</p>';return;}
 const s=spaces[i],price=transportNames.includes(s[0])?(Number(String(s[1]).replace(/\./g,""))||2000):deedCurrentPrice(i,own),mortgage=BarutpolyEconomy.mortgage(price),houseCost=houseBuildCost(s[0]);
 const tile=document.querySelector('.tile[data-slot="'+boardState.tileOrder.indexOf(i)+'"]');
 const photo=tile?(tile.style.getPropertyValue("--city-photo")||tile.style.getPropertyValue("--transport-photo")||getComputedStyle(tile).backgroundImage):"";
 const build=houseBuildStatus(i,uiState.assetsPlayerIndex);
 const houses=own.houses||0;
 const canMortgage=!own.mortgaged&&(own.coOwner===undefined||own.coOwner===null)&&own.owner===uiState.assetsPlayerIndex&&gameState.playerAlive[uiState.assetsPlayerIndex]&&uiState.assetsPlayerIndex===gameState.currentPlayer;
 const canRelease=own.mortgaged&&(own.coOwner===undefined||own.coOwner===null)&&own.owner===uiState.assetsPlayerIndex&&gameState.playerAlive[uiState.assetsPlayerIndex]&&uiState.assetsPlayerIndex===gameState.currentPlayer&&gameState.pawnBalances[uiState.assetsPlayerIndex]>=price;
 const cardRent=cityRentFor(i,uiState.assetsPlayerIndex);
 const rentLabel=s[3]?"Taban kira: "+cardRent.toLocaleString("tr-TR")+" ₺":"";const income=(own.income||0).toLocaleString("tr-TR");
 const basePrice=BarutpolyEconomy.priceValue(s[1]),incomeTotal=(own.income||0).toLocaleString("tr-TR");
 let fullRentDetails="";
 if(s[3]){
  const rents=BarutpolyEconomy.rentTable(s[0]),group=cityColorGroup(i),ownedInSet=group.filter(item=>gameState.propertyOwnership[item.n]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[item.n],uiState.assetsPlayerIndex)).length;
  fullRentDetails='<section class="asset-full-details"><h4>KİRA TARİFESİ</h4><div class="asset-rent-list">'+[["Tek başına",rents[0]],["Renk grubu tamam",rents[1]],["1 ev",rents[2]],["2 ev",rents[3]],["3 ev",rents[4]],["4 ev",rents[5]],["Otel",rents[6]],["Gökdelen",rents[7]]].map(x=>'<div><span>'+x[0]+'</span><b>'+x[1].toLocaleString("tr-TR")+' ₺</b></div>').join("")+'</div><p>Renk grubu: '+ownedInSet+'/'+group.length+' tapu sende</p><p>Tapudaki yapı: '+(houses>=6?"Gökdelen":houses===5?"Otel":houses+" / 4 ev")+'</p><p>Ev satış bedeli: '+Math.floor((houseCost||0)/2).toLocaleString("tr-TR")+' ₺</p><p>Bu tapudan kazanılan toplam kira: '+incomeTotal+' ₺</p></section>';
 }else if(transportNames.includes(s[0])){
  fullRentDetails='<section class="asset-full-details"><h4>İSTASYON SAYISINA GÖRE KİRA</h4><div class="asset-rent-list">'+BarutpolyEconomy.transportRents.map((v,n)=>'<div><span>'+(n+1)+' istasyon</span><b>'+((gameState.pawnProfessions[own.owner]==="Lojistik Kralı"?v*2:v)).toLocaleString("tr-TR")+' ₺</b></div>').join("")+'</div><p>Lojistik Kralı bonusu varsa kira 2 katına çıkar.</p><p>Toplam kira geliri: '+incomeTotal+' ₺</p></section>';
 }else if(["Elektrik Santrali","Su Deposu"].includes(s[0])){
  fullRentDetails='<section class="asset-full-details"><h4>KİRA HESAPLAMA KURALI</h4><p>Tek enerji tapusu: zar toplamı × 40.</p><p>İki enerji tapusu: zar toplamı × 100.</p><p>Toplam kira geliri: '+incomeTotal+' ₺</p></section>';
 }
 preview.innerHTML='<div class="player-asset-card deed-card"><div class="player-asset-photo deed-photo"></div><div class="player-asset-details"><div class="deed-kicker">BARUTPOLY • TAPU KARTI</div><h3>'+s[0]+'</h3>'+(own.coOwner!==undefined&&own.coOwner!==null?'<p>Ortak sahipler: '+pawnNames[own.owner]+' %50 • '+pawnNames[own.coOwner]+' %50</p>':'<p>Tek sahip: '+pawnNames[own.owner]+' %100</p>')+'<p>Tapu bedeli: '+price.toLocaleString("tr-TR")+' ₺</p>'+(rentLabel?'<p>'+rentLabel+'</p>':'')+fullRentDetails+'<p>Tapunun güncel değeri: '+price.toLocaleString('tr-TR')+' ₺</p><p>İlk satın alma bedeli: '+basePrice.toLocaleString('tr-TR')+' ₺</p><p>Bu tapunun sağladığı toplam kira geliri: '+income+' ₺</p>'+(s[3]?'<p>Yapı seviyesi: '+(houses>=6?'Gökdelen':houses===5?'Otel':houses+' / 4 ev')+'</p><p>Ev dikme bedeli: '+houseCost.toLocaleString("tr-TR")+' ₺</p>':'')+'<p>İpotek bedeli: '+mortgage.toLocaleString("tr-TR")+' ₺</p><p class="player-asset-status">'+(own.mortgaged?'İPOTEKTE':'İPOTEKSİZ')+'</p><div class="player-asset-buttons"><button type="button" id="toggleAssetMortgage" class="player-asset-action" '+(!canMortgage&&!canRelease?'disabled':'')+'>'+(own.mortgaged?'İPOTEĞİ KALDIR • '+price.toLocaleString("tr-TR")+' ₺':'İPOTEK ET • '+mortgage.toLocaleString("tr-TR")+' ₺')+'</button>'+ (s[3] ? '<button type="button" id="buildAssetHouse" class="player-asset-action house-build-action" '+(!build.ok||uiState.assetsPlayerIndex!==gameState.currentPlayer||!gameState.playerAlive[uiState.assetsPlayerIndex]?'disabled':'')+'>EV DİK • '+(houseCost===null?'—':houseCost.toLocaleString("tr-TR")+' ₺')+'</button><button type="button" id="sellAssetHouse" class="player-asset-action house-sell-action" '+(!canSellHouse(i,uiState.assetsPlayerIndex)?'disabled':'')+'>EV SAT • '+(houseCost===null?'—':Math.floor(houseCost/2).toLocaleString("tr-TR")+' ₺')+'</button><p class="house-build-note">'+build.reason+'</p>' : (transportNames.includes(s[0])&&gameState.pawnProfessions[uiState.assetsPlayerIndex]==="Lojistik Kralı" ? '<button type="button" id="transportProfileStar" class="player-asset-action transport-star-action" '+(uiState.assetsPlayerIndex!==gameState.currentPlayer||transportOwnedCount(uiState.assetsPlayerIndex)!==4||!BarutpolyEconomy.isDeedOwner(own,uiState.assetsPlayerIndex)||!gameState.playerAlive[uiState.assetsPlayerIndex]?'disabled':'')+'>'+(gameState.logisticsStarredCard===i?'★ YILDIZLI':'☆ YILDIZLA')+'</button>' : ''))+'</div><p class="house-build-note">'+(build.ok?build.reason:build.reason)+'</p></div></div>';
 const profileStar=$("transportProfileStar");if(profileStar)profileStar.addEventListener("click",()=>{if(selectLogisticsStar(i))renderSelectedAsset();});
 const photoEl=preview.querySelector(".player-asset-photo");
 if(own.mortgaged){photoEl.innerHTML='<div class="mortgage-banner">İPOTEKTE</div><div class="mortgage-owner">İpoteğe veren: '+pawnNames[own.mortgagedBy??own.owner]+'</div>';}
 else photoEl.style.backgroundImage=photo||"linear-gradient(135deg,#6b5945,#25232a)";
 $("toggleAssetMortgage").addEventListener("click",async()=>{
  if(uiState.assetsPlayerIndex!==gameState.currentPlayer||!gameState.playerAlive[uiState.assetsPlayerIndex])return;
  if(own.mortgaged){if(gameState.financeApprenticeActive[uiState.assetsPlayerIndex]){if(!applyFinanceApprenticePayment(uiState.assetsPlayerIndex,price))return;}else if(gameState.pawnProfessions[uiState.assetsPlayerIndex]==="Finans Baronu"){if(!await collectMandatoryAmount(uiState.assetsPlayerIndex,price,null,null,spaces[i][0]+" ipotek kaldırma bedeli"))return;}else{if(gameState.pawnBalances[uiState.assetsPlayerIndex]<price)return;gameState.pawnBalances[uiState.assetsPlayerIndex]-=price;}own.mortgaged=false;delete own.mortgagedBy;}
  else{addPlayerCash(uiState.assetsPlayerIndex,mortgage);own.mortgaged=true;own.mortgagedBy=uiState.assetsPlayerIndex;}
  await syncOnlineMutation();updatePlayerPanels();openPlayerAssets(uiState.assetsPlayerIndex);const again=$("playerAssetsList").querySelector('button[data-asset="'+i+'"]');if(again){again.checked=true;uiState.selectedAssetIndex=i;renderSelectedAsset();}
 });
 $("sellAssetHouse").addEventListener("click",async()=>{
  if(!canSellHouse(i,uiState.assetsPlayerIndex))return;
  const refund=BarutpolyEconomy.houseSaleRefund(houseCost);
  own.houses=Math.max(0,houses-1);
  addPlayerCash(uiState.assetsPlayerIndex,refund);
  await syncOnlineMutation();updatePlayerPanels();$("playerAssetsBalance").textContent=gameState.pawnBalances[uiState.assetsPlayerIndex].toLocaleString("tr-TR")+" ₺";
  refreshBoardDevelopment();renderSelectedAsset();
 });
 $("buildAssetHouse").addEventListener("click",async()=>{
  const status=houseBuildStatus(i,uiState.assetsPlayerIndex);
  if(!status.ok||uiState.assetsPlayerIndex!==gameState.currentPlayer||!gameState.playerAlive[uiState.assetsPlayerIndex])return;
  if(gameState.financeApprenticeActive[uiState.assetsPlayerIndex]){if(!applyFinanceApprenticePayment(uiState.assetsPlayerIndex,status.cost))return;}else if(gameState.pawnProfessions[uiState.assetsPlayerIndex]==="Finans Baronu"){if(!await collectMandatoryAmount(uiState.assetsPlayerIndex,status.cost,null,null,spaces[i][0]+" ev yapım bedeli"))return;}else gameState.pawnBalances[uiState.assetsPlayerIndex]-=status.cost;
   if(status.hotelReady){own.houses=5;}
   else{own.houses=(own.houses||0)+1;}
  deedCurrentPrice(i,own);await syncOnlineMutation();
  updatePlayerPanels();$("playerAssetsBalance").textContent=gameState.pawnBalances[uiState.assetsPlayerIndex].toLocaleString("tr-TR")+" ₺";refreshBoardDevelopment();renderSelectedAsset();
 });
}
$("closePlayerAssets").addEventListener("click",()=>playerAssetsModal.classList.add("hidden"));
playerAssetsModal.addEventListener("click",e=>{if(e.target===playerAssetsModal)playerAssetsModal.classList.add("hidden");});
document.querySelectorAll(".player").forEach((panel,i)=>{
 panel.setAttribute("role","button");panel.setAttribute("tabindex","0");
 panel.addEventListener("click",()=>openPlayerAssets(i));
 panel.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openPlayerAssets(i);}});
});

function useCharityRescue(playerIndex){
 if(!gameState.playerAlive[playerIndex]||gameState.pawnProfessions[playerIndex]!=="Verilmiş Sadakası Olan"||gameState.charityRescueUsed[playerIndex])return false;
 let covered=0;
 (gameState.installmentDebts[playerIndex]||[]).forEach(debt=>{
  const amount=(debt.remaining||[]).reduce((sum,value)=>sum+Math.max(0,Number(value)||0),0);
  if(amount>0){creditInstallment(debt,amount);covered+=amount;}
 });
 gameState.installmentDebts[playerIndex]=[];
 addPlayerIncome(playerIndex,2000);
 gameState.charityRescueUsed[playerIndex]=true;
 setPlayerProfession(playerIndex,null,{markPreviousRejected:false});
 $("rollResult").textContent="KURTAR kullanıldı! Banka "+covered.toLocaleString("tr-TR")+" ₺ tutarındaki tüm mevcut ve gelecek taksitleri karşıladı; ayrıca 2.000 ₺ verdi. Meslek sona erdi.";
 updatePlayerPanels();
 return true;
}

function setPlayerProfession(playerIndex,profession,options={}){
 if(!Number.isInteger(playerIndex)||playerIndex<0||playerIndex>=pawnNames.length)return false;
 if(profession!==null&&!Object.prototype.hasOwnProperty.call(professionIcons,profession))return false;
 const previous=gameState.pawnProfessions[playerIndex];
 if(profession!==null&&profession!==previous&&!professionRules.canOffer(gameState,playerIndex,profession))return false;
 if(previous&&previous!==profession){
  const closed=options.markPreviousRejected===false?professionRules.isClosed(gameState,previous):professionRules.reject(gameState,playerIndex,previous);
  if(options.markPreviousRejected!==false){
   if(previous==="Lojistik Kralı")gameState.logisticsOfferRejected[playerIndex]=true;
   if(previous==="Tarım Ağası")gameState.fieldKingOfferRejected[playerIndex]=true;
  }
  const claimFlags={"Gayrimenkul Kralı":"realEstateKingClaimed","Lojistik Kralı":"logisticsKingClaimed","Enerji Baronu":"electricBaronClaimed","Tarım Ağası":"fieldKingClaimed","Verilmiş Sadakası Olan":"charityProfessionClaimed"};
  const claimFlag=claimFlags[previous];
  if(claimFlag&&!gameState.pawnProfessions.some((held,index)=>index!==playerIndex&&held===previous))gameState[claimFlag]=closed;
  if(previous==="Lojistik Kralı"){
   if(closed)gameState.logisticsKingClaimed=true;
   gameState.logisticsStarredCard=null;refreshTransportStars();
  }
  if(previous==="Tarım Ağası"&&closed)gameState.fieldKingClaimed=true;
  if(previous==="Gayrimenkul Kralı"&&closed)gameState.realEstateKingClaimed=true;
  const returningCards={"Enerji Baronu":"electricBaron","Verilmiş Sadakası Olan":"charityApprentice"};
  const special=returningCards[previous];
  if(special&&closed)gameState.chanceDeck=gameState.chanceDeck.filter(card=>card.special!==special);
  if(special&&!closed&&!gameState.chanceDeck.some(card=>card.special===special)){
   const card=chanceCards.find(item=>item.special===special);
   if(card)gameState.chanceDeck.push(card);
  }
 }
 gameState.pawnProfessions[playerIndex]=profession;
 renderPawns();
 updatePlayerPanels();
 return true;
}

const professionOfferModal=document.createElement("div");
professionOfferModal.id="professionOfferModal";
professionOfferModal.className="profession-offer-overlay hidden";
professionOfferModal.innerHTML=`
 <section class="profession-offer-card" role="dialog" aria-modal="true" aria-labelledby="professionOfferTitle">
  <div class="profession-offer-art" aria-hidden="true">
   <svg viewBox="0 0 520 270">
    <defs><linearGradient id="estateSky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#293b39"/><stop offset="1" stop-color="#111a1c"/></linearGradient><linearGradient id="estateGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a0"/><stop offset="1" stop-color="#a9782c"/></linearGradient></defs>
    <rect width="520" height="270" fill="url(#estateSky)"/><circle cx="410" cy="55" r="34" fill="#f1d38d" opacity=".16"/>
    <path d="M0 220 L70 165 125 195 190 125 250 185 315 115 380 180 450 130 520 180 V270 H0Z" fill="#172522"/>
    <g fill="#344b43" stroke="#d5b36b" stroke-width="3"><path d="M105 230V125H140V91H177V125H212V230Z"/><path d="M212 230V105H245V73H279V105H312V230Z"/><path d="M312 230V135H346V99H382V135H415V230Z"/></g>
    <g fill="#d7b56d"><path d="M97 126H185L176 111H106Z"/><path d="M204 106H320L310 90H214Z"/><path d="M304 136H423L412 120H315Z"/></g>
    <g fill="#18211e"><path d="M143 230V178Q160 151 177 178V230Z"/><path d="M248 230V162Q265 132 282 162V230Z"/><path d="M346 230V185Q364 157 382 185V230Z"/></g>
    <path d="M230 47 L245 20 260 39 278 12 292 44 315 29 305 62H237Z" fill="url(#estateGold)" stroke="#fff0bd" stroke-width="2"/>
    <path d="M0 248 Q130 225 260 248 T520 248" fill="none" stroke="#cda85e" stroke-width="3" opacity=".8"/>
    <text x="260" y="263" fill="#f4dfaa" font-size="12" font-family="Georgia,serif" text-anchor="middle" letter-spacing="5">BARUTPOLY • MESLEK LİYAKATİ</text>
   </svg><div class="profession-art-badge">♜</div>
  </div>
  <div class="profession-offer-content">
   <div class="profession-offer-kicker">ÖZEL MESLEK TEKLİFİ</div><h2 id="professionOfferTitle">GAYRİMENKUL KRALI</h2>
   <p class="profession-offer-player" id="professionOfferPlayer"></p><div class="profession-offer-divider"></div>
   <h3>MESLEK AVANTAJI</h3>
   <p class="profession-offer-description">Sahibi olduğun her tapuya, renk grubunun tamamına sahip olma ve evleri eşit dağıtma şartı olmadan dilediğin kadar geliştirme yapabilirsin. Dört evden sonra otel yapabilir, tapu değeri başlangıç değerinin iki katına ulaştığında gökdelene yükseltebilirsin. Gökdelen şartı değişmez.</p>
   <p class="profession-offer-note" id="professionOfferNote"></p>
   <div class="profession-offer-actions"><button type="button" class="profession-accept" id="acceptProfessionOffer">KABUL ET</button><button type="button" class="profession-reject" id="rejectProfessionOffer">REDDET</button></div>
  </div>
 </section>`;
document.body.appendChild(professionOfferModal);
const logisticsOfferModal=document.createElement("div");
logisticsOfferModal.className="profession-offer-overlay hidden";
logisticsOfferModal.innerHTML=`
<section class="profession-offer-card logistics-offer-card" role="dialog" aria-modal="true">
 <div class="profession-offer-art logistics-offer-art"><svg viewBox="0 0 520 270" aria-hidden="true"><defs><linearGradient id="truckBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d58b"/><stop offset="1" stop-color="#a66d25"/></linearGradient><linearGradient id="truckCab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f5fa"/><stop offset="1" stop-color="#54849b"/></linearGradient></defs><rect width="520" height="270" fill="#142735"/><path d="M0 220L95 170 180 205 270 140 350 205 440 160 520 195V270H0Z" fill="#203b49"/><path d="M45 93H320V213H45Z" rx="8" fill="url(#truckBody)" stroke="#ffe8ad" stroke-width="5"/><path d="M320 135H405L475 195V213H320Z" fill="url(#truckCab)" stroke="#ffe8ad" stroke-width="5"/><path d="M345 150H395L440 190H345Z" fill="#b8d9e6"/><path d="M70 122H295V188H70Z" fill="#6c4c27" opacity=".55"/><path d="M92 137H155V174H92ZM175 137H238V174H175ZM258 137H280V174H258Z" fill="#f9e3b0" opacity=".8"/><circle cx="130" cy="218" r="29" fill="#101820" stroke="#e8d29b" stroke-width="8"/><circle cx="392" cy="218" r="29" fill="#101820" stroke="#e8d29b" stroke-width="8"/><path d="M65 80H295" stroke="#f5d88d" stroke-width="5" stroke-dasharray="14 10"/><text x="260" y="48" fill="#f4dfaa" font-size="18" font-family="Georgia,serif" text-anchor="middle" letter-spacing="5">LOJİSTİK • ULAŞIM • TİCARET</text></svg><div class="profession-art-badge">🚚</div></div>
 <div class="profession-offer-content">
  <div class="profession-offer-kicker">ÖZEL MESLEK TEKLİFİ</div><h2>LOJİSTİK KRALI</h2>
  <p class="profession-offer-player" id="logisticsOfferPlayer"></p><div class="profession-offer-divider"></div>
  <h3>DEZAVANTAJ</h3>
  <p class="profession-offer-description">Mesleği kabul ettikten sonra satın alacağın ulaşım kartlarının bedeli sırasıyla 2.000, 4.000, 6.000 ve 8.000 ₺ olur. İpotek bedeli ise normal 2.000 ₺ kart üzerinden hesaplanır.</p>
  <div class="profession-offer-divider"></div><h3>AVANTAJLAR</h3>
  <p class="profession-offer-description">Sahip olduğun ulaşım kartlarının kira gelirini iki katına çıkarırsın. Dört ulaşım kartının tamamına sahip olduğunda birini yıldızlayabilirsin. Yıldızlı kartın kirası, iki kat kira avantajına ek olarak bir kez daha ikiye katlanır.</p>
  <p class="profession-offer-note" id="logisticsOfferNote"></p>
  <div class="profession-offer-actions"><button type="button" class="profession-accept" id="acceptLogisticsOffer">KABUL ET</button><button type="button" class="profession-reject" id="rejectLogisticsOffer">REDDET</button></div>
 </div>
</section>`;
document.body.appendChild(logisticsOfferModal);
function showLogisticsOffer(p){$("logisticsOfferPlayer").textContent=pawnNames[p]+" için meslek teklifi";$("logisticsOfferNote").textContent=gameState.pawnProfessions[p]?"Kabul edersen mevcut mesleğinin yerini Lojistik Kralı alacak.":"Şartları tamamlayan oyuncular arasından bu mesleği yalnızca bir kişi alabilir.";logisticsOfferModal.classList.remove("hidden");return new Promise(resolve=>{const done=v=>{logisticsOfferModal.classList.add("hidden");resolve(v);};$("acceptLogisticsOffer").onclick=()=>done(true);$("rejectLogisticsOffer").onclick=()=>done(false);});}
async function checkLogisticsKingOffer(p){
 if(gameState.logisticsKingClaimed||gameState.logisticsOfferShown[p]||professionRules.hasBeenOffered(gameState,p,"Lojistik Kralı")||!professionRules.canOffer(gameState,p,"Lojistik Kralı"))return;
 gameState.logisticsOfferShown[p]=true;professionRules.markOffered(gameState,p,"Lojistik Kralı");
 const accepted=await showLogisticsOffer(p);
 if(accepted&&setPlayerProfession(p,"Lojistik Kralı")){
  gameState.logisticsKingClaimed=true;refreshTransportStars();$("rollResult").textContent=pawnNames[p]+" artık Lojistik Kralı oldu.";
 }else{
  const closed=professionRules.reject(gameState,p,"Lojistik Kralı");
  gameState.logisticsOfferRejected[p]=true;
  if(closed)gameState.logisticsKingClaimed=true;
  $("rollResult").textContent=closed?"Bütün oyuncular Lojistik Kralı mesleğini reddetti. Meslek bu oyun için kapandı.":pawnNames[p]+" Lojistik Kralı teklifini reddetti. Diğer uygun oyunculara sunulabilir.";
 }
}
const fieldKingOfferModal=document.createElement("div");
fieldKingOfferModal.className="profession-offer-overlay hidden";
fieldKingOfferModal.innerHTML='<section class="profession-offer-card field-king-offer-card" role="dialog" aria-modal="true"><div class="profession-offer-art field-king-art"><svg viewBox="0 0 520 270" aria-hidden="true"><defs><linearGradient id="fieldKingSky" x2="0" y2="1"><stop stop-color="#52602e"/><stop offset="1" stop-color="#142019"/></linearGradient><linearGradient id="fieldKingGold" x2="0" y2="1"><stop stop-color="#fff0a7"/><stop offset="1" stop-color="#b27a28"/></linearGradient></defs><rect width="520" height="270" fill="url(#fieldKingSky)"/><circle cx="425" cy="54" r="36" fill="#f5d991" opacity=".3"/><path d="M0 200 95 150 180 190 280 125 390 190 470 145 520 180V270H0Z" fill="#263d25"/><g stroke="url(#fieldKingGold)" stroke-width="8" stroke-linecap="round" fill="none"><path d="M85 260Q120 180 105 110M155 260Q185 180 175 100M235 260Q265 180 250 105M315 260Q345 180 335 100M395 260Q425 180 410 110"/></g><g fill="#f4dc96"><path d="M105 120l-30-22 28 42 27-44zM175 110l-30-22 28 42 27-44zM250 115l-30-22 28 42 27-44zM335 110l-30-22 28 42 27-44zM410 120l-30-22 28 42 27-44z"/></g><path d="M190 68l18-32 26 22 26-30 26 30 26-22 18 32z" fill="url(#fieldKingGold)" stroke="#fff0b1" stroke-width="3"/><text x="260" y="252" fill="#fff0b1" font-size="17" text-anchor="middle" letter-spacing="4">TARIM AĞASI</text></svg></div><div class="profession-offer-content"><div class="profession-offer-kicker">ÖZEL MESLEK TEKLİFİ</div><h2>TARIM AĞASI</h2><p class="profession-offer-player" id="fieldKingOfferPlayer"></p><div class="profession-offer-divider"></div><h3>MESLEK AVANTAJLARI</h3><p class="profession-offer-description">İki TARLA kutusu arasında ışınlanabilirsin. Devlet vergilerinin hiçbirini ödemezsin. Diğer oyuncuların ödediği vergiler tarlalarda birikir; herhangi bir tarlaya geldiğinde biriken toplam parayı alırsın. Para iki tarlada aynı görünür ve bir kez alındığında ikisinin bakiyesi de sıfırlanır.</p><p class="profession-offer-note">Kabul edersen mevcut mesleğinin yerini Tarım Ağası alır.</p><div class="profession-offer-actions"><button type="button" class="profession-accept" id="acceptFieldKing">KABUL ET</button><button type="button" class="profession-reject" id="rejectFieldKing">REDDET</button></div></div></section>';
document.body.appendChild(fieldKingOfferModal);
function showFieldKingOffer(playerIndex){
 $("fieldKingOfferPlayer").textContent=pawnNames[playerIndex]+" için meslek teklifi";fieldKingOfferModal.classList.remove("hidden");
 return new Promise(resolve=>{const finish=v=>{fieldKingOfferModal.classList.add("hidden");resolve(v);};$("acceptFieldKing").onclick=()=>finish(true);$("rejectFieldKing").onclick=()=>finish(false);});
}
async function checkFieldKingOffer(playerIndex,landedSpaceIndex){
 if(gameState.fieldKingClaimed||spaces[landedSpaceIndex]?.[0]!=="TARLA"||gameState.fieldKingOfferShown?.[playerIndex]||professionRules.hasBeenOffered(gameState,playerIndex,"Tarım Ağası")||!professionRules.canOffer(gameState,playerIndex,"Tarım Ağası"))return false;
 gameState.fieldKingOfferShown=gameState.fieldKingOfferShown||[false,false,false,false];
 gameState.fieldKingOfferRejected=gameState.fieldKingOfferRejected||[false,false,false,false];
 gameState.fieldKingOfferShown[playerIndex]=true;professionRules.markOffered(gameState,playerIndex,"Tarım Ağası");
 const accepted=await showFieldKingOffer(playerIndex);
 if(accepted&&setPlayerProfession(playerIndex,"Tarım Ağası")){
  gameState.fieldKingClaimed=true;
  $("rollResult").textContent=pawnNames[playerIndex]+" artık Tarım Ağası oldu.";
  return true;
 }
 const closed=professionRules.reject(gameState,playerIndex,"Tarım Ağası");
 gameState.fieldKingOfferRejected[playerIndex]=true;
 if(closed)gameState.fieldKingClaimed=true;
 $("rollResult").textContent=closed?"Bütün oyuncular Tarım Ağası mesleğini reddetti. Meslek bu oyun için kapandı.":pawnNames[playerIndex]+" Tarım Ağası teklifini reddetti. Diğer uygun oyunculara sunulabilir.";
 return false;
}
function showProfessionOffer(playerIndex,profession="Gayrimenkul Kralı"){
 $("professionOfferTitle").textContent=profession.toLocaleUpperCase("tr-TR");
 $("professionOfferPlayer").textContent=pawnNames[playerIndex]+" için "+profession+" teklifi";
 $("professionOfferNote").textContent=gameState.pawnProfessions[playerIndex]?"Kabul edersen mevcut mesleğinin yerini "+profession+" alacak.":"Bu mesleği yalnızca bir oyuncu alabilir.";
 const description=professionOfferModal.querySelector(".profession-offer-description");
 const artBadge=professionOfferModal.querySelector(".profession-art-badge");
 if(profession==="Finans Baronu"){
  description.textContent="Tapu satın alırken, kira veya vergi öderken, ev yaparken ve ipoteği kaldırırken tutarın yarısını hemen ödersin. Kalan yarısı bir sonraki Başlangıç geçişinde otomatik tahsil edilir. Mesleği bıraksan bile daha önce oluşan taksit borçların ödenmeye devam eder.";
  if(artBadge)artBadge.textContent="💰";
 }else{
  description.textContent="Sahibi olduğun her tapuya, renk grubunun tamamına sahip olma ve evleri eşit dağıtma şartı olmadan dilediğin kadar geliştirme yapabilirsin. Dört evden sonra otel yapabilir, tapu değeri başlangıç değerinin iki katına ulaştığında gökdelene yükseltebilirsin. Gökdelen şartı değişmez.";
  if(artBadge)artBadge.textContent="♜";
 }
 professionOfferModal.classList.remove("hidden");
 return new Promise(resolve=>{
  const finish=accepted=>{professionOfferModal.classList.add("hidden");resolve(accepted);};
  $("acceptProfessionOffer").onclick=()=>finish(true);
  $("rejectProfessionOffer").onclick=()=>finish(false);
 });
}

async function checkFinanceBaronOffer(playerIndex){
 gameState.financeOfferShown=gameState.financeOfferShown||[false,false,false,false];
 if(gameState.financeOfferShown[playerIndex]||professionRules.hasBeenOffered(gameState,playerIndex,"Finans Baronu")||gameState.startPassCounts[playerIndex]>3||!professionRules.canOffer(gameState,playerIndex,"Finans Baronu"))return;
 gameState.financeOfferShown[playerIndex]=true;professionRules.markOffered(gameState,playerIndex,"Finans Baronu");
 const accepted=await showProfessionOffer(playerIndex,"Finans Baronu");
 if(accepted&&setPlayerProfession(playerIndex,"Finans Baronu")){
  $("rollResult").textContent=pawnNames[playerIndex]+" artık Finans Baronu oldu.";
 }else if(!accepted){
  const closed=professionRules.reject(gameState,playerIndex,"Finans Baronu");
  $("rollResult").textContent=closed?"Bütün oyuncular Finans Baronu mesleğini reddetti. Meslek bu oyun için kapandı.":pawnNames[playerIndex]+" Finans Baronu teklifini reddetti.";
 }
}

async function checkRealEstateKingOffer(playerIndex){
 if(gameState.realEstateKingClaimed||professionRules.hasBeenOffered(gameState,playerIndex,"Gayrimenkul Kralı")||!professionRules.canOffer(gameState,playerIndex,"Gayrimenkul Kralı"))return;
  const groups=new Set();
 Object.keys(gameState.propertyOwnership).forEach(key=>{
  const own=gameState.propertyOwnership[key],space=spaces[Number(key)];
  if(own&&BarutpolyEconomy.isDeedOwner(own,playerIndex)&&space&&space[3])groups.add(space[3]);
 });
 const hasTransport=Object.keys(gameState.propertyOwnership).some(key=>gameState.propertyOwnership[key]&&BarutpolyEconomy.isDeedOwner(gameState.propertyOwnership[key],playerIndex)&&transportNames.includes(spaces[Number(key)]?.[0]));
 if(groups.size<5||!hasTransport||gameState.startPassCounts[playerIndex]<2)return;
 gameState.professionOfferShown[playerIndex]=true;professionRules.markOffered(gameState,playerIndex,"Gayrimenkul Kralı");
 const accepted=await showProfessionOffer(playerIndex);
 if(accepted&&setPlayerProfession(playerIndex,"Gayrimenkul Kralı")){
  gameState.realEstateKingClaimed=true;
  $("rollResult").textContent=pawnNames[playerIndex]+" artık Gayrimenkul Kralı oldu.";
 }else if(!accepted){
  const closed=professionRules.reject(gameState,playerIndex,"Gayrimenkul Kralı");
  if(closed)gameState.realEstateKingClaimed=true;
  $("rollResult").textContent=closed?"Bütün oyuncular Gayrimenkul Kralı mesleğini reddetti. Meslek bu oyun için kapandı.":pawnNames[playerIndex]+" Gayrimenkul Kralı teklifini reddetti.";
 }
}
renderPawns();
updatePlayerPanels();
refreshBoardDevelopment();
refreshTransportStars();
syncTurnUI();
$("createRoom").onclick=()=>showRoom(true);
$("joinRoom").onclick=()=>showRoom(false);
function showRoom(create){
 onlineState.onlineRoomMode=create?"create":"join";
 $("lobby").classList.remove("hidden");$("game").classList.add("hidden");$("roomPanel").classList.remove("hidden");
 $("roomTitle").textContent=create?"Yeni oda oluştur":"Odaya katıl";
 $("roomCode").textContent="------";
 $("roomHint").textContent=create?"Oyuncu adını gir ve oda oluştur. Oda kodunu arkadaşlarınla paylaş.":"Oyuncu adını ve arkadaşının paylaştığı 6 haneli kodu gir.";
 $("joinCodeRow").classList.toggle("hidden",create);
 $("confirmRoomAction").textContent=create?"ODA OLUŞTUR":"ODAYA KATIL";$("confirmRoomAction").classList.remove("hidden");
 $("roomPlayers").innerHTML="";
 $("startOnlineGame").classList.add("hidden");
}
function serializeOnlineState(){
 const state=JSON.parse(JSON.stringify(gameState));
 if(state.activeAgreement)delete state.activeAgreement.modal;
 if(state.pendingDeedPayment)delete state.pendingDeedPayment.modal;
 if(state.pendingCoOwnership)delete state.pendingCoOwnership.modal;
 state.boardTileOrder=[...boardState.tileOrder];
 state.lastResult=$("rollResult")?.textContent||"";
 return state;
}
async function syncOnlineMutation(){
 if(!onlineState.isOnlineGame||!onlineState.activeOnlineRoom)return true;
 try{
  const snapshot=serializeOnlineState();
  await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,snapshot);
  onlineState.lastSyncedOnlineState=snapshot;
  return true;
 }catch(error){
  if(onlineState.lastSyncedOnlineState)applyOnlineSnapshot(onlineState.lastSyncedOnlineState);
  $("rollResult").textContent="Değişiklik diğer telefonlara aktarılamadı: "+(error.message||"Son kayıtlı durum geri yüklendi.");
  return false;
 }
}
function applyOnlineSnapshot(snapshot){
 if(!snapshot||typeof snapshot!=="object")return;
 const localAgreement=gameState.activeAgreement,localDeedOffer=gameState.pendingDeedPayment,localCoOffer=gameState.pendingCoOwnership;
 Object.keys(gameState).forEach(key=>{if(Object.prototype.hasOwnProperty.call(snapshot,key))gameState[key]=snapshot[key];});
 if(gameState.activeAgreement&&localAgreement&&gameState.activeAgreement.payer===localAgreement.payer&&gameState.activeAgreement.spaceIndex===localAgreement.spaceIndex)gameState.activeAgreement.modal=localAgreement.modal;
 if(gameState.pendingDeedPayment&&localDeedOffer&&gameState.pendingDeedPayment.payer===localDeedOffer.payer&&gameState.pendingDeedPayment.spaceIndex===localDeedOffer.spaceIndex)gameState.pendingDeedPayment.modal=localDeedOffer.modal;
 if(gameState.pendingCoOwnership&&localCoOffer&&gameState.pendingCoOwnership.payer===localCoOffer.payer&&gameState.pendingCoOwnership.selected===localCoOffer.selected)gameState.pendingCoOwnership.modal=localCoOffer.modal;
 if(Array.isArray(snapshot.boardTileOrder)&&snapshot.boardTileOrder.length===spaces.length){boardState.tileOrder=snapshot.boardTileOrder;buildBoard();}
 updateFieldBanks();renderPawns();updatePlayerPanels();refreshBoardDevelopment();refreshTransportStars();syncTurnUI();
 if(snapshot.lastResult!==undefined)$("rollResult").textContent=snapshot.lastResult;
  renderSharedCardNotice(gameState.sharedCardNotice);
 onlineState.lastSyncedOnlineState=serializeOnlineState();
 handleTradeSnapshot();handleAgreementSnapshot();
}

function showAgreementApproval(offer){
 const approver=offer.approver;
 if(offer.type==="installment"){
  $("installmentApprovalDescription").textContent=pawnNames[offer.payer]+" oyuncusu, "+offer.propertyName+" mülkünün "+offer.amount.toLocaleString("tr-TR")+" ₺ kirasını toplam "+(offer.amount*2).toLocaleString("tr-TR")+" ₺ olarak üç taksitte ödemek istiyor. Yönetim kurulu olan ilk tapu sahibi "+pawnNames[approver]+" olarak kabul ediyor musun?";
  installmentApproval.classList.remove("hidden");
 }else if(offer.type==="deed"){
  const names=(offer.selected||[]).map(i=>spaces[i]?.[0]||"Tapu").join(", ");
  $("deedPaymentApprovalDescription").textContent=pawnNames[offer.payer]+" oyuncusu "+offer.amount.toLocaleString("tr-TR")+" ₺ borcuna karşılık şu tapuları devretmek istiyor: "+names+". Yönetim kurulu olan ilk tapu sahibi olarak kabul ediyor musun?";
  deedPaymentApproval.classList.remove("hidden");
 }else if(offer.type==="coOwnership"){
  $("coOwnershipApprovalDescription").textContent=pawnNames[offer.payer]+" oyuncusu, "+spaces[offer.selected]?.[0]+" tapusunun %50 hissesini sana teklif ediyor. Yönetim kurulu olan ilk tapu sahibi olarak kabul ediyor musun? Kabulde kira borcu kapanır.";
  coOwnershipApproval.classList.remove("hidden");
 }
 agreementMenu.classList.add("hidden");
}
async function submitAgreementOffer(type,details={}){
 const a=gameState.activeAgreement;if(!a)return false;
 const approver=a.approver??a.recipient;
 gameState.pendingAgreementOffer={id:crypto.randomUUID?crypto.randomUUID():"agreement-"+Date.now(),type,status:"pending",payer:a.payer,approver,recipient:approver,amount:a.amount,spaceIndex:a.spaceIndex,propertyName:a.propertyName,...details};
 deedPaymentSelection.classList.add("hidden");
 coOwnershipSelection.classList.add("hidden");
 agreementMenu.classList.add("hidden");
 $("rollResult").textContent="Ödeme anlaşması "+pawnNames[approver]+" oyuncusunun onayına gönderildi.";
 if(!await syncOnlineMutation())return false;
 handleAgreementSnapshot();return true;
}
async function respondToAgreement(accepted){
 const offer=gameState.pendingAgreementOffer;
 if(!offer||offer.status!=="pending"||onlineState.onlineSeat!==offer.approver||!onlineState.activeOnlineRoom)return;
 installmentApproval.classList.add("hidden");deedPaymentApproval.classList.add("hidden");coOwnershipApproval.classList.add("hidden");
 try{
  const result=await BarutpolyMultiplayer.respondToPaymentAgreement(onlineState.activeOnlineRoom.id,offer.id,accepted);
  applyOnlineSnapshot(result.state);
 }catch(error){
  $("rollResult").textContent="Anlaşma yanıtı kaydedilemedi: "+(error.message||"Bağlantı hatası.");
  await BarutpolyMultiplayer.refreshRoom(onlineState.activeOnlineRoom.id).catch(()=>{});
 }
}
async function resolveAcceptedAgreementOffer(offer){
 if(!offer||agreementSnapshotState.lastProcessedOfferId===offer.id)return;
 agreementSnapshotState.lastProcessedOfferId=offer.id;
 if(offer.type==="installment"){
  await finishInstallmentAgreement();
 }else if(offer.type==="deed"){
  const pending=gameState.pendingDeedPayment||offer;
  const valid=(pending.selected||offer.selected||[]).filter(i=>gameState.propertyOwnership[i]?.owner===pending.payer&&(gameState.propertyOwnership[i]?.coOwner===undefined||gameState.propertyOwnership[i]?.coOwner===null));
  if(valid.length){
   valid.forEach(i=>{gameState.propertyOwnership[i].owner=offer.approver;if(gameState.propertyOwnership[i].mortgaged)gameState.propertyOwnership[i].mortgagedBy=offer.approver;});
   consumeAgreementRentBonus(gameState.activeAgreement);
   $("rollResult").textContent=pawnNames[offer.approver]+" tapu teklifini kabul etti. "+valid.map(i=>spaces[i][0]).join(", ")+" devredildi; "+pawnNames[pending.payer]+" oyuncusunun "+offer.amount.toLocaleString("tr-TR")+" ₺ borcu kapandı.";
   refreshBoardDevelopment();refreshTransportStars();updatePlayerPanels();
  }else $("rollResult").textContent="Seçilen tapular artık devredilemiyor; ödeme anlaşması iptal edildi.";
  deedPaymentApproval.classList.add("hidden");deedPaymentSelection.classList.add("hidden");
  const modal=gameState.activeAgreement?.modal;if(modal?.classList)modal.classList.add("hidden");
  gameState.pendingDeedPayment=null;gameState.activeAgreement=null;
  const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;if(done)done();
 }else if(offer.type==="coOwnership"){
  const pending=gameState.pendingCoOwnership||offer,deed=gameState.propertyOwnership[pending.selected];
  if(deed&&deed.owner===pending.payer&&(deed.coOwner===undefined||deed.coOwner===null)&&!deed.mortgaged){
   deed.coOwner=offer.approver;consumeAgreementRentBonus(gameState.activeAgreement);
   $("rollResult").textContent=pawnNames[pending.payer]+" ve "+pawnNames[offer.approver]+" oyuncuları "+spaces[pending.selected][0]+" tapusuna %50-%50 ortak oldu. Kira borcu anlaşmayla kapandı.";
   refreshBoardDevelopment();refreshTransportStars();updatePlayerPanels();
  }else $("rollResult").textContent="Bu tapu artık ortaklığa uygun değil; ödeme anlaşması iptal edildi.";
  coOwnershipApproval.classList.add("hidden");coOwnershipSelection.classList.add("hidden");
  const modal=gameState.activeAgreement?.modal;if(modal?.classList)modal.classList.add("hidden");
  gameState.pendingCoOwnership=null;gameState.activeAgreement=null;
  const done=window.__barutpolyResolveCard;window.__barutpolyResolveCard=null;if(done)done();
 }
 gameState.pendingAgreementOffer=null;
 await syncOnlineMutation();
}
function handleAgreementSnapshot(){
 if(!onlineState.isOnlineGame)return;
 const offer=gameState.pendingAgreementOffer;if(!offer)return;
 if(offer.status==="pending"){
  if(onlineState.onlineSeat===offer.approver&&agreementSnapshotState.lastIncomingOfferId!==offer.id){
   agreementSnapshotState.lastIncomingOfferId=offer.id;showAgreementApproval(offer);
  }else if(onlineState.onlineSeat===offer.payer){
   $("rollResult").textContent="Ödeme anlaşması yönetim kurulu olan ilk tapu sahibinin onayını bekliyor.";
  }
  return;
 }
 if(offer.status==="accepted"&&onlineState.onlineSeat===offer.payer){void resolveAcceptedAgreementOffer(offer);return;}
 if(offer.status==="rejected"&&onlineState.onlineSeat===offer.payer){
  agreementSnapshotState.lastProcessedOfferId=offer.id;
  const type=offer.type;gameState.pendingAgreementOffer=null;gameState.pendingDeedPayment=null;gameState.pendingCoOwnership=null;
  installmentApproval.classList.add("hidden");deedPaymentApproval.classList.add("hidden");coOwnershipApproval.classList.add("hidden");
  deedPaymentSelection.classList.add("hidden");coOwnershipSelection.classList.add("hidden");
  if(type==="installment"){
   const modal=gameState.activeAgreement?.modal;if(modal?.classList)modal.classList.remove("hidden");
   $("rollResult").textContent=pawnNames[offer.approver]+" taksitli ödeme teklifini reddetti. Normal kira ödemesi devam ediyor.";
   gameState.activeAgreement=null;
  }else{
   $("rollResult").textContent=pawnNames[offer.approver]+" anlaşma teklifini reddetti. Başka bir ödeme yöntemi seçebilirsin.";
   agreementMenu.classList.remove("hidden");
  }
  void syncOnlineMutation();
 }
}

function setOnlinePlayers(room){
 const players=Array.isArray(room.players)?room.players:[];
 onlineState.onlinePlayerCount=players.length;
 const ownId=BarutpolyMultiplayer.user?.id;
 onlineState.onlineSeat=players.findIndex(player=>player.user_id===ownId);
 players.forEach((player,index)=>{pawnNames[index]=player.name||("Oyuncu "+(index+1));});
 for(let i=players.length;i<4;i++)pawnNames[i]="Oyuncu "+(i+1);
 updatePlayerPanels();
}
function showOnlineGame(){
 $("lobby").classList.add("hidden");$("roomPanel").classList.add("hidden");
 const game=$("game"),entering=game.classList.contains("hidden");game.classList.remove("hidden");
 if(entering)game.classList.remove("is-entering");
 const note=document.querySelector(".prototype-note");if(note)note.textContent="Çevrim içi oyun: Her oyuncu kendi telefonundan yalnızca kendi sırası geldiğinde hamle yapabilir.";
 renderPawns();updatePlayerPanels();syncTurnUI();
}
function renderOnlineRoom(room){
 onlineState.activeOnlineRoom=room;setOnlinePlayers(room);
 $("roomCode").textContent=room.code||"------";
 $("roomTitle").textContent=room.status==="playing"?"Oyun başladı":"Oda hazır";
 const list=$("roomPlayers");list.innerHTML="";
 (room.players||[]).forEach((player,index)=>{
  const item=document.createElement("div");item.className="room-player";
  const label=document.createElement("span");label.textContent=(index===0?"👑 ":"")+" "+(player.name||("Oyuncu "+(index+1)));
  const state=document.createElement("small");state.textContent=player.departed?"Masadan ayrıldı":(index===0?"Oda sahibi":"Katıldı");
  item.append(label,state);list.appendChild(item);
 });
 const isHost=room.host_id===BarutpolyMultiplayer.user?.id;
 $("startOnlineGame").classList.toggle("hidden",!(isHost&&room.players.filter(player=>!player.departed).length>=2&&room.status==="waiting"));
 $("confirmRoomAction").classList.toggle("hidden",room.status!=="waiting"||!isHost&&onlineState.onlineRoomMode==="create");
 $("roomHint").textContent=room.status==="playing"?"Oyun devam ediyor. Oyun başladıktan sonra yeni oyuncu katılamaz.":("Oyuncular: "+room.players.filter(player=>!player.departed).length+"/4. En az 2 gerçek oyuncu katıldığında oyun başlayabilir.");
}
async function openRoom(create){
 const name=$("roomPlayerName").value.trim();
 if(name.length<2||name.length>20){$("roomHint").textContent="Oyuncu adı 2–20 karakter olmalı.";return;}
 const button=$("confirmRoomAction");button.disabled=true;
 try{
  const room=create?await BarutpolyMultiplayer.createRoom(name):await BarutpolyMultiplayer.joinRoom($("joinRoomCode").value,name);
  onlineState.activeOnlineRoom=room;setOnlinePlayers(room);
  localStorage.setItem("barutpolyOnlineRoom",room.code);localStorage.setItem("barutpolyOnlineName",name);
  renderOnlineRoom(room);
  $("roomCode").textContent=room.code;
  $("roomHint").textContent=create?"Oda oluşturuldu. Kodu arkadaşlarınla paylaş; en az bir gerçek oyuncu katılınca oyunu başlat.":"Odaya başarıyla katıldın. Oda sahibinin oyunu başlatmasını bekle.";
  if(room.status==="playing"&&room.state){onlineState.isOnlineGame=true;applyOnlineSnapshot(room.state);showOnlineGame();}
 }catch(error){
   const hint=$("roomHint"),message=String(error.message||"");
   if(error.code==="anonymous_provider_disabled"||error.error_code==="anonymous_provider_disabled"||message.toLowerCase().includes("anonymous sign-ins are disabled")){
    hint.textContent="Oda oluşturulamadı: Supabase anonim giriş özelliği kapalı. Authentication → Sign In / Providers bölümünden Anonymous Sign-Ins seçeneğini açmalısın. ";
    const link=document.createElement("a");link.href="https://supabase.com/dashboard/project/xftlhucduueruqcrresf/auth/providers";link.target="_blank";link.rel="noopener noreferrer";link.textContent="Supabase giriş ayarlarını aç";hint.appendChild(link);
   }else hint.textContent="Bağlantı hatası: "+(message||"Supabase bağlantısı kurulamadı.");
  }
 finally{button.disabled=false;}
}
$("confirmRoomAction").onclick=()=>openRoom(onlineState.onlineRoomMode==="create");
$("startOnlineGame").onclick=async()=>{
 if(!onlineState.activeOnlineRoom||!Array.isArray(onlineState.activeOnlineRoom.players)||onlineState.activeOnlineRoom.players.filter(player=>!player.departed).length<2){$("roomHint").textContent="Oyun için en az 2 gerçek oyuncunun odaya katılması gerekiyor.";return;}
 const button=$("startOnlineGame");button.disabled=true;
 try{
  Object.assign(gameState,JSON.parse(JSON.stringify(initialGameSnapshot)));
  gameState.playerAlive=[0,1,2,3].map(i=>onlineState.activeOnlineRoom.players.some((player,index)=>(player.seat??index)===i&&!player.departed));
  gameState.currentPlayer=onlineState.activeOnlineRoom.players.findIndex((player,index)=>(player.seat??index)>=0&&!player.departed);gameState.gameFinished=false;gameState.moving=false;
  const result=await BarutpolyMultiplayer.startGame(onlineState.activeOnlineRoom.id,serializeOnlineState());
  onlineState.activeOnlineRoom.status="playing";onlineState.activeOnlineRoom.state=result.state;
  onlineState.isOnlineGame=true;setOnlinePlayers(onlineState.activeOnlineRoom);applyOnlineSnapshot(result.state);showOnlineGame();
 }catch(error){$("roomHint").textContent="Oyun başlatılamadı: "+(error.message||"Bilinmeyen hata.");}
 finally{button.disabled=false;}
};
BarutpolyMultiplayer.onRoomChange=(room,change={})=>{
 const own=room.players?.find(player=>player.user_id===BarutpolyMultiplayer.user?.id);
 if(own?.departed){finishLocalDeparture();return;}
 renderOnlineRoom(room);
 if((room.status==="playing"||room.status==="finished")&&room.state){
  onlineState.isOnlineGame=true;
  if(change.stateChanged!==false)applyOnlineSnapshot(room.state);
  showOnlineGame();
 }
};
$("backLobby").onclick=()=>{$("roomPanel").classList.add("hidden");};
// Kayıtlı oda bilgisi sayfa yenilendiğinde korunur; yalnızca açıkça masadan çıkınca silinir.
$("rollDice").onclick=async()=>{
 if(gameState.moving||gameState.gameFinished||gameState.currentPlayer<0||!gameState.playerAlive[gameState.currentPlayer])return;
 const button=$("rollDice");
 gameState.moving=true;
 button.disabled=true;
 const releaseRollLock=()=>{gameState.moving=false;button.disabled=false;syncTurnUI();};
 gameState.forcedTurnEndThisMove=false;
 await checkRealEstateKingOffer(gameState.currentPlayer);
 const jailPlayer=gameState.currentPlayer;
 let jailAction="none";
 if(gameState.jailedPlayers[jailPlayer]){
  if(gameState.jailTurns[jailPlayer]>=2){
   const paid=await collectJailFee(jailPlayer);if(!paid){releaseRollLock();return;}
   gameState.jailedPlayers[jailPlayer]=false;gameState.jailTurns[jailPlayer]=0;jailAction="forced-payment";
   $("rollResult").textContent=pawnNames[jailPlayer]+" üçüncü gelişinde zorunlu 500 ₺ ödeyerek hapishaneden çıktı.";
  }else{
   const choice=await showJailChoice(jailPlayer);
   if(choice==="pay"){
    const paid=await collectJailFee(jailPlayer);if(!paid){releaseRollLock();return;}
    gameState.jailedPlayers[jailPlayer]=false;gameState.jailTurns[jailPlayer]=0;jailAction="paid";
    $("rollResult").textContent=pawnNames[jailPlayer]+" 500 ₺ ödeyerek hapishaneden çıktı.";
   }else jailAction="double-attempt";
  }
 }
 const dice=$("diceDisplay"),result=$("rollResult");
 const renderClassicDice=(values,rolling=false)=>{
  dice.classList.toggle("dice-rolling",rolling);
  dice.innerHTML=values.map((value,index)=>'<span class="classic-die" data-value="'+value+'" style="--die-delay:'+index*55+'ms" aria-label="'+value+' nokta"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>').join("");
 };
 renderClassicDice([1,1],true);
 
 dice.classList.remove("dice-rolling");
 // Ağırlıklı zar dağılımı: çift %10, toplam 2–7 %50, toplam 8–12 %40.
 // 7 iki aralıkta geçtiği için alt aralığa dahil edildi; yüksek aralık 8–12.
 let a,b;
 const chance=Math.random();
 if(chance<0.10){
   const doubles=[1,2,3,4,5,6];
   a=b=doubles[Math.floor(Math.random()*doubles.length)];
 }else{
   const low=chance<0.60;
   const sums=[];
   for(let total=low?2:8;total<=(low?7:12);total++){
     for(let first=1;first<=6;first++){
       const second=total-first;
       if(second>=1&&second<=6&&first!==second)sums.push([first,second]);
     }
   }
   [a,b]=sums[Math.floor(Math.random()*sums.length)];
 }
 const steps=a+b;
  gameState.lastDiceTotal=steps;
  renderClassicDice([a,b],true);
 
 dice.classList.remove('dice-rolling');
 const rollingPlayer=gameState.currentPlayer;
 if(jailAction==="double-attempt"&&a!==b){
  gameState.jailTurns[rollingPlayer]++;
  result.textContent=pawnNames[rollingPlayer]+" çift zar atamadı; hapishanede kalıyor.";
  gameState.currentPlayer=nextActivePlayer(rollingPlayer);if(gameState.currentPlayer<0)gameState.gameFinished=true;
  syncTurnUI();gameState.moving=false;button.disabled=false;return;
 }
 if(jailAction==="double-attempt"&&a===b){gameState.jailedPlayers[rollingPlayer]=false;gameState.jailTurns[rollingPlayer]=0;jailAction="released-double";}
 result.textContent=a+" + "+b+" = "+steps+" adım";
 let passedStart=false;
 for(let step=0;step<steps;step++){
   const next=(gameState.pawnPositions[rollingPlayer]+1)%boardState.tileOrder.length;
   if(next===0)passedStart=true;
   gameState.pawnPositions[rollingPlayer]=next;
   gameState.propertyOwnership && Object.keys(gameState.propertyOwnership).forEach(key=>{if(boardState.tileOrder[next]===Number(key)&&gameState.propertyOwnership[key]?.owner===rollingPlayer)countDeedLap(Number(key),rollingPlayer);});
 }
 renderPawns();
 if(passedStart){
   gameState.startPassCounts[rollingPlayer]++;
   const startReward=gameState.pawnProfessions[rollingPlayer]==="Enerji Baronu"?4000:(gameState.farmApprenticeBonus[rollingPlayer]?3000:2000);
   gameState.farmApprenticeBonus[rollingPlayer]=false;
   addPlayerIncome(rollingPlayer,startReward);
   await chargePublicFundAudit(rollingPlayer);
   const installmentsPaid=await processInstallments(rollingPlayer);
   updatePlayerPanels();
   if(!installmentsPaid){gameState.moving=false;button.disabled=false;syncTurnUI();return;}
   if(installmentsPaid==="turn-ended"){
    gameState.currentPlayer=nextActivePlayer(rollingPlayer);
    result.textContent+=" • Borç tahsil edildi. Sıra: "+(gameState.currentPlayer>=0?pawnNames[gameState.currentPlayer]:"Oyun bitti");
    if(gameState.currentPlayer<0)gameState.gameFinished=true;
    updatePlayerPanels();syncTurnUI();gameState.moving=false;button.disabled=false;return;
   }
   result.textContent+=" • Başlangıçtan geçtin: +"+startReward.toLocaleString("tr-TR")+" ₺";
   await checkFinanceBaronOffer(rollingPlayer);
   await checkRealEstateKingOffer(rollingPlayer);
 }
 const landedSpaceIndex=boardState.tileOrder[gameState.pawnPositions[rollingPlayer]];
 const landedSpace=spaces[landedSpaceIndex];
 if(landedSpace&&landedSpace[0]==="TARLA"){
  await checkFieldKingOffer(rollingPlayer,landedSpaceIndex);
  await handleFieldKingLanding(rollingPlayer,landedSpaceIndex);
 }
 if(landedSpace&&transportNames.includes(landedSpace[0]))await checkLogisticsKingOffer(rollingPlayer);
 if(landedSpace&&landedSpace[0]==="Gelir Vergisi"){
  const earned=gameState.totalEarned[rollingPlayer],taxAmount=Math.floor(earned*0.10);
  if(gameState.pawnProfessions[rollingPlayer]==="Tarım Ağası"){result.textContent+=" • Tarım Ağası olduğun için vergiden muafsın.";await showTaxExemption();}
  else{const paid=await showIncomeTaxModal(rollingPlayer,earned,taxAmount);if(paid)result.textContent+=" • "+taxAmount.toLocaleString("tr-TR")+" ₺ gelir vergisi ödendi.";else result.textContent+=" • Gelir vergisi ödemesi tamamlanamadı.";}
  updatePlayerPanels();
 }
 if(landedSpace&&landedSpace[0]==="Şans"){result.textContent+=" • Şans kartı";await showChanceCard(rollingPlayer);}
 if(landedSpace&&landedSpace[0]==="Kamu Fonu"){result.textContent+=" • Kamu Fonu kartı";await showPublicFundCard(rollingPlayer);if(gameState.forcedTurnEndThisMove){gameState.currentPlayer=nextActivePlayer(rollingPlayer);if(gameState.currentPlayer<0)gameState.gameFinished=true;syncTurnUI();gameState.moving=false;button.disabled=false;return;}}
 if(landedSpace&&landedSpace[0]==="HAPSE GİR"){
   if(sendPlayerToJail(rollingPlayer))result.textContent+=" • Hapse girdin; çift zar hakkın olsa bile bu tur sona erdi.";
   else{result.textContent+=" • Tarım Ağası olduğun için hapisten muafsın.";await showJailExemption();}
 }else if(landedSpace && landedSpace[3]){
   result.textContent+=" • "+landedSpace[0]+" tapusu";
   await showDeedCard(landedSpaceIndex);
 }else if(landedSpace && ["Liman","Tren Garı","Havalimanı","Otobüs Terminali"].includes(landedSpace[0])){
   result.textContent+=" • "+landedSpace[0]+" ulaşım kartı";
   await showTransportCard(landedSpaceIndex);
 }else if(landedSpace && ["Elektrik Santrali","Su Deposu"].includes(landedSpace[0])){
   result.textContent+=" • "+landedSpace[0]+" enerji kartı";
   await showEnergyCard(landedSpaceIndex);
 }
 if(!gameState.playerAlive[rollingPlayer]){
   gameState.currentPlayer=nextActivePlayer(rollingPlayer);
   if(gameState.currentPlayer<0)gameState.gameFinished=true;
 }else if(gameState.jailedPlayers[rollingPlayer]){
   gameState.currentPlayer=nextActivePlayer(rollingPlayer);
 }else if(a===b&&jailAction==="none"){
   result.textContent+=" • ÇİFT ZAR! "+pawnNames[rollingPlayer]+" tekrar oynayacak.";
   gameState.currentPlayer=rollingPlayer;
 }else{
   gameState.currentPlayer=nextActivePlayer(rollingPlayer);
   if(gameState.currentPlayer>=0)result.textContent+=" • Sıradaki: "+pawnNames[gameState.currentPlayer];else{gameState.gameFinished=true;result.textContent+=" • Oyun sona erdi.";}
 }
 syncTurnUI();
 gameState.moving=false;button.disabled=false;
};
const localRollHandler=$("rollDice").onclick;
$("rollDice").onclick=async()=>{
 if(onlineState.isOnlineGame&&onlineState.onlineSeat!==gameState.currentPlayer)return;
 try{
  await localRollHandler();
 }catch(error){
  // Bekleyen bir kart/ödeme penceresi hata verirse tur kilidi açık kalmasın.
  gameState.moving=false;
  syncTurnUI();
  $("rollResult").textContent="Hamle tamamlanamadı; zar tekrar denenebilir. Hata: "+(error.message||"Bilinmeyen hata.");
  console.error("Barutpoly tur hatası:",error);
  return;
 }
 if(onlineState.isOnlineGame&&onlineState.activeOnlineRoom){
  try{await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());onlineState.lastSyncedOnlineState=serializeOnlineState();}
  catch(error){if(onlineState.lastSyncedOnlineState)applyOnlineSnapshot(onlineState.lastSyncedOnlineState);$("rollResult").textContent="Senkronizasyon başarısız: "+(error.message||"Son oyun durumu geri yüklendi.");}
 }
};
$("bankruptPlayer").onclick=async()=>{
 if(onlineState.isOnlineGame&&onlineState.onlineSeat!==gameState.currentPlayer)return;
 const before=JSON.stringify(serializeOnlineState());bankruptCurrentPlayer();
 if(onlineState.isOnlineGame&&before!==JSON.stringify(serializeOnlineState())&&onlineState.activeOnlineRoom){
  try{await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());onlineState.lastSyncedOnlineState=serializeOnlineState();}
  catch(error){if(onlineState.lastSyncedOnlineState)applyOnlineSnapshot(onlineState.lastSyncedOnlineState);$("rollResult").textContent="İflas işlemi eşitlenemedi; son kayıtlı durum geri yüklendi.";}
 }
};
function finishLocalDeparture(){
 localStorage.removeItem("barutpolyOnlineRoom");localStorage.removeItem("barutpolyOnlineName");
 onlineState.isOnlineGame=false;onlineState.onlineSeat=-1;onlineState.activeOnlineRoom=null;onlineState.lastSyncedOnlineState=null;
 BarutpolyMultiplayer.disconnect();
 $("game").classList.add("hidden");$("roomPanel").classList.add("hidden");$("lobby").classList.remove("hidden");
 $("roomHint").textContent="Masadan ayrıldın. Bu oyuna tekrar katılamazsın.";
 $("roomTitle").textContent="Oyundan ayrıldın";
}
$("exitGame").onclick=async()=>{
 const room=onlineState.activeOnlineRoom;
 if(onlineState.isOnlineGame&&room){
  $("exitGame").disabled=true;
  try{await BarutpolyMultiplayer.leaveRoom(room.id);finishLocalDeparture();}
  catch(error){$("rollResult").textContent="Masadan ayrılamadın: "+(error.message||"Bağlantı hatası.");}
  finally{$("exitGame").disabled=false;}
 }else{$("game").classList.add("hidden");$("lobby").classList.remove("hidden");}
};
async function restoreSavedOnlineRoom(){
 const savedCode=localStorage.getItem("barutpolyOnlineRoom");
 if(!savedCode)return;
 const savedName=localStorage.getItem("barutpolyOnlineName")||"";
 try{
  const room=await BarutpolyMultiplayer.restoreRoom(savedCode);
  onlineState.activeOnlineRoom=room;
  onlineState.onlineRoomMode=room.host_id===BarutpolyMultiplayer.user?.id?"create":"join";
  const own=room.players?.find(player=>player.user_id===BarutpolyMultiplayer.user?.id);
  $("roomPlayerName").value=savedName||own?.name||"";
  setOnlinePlayers(room);
  renderOnlineRoom(room);
  $("confirmRoomAction").classList.add("hidden");
  if((room.status==="playing"||room.status==="finished")&&room.state){
   onlineState.isOnlineGame=true;
   applyOnlineSnapshot(room.state);
   showOnlineGame();
  }else{
   $("lobby").classList.remove("hidden");
   $("game").classList.add("hidden");
   $("roomPanel").classList.remove("hidden");
  }
  $("roomHint").textContent=room.status==="waiting"
   ?"Odaya yeniden bağlandın. Oyuncular bekleniyor."
   :"Oyun kaldığı yerden geri yüklendi.";
 }catch(error){
  $("roomHint").textContent="Kayıtlı odaya otomatik bağlanılamadı: "+(error.message||"Bağlantı hatası.")+" Oda kaydı silinmedi; yeniden deneyebilirsin.";
  $("lobby").classList.remove("hidden");
  $("game").classList.add("hidden");
  $("roomPanel").classList.remove("hidden");
  $("roomTitle").textContent="Odaya yeniden bağlanılamadı";
  $("roomCode").textContent=savedCode;
 }
}
void restoreSavedOnlineRoom();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
