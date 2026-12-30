/* Barutpoly oyuncu başlangıç adları ve piyon renkleri. */
(function(root){
 const names=["Barut","Oyuncu 2","Oyuncu 3","Oyuncu 4"];
 const colors=["blue","red","green","gold"];
 const api={names,colors};
 root.BarutpolyPlayers=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
