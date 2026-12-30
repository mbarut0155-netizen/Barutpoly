const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const app=fs.readFileSync(require.resolve("../app.js"),"utf8");

test("app.js ve economy.js sözdizimi hatasız",()=>{
 assert.doesNotThrow(()=>new Function(app));
 assert.doesNotThrow(()=>new Function(fs.readFileSync(require.resolve("../economy.js"),"utf8")));
});

test("tahta 40 kutu ve satın alınabilir türlerin sayısı sabit",()=>{
 const match=app.match(/const spaces\s*=\s*(\[[\s\S]*?\]);/);
 assert.ok(match,"spaces dizisi bulunamadı");
 const spaces=vm.runInNewContext("("+match[1]+")");
 assert.equal(spaces.length,40,"tahta 40 kutu olmalı");
 const cities=spaces.filter(s=>s[3]);
 const transport=spaces.filter(s=>["Liman","Tren Garı","Havalimanı","Otobüs Terminali"].includes(s[0]));
 const energy=spaces.filter(s=>["Elektrik Santrali","Su Deposu"].includes(s[0]));
 assert.equal(cities.length,22,"22 şehir tapusu olmalı");
 assert.equal(transport.length,4,"4 ulaşım tapusu olmalı");
 assert.equal(energy.length,2,"2 enerji tapusu olmalı");
 assert.equal(cities.length+transport.length+energy.length,28,"28 satın alınabilir kutu olmalı");
});

test("şehir tapularında fiyat ve renk tanımı mevcut",()=>{
 const match=app.match(/const spaces\s*=\s*(\[[\s\S]*?\]);/);
 const spaces=vm.runInNewContext("("+match[1]+")");
 for(const s of spaces.filter(s=>s[3])) {
  assert.ok(Number(String(s[1]).replace(/\\./g,""))>0,s[0]+" fiyatı");
  assert.match(s[3],/^#[0-9a-f]{6}$/i,s[0]+" renk kodu");
 }
});

// Keep this regression suite active on the isolated refactor branch.
