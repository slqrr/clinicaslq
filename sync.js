import {migrate,eq,check,uid,apply,changes,empty,day,today} from './core.js'
import {seal,open} from './storage.js'
const scope='https://www.googleapis.com/auth/drive.file'
let pending
export async function google(client_id){
 check(navigator.onLine,'Sin conexión. Tus cambios siguen guardados.')
 if(!window.google?.accounts?.oauth2){
 if(!pending)pending=new Promise((ok,no)=>{let script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.onload=ok;script.onerror=()=>{pending=null;no(Error('No se pudo cargar el acceso de Google.'))};document.head.append(script)})
 await pending
 // Safari exige interacción directa para mostrar la ventana de autorización.
 if(!navigator.userActivation?.isActive)throw Error('Google está listo. Vuelve a tocar Conectar Google.')
 }
 const token=await new Promise((ok,no)=>{
 let api=window.google.accounts.oauth2,fail=()=>no(Error('No se autorizó el acceso a Drive.'))
 api.initTokenClient({client_id,scope,include_granted_scopes:false,callback:r=>r.access_token&&api.hasGrantedAllScopes(r,scope)?ok(r):fail(),error_callback:fail}).requestAccessToken({prompt:'select_account'})
 })
 return drive(token)
}
export function drive(token){
 let until=Date.now()+Number(token.expires_in)*1000-30000
 const api='https://www.googleapis.com/drive/v3/files'
 async function call(url,options={}){
 check(Date.now()<until,'Reconectar Google')
 let r=await fetch(url,{...options,cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+token.access_token,...options.headers}})
 if(r.status===401)throw Error('Reconectar Google')
 check(r.ok,'Drive no pudo completar la operación ('+r.status+'). Se conserva la cola.')
 return r.status===204?null:r.json()
 }
 async function list(q){
 let pageToken='',files=[]
 do{
 let p=new URLSearchParams({q:'trashed = false and '+q,spaces:'drive',fields:'nextPageToken,files(id,name,createdTime,modifiedTime,version)',pageSize:1000})
 if(pageToken)p.set('pageToken',pageToken)
 let r=await call(api+'?'+p);files.push(...r.files);pageToken=r.nextPageToken
 }while(pageToken)
 return files
 }
 return {
 async folder(known){
 const q="mimeType = 'application/vnd.google-apps.folder' and name = 'Registro kinésico' and appProperties has { key='producto' and value='clinicaslq' }"
 let folders=await list(q)
 check(folders.length<2,'Hay más de una carpeta de Clínica SLQ. Revisa Drive.')
 if(known){check(folders.some(x=>x.id===known),'Verifica la cuenta original y la carpeta de Drive.');return known}
 if(folders.length)return folders[0].id
 let folder=await call(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Registro kinésico',mimeType:'application/vnd.google-apps.folder',appProperties:{producto:'clinicaslq'}})})
 return folder.id
 },
 remove:id=>call(api+'/'+encodeURIComponent(id),{method:'DELETE'}),
 list:id=>list("'"+id+"' in parents"),
 read:id=>call(api+'/'+encodeURIComponent(id)+'?alt=media'),
 async add(parent,name,payload){
 let boundary='slq'+uid(),body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name,parents:[parent],mimeType:'application/json'})+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify(payload)+'\r\n--'+boundary+'--'
 return call('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,version',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body})
 }
 }
}
const journal=f=>f.name==='registro.json'||/^cambios-[\w-]+\.json$/.test(f.name)
export async function sync(remote,k,current,compact=false){
 check(!current.sample,'Los ejemplos se mantienen en este dispositivo.')
 const state=migrate(structuredClone(current)),folder=await remote.folder(state.folder)
 state.folder=folder;state.receipts??={}
 const upload=async(name,obj)=>{
 let payload=await seal(k,obj),file=await remote.add(folder,name,payload)
 let saved=await remote.read(file.id);check(saved.iv===payload.iv&&saved.data===payload.data,'No se pudo verificar la copia en Drive.')
 return file
 }
 async function pull(){
 const entries=await remote.list(folder)
 const snapshots=entries.filter(f=>/^snapshot-.*\.json$/.test(f.name)).sort((a,b)=>b.createdTime.localeCompare(a.createdTime)||b.id.localeCompare(a.id))
 let skip=new Set()
 if(snapshots.length){
 const latest=snapshots[0]
 if(state.snapshot!==latest.id){
 const snap=await open(k,await remote.read(latest.id))
 check(snap.schema===4&&snap.data&&snap.covered,'Instantánea incompatible')
 if(!Object.keys(state.receipts).length&&!state.queue.length&&!state.seen.length&&!Object.keys(state.data.players).length){
 Object.assign(state,{data:migrate(snap).data,conflicts:snap.conflicts,history:snap.history})
 }else{
 const missing=snap.covered.filter(id=>!state.receipts[id]&&!state.covered?.includes(id))
 if(snap.rotation||missing.some(id=>!entries.some(f=>f.id===id))){
 // Reconciliar desde la última base confirmada sin descartar ediciones locales.
 const pending=[...state.queue]
 const previous=state.data
 state.data=snap.data
 for(const batch of pending){try{state.data=apply(state.data,batch)}catch(e){state.conflicts.push({batch,reason:e.message})}}
 state.history.push({before:previous,reason:'Recuperación tras compactación'})
 state.conflicts.push(...snap.conflicts)
 }else if(missing.length){snap.defer=true}
 }
 if(!snap.defer){state.snapshot=latest.id;state.covered=snap.covered;state.since=snap.at;state.seen=[]}
 }
 skip=new Set(state.covered||[])
 for(const id of skip)delete state.receipts[id]
 }
 const files=entries.filter(f=>journal(f)&&!skip.has(f.id))
 for(let id of Object.keys(state.receipts))check(files.some(f=>f.id===id&&f.version===state.receipts[id]),'Un archivo de Drive fue modificado o retirado. Revisa tus respaldos antes de continuar.')
 const incoming=[]
 for(let f of files){
 if(state.receipts[f.id])continue
 const payload=await remote.read(f.id)
 let doc
 try{doc=await open(k,payload)}catch{throw Error('No se pudo descifrar Drive. Verifica la clave de recuperación original y la cuenta. Conserva ambas copias locales.')}
 check([1,3,4].includes(doc.version)&&doc.app==='clinicaslq'&&Array.isArray(doc.batches),'Formato de Drive incompatible.')
 incoming.push({doc,f})
 }
 incoming.sort((a,b)=>a.doc.depth-b.doc.depth||(a.f.id<b.f.id?-1:1))
 while(incoming.length){
 const index=incoming.findIndex(({doc})=>(doc.parents||[]).every(id=>skip.has(id)||Object.hasOwn(state.receipts,id)))
 check(index>=0,'Faltan cambios anteriores en Drive. Vuelve a sincronizar y revisa la carpeta.')
 const [{doc,f}]=incoming.splice(index,1)
 for(let batch of doc.batches){
 if(state.seen.includes(batch.id)||state.queue.some(b=>b.id===batch.id))continue
 try{
 state.data=apply(state.data,batch)
 if(batch.resolves){
 let archived=state.conflicts.filter(x=>x.batch.id===batch.resolves||x.batch.ops.every(o=>batch.alternate?.some(a=>a.table===o.table&&a.id===o.id&&eq(a.value,o.value))))
 state.history.push(...archived.map(x=>({batch:x.batch,decision:batch})))
 state.conflicts=state.conflicts.filter(x=>!archived.includes(x))
 }
 }
 catch(e){state.conflicts.push({batch,reason:e.message})}
 state.seen.push(batch.id);if(state.seen.length>2048)state.seen.shift()
 }
 state.receipts[f.id]=f.version
 }
 return files.length
 }
 let count=await pull()
 if(state.queue.length||(!count&&!state.snapshot)){
 let name=count||state.snapshot?'cambios-'+state.queue[0].id+'.json':'registro.json'
 let batches=state.queue.length?state.queue:[changes(empty(),state.data)]
 let file=await upload(name,{app:'clinicaslq',version:4,depth:count,parents:Object.keys(state.receipts),batches})
 state.receipts[file.id]=file.version
 state.seen=[...new Set([...state.seen,...batches.map(b=>b.id)])].slice(-2048);state.queue=[]
 }
 await pull()
 state.since??=Date.now()
 if(!state.conflicts.length&&(compact||state.seen.length>=50||Date.now()-state.since>=30*day)){
 const covered=[...new Set([...(state.covered||[]),...Object.keys(state.receipts)])]
 const at=Date.now()
 const file=await upload('snapshot-'+at+'-'+uid()+'.json',{schema:4,data:state.data,history:state.history,conflicts:[],covered,at})
 state.snapshot=file.id;state.covered=covered;state.since=at;state.receipts={};state.seen=[]
 if(compact&&remote.remove){
 const entries=await remote.list(folder)
 for(const f of entries.filter(x=>journal(x)&&covered.includes(x.id)&&x.name.startsWith('cambios-')&&!x.name.startsWith('cambios-rotation-')))await remote.remove(f.id)
 }
 }
 if(Date.now()-state.backup>=7*day){
 let previous=(await remote.list(folder)).filter(x=>x.name.startsWith('respaldo-')).sort((a,b)=>b.createdTime.localeCompare(a.createdTime))[0]
 state.backup=Date.parse(previous?.createdTime)||0
 if(Date.now()-state.backup>=7*day){
 state.backup=Date.now()
 await upload('respaldo-'+today()+'-'+uid().slice(0,8)+'.json',{...state,folder:'',receipts:{}})
 }
 }
 if(remote.remove){
 const backups=(await remote.list(folder)).filter(f=>/^respaldo-\d{4}-\d{2}-\d{2}-[\w-]+\.json$/.test(f.name)).sort((a,b)=>b.createdTime.localeCompare(a.createdTime))
 for(const f of backups.slice(8))await remote.remove(f.id)
 }
 return state
}
export async function rotate(remote,k,state,newKey){
 const current=await sync(remote,k,state)
 check(!current.conflicts.length,'Resuelve los conflictos antes de rotar.')
 const covered=[...new Set([...(current.covered||[]),...Object.keys(current.receipts)])]
 const at=Date.now(), folder=current.folder
 const barrier=await remote.add(folder,'cambios-rotation-'+uid()+'.json',await seal(newKey,{app:'clinicaslq',version:4,batches:[],depth:covered.length}))
 covered.push(barrier.id)
 const payload=await seal(newKey,{schema:4,rotation:true,at,covered,data:current.data,conflicts:[],history:current.history})
 const file=await remote.add(folder,'snapshot-'+at+'-'+uid()+'.json',payload)
 check((await remote.read(file.id)).data===payload.data,'Revisa el respaldo de rotación')
 return {...current,snapshot:file.id,covered,since:at,receipts:{},seen:[],backup:0}
}
