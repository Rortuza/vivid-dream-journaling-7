(function(){
'use strict';
const THEME_KEY="dj_theme";
function setTheme(t){document.documentElement.setAttribute("data-theme",t);localStorage.setItem(THEME_KEY,t);}
function inferTheme(){const d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)return"night";const h=new Date().getHours();return(h>=7&&h<=18)?"day":"night";}
setTheme(localStorage.getItem(THEME_KEY)||inferTheme());
const themeBtn=document.getElementById("theme-toggle"); if(themeBtn) themeBtn.onclick=()=>{const cur=document.documentElement.getAttribute("data-theme")||"day"; setTheme(cur==="night"?"day":"night");};

// --- fallback storage (IndexedDB + localStorage) ---
const DB_NAME="dreams_pages_db"; const DB_VER=1; let db; let useLS=false; const LS_KEY="dreams_pages_store";
function lsRead(){try{return JSON.parse(localStorage.getItem(LS_KEY)||"[]");}catch{return[];}}
function lsWrite(list){localStorage.setItem(LS_KEY,JSON.stringify(list));}
function openDB(){return new Promise(res=>{if(!window.indexedDB){useLS=true;res();return;}let req;try{req=indexedDB.open(DB_NAME,DB_VER);}catch{useLS=true;res();return;}
req.onupgradeneeded=e=>{const d=e.target.result;if(!d.objectStoreNames.contains("entries")){const s=d.createObjectStore("entries",{keyPath:"id",autoIncrement:true});s.createIndex("dt","dt");}};
req.onsuccess=e=>{db=e.target.result;res();};req.onerror=()=>{useLS=true;res();};req.onblocked=()=>{useLS=true;res();};});}
function addEntry(entry){if(useLS){const list=lsRead();const next=list.length?Math.max(...list.map(x=>x.id||0))+1:1;list.push({...entry,id:next});lsWrite(list);return Promise.resolve();}
return new Promise(res=>{try{const tx=db.transaction("entries","readwrite");tx.objectStore("entries").add(entry).onsuccess=()=>res();tx.onerror=()=>{useLS=true;const list=lsRead();const next=list.length?Math.max(...list.map(x=>x.id||0))+1:1;list.push({...entry,id:next});lsWrite(list);res();};}catch{useLS=true;const list=lsRead();const next=list.length?Math.max(...list.map(x=>x.id||0))+1:1;list.push({...entry,id:next});lsWrite(list);res();}});}
function listEntries(){if(useLS){const list=lsRead();return Promise.resolve(list.sort((a,b)=>String(b.dt).localeCompare(String(a.dt))));}
return new Promise(res=>{try{const tx=db.transaction("entries","readonly");const req=tx.objectStore("entries").getAll();req.onsuccess=()=>{const list=req.result||[];res(list.sort((a,b)=>String(b.dt).localeCompare(String(a.dt))));};req.onerror=()=>{useLS=true;res(lsRead().sort((a,b)=>String(b.dt).localeCompare(String(a.dt))));};}catch{useLS=true;res(lsRead().sort((a,b)=>String(b.dt).localeCompare(String(a.dt))));}});}
// --- end fallback ---

// rest of logic for saving forms and routing would stay same as before
})();