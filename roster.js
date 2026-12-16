import {cats,uid,check,vals,norm} from './core.js'

export const activePlayers=data=>vals(data.players).filter(p=>p.active!==false)
export const template='Nombre;Apellido;Categoría\nDiego;Morales;Sub-11\nLucas;Rojas;Sub-11\nTomás;Pérez;Sub-12\n'

export function planRoster(text,data){
 const groups=new Set(), found=new Map(), errors=[], added=[], back=[], kept=[], repeated=[], possible=[]
 const players=vals(data.players)
 const identity=(name,cat)=>norm(name)+'|'+cat
 const existing=new Map(players.map(p=>[identity(p.name,p.cat),p]))
 let header=true
 for(const [i,line] of text.normalize('NFC').split(/\r\n?|\n/).entries()){
   if(!line.trim())continue
   const fields=line.split(/[;,\t]/).map(x=>x.trim().replace(/^"(.*)"$/,'$1').trim())
   if(header&&/^nombre$/i.test(fields[0])&&/^apellido$/i.test(fields[1])){header=false;continue}
   header=false
   const [first,last='',category='']=fields
   const cat=data.settings.lists.cats.includes(category)?category:'Sub-'+category.replace(/^sub[ -]*/i,'')
   if(fields.length!==3||![...data.settings.lists.cats,...(data.settings.custom?[]:["Sub-16 femenina","Sub-19 femenina"])].includes(cat)||!/^\p{L}+(?:[- ]\p{L}+)*$/u.test(first)||!/^\p{L}[\p{L} ’'.-]*$/u.test(last)){
     errors.push('Línea '+(i+1)+' · Revisa nombre, apellido y categoría.');continue
   }
   const name=first+' '+last[0].toUpperCase()+'.',key=identity(name,cat)
   const source=norm(first+' '+last)
   if(found.has(key)){
     if(found.get(key)!==source)errors.push('Línea '+(i+1)+' · Coinciden dos jugadores como '+name+' en '+cat+'. Usa un nombre compuesto para distinguirlos.')
     else repeated.push({name,cat})
     continue
   }
   found.set(key,source);groups.add(cat)
   let p=existing.get(key)
   if(p){(p.active===false?back:kept).push(p);continue}
   const other=players.filter(x=>norm(x.name)===norm(name))
   if(other.length)possible.push({name,cat,other:other.map(x=>x.cat).join(', ')})
   added.push({id:uid(),name,cat})
 }
 check(found.size||errors.length,'La nómina está vacía.')
 const absent=activePlayers(data).filter(p=>groups.has(p.cat)&&!found.has(identity(p.name,p.cat)))
 return {errors,added,back,kept,repeated,possible,absent,groups:[...groups]}
}

export function saveRoster(data,plan,replace){
 check(!plan.errors.length,'Revisa el archivo.')
 for(const p of plan.added)data.players[p.id]=p
 for(const p of plan.back)data.players[p.id].active=true
 if(replace)for(const p of plan.absent)data.players[p.id].active=false
}

export async function fingerprint(value){
 const serialize=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(serialize):Object.fromEntries(Object.keys(v).sort().map(k=>[k,serialize(v[k])])):v
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(serialize(value))))
 return [...new Uint8Array(hash).slice(0,6)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
}
