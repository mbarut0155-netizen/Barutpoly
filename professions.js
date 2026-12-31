/* Yalnızca Barutpoly'de geçerli altı mesleğin piyon görselleri. */
(function(root){
 const icons={
  "Gayrimenkul Kralı":{icon:"🏰",className:"realestate"},
  "Lojistik Kralı":{icon:"🚚",className:"logistics"},
  "Finans Baronu":{icon:"💰",className:"finance"},
  "Enerji Baronu":{icon:"⚡",className:"energy"},
  "Tarım Ağası":{icon:"🌾",className:"farmer"},
  "Verilmiş Sadakası Olan":{icon:"🛟",className:"charity"}
 };
 const api={icons};
 root.BarutpolyProfessions=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
