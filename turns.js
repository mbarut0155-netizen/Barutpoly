/* Barutpoly tur sırası kuralları: elenen oyuncular atlanır. */
(function(root){
 function nextActivePlayer(from,playerAlive){
  if(!Array.isArray(playerAlive)||playerAlive.length===0)return -1;
  for(let step=1;step<=playerAlive.length;step++){
   const candidate=((from+step)%playerAlive.length+playerAlive.length)%playerAlive.length;
   if(playerAlive[candidate])return candidate;
  }
  return -1;
 }
 function remainingPlayers(playerAlive){return Array.isArray(playerAlive)?playerAlive.filter(Boolean).length:0;}
 const api={nextActivePlayer,remainingPlayers};
 root.BarutpolyTurns=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
