/* Barutpoly profession offer/rejection lifecycle. */
(function(root){
 const names=["Gayrimenkul Kralı","Lojistik Kralı","Finans Baronu","Enerji Baronu","Tarım Ağası","Verilmiş Sadakası Olan"];
 function ensure(state){
  const players=Array.isArray(state.playerAlive)?state.playerAlive.length:4;
  state.professionRejected=state.professionRejected||{};
  state.professionOfferSeen=state.professionOfferSeen||{};
  state.professionPermanentlyClosed=state.professionPermanentlyClosed||{};
  names.forEach(name=>{
   if(!Array.isArray(state.professionRejected[name]))state.professionRejected[name]=Array(players).fill(false);
   else if(state.professionRejected[name].length<players)state.professionRejected[name]=state.professionRejected[name].concat(Array(players-state.professionRejected[name].length).fill(false));
   if(typeof state.professionPermanentlyClosed[name]!=="boolean")state.professionPermanentlyClosed[name]=false;
   if(!Array.isArray(state.professionOfferSeen[name]))state.professionOfferSeen[name]=Array(players).fill(false);
   else if(state.professionOfferSeen[name].length<players)state.professionOfferSeen[name]=state.professionOfferSeen[name].concat(Array(players-state.professionOfferSeen[name].length).fill(false));
  });
  return state;
 }
 function isRejected(state,player,name){ensure(state);return state.professionRejected[name]?.[player]===true;}
 function isClosed(state,name){ensure(state);return state.professionPermanentlyClosed[name]===true;}
 function hasBeenOffered(state,player,name){ensure(state);return state.professionOfferSeen[name]?.[player]===true;}
 function markOffered(state,player,name){ensure(state);if(!Number.isInteger(player)||player<0||player>=state.professionOfferSeen[name].length||hasBeenOffered(state,player,name))return false;state.professionOfferSeen[name][player]=true;return true;}
 function isHeldByOther(state,player,name){return Array.isArray(state.pawnProfessions)&&state.pawnProfessions.some((held,index)=>index!==player&&held===name);}
 function canOffer(state,player,name){
  ensure(state);
  return Number.isInteger(player)&&player>=0&&player<state.professionRejected[name].length&&
   state.playerAlive?.[player]!==false&&!isClosed(state,name)&&!isRejected(state,player,name)&&!isHeldByOther(state,player,name);
 }
 function reject(state,player,name){
  ensure(state);
  if(!Number.isInteger(player)||player<0||player>=state.professionRejected[name].length)return false;
  state.professionRejected[name][player]=true;
  const alive=state.playerAlive||state.professionRejected[name].map(()=>true);
  const active=alive.map((isAlive,index)=>isAlive?index:-1).filter(index=>index>=0);
  if(active.length&&active.every(index=>state.professionRejected[name][index]))state.professionPermanentlyClosed[name]=true;
  return state.professionPermanentlyClosed[name];
 }
 const api={names,ensure,isRejected,isClosed,isHeldByOther,hasBeenOffered,markOffered,canOffer,reject};
 root.BarutpolyProfessionRules=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
