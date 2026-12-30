/* Barutpoly meslek görsel tanımları: piyon simgesi ve CSS sınıfı. */
(function(root){
 const icons={
  "Gayrimenkul Kralı":{icon:"🏰",className:"realestate"},
  "Lojistik Kralı":{icon:"🚚",className:"logistics"},
  "Finans Baronu":{icon:"💰",className:"finance"},
  "Enerji Baronu":{icon:"⚡",className:"energy"},
  "Elektrik Baronu":{icon:"🔌",className:"energy"},
  "Tarım Kralı":{icon:"🌾",className:"farmer"},
  "Verilmiş Sadakası Olan":{icon:"🛟",className:"charity"},
  "Tarla Kralı":{icon:"🌾",className:"field-king"}
 };
 const api={icons};
 root.BarutpolyProfessions=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
