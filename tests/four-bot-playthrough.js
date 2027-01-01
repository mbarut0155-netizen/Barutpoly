/* Four independent browser bots exercise the real multiplayer client and Supabase room. */
const { chromium } = require("playwright");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const mime = {".html":"text/html",".js":"text/javascript",".css":"text/css",".webmanifest":"application/manifest+json",".jpg":"image/jpeg",".png":"image/png"};
const server = http.createServer((req,res)=>{
  const requestedPath = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  const pathname = requestedPath === "/" ? "/index.html" : requestedPath;
  const file = path.resolve(root, "."+pathname);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.readFile(file,(error,data)=>{
    if(error){res.writeHead(404).end("Not found");return;}
    res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-store"});res.end(data);
  });
});

const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function visiblePromptAction(page){
  return page.evaluate(()=>{
    const visible=el=>{if(!el)return false;for(let node=el;node&&node!==document.body;node=node.parentElement){const style=getComputedStyle(node);if(node.classList?.contains("hidden")||style.display==="none"||style.visibility==="hidden")return false;}return true;};
    const click=el=>{if(el&&!el.disabled){el.click();return el.id||el.textContent.trim().slice(0,40)||el.className;}return null;};
    const forced=document.querySelector(".forced-installment-overlay");
    if(visible(forced)){
      const assetButton=forced.querySelector("[data-sell-house]")||forced.querySelector("[data-mortgage]");
      if(assetButton)return click(assetButton);
    }
    for(const selector of ["#deedModal","#transportModal","#energyModal"]){
      const modal=document.querySelector(selector);
      if(visible(modal)){const buy=modal.querySelector(".deed-buy");if(buy&&!buy.disabled)return click(buy);const pass=modal.querySelector(".deed-pass");if(pass&&!pass.disabled)return click(pass);}
    }
    const taxModal=document.querySelector(".income-tax-modal");
    if(visible(taxModal)){
      const pay=taxModal.querySelector(".income-tax-pay");
      if(pay&&!pay.disabled)return click(pay);
    }
    const tradeAccept=document.querySelector("#acceptTrade");
    if(visible(document.querySelector("#tradeModal"))&&tradeAccept&&!tradeAccept.disabled)return click(tradeAccept);
    const tradeReject=document.querySelector("#rejectTrade");
    if(visible(document.querySelector("#tradeModal"))&&tradeReject)return click(tradeReject);
    const special=[
      ["#rollForJail"],["#payJailFee"],["#stayOnField"],["#closeChanceCard"],["#closeTaxExemption"],["#closeJailExemption"],
      ["#acceptFieldKing"],["#acceptLogisticsOffer"],["#acceptProfessionOffer"],
      ["#closePlayerAssets"],["#closeAgreementMenu"]
    ];
    const chance=document.querySelector(".chance-card-overlay");
    if(visible(chance)){
      const choice=chance.querySelector("#chanceCardChoices button:not(:disabled)") ||
        [...chance.querySelectorAll("button:not(:disabled)")].find(button=>/KABUL ET|REDDET|DEVAM ET|SEÇ/i.test(button.textContent));
      if(choice)return click(choice);
      const close=chance.querySelector("#closeChanceCard");
      if(close)return click(close);
    }
    for(const [selector] of special){const el=document.querySelector(selector);if(visible(el)&&el.closest(".chance-card-overlay,.profession-offer-overlay,.farm-destination-overlay,.deed-overlay")){const result=click(el);if(result)return result;}}
    const overlays=[...document.querySelectorAll(".profession-offer-overlay,.farm-destination-overlay,.deed-overlay")].filter(visible);
    for(const overlay of overlays){
      const buttons=[...overlay.querySelectorAll("button:not(:disabled)")];
      if(!buttons.length)continue;
      const preferred=buttons.find(b=>/KABUL|SATIN AL|ÖDE|DEVAM|KULLAN|KAPAT|PAS GEÇ|REDDET|VAZGEÇ/i.test(b.textContent));
      return click(preferred||buttons[0]);
    }
    return null;
  });
}
async function settleTurn(page, timeoutMs=30000){
  const start=Date.now();
  while(Date.now()-start<timeoutMs){
    const action=await visiblePromptAction(page).catch(()=>null);
    if(action)await sleep(180);
    // DOM click fallback: profession cards can arrive while the online state is
    // still settling; use Playwright's real click if the in-page helper did not
    // close the active choice panel.
    const professionChoice=page.locator(".chance-card-overlay:not(.hidden) #chanceCardChoices button:not(:disabled)").first();
    if(await professionChoice.count()){
      // The card panel now rotates during entry; dispatch the visible choice
      // directly so the animation's moving hit target cannot stall bot tests.
      await professionChoice.evaluate(button=>button.click()).catch(()=>{});
      await sleep(220);
    }
    const state=await page.evaluate(()=>{
      const button=document.querySelector("#rollDice");
      const modal=[...document.querySelectorAll(".deed-overlay,.chance-card-overlay,.profession-offer-overlay,.farm-destination-overlay,.income-tax-modal")].some(el=>!el.classList.contains("hidden")&&getComputedStyle(el).display!=="none");
      return {enabled:!!button&&!button.disabled,moving:typeof gameState!=="undefined"&&gameState.moving,modal,turn:document.querySelector("#turnName")?.textContent,result:document.querySelector("#rollResult")?.textContent};
    });
    if(!state.moving&&!state.modal)return state;
    await sleep(180);
  }
  const diagnostic=await page.evaluate(()=>({seat:onlineState.onlineSeat,currentPlayer:gameState.currentPlayer,turn:document.querySelector("#turnName")?.textContent,rollDisabled:document.querySelector("#rollDice")?.disabled,moving:gameState.moving,result:document.querySelector("#rollResult")?.textContent,visible:[...document.querySelectorAll(".deed-overlay,.chance-card-overlay,.profession-offer-overlay,.farm-destination-overlay,.income-tax-modal")].filter(el=>!el.classList.contains("hidden")).map(el=>({id:el.id||el.className,text:el.innerText,buttons:[...el.querySelectorAll("button")].map(b=>({id:b.id,text:b.textContent,disabled:b.disabled,display:getComputedStyle(b).display,visibility:getComputedStyle(b).visibility}))}))}));
  throw new Error("Bot turu tamamlayamadı: "+JSON.stringify(diagnostic));
}
async function waitForTurn(pages, timeoutMs=35000){
  const start=Date.now();
  while(Date.now()-start<timeoutMs){
    for(let seat=0;seat<pages.length;seat++){
      await visiblePromptAction(pages[seat]).catch(()=>null);
      const ready=await pages[seat].evaluate(()=>{
        const button=document.querySelector("#rollDice");
        const modal=[...document.querySelectorAll(".deed-overlay,.chance-card-overlay,.profession-offer-overlay,.farm-destination-overlay,.income-tax-modal")].some(el=>!el.classList.contains("hidden")&&getComputedStyle(el).display!=="none");
        return !!button&&!button.disabled&&!modal&&onlineState.onlineSeat===gameState.currentPlayer&&!(typeof gameState!=="undefined"&&gameState.moving);
      }).catch(()=>false);
      if(ready)return seat;
    }
    await sleep(250);
  }
  const state=await Promise.all(pages.map(p=>p.evaluate(()=>({seat:onlineState.onlineSeat,currentPlayer:gameState.currentPlayer,turn:document.querySelector("#turnName")?.textContent,disabled:document.querySelector("#rollDice")?.disabled,moving:gameState.moving,modal:[...document.querySelectorAll(".deed-overlay,.chance-card-overlay,.profession-offer-overlay,.farm-destination-overlay,.income-tax-modal")].filter(el=>!el.classList.contains("hidden")).map(el=>el.id||el.className),result:document.querySelector("#rollResult")?.textContent}))));
  throw new Error("Hiçbir botun sırası etkinleşmedi: "+JSON.stringify(state));
}

(async()=>{
  let browser;
  const contexts=[],pages=[],pageErrors=[];
  let fifthPage=null;
  try{
    await new Promise(resolve=>server.listen(4173,"127.0.0.1",resolve));
    browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
    for(let seat=0;seat<4;seat++){
      const context=await browser.newContext();
      contexts.push(context);
      const page=await context.newPage();
      page.setDefaultTimeout(10000);
      page.on("pageerror",error=>pageErrors.push("Bot "+(seat+1)+": "+error.message));
      page.on("dialog",dialog=>dialog.accept().catch(()=>{}));
      pages.push(page);
      await page.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
    }
    await pages[0].click("#createRoom");
    await pages[0].locator("#roomPlayerName").fill("Test Bot 1");
    await pages[0].click("#confirmRoomAction");
    try{
      await pages[0].waitForFunction(()=>document.querySelector("#roomCode")?.textContent.trim().match(/^\d{6}$/),{timeout:20000});
    }catch(error){
      const hint=await pages[0].locator("#roomHint").textContent().catch(()=>"no room hint");
      throw new Error("Oda oluşturma başarısız: "+hint+" | Tarayıcı hataları: "+pageErrors.join(" | "));
    }
    const code=await pages[0].locator("#roomCode").textContent();
    for(let seat=1;seat<4;seat++){
      await pages[seat].click("#joinRoom");
      await pages[seat].locator("#roomPlayerName").fill("Test Bot "+(seat+1));
      await pages[seat].locator("#joinRoomCode").fill(code.trim());
      await pages[seat].click("#confirmRoomAction");
      await pages[seat].waitForFunction(()=>document.querySelector("#roomPlayers")?.querySelectorAll(".room-player").length>=2,{timeout:20000});
    }
    await pages[0].waitForFunction(()=>document.querySelector("#roomPlayers")?.querySelectorAll(".room-player").length===4,{timeout:30000});
    // Fifth independent client must be rejected while the room is waiting and after it starts.
    const fifthContext=await browser.newContext();contexts.push(fifthContext);
    fifthPage=await fifthContext.newPage();fifthPage.setDefaultTimeout(10000);
    fifthPage.on("pageerror",error=>pageErrors.push("Bot 5: "+error.message));
    await fifthPage.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
    await fifthPage.click("#joinRoom");
    await fifthPage.locator("#roomPlayerName").fill("Test Bot 5");
    await fifthPage.locator("#joinRoomCode").fill(code.trim());
    await fifthPage.click("#confirmRoomAction");
    await fifthPage.waitForFunction(()=>/Oda dolu|En fazla 4 oyuncu/i.test(document.querySelector("#roomHint")?.textContent||""),{timeout:15000});
    console.log("Beşinci bağımsız botun bekleme odasına girişi doğru şekilde reddedildi.");
    await pages[0].click("#startOnlineGame");
    for(const page of pages)await page.waitForFunction(()=>!document.querySelector("#game")?.classList.contains("hidden"),{timeout:25000});
    await fifthPage.click("#confirmRoomAction").catch(()=>{});
    await fifthPage.waitForFunction(()=>/oyun başlamış|Oda bulunamadı/i.test(document.querySelector("#roomHint")?.textContent||""),{timeout:15000});
    console.log("Beşinci botun başlamış oyuna sonradan katılması da reddedildi.");

    // Reload one active player's tab and verify that the same authenticated seat
    // resumes the existing room and receives the exact persisted game snapshot.
    const reconnectBefore=await pages[2].evaluate(()=>({
      seat:onlineState.onlineSeat,
      roomId:onlineState.activeOnlineRoom?.id,
      currentPlayer:gameState.currentPlayer,
      balances:JSON.stringify(gameState.pawnBalances),
      positions:JSON.stringify(gameState.pawnPositions),
      ownership:JSON.stringify(gameState.propertyOwnership)
    }));
    await pages[2].reload({waitUntil:"domcontentloaded"});
    await pages[2].waitForFunction(({roomId,seat})=>(
      onlineState.isOnlineGame &&
      onlineState.onlineSeat===seat &&
      onlineState.activeOnlineRoom?.id===roomId &&
      !document.querySelector("#game")?.classList.contains("hidden")
    ),{roomId:reconnectBefore.roomId,seat:reconnectBefore.seat},{timeout:25000});
    const reconnectAfter=await pages[2].evaluate(()=>({
      seat:onlineState.onlineSeat,
      roomId:onlineState.activeOnlineRoom?.id,
      currentPlayer:gameState.currentPlayer,
      balances:JSON.stringify(gameState.pawnBalances),
      positions:JSON.stringify(gameState.pawnPositions),
      ownership:JSON.stringify(gameState.propertyOwnership)
    }));
    if(JSON.stringify(reconnectAfter)!==JSON.stringify(reconnectBefore)){
      throw new Error("Yenileme sonrası oyuncu aynı odaya/oyun durumuna dönemedi: "+JSON.stringify({before:reconnectBefore,after:reconnectAfter}));
    }
    console.log("Sayfa yenileme testi başarılı: oyuncu aynı kimlik, koltuk ve oyun durumuyla odaya döndü.");

    // Ödeme anlaşmaları: ortak tapuda ilk tapu sahibi tek karar vericidir.
    const agreementSpaces=await pages[0].evaluate(()=>({
      shared:BarutpolyBoard.spaces.findIndex(x=>x[0]==="Adana"),
      deed:BarutpolyBoard.spaces.findIndex(x=>x[0]==="Sinop"),
      coDeed:BarutpolyBoard.spaces.findIndex(x=>x[0]==="Gaziantep")
    }));
    await pages[0].evaluate(async({shared,deed,coDeed})=>{
      gameState.currentPlayer=0;gameState.pawnBalances[0]=15000;
      gameState.propertyOwnership={};
      gameState.propertyOwnership[shared]={owner:1,coOwner:2,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.propertyOwnership[deed]={owner:0,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.propertyOwnership[coDeed]={owner:0,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.pendingAgreementOffer=null;gameState.pendingDeedPayment=null;gameState.pendingCoOwnership=null;gameState.activeAgreement=null;
      await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());
    },agreementSpaces);
    await sleep(1200);
    await pages[0].evaluate(({shared})=>{void showDeedCard(shared);},agreementSpaces);
    await pages[0].click("#deedPass");
    await pages[0].click("#installmentPayment");
    try{await pages[1].waitForSelector("#installmentApproval:not(.hidden)",{timeout:15000});}
    catch(error){
      const diagnostics=await Promise.all(pages.slice(0,3).map(page=>page.evaluate(()=>({
        seat:onlineState.onlineSeat,currentPlayer:gameState.currentPlayer,online:onlineState.isOnlineGame,
        roomStatus:onlineState.activeOnlineRoom?.status,version:BarutpolyMultiplayer.version,
        offer:gameState.pendingAgreementOffer,result:document.querySelector("#rollResult")?.textContent,
        approvalVisible:!document.querySelector("#installmentApproval")?.classList.contains("hidden"),
        menuVisible:!document.querySelector("#agreementMenu")?.classList.contains("hidden")
      }))));
      throw new Error("Taksit onayı görünmedi. Durum: "+JSON.stringify(diagnostics)+" Tarayıcı hataları: "+pageErrors.join(" | "));
    }
    const secondOwnerSawInstallment=await pages[2].locator("#installmentApproval").evaluate(el=>!el.classList.contains("hidden"));
    if(secondOwnerSawInstallment)throw new Error("Ortak tapunun ikinci sahibi taksit onay ekranını gördü; yalnızca ilk tapu sahibi karar vermeli.");
    await pages[1].click("#acceptInstallments");
    await Promise.all(pages.map(page=>page.waitForFunction(()=>gameState.pendingAgreementOffer===null&&gameState.installmentDebts[0]?.length===1,{timeout:20000})));
    const installmentCheck=await pages[0].evaluate(()=>({balance:gameState.pawnBalances[0],debt:gameState.installmentDebts[0][0]?.remaining,owner1:gameState.pawnBalances[1],owner2:gameState.pawnBalances[2]}));
    if(JSON.stringify(installmentCheck.debt)!==JSON.stringify([13,13])||installmentCheck.owner1<7||installmentCheck.owner2<7)throw new Error("Ortak tapu taksit tahsilatı/gelir paylaşımı hatalı: "+JSON.stringify(installmentCheck));
    console.log("Taksit anlaşması başarılı: yalnızca ilk tapu sahibi onayladı; iki ortak kira gelirini paylaştı.");

    // Tapuyla ödeme: ret sonrası diğer anlaşma seçeneklerine dönülür, kabulde tapu ilk sahibe geçer.
    await pages[0].evaluate(async({shared,deed,coDeed})=>{
      gameState.currentPlayer=0;gameState.pawnBalances[0]=15000;
      gameState.propertyOwnership={};
      gameState.propertyOwnership[shared]={owner:1,coOwner:2,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.propertyOwnership[deed]={owner:0,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.propertyOwnership[coDeed]={owner:0,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.pendingAgreementOffer=null;gameState.pendingDeedPayment=null;gameState.pendingCoOwnership=null;gameState.activeAgreement=null;
      await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());
    },agreementSpaces);
    await sleep(1000);
    await pages[0].evaluate(({shared})=>{void showDeedCard(shared);},agreementSpaces);
    await pages[0].click("#deedPass");await pages[0].click("#deedPaymentOption");
    await pages[0].locator('#deedPaymentOwnedList input[value="'+agreementSpaces.deed+'"]').check();
    await pages[0].click("#sendDeedPayment");
    await pages[1].waitForSelector("#deedPaymentApproval:not(.hidden)",{timeout:15000});
    if(await pages[2].locator("#deedPaymentApproval").evaluate(el=>!el.classList.contains("hidden")))throw new Error("Tapuyla ödeme için ikinci ortak da onay ekranı gördü.");
    await pages[1].click("#rejectDeedPayment");
    await Promise.all(pages.map(page=>page.waitForFunction(()=>gameState.pendingAgreementOffer===null,{timeout:15000})));await pages[0].waitForSelector("#agreementMenu:not(.hidden)",{timeout:15000});
    await pages[0].click("#deedPaymentOption");
    await pages[0].locator('#deedPaymentOwnedList input[value="'+agreementSpaces.deed+'"]').check();
    await pages[0].click("#sendDeedPayment");
    await pages[1].waitForSelector("#deedPaymentApproval:not(.hidden)",{timeout:15000});
    await pages[1].click("#acceptDeedPayment");
    await Promise.all(pages.map(page=>page.waitForFunction(({deed})=>gameState.pendingAgreementOffer===null&&gameState.propertyOwnership[deed]?.owner===1,{deed:agreementSpaces.deed},{timeout:20000})));
    console.log("Tapuyla ödeme başarılı: ret sonrası menüye dönüldü, ilk sahibin kabulüyle tapu devredildi.");

    // Ortak et: ilk sahip tek onay verir; ret sonrası tekrar teklif edilebilir.
    await pages[0].evaluate(async({shared,coDeed})=>{
      gameState.currentPlayer=0;gameState.pawnBalances[0]=15000;
      gameState.propertyOwnership={};
      gameState.propertyOwnership[shared]={owner:1,coOwner:2,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.propertyOwnership[coDeed]={owner:0,houses:0,mortgaged:false,totalRentEarned:0,valuePenalty:0};
      gameState.pendingAgreementOffer=null;gameState.pendingDeedPayment=null;gameState.pendingCoOwnership=null;gameState.activeAgreement=null;
      await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());
    },agreementSpaces);
    await sleep(1000);
    await pages[0].evaluate(({shared})=>{void showDeedCard(shared);},agreementSpaces);
    await pages[0].click("#deedPass");await pages[0].click("#coOwnOption");
    await pages[0].locator('input[name="coOwnershipDeed"][value="'+agreementSpaces.coDeed+'"]').check();
    await pages[0].click("#sendCoOwnership");
    await pages[1].waitForSelector("#coOwnershipApproval:not(.hidden)",{timeout:15000});
    if(await pages[2].locator("#coOwnershipApproval").evaluate(el=>!el.classList.contains("hidden")))throw new Error("Ortak et işleminde ikinci ortak da onay ekranı gördü.");
    await pages[1].click("#rejectCoOwnership");
    await Promise.all(pages.map(page=>page.waitForFunction(()=>gameState.pendingAgreementOffer===null,{timeout:15000})));await pages[0].waitForSelector("#agreementMenu:not(.hidden)",{timeout:15000});
    await pages[0].click("#coOwnOption");
    await pages[0].locator('input[name="coOwnershipDeed"][value="'+agreementSpaces.coDeed+'"]').check();
    await pages[0].click("#sendCoOwnership");
    await pages[1].waitForSelector("#coOwnershipApproval:not(.hidden)",{timeout:15000});
    await pages[1].click("#acceptCoOwnership");
    await Promise.all(pages.map(page=>page.waitForFunction(({coDeed})=>gameState.pendingAgreementOffer===null&&gameState.propertyOwnership[coDeed]?.coOwner===1,{coDeed:agreementSpaces.coDeed},{timeout:20000})));
    console.log("Ortak et başarılı: ret sonrası menüye dönüldü, ilk sahibin kabulüyle %50 ortaklık kuruldu.");

    // Testleri temizle ve ana çok oyunculu senaryoya dön.
    await pages[0].evaluate(async()=>{
      Object.keys(gameState).forEach(key=>{if(Object.prototype.hasOwnProperty.call(initialGameSnapshot,key))gameState[key]=JSON.parse(JSON.stringify(initialGameSnapshot[key]));});
      gameState.currentPlayer=0;gameState.pendingAgreementOffer=null;gameState.pendingDeedPayment=null;gameState.pendingCoOwnership=null;gameState.activeAgreement=null;
      await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());
    });
    await sleep(1200);
    console.log("4 aktif bot ve 1 sınır kontrol botu aynı test senaryosunda çalıştı.");
    console.log("Bot koltukları:",JSON.stringify(await Promise.all(pages.map(p=>p.evaluate(()=>({seat:onlineState.onlineSeat,currentPlayer:gameState.currentPlayer,disabled:document.querySelector("#rollDice")?.disabled}))))));

    let completedTurns=0,tradeVerified=false;
    for(let attempt=0;attempt<120&&completedTurns<60;attempt++){
      if(await pages[0].evaluate(()=>gameState.gameFinished))break;
      let seat=await waitForTurn(pages);
      if(completedTurns>=12&&!tradeVerified&&seat===0){
        await pages[0].evaluate(async()=>{
          const spaces=BarutpolyBoard.spaces;
          const a=spaces.findIndex(x=>x[0]==="Adana"),b=spaces.findIndex(x=>x[0]==="Sinop");
          gameState.propertyOwnership[a]={owner:0,houses:1,totalRentEarned:0,valuePenalty:0};
          gameState.propertyOwnership[b]={owner:1,houses:0,totalRentEarned:0,valuePenalty:0};
          const snapshot=JSON.parse(JSON.stringify(gameState));snapshot.boardTileOrder=[...boardState.tileOrder];
          await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,snapshot);
        });
        await sleep(1200);
        const tradeIndices=await pages[0].evaluate(()=>({a:BarutpolyBoard.spaces.findIndex(x=>x[0]==="Adana"),b:BarutpolyBoard.spaces.findIndex(x=>x[0]==="Sinop")}));
        await pages[0].evaluate(()=>openPlayerAssets(0));
        await pages[0].click("#openTradeButton");
        await pages[0].click('[data-trade-player="1"]');
        const requested=await pages[0].locator('.trade-asset-list input[value]').count();
        if(requested<1)throw new Error("Bot 1'in takasa uygun tapusu görünmedi.");
        await pages[0].locator('.trade-asset-list input[value="'+tradeIndices.b+'"]').check();
        await pages[0].click("#tradeDone");
        await pages[0].locator('.trade-asset-list input[value="'+tradeIndices.a+'"]').check();
        await pages[0].click("#tradeDone");
        await pages[1].waitForSelector("#acceptTrade",{timeout:15000});
        await settleTurn(pages[1]);
        await pages[0].waitForFunction(()=>{
          const a=BarutpolyBoard.spaces.findIndex(x=>x[0]==="Adana"),b=BarutpolyBoard.spaces.findIndex(x=>x[0]==="Sinop");
          return gameState.propertyOwnership[a]?.owner===1&&gameState.propertyOwnership[a]?.houses===0&&gameState.propertyOwnership[b]?.owner===0;
        },{timeout:20000});
        tradeVerified=true;
        console.log("Botlar arası gerçek takas tamamlandı; tapu devri ve yapı iadesi doğrulandı.");
        // Zorunlu tahsilatta önce ev satışı, ardından ipotekle borç kapatma testi.
        await pages[0].evaluate(()=>{
          gameState.pawnBalances[0]=0;
          Object.keys(gameState.propertyOwnership).forEach(key=>{if(gameState.propertyOwnership[key]?.owner===0||gameState.propertyOwnership[key]?.coOwner===0)delete gameState.propertyOwnership[key];});
          gameState.propertyOwnership[38]={owner:0,houses:0,mortgaged:false,valuePenalty:0,totalRentEarned:0};
          gameState.propertyOwnership[39]={owner:0,houses:1,mortgaged:false,valuePenalty:0,totalRentEarned:0};
          window.__forcedDebtTest=collectMandatoryAmount(0,5000,1,38,"Bot zorunlu tahsilat testi");
        });
        await pages[0].waitForSelector(".forced-installment-overlay",{timeout:10000});
        await settleTurn(pages[0]);
        const debtPaid=await pages[0].evaluate(async()=>await window.__forcedDebtTest);
        const debtState=await pages[0].evaluate(()=>({balance:gameState.pawnBalances[0],recipientBalance:gameState.pawnBalances[1],mortgaged:gameState.propertyOwnership[38]?.mortgaged,houses:gameState.propertyOwnership[39]?.houses||0}));
        if(!debtPaid||!debtState.mortgaged||debtState.houses!==0||debtState.balance<0)throw new Error("Zorunlu tahsilat/ev satışı/ipotek testi başarısız: "+JSON.stringify(debtState));
        await pages[0].evaluate(async()=>{await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());});
        console.log("Zorunlu tahsilat tamamlandı: ev satışı ve ipotekle borç kapatıldı.");
        await settleTurn(pages[0]);
        seat=await waitForTurn(pages);
      }
      const clicked=await pages[seat].evaluate(()=>{
        const button=document.querySelector("#rollDice");
        const modal=[...document.querySelectorAll(".deed-overlay,.chance-card-overlay,.profession-offer-overlay,.farm-destination-overlay,.income-tax-modal")].some(el=>!el.classList.contains("hidden")&&getComputedStyle(el).display!=="none");
        if(!button||button.disabled||modal||onlineState.onlineSeat!==gameState.currentPlayer||(typeof gameState!=="undefined"&&gameState.moving))return false;
        button.click();
        return true;
      });
      if(!clicked)continue;
      await settleTurn(pages[seat]);
      completedTurns++;
      if(pageErrors.length)throw new Error("Tarayıcı hatası: "+pageErrors.join(" | "));
      await sleep(450);
    }
    const gameEndedNaturally=(await Promise.all(pages.map(page=>page.evaluate(()=>gameState.gameFinished).catch(()=>false)))).some(Boolean);
    if(completedTurns<60&&!gameEndedNaturally)throw new Error("60 gerçek bot turu tamamlanamadı; tamamlanan: "+completedTurns);
    if(!tradeVerified)throw new Error("60 turluk denemede botlar arası takas doğrulanamadı.");
    console.log("Tamamlanan gerçek bot turları: "+completedTurns);

    // Satılabilir varlığı kalmayan oyuncunun zorunlu ödemede otomatik iflasını doğrula.
    if(!gameEndedNaturally){
      const insolvencySeat=await waitForTurn(pages);
      await pages[insolvencySeat].evaluate(()=>{
        const player=onlineState.onlineSeat;
        gameState.pawnBalances[player]=0;
        Object.keys(gameState.propertyOwnership).forEach(key=>{
          const deed=gameState.propertyOwnership[key];
          if(deed&&(deed.owner===player||deed.coOwner===player))delete gameState.propertyOwnership[key];
        });
        window.__insolvencyTest=collectMandatoryAmount(player,5000,[],null,"Bot otomatik iflas testi");
      });
      const paid=await pages[insolvencySeat].evaluate(async()=>await window.__insolvencyTest);
      const insolvencyState=await pages[insolvencySeat].evaluate(()=>({seat:onlineState.onlineSeat,alive:gameState.playerAlive[onlineState.onlineSeat],currentPlayer:gameState.currentPlayer,finished:gameState.gameFinished}));
      if(paid!==false||insolvencyState.alive)throw new Error("Varlığı yetersiz oyuncunun otomatik iflası çalışmadı: "+JSON.stringify(insolvencyState));
      const insolvencyPublish=await pages[insolvencySeat].evaluate(async()=>{
        try{
          const result=await BarutpolyMultiplayer.publishState(onlineState.activeOnlineRoom.id,serializeOnlineState());
          return {ok:true,version:result.version};
        }catch(error){
          return {ok:false,name:error?.name,message:error?.message,code:error?.code,details:error?.details,hint:error?.hint,seat:onlineState.onlineSeat,currentPlayer:gameState.currentPlayer,version:BarutpolyMultiplayer.version};
        }
      });
      if(!insolvencyPublish.ok)throw new Error("Otomatik iflas sunucuya aktarılamadı: "+JSON.stringify(insolvencyPublish));
      console.log("Zorunlu ödeme karşılanamayınca otomatik iflas ve sıra devri doğrulandı.");
    }

    let bankruptcies=0;
    while(bankruptcies<3){
      const finishedOnAnyClient=(await Promise.all(pages.map(page=>page.evaluate(()=>gameState.gameFinished).catch(()=>false)))).some(Boolean);
      if(finishedOnAnyClient)break;
      const seat=await waitForTurn(pages);
      const didBankrupt=await pages[seat].evaluate(()=>{
        const button=document.querySelector("#bankruptPlayer");
        if(!button||button.disabled)return false;
        button.click();
        return true;
      });
      if(!didBankrupt)continue;
      await pages[seat].waitForFunction(()=>!gameState.playerAlive[onlineState.onlineSeat]||gameState.gameFinished,{timeout:10000});
      bankruptcies++;
      await sleep(700);
    }
    const finishSync=await Promise.all(pages.map(page=>page.waitForFunction(()=>gameState.gameFinished===true,{timeout:15000}).then(()=>true).catch(()=>false)));
    const finalStates=await Promise.all(pages.map(page=>page.evaluate(()=>({seat:onlineState.onlineSeat,finished:gameState.gameFinished,alive:gameState.playerAlive,currentPlayer:gameState.currentPlayer,result:document.querySelector("#rollResult")?.textContent}))));
    if(finishSync.some(done=>!done))throw new Error("Oyun bitişi tüm telefonlara ulaşmadı: "+JSON.stringify(finalStates));
    const final=finalStates[0];
    if(final.alive.filter(Boolean).length!==1||final.currentPlayer!==-1)throw new Error("İflas sonrası tek kazanan kalmadı: "+JSON.stringify(final));
    console.log("İflas senaryosu tamamlandı: "+JSON.stringify(final));
    // A departed user must not be able to rejoin the same waiting room.
    await fifthPage.click("#createRoom");
    await fifthPage.locator("#roomPlayerName").fill("Departure Host");
    await fifthPage.click("#confirmRoomAction");
    await fifthPage.waitForFunction(()=>document.querySelector("#roomCode")?.textContent.trim().match(/^\d{6}$/),{timeout:15000});
    const departureCode=await fifthPage.locator("#roomCode").textContent();
    await pages[0].reload({waitUntil:"domcontentloaded"});
    // The reload correctly restores the previous finished game. Leave it
    // explicitly before navigating to the separate departure test room.
    await pages[0].waitForFunction(()=>!document.querySelector("#game")?.classList.contains("hidden"),{timeout:15000});
    // Resolve any trade overlay restored with the finished snapshot before leaving.
    await visiblePromptAction(pages[0]);
    await pages[0].waitForFunction(()=>!document.querySelector("#tradeModal")||document.querySelector("#tradeModal").classList.contains("hidden"),{timeout:5000});
    await pages[0].click("#exitGame");
    await pages[0].click("#joinRoom");
    await pages[0].locator("#roomPlayerName").fill("Departing Bot");
    await pages[0].locator("#joinRoomCode").fill(departureCode.trim());
    await pages[0].click("#confirmRoomAction");
    await pages[0].waitForFunction(()=>document.querySelector("#roomPlayers")?.querySelectorAll(".room-player").length>=2,{timeout:15000});
    await pages[0].evaluate(async()=>{const id=onlineState.activeOnlineRoom?.id;if(!id)throw new Error("Ayrılma testi oda kimliği yok");await BarutpolyMultiplayer.leaveRoom(id);});
    await pages[0].reload({waitUntil:"domcontentloaded"});
    await pages[0].click("#joinRoom");
    await pages[0].locator("#roomPlayerName").fill("Departing Bot");
    await pages[0].locator("#joinRoomCode").fill(departureCode.trim());
    await pages[0].click("#confirmRoomAction");
    await pages[0].waitForFunction(()=>/Bu oyundan ayrıldığın için tekrar katılamazsın/i.test(document.querySelector("#roomHint")?.textContent||""),{timeout:15000});
    console.log("Odadan ayrılan oyuncunun aynı bekleme odasına yeniden katılması engellendi.");
    console.log("BEŞ İSTEMCİLİ KAPSAMLI ÇEVRİM İÇİ TESTİ BAŞARILI.");
  }catch(error){
    console.error("DÖRT BOT TESTİ BAŞARISIZ:",error.stack||error);
    if(pages.length)for(let i=0;i<pages.length;i++)await pages[i].screenshot({path:"bot-failure-"+(i+1)+".png",fullPage:true}).catch(()=>{});
    process.exitCode=1;
  }finally{
    // Her test oturumunu, arayüz görünürlüğünden bağımsız olarak odadan çıkar.
    for(const page of [...pages,...(fifthPage?[fifthPage]:[])]){
      await page.evaluate(async()=>{
        const roomId=onlineState?.activeOnlineRoom?.id;
        if(roomId)await BarutpolyMultiplayer.leaveRoom(roomId).catch(()=>{});
        BarutpolyMultiplayer.disconnect();
      }).catch(()=>{});
    }
    for(const context of contexts)await context.close().catch(()=>{});
    if(browser)await browser.close().catch(()=>{});
    server.close();
  }
})();
