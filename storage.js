import {check} from './core.js'
const enc=new TextEncoder(),sub=crypto.subtle
export const b64=a=>{let s='',u=new Uint8Array(a);for(let j=0;j<u.length;j+=8192)s+=String.fromCharCode(...u.slice(j,j+8192));return btoa(s)}
export const raw=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),random=n=>crypto.getRandomValues(new Uint8Array(n))
export const key=bytes=>sub.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
export async function seal(k,obj){
 let iv=random(12);return {version:1,iv:b64(iv),data:b64(await sub.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(obj))))}
}
export async function open(k,obj){
 try{return JSON.parse(new TextDecoder().decode(await sub.decrypt({name:'AES-GCM',iv:raw(obj.iv)},k,raw(obj.data))))}catch{throw Error('Clave incorrecta o archivo dañado.')}
}
export async function derive(pin,salt){
 let base=await sub.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveKey'])
 return sub.deriveKey({name:'PBKDF2',salt:raw(salt),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
let db
export async function load(){
 db=await new Promise((ok,no)=>{let r=indexedDB.open('clinicaslq',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 return new Promise((ok,no)=>{let r=db.transaction('vault').objectStore('vault').get(1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
}
export function write(record){
 return new Promise((ok,no)=>{let tr=db.transaction('vault','readwrite'),store=tr.objectStore('vault'),r=store.get(1)
 r.onsuccess=()=>{if((r.result?.rev||0)!==(record.rev||0)){tr.abort();return}store.put({...record,rev:(record.rev||0)+1},1)}
 tr.oncomplete=()=>{record.rev=(record.rev||0)+1;ok()};tr.onabort=()=>no(Error('No se guardó. Verifica el espacio disponible o vuelve a abrir si tienes otra pestaña activa.'))})
}
