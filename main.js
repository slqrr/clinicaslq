import {activePlayers,planRoster,saveRoster,template,fingerprint} from './roster.js'
const allPlayers=()=>activePlayers(d)
const visitNotes=x=>[x?.exams,x?.notes].filter(Boolean).join(' · ')
import {migrate,clinical,types,uid,today,plus,diff,check,vals,empty,validate,demo,report,changes,apply,norm} from './core.js'
import {cats as baseCats,categories,live} from './core.js'
import {config,defaults,titles,phases,progress,sessions,status as availability,verify,symmetry,ordered} from './clinical.js'
import {duration,severity,membership} from './core.js'
let cats=baseCats
import {load,write,key,raw,b64,random,derive,seal,open} from './storage.js'
import {download,exportFile,readFile} from './files.js'
import {google,sync,rotate} from './sync.js'
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('dialog'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=x=>x?esc(String(x).split('-').reverse().join('/')):'—',btn=(id,label,cls='')=>`<button type="button" class="${cls}" data-id="${esc(id)}">${label}</button>`,field=(name,label,value='',type='text',attrs='required')=>`<label>${label}<input name="${esc(name)}" type="${type}" value="${esc(value)}" ${attrs}></label>`,options=(list,value)=>list.map(a=>{let [v,l]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`}).join(''),select=(name,label,list,value)=>`<label>${label}<select required name="${esc(name)}">${options(list,value)}</select></label>`,panel=(title,x)=>'<section class="panel"><h2>'+title+'</h2>'+x+'</section>',actions=(...x)=>'<div class="actions">'+x.join('')+'</div>',mute=x=>'<span class="sub">'+x+'</span>',date=(n,l,x=today(),opt=false)=>field(n,l,x,'date',(opt?'':'required')+' max="'+today()+'"'),none=mute('Sin registros'),pages=['Resumen','Registro diario','Uso de seguro','Configuración'],months='Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ')
const paths=['M3 20V9h4v11zM10 20V4h4v16zM17 20V12h4v8z','M5 4h14v17H5zM8 2v4m8-4v4M8 11h8m-8 5h6','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 11h8m-4-4v8','M3 6h18M3 12h18M3 18h18M8 3v6m8 0v6m-7 0v6','M3 4q4-2 9 1 5-3 9-1v16q-4-2-9 1-5-3-9-1zM12 5v16','M5 10h14v11H5zM8 10V7a4 4 0 018 0v3m-4 4v3']
const icon=j=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+paths[j]+'"/></svg>'
let vault,k,state,d,l,page=4,year=today().slice(0,4),month='',cat='',when=today(),query='',auth,working=false,status='',timer,last=Date.now(),submit,prepared,recovery,mode='',authorizing=false,printing=false
const pin=field('pin','PIN de seis dígitos','','password','required inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="off"')
function theme(){document.documentElement.classList.toggle('dark',localStorage.theme==='oscuro'||(!localStorage.theme&&matchMedia('(prefers-color-scheme:dark)').matches))}
theme()
function notice(t){let a=$('#notice');a.textContent=t;clearTimeout(timer);timer=setTimeout(()=>a.textContent='',4500)}
function dialog(title,content,save,fn){if(/^Editar (atención|solicitud|jugador)/.test(title))content+=field('editReason','Motivo de edición')
dlg.innerHTML='<form><div class="row"><h2>'+title+'</h2>'+btn('close','Cerrar')+'</div>'+content+'<div class="error" role="alert"></div>'+(save?'<button class="primary">'+save+'</button>':'')+'</form>';submit=fn;dlg.showModal()}
function gate(body,label,fn){app.innerHTML='<div class="gate"><article><img src="escudo.png" alt="San Luis"><br><small>San Luis de Quillota</small><h1>Clínica SLQ</h1>Fútbol formativo<form>'+body+'<div class="error" role="alert"></div><button class="primary">'+label+'</button></form></article></div>';submit=fn}
import {wrap,unlock,usePass,register,throttle} from './security.js'
const password=(n,t)=>field(n,t,'','password','required autocomplete="off"')
const credentials=pin+field('repeat','Repite el PIN','','password','required inputmode="numeric" maxlength="6"')
const back=btn('roles','Volver a perfiles')
function roles(){
 submit=null
 app.innerHTML='<div class="gate"><article><img src="escudo.png" alt="San Luis"><br><small>San Luis de Quillota</small><h1>Clínica SLQ</h1><p>Selecciona tu perfil</p><div class="roles">'+btn('kine',icon(2)+' Kinesiólogo','primary')+btn('coach',icon(0)+' Director técnico')+'</div></article></div>'
}
function setup(){
 if(!vault)return gate(back+'<h2>Configura el dispositivo</h2>'+credentials+select('mode','Datos iniciales',[['demo','Probar con datos ficticios'],['blank','Comenzar sin datos'],['join','Conectar otro dispositivo o restaurar']])+field('secret','Clave de recuperación si ya tienes una','','text','autocomplete="off" autocapitalize="none"'),'Continuar',async a=>{
 check(a.pin===a.repeat,'Los PIN no coinciden')
 const secret=a.mode==='join'?a.secret.trim():b64(random(32))
 check(raw(secret).length===32,'Clave inválida')
 const record=await wrap(null,secret,a.pin)
 confirmKey(secret,async()=>{vault=record;k=await key(raw(secret));await persist(migrate({data:a.mode==='demo'?demo():empty(),sample:a.mode==='demo',queue:[],seen:[],conflicts:[],history:[],folder:'',backup:0}));start();if(window.PublicKeyCredential)dialog('Acceso diario',mute('Puedes activar Face ID o Touch ID en equipos compatibles. Si prefieres usar tu PIN, cierra esta ventana.')+btn('bio','Activar Face ID / Touch ID','primary'))})
 })
 const legacy=vault.schema!==4
 gate(back+'<h2>'+(legacy?'Migrar desde v3':'Kinesiólogo')+'</h2>'+(legacy?field('pin','PIN anterior','','password','required inputmode="numeric" maxlength="4"'):pin)+mute('La espera entre intentos es local y se puede eludir.')+btn('reset','Usar clave de recuperación')+(vault.bio?btn('face','Face ID / Touch ID'):''),'Ingresar',async a=>{
 const secret=await throttle(()=>unlock(vault,a.pin))
 if(legacy)return upgrade(secret)
 await enter(secret)
 })
}
function confirmKey(secret,fn){
 gate('<h2>Guarda tu clave de recuperación</h2><p>Cópiala en tu gestor de contraseñas. Incluye el signo final si aparece.</p><code>'+esc(secret)+'</code>'+field('suffix','Reescribe los últimos 6 caracteres','','text','required maxlength="6" autocomplete="off" autocapitalize="none"'),'Confirmar y continuar',async a=>{check(a.suffix===secret.slice(-6),'Los caracteres no coinciden');await fn()})
}
async function enter(secret,record){
 const cipher=await key(raw(secret)),next=migrate(await open(cipher,vault.payload))
 k=cipher
 if(!record&&vault.schema===4&&(vault.box||vault.dt)){
 record={...vault};delete record.salt;delete record.box
 if(record.dt){
 const dtKey=await key(raw(await open(cipher,record.dt.link)))
 const view=await open(dtKey,record.dt.view)
 if(view.log.length){
 const before=structuredClone(next.data)
 for(const event of view.log)next.data.audit[event.id]=event
 audit(next.data,'Retorno a kinesiología',null)
 next.queue.push(changes(before,next.data))
 }
 }
 }
 if(record){const previous=vault;vault=record;try{await persist(next)}catch(e){vault=previous;throw e}}
 state=next;start()
}
function upgrade(secret){
 gate('<h2>Configura tu nuevo acceso</h2>'+credentials,'Guardar y abrir',async a=>{
 check(a.pin===a.repeat,'Los PIN no coinciden')
 await enter(secret,await wrap(vault,secret,a.pin))
 })
}
function protectedAction(title,fn){
 dialog(title,pin,'Continuar',async a=>fn(await throttle(()=>unlock(vault,a.pin)),a))
}
function reveal(secret){
 dialog('Clave de recuperación','<p>Se ocultará en 30 segundos.</p><code style="overflow-wrap:anywhere">'+esc(secret)+'</code>')
 const code=dlg.querySelector('code')
 let clear=()=>{code.textContent='';if(dlg.contains(code))dlg.close()}
 dlg.addEventListener('close',clear,{once:true});setTimeout(clear,30000)
}
function audit(z,action,before,actor='Kinesiólogo'){
 let id=uid()
 z.audit[id]={id,actor,action,at:new Date().toISOString(),before}
}
let technical=[],dtKey,dtView
async function logEvent(action,actor){
 if(tech){
 const entry={id:uid(),actor:'Director técnico',action,at:new Date().toISOString(),before:null}
 const next={...dtView,log:[...dtView.log,entry]}
 const record={...vault,dt:{...vault.dt,view:await seal(dtKey,next)}}
 await write(record);vault=record;dtView=next
 return
 }
 const data=structuredClone(state.data);audit(data,action,null,actor)
 await persist({...state,data,queue:[...state.queue,changes(state.data,data)]})
}
function technicalHome(){
 app.innerHTML='<div class="wrap"><h2>Director técnico</h2>'+mute('Actualización local · '+esc(new Date(dtView.at).toLocaleString('es-CL')))+searchBar()+home()+'</div>'
}
function coachGate(){
 if(!vault?.dt)return gate('<h2>Director técnico</h2><p>El kinesiólogo debe habilitar este dispositivo en Configuración → Modo D.T.</p>','Volver a perfiles',roles)
 gate(back+'<h2>Director técnico</h2>'+pin,'Ingresar',async a=>{
 const bytes=await throttle(async()=>open(await derive(a.pin,vault.dt.salt),vault.dt.box))
 await showTeam(await key(raw(bytes)))
 })
}
async function showTeam(cipher){
 dtKey=cipher;dtView=await open(dtKey,vault.dt.view)
 technical=dtView.players;cats=dtView.categories;search=cat=color='';showAll=false;tech=true;auth=null
 k=d=l=state=null;submit=null
 dlg.close();dlg.replaceChildren();app.replaceChildren()
 technicalHome()
 await logEvent('Ingreso a modo D.T.')
}
async function coachSettings(reset=false){
 const create=reset||!vault.dt
 const fields=create?field('coachPin','PIN del director técnico','','password','required inputmode="numeric" pattern="[0-9]{6}" maxlength="6"')+field('confirmCoach','Repite el PIN del D.T.','','password','required inputmode="numeric" maxlength="6"'):btn('coach-reset','Cambiar PIN del D.T.')+btn('coach-disable','Deshabilitar acceso D.T.')
 dialog('Modo D.T.',mute('Autoriza con tu PIN de kinesiólogo. El director técnico verá la disponibilidad guardada en este equipo.')+pin+fields,create?'Habilitar y abrir':'Abrir disponibilidad',async a=>{
 await throttle(()=>unlock(vault,a.pin))
 let cipher
 if(create){
 check(a.coachPin===a.confirmCoach&&a.coachPin!==a.pin,'Los PIN del D.T. deben coincidir y ser distintos al PIN clínico.')
 const bytes=random(32),salt=b64(random(16));cipher=await key(bytes)
 vault.dt={salt,box:await seal(await derive(a.coachPin,salt),b64(bytes)),link:await seal(k,b64(bytes))}
 }else cipher=await key(raw(await open(k,vault.dt.link)))
 await logEvent(create?'Habilitar acceso D.T.':'Cambio a modo D.T.')
 await showTeam(cipher)
 })
}
function start(){recovery=null;last=Date.now();navigator.storage?.persist?.().catch(()=>{});render()}
async function persist(next){let record={...vault,payload:await seal(k,next)};if(record.dt){
 const dtCipher=await key(raw(await open(k,record.dt.link)))
 record.dt={...record.dt,view:await seal(dtCipher,{players:reduced(live(next.data)),totals:injuryTotals(live(next.data)),categories:teamCategories(next.data),at:Date.now(),log:[]})}
 }
 await write(record);vault=record;state=next;d=live(state.data);cats=categories(d);l={...d.settings.lists,cats:cats.filter(c=>!d.settings.retired?.includes(c))};if(search){const players=Object.fromEntries(Object.entries(d.players).filter(([,p])=>matches(p)));const cases=Object.fromEntries(Object.entries(d.cases).filter(([,x])=>players[x.player]));const subset=t=>Object.fromEntries(Object.entries(t).filter(([,x])=>cases[x.episode]));d={...d,players,cases,sessions:subset(d.sessions),visits:Object.fromEntries(Object.entries(d.visits).filter(([,v])=>players[v.player]))}}}
function lock(){auth=null;state=k=d=l=submit=prepared=recovery=null;dlg.close();dlg.innerHTML='';app.innerHTML='';location.reload()}
async function update(fn){
 let data=structuredClone(state.data);fn(data)
 const effective=data.settings.effective||today();delete data.settings.effective
 for(const p of vals(data.players)){
 const old=state.data.players[p.id]
 if(!old||old.cat!==p.cat||old.active!==p.active){
 const prior=old?structuredClone(membership(old)):[]
 if(prior.length){check(prior.at(-1).from<=effective,'Fecha anterior al último cambio');prior.at(-1).to=effective}
 p.periods=[...prior,{from:effective,cat:p.cat,active:p.active!==false}]
 }}
 validate(data);verify(live(data))
 let batch=changes(state.data,data);if(!batch.ops.length)return
 const reason=dlg.open?dlg.querySelector('[name="editReason"]')?.value.trim():''
 const edited=batch.ops.some(x=>x.was&&['cases','sessions','visits'].includes(x.table))
 if(edited&&dlg.querySelector('[name="editReason"]'))check(reason,'Indica el motivo')
 audit(data,(dlg.open?dlg.querySelector('h2').textContent:'Actualización')+(reason?' · '+reason:''),batch.ops.map(o=>({tabla:o.table,anterior:o.was,registro:o.id,motivo:o.value?.change?.reason||o.value?.reason||o.value?.correction||o.value?.overrideReason})))
 batch=changes(state.data,data)
 await persist({...state,data,queue:[...state.queue,batch]});status='';setTimeout(runSync,250)
}
function name(id){return esc(d.players[id]?.name)}
const label=a=>d.players[a.player].name+' · '+a.cat+' · '+a.dx+' · '+fmt(a.start)
const line=(title,detail,buttons='')=>'<div class="line"><div><b>'+title+'</b>'+mute(detail)+'</div>'+buttons+'</div>'
function countBy(a,fn){let m=new Map();for(let x of a){let z=fn(x);m.set(z,(m.get(z)||0)+1)}return [...m].sort((a,b)=>b[1]-a[1])}
function bars(title,items,denom,unit=''){return panel(title,items.map(([a,b])=>'<div class="bar"><div class="row"><span>'+esc(a)+'</span><b>'+b+unit+(denom?' · '+(b*100/denom).toLocaleString('es-CL',{maximumFractionDigits:1})+'%':'')+'</b></div><progress value="'+b+'" max="'+Math.max(1,...items.map(x=>x[1]))+'"></progress></div>').join('')||none)}
function active(){
 let open=vals(d.cases).filter(a=>!a.end&&(!cat||a.cat===cat)).sort((a,b)=>a.start.localeCompare(b.start))
 return panel('En tratamiento hoy · '+open.length,open.map(a=>line(name(a.player)+' · '+esc(a.cat),esc(a.dx)+' · '+(duration(a))+' días',actions(btn('continue:'+a.id,'Sesión','primary'),btn('end:'+a.id,'Alta')))).join('')||none)
}
function coverage(){
 let counts=countBy(allPlayers().filter(p=>!cat||p.cat===cat),p=>p.cat)
 let attended=new Set(report(d,year,month,cat).sessions.map(x=>d.cases[x.episode].player))
 return panel('Cobertura de la nómina actual',counts.map(([c,n])=>{
 const a=allPlayers().filter(p=>p.cat===c&&attended.has(p.id)).length
 return line(esc(c),a+' de '+n+' jugadores',Math.round(a*100/n)+' %')
 }).join('')||none)
}
function summary(){
 let r=clinical(d,year,month,cat),n=r.news,s=r.sessions,v=r.visits,rank=a=>a.slice(0,5).map(x=>[d.players[x.player].name+' · '+x.dx+' · '+fmt(x.start),duration(x)])
 let numToday=new Set(vals(d.sessions).filter(a=>a.date===today()).map(a=>d.cases[a.episode].player)).size;let metrics={'Jugadores únicos':r.players,'Atenciones':s.length,'Lesiones nuevas':n.length,'Días de baja':r.days,'Episodios atendidos':r.episodes,'Visitas de seguro':v.length,'Cirugías':r.surgeries,'Promedio al alta':r.closed.length?(r.closed.reduce((a,b)=>a+diff(b.start,b.end),0)/r.closed.length).toLocaleString('es-CL',{maximumFractionDigits:1})+' d':'—'}
 let freq=months.map((_,j)=>r.annual.filter(a=>+a.date.slice(5,7)===j+1).length)
 return '<div class="hero"><small>Fútbol formativo</small><h1>Resumen</h1><p>'+fmt(today())+' · '+numToday+(numToday===1?' jugador atendido':' jugadores atendidos')+' hoy</p></div>'+shortcuts()+
 '<div class="filters"><input aria-label="Año" id="year" type="number" min="1901" max="9998" value="'+year+'"><select id="month" aria-label="Mes">'+options([['','Todo el año'],...months.map((m,j)=>[String(j+1).padStart(2,'0'),m])],month)+'</select><select id="cat" aria-label="Categoría">'+options([['','Todas'],...cats],cat)+'</select></div>'+statistics()+'<div class="grid">'+active()+panel('Atenciones por mes · '+year,'<div class="bars">'+freq.map((x,j)=>'<div>'+x+'<i style="height:'+Math.round(105*x/Math.max(1,...freq))+'px"></i>'+months[j]+'</div>').join('')+'</div>')+
 bars('Lesiones por categoría',countBy(n,a=>a.cat),n.length)+bars('Lesiones por diagnóstico',countBy(n,a=>a.group),n.length)+bars('Más lesiones · 5 jugadores',countBy(n,a=>d.players[a.player].name+' · '+a.cat).slice(0,5),n.length)+bars('Tratamientos por sesión',countBy(s.flatMap(a=>a.tx),x=>x),s.length)+bars('Recuperaciones más largas',rank([...r.closed].reverse()),0,' días')+bars('Recuperaciones más breves',rank(r.closed),0,' días')+bars('Seguro por tipo de visita',countBy(v,a=>a.type),v.length)+bars('Diagnósticos específicos',countBy(n,a=>a.dx),n.length)+bars('Días en tratamiento activo hoy',vals(d.cases).filter(a=>!a.end&&(!cat||cat===a.cat)).map(a=>[d.players[a.player].name+' · '+a.cat,duration(a)]).sort((a,b)=>b[1]-a[1]).slice(0,5),0,' días')+'</div>'
}
function shortcuts(){return actions(btn('new','＋ Nueva atención','primary'),btn('request','＋ Nueva solicitud','deep'),btn('print','Informes PDF'),btn('quick','En grupo'))}
function daily(){
 const rows=vals(d.sessions).filter(x=>x.date===when),t=[...new Set([...l.tx,...rows.flatMap(x=>x.tx)])]
 return '<h1>Registro diario</h1>'+shortcuts()+date('when','Fecha de atención',when)+panel(rows.length+' jugadores atendidos','<div class="scroll"><table><thead><tr>'+['Jugador','Categoría','Diagnóstico','Inicio','Alta','Días de baja',...t,'Notas'].map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>{let a=d.cases[x.episode];return '<tr><td>'+btn('edit:'+x.id,name(a.player))+'</td>'+[a.cat,a.dx,fmt(a.start),fmt(a.end),duration(a)].map(z=>'<td>'+esc(z)+'</td>').join('')+t.map(z=>'<td class="mark">'+(x.tx.includes(z)?'x':'')+'</td>').join('')+'<td>'+esc(x.notes)+'</td></tr>'}).join('')+'</tbody></table></div>'+mute('Toca el nombre para editar. Desliza la tabla para ver todos los tratamientos.'))+active()+panel('Historial',vals(d.sessions).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>line(fmt(x.date)+' · '+name(d.cases[x.episode].player),esc(x.tx.join(', ')),btn('edit:'+x.id,'Editar'))).join('')||none)
}
function insurance(){return '<h1>Uso de seguro</h1>'+shortcuts()+'<br>'+panel('Solicitudes por fecha',ordered(vals(d.visits)).map(a=>line(fmt(a.date)+' · '+name(a.player),'N.º '+esc(a.number)+' · '+esc(a.type)+'<br>'+esc(a.facility||'')+mute(esc(visitNotes(a)))+mute(esc(a.closed||'Pendiente')+' · Documentación '+esc(a.docs||'pendiente')),actions(btn('visit:'+a.id,'Editar'),btn('record:'+a.player,'Historial')))).join('')||none)}
function settingsPage(){
 return '<h1>Configuración</h1><div class="grid">'+panel('Nóminas por categoría','<div class="row"><img class="shirt" src="camiseta.webp" alt="Camiseta de San Luis">'+btn('player','＋ Agregar jugador','primary')+'</div><label>Importar nómina TXT<input id="roster" type="file" accept=".txt,text/plain"></label>'+btn('template','Descargar ejemplo TXT')+mute('Nombre, apellido y categoría. Solo se guarda la inicial del apellido.')+cats.map(c=>{let ps=allPlayers().filter(a=>a.cat===c);return '<details><summary>'+c+' · '+ps.length+'</summary>'+ps.map(a=>line(esc(a.name),'',btn('player:'+a.id,'Editar'))).join('')+'</details>'}).join('')+'<details><summary>Inactivos · '+(vals(d.players).length-allPlayers().length)+'</summary>'+vals(d.players).filter(p=>p.active===false).map(p=>line(esc(p.name),esc(p.cat),btn('player:'+p.id,'Editar'))).join('')+'</details>')+panel('Cuenta y apariencia',actions(btn('theme','Tema '+(document.documentElement.classList.contains('dark')?'claro':'oscuro')),btn('lock','Bloquear'),btn('lists','Editar listas'),btn('protocol','Protocolo y catálogos'),btn('season','Cambiar temporada'),btn('removed','Anulados'),btn('audit','Bitácora'),btn('showkey','Ver clave de recuperación'),btn('bio','Activar Face ID / Touch ID'),btn('rotate','Rotar clave'),btn('relink','Vincular clave nueva'),btn('compact','Compactar Drive'))+'<hr>'+field('client','ID de cliente de Google',localStorage.client||'','text','placeholder="…apps.googleusercontent.com"')+actions(btn('connect','Conectar Google','primary'),btn('technical','Modo D.T.','deep'),btn('sync','Sincronizar'),btn('out','Cerrar sesión de Google'))+mute('Respaldo semanal al sincronizar. Último respaldo: '+(state.backup?new Date(state.backup).toLocaleDateString('es-CL'):'ninguno')))+panel('Archivos',actions(btn('print','Informes PDF'),btn('xlsx','Excel'),btn('csv','CSV diario'),btn('csvS','CSV seguro'),btn('backup','Respaldo cifrado'))+'<label>Importar Excel, CSV o respaldo<input type="file" id="file" accept=".xlsx,.csv,.json"></label>'+mute('Excel y CSV se descargan sin cifrado.'))+panel('Sincronización',indicator()+'<p>'+state.queue.length+' cambios pendientes</p><div id="compare"></div>'+mute('Versión 4.1 · Última sincronización correcta '+(state.lastSync?new Date(state.lastSync).toLocaleString('es-CL'):'sin confirmar'))+(state.issue?'<p class="warning">'+esc(state.issue)+'</p>':'')+state.conflicts.map((x,j)=>line('Conflicto '+(j+1),esc(x.reason),btn('resolve:'+j,'Revisar'))).join('')+mute(state.history.length+' versiones archivadas en el respaldo local'))+'</div>'
}
function indicator(){return !navigator.onLine?'Sin conexión · guardado en este dispositivo'+(state.queue.length?' · '+state.queue.length+(state.queue.length===1?' cambio pendiente':' cambios pendientes'):''):state.sample?'Demostración':state.conflicts.length?'Revisar conflictos':status||(!auth?'Conectar Google'+(state.queue.length?' · '+state.queue.length:''):state.queue.length?state.queue.length+(state.queue.length===1?' cambio pendiente':' cambios pendientes'):'Sincronizado')}
function render(){
 if(tech)return technicalHome()
 d=live(state.data);cats=categories(d);l={...d.settings.lists,cats:cats.filter(c=>!d.settings.retired?.includes(c))};if(search){const players=Object.fromEntries(Object.entries(d.players).filter(([,p])=>matches(p)));const cases=Object.fromEntries(Object.entries(d.cases).filter(([,x])=>players[x.player]));const subset=t=>Object.fromEntries(Object.entries(t).filter(([,x])=>cases[x.episode]));d={...d,players,cases,sessions:subset(d.sessions),visits:Object.fromEntries(Object.entries(d.visits).filter(([,v])=>players[v.player]))}}
 app.innerHTML='<header><div class="brand"><img src="escudo.png" alt=""><div>Clínica SLQ<small>San Luis de Quillota</small></div></div><div class="actions">'+btn('status','● '+esc(indicator()),'status')+btn('lock',icon(5)+'<span class="sr">Bloquear</span>')+'</div></header><nav>'+[...pages,'Plantel'].map((a,j)=>btn('page:'+j,icon(j)+a,j===page?'active':'')).join('')+'</nav><div class="wrap"><div id="risks"></div>'+searchBar()+(state.sample?'<div class="warning row">Datos ficticios'+btn('clear','Salir de la demo')+'</div>':'')+(state.conflicts.length?'<div class="warning">Hay versiones por revisar en Configuración.</div>':'')+[summary,daily,insurance,settingsPage,home][page]()+'</div>';if(page===3)compare();risk()
}
async function compare(){
 const node=$('#compare')
 if(!node)return
 const folder=state.folder?await fingerprint(state.folder):'sin vincular'
 const signature=await fingerprint(state.data)
 node.innerHTML='<p>Carpeta '+folder+'<br>Datos '+signature+'</p>'+mute('Compara ambos valores en el iPhone y el Mac después de sincronizar.')+'<p>'+allPlayers().length+' activos · '+vals(d.sessions).length+' sesiones · '+vals(d.visits).length+' solicitudes</p>'
}
function notes(x){return '<label>Notas<textarea name="notes" maxlength="1500" placeholder="Sin datos identificatorios">'+esc(x?.notes)+'</textarea></label>'}
function session(id,existing){
 let x=d.sessions[existing],ep=d.cases[x?.episode||id],first=x&&x.date===ep.start
 if(!allPlayers().length&&!ep)return player()
 let choices=[...new Set(["Evaluación",...l.tx,...(x?.tx||[])])]
 dialog(x?'Editar atención':ep?'Continuar tratamiento':'Nueva atención',
 (ep?'<p>'+esc(label(ep))+'</p>':select('player','Jugador de la nómina',[['','Selecciona jugador'],...allPlayers().sort((a,b)=>a.name.localeCompare(b.name)).map(a=>[a.id,a.name+' · '+a.cat])])+'<div id="current"></div>')+
 (first?mute('Inicio · '+fmt(ep.start)):date('date','Fecha',x?.date||(page===1?when:today())))+
 (!ep||first?'<div id="diagnosis">'+select('dx','Diagnóstico específico',[...new Set([...Object.keys(l.dx),...(ep?[ep.dx]:[])])],ep?.dx)+'</div>':'')+
 (first?date('end','Alta opcional',ep.end,true):'')+(first||!ep?episodeFields(ep):'')+'<h3>Tratamientos</h3><div class="choices">'+choices.map(v=>'<label><input type="checkbox" name="tx" value="'+esc(v)+'" '+(x?.tx.includes(v)?'checked':'')+'>'+esc(v)+'</label>').join('')+'</div>'+rehab(ep,x)+notes(x)+(x?btn('void:sessions:'+x.id,'Eliminar atención','danger'):''),'Guardar atención',async(a,form)=>{
 let t=form.getAll('tx');check(t.length,'Marca al menos un tratamiento')
 let date=x&&first?x.date:a.date,active=ep||vals(d.cases).find(b=>b.player===a.player&&!b.end)
 await update(data=>{
 let episode=active?.id||uid(),key=x?.id||uid()
 if(!active)data.cases[episode]={id:episode,start:date,player:a.player,cat:d.players[a.player].cat,dx:a.dx,group:l.dx[a.dx],end:''}
 if(first)Object.assign(data.cases[episode],{end:a.end,dx:a.dx,group:a.dx===ep.dx?ep.group:l.dx[a.dx]})
 const target=data.cases[episode]
 if(!active||first){
 for(const field of ['absence','kind','region','side','mechanism','surface','moment','tissue','eta','previous'])target[field]=a[field]||''
 target.loss=a.loss!=='No'
 if(a.kind==='Enfermedad'){target.dx=a.illness;target.group='Enfermedad'}
 if(first&&a.kind!=='Enfermedad'&&ep.kind==='Enfermedad')target.group=l.dx[a.dx]||a.dx
 }
 if(t.includes('Evaluación')&&a.evaluation)target.moment=a.evaluation
 const row={id:key,episode,date,tx:t,notes:a.notes,phase:+a.phase,criteria:form.getAll('criteria'),complete:!!a.complete}
 if(row.phase)target.plan??=config(d).phases
 for(const field of ['reason','rest','pain','test','healthy','injured','rpe','minutes','follow','evaluation'])row[field]=a[field]||''
 data.sessions[key]=row
 });when=date
 });wireRehab(ep,x)
}
function player(id){
 let p=d.players[id]
 dialog(p?'Editar jugador':'Agregar jugador',field('name','Nombre e inicial',p?.name||'','text','required placeholder="Ej. Diego M."')+select('cat','Categoría',[...new Set([...l.cats,...(p?[p.cat]:[])])],p?.cat)+date('birth','Fecha de nacimiento',p?.birth||'',true)+field('position','Posición',p?.position||'','text','maxlength="45" placeholder="Ej. Lateral derecho"')+select('consent','Autorización del apoderado',['Sin registrar','Sí','No'],p?.consent)+date('consentDate','Fecha de autorización',p?.consentDate||'',true)+select('state','Estado',['Activo','Inactivo'],p?.active===false?'Inactivo':'Activo'),'Guardar en nómina',a=>update(data=>{let k=id||uid();data.players[k]={...p,birth:a.birth,position:a.position.trim(),consent:a.consent,consentDate:a.consentDate,id:k,name:a.name.trim().replace(/\.?$/,'.'),cat:a.cat,active:a.state==='Activo'}}))
}
function request(id,person){
 const x=d.visits[id],selected=x?.player||person
 const people=vals(d.players).filter(p=>p.active!==false||p.id===selected).sort((a,b)=>a.name.localeCompare(b.name,'es'))
 check(people.length,'Agrega un jugador a la nómina antes de registrar el seguro.')
 dialog(x?'Editar solicitud':'Nueva solicitud',select('insured','Jugador de la nómina',[['','Selecciona jugador'],...people.map(p=>[p.id,p.name+' · '+p.cat])],selected)+field('number','N.º de solicitud',x?.number)+date('date','Fecha de visita',x?.date)+select('type','Tipo de atención',types,x?.type)+field('facility','Establecimiento',x?.facility,'text','maxlength="150" placeholder="Clínica u hospital"')+select('closed','Estado',['Pendiente','Cerrada'],x?.closed)+select('docs','Documentación',['Pendiente','Completa','No corresponde'],x?.docs)+field('control','Próximo control',x?.control,'date','')+notes({notes:visitNotes(x)})+(x?btn('void:visits:'+x.id,'Eliminar solicitud','danger'):''),'Guardar solicitud',a=>update(data=>{
 const k=id||uid(),{insured:player,...fields}=a
 data.visits[k]={...fields,player,cat:x?.player===player?x.cat:data.players[player].cat,id:k,number:a.number.trim()}
 }))
 if(selected&&!x)dlg.querySelector('[name=insured]').dispatchEvent(new Event('change',{bubbles:true}))
}
function lists(){
 dialog('Editar listas','<p>Una opción por línea. Para diagnósticos, separa el nombre y el grupo con |.</p>'+['cats','tx','dx'].map((n,j)=>'<label>'+['Categorías activas','Tratamientos','Diagnóstico | Grupo'][j]+'<textarea required name="'+n+'">'+esc((j===2?Object.entries(l.dx).map(a=>a.join(' | ')):l[n]).join('\n'))+'</textarea></label>').join(''),'Guardar listas',a=>update(data=>{
 let split=n=>[...new Set(a[n].split('\n').map(x=>x.trim()).filter(Boolean))]
 let dx=split('dx').map(x=>x.split('|').map(y=>y.trim()));check(dx.every(x=>x.length===2&&x[0]&&x[1]),'Escribe diagnóstico | grupo')
 data.settings.custom=true;data.settings.retired=cats.filter(c=>!split('cats').includes(c));data.settings.lists={cats:split('cats'),tx:split('tx'),dx:Object.fromEntries(dx)}
 }))
}
function resolve(i){
 let x=state.conflicts[i],show=a=>a?(a.episode&&d.cases[a.episode]?esc(label(d.cases[a.episode]))+'<br>':a.player&&d.players[a.player]?name(a.player)+'<br>':'')+Object.entries(a).filter(([n])=>!['id','player','episode'].includes(n)).map(([n,v])=>esc((({date:'Fecha',start:'Inicio',end:'Alta',dx:'Diagnóstico',name:'Nombre',tx:'Tratamientos',notes:'Notas',number:'Solicitud',type:'Tipo',facility:'Establecimiento',active:'Activo',exams:'Exámenes anteriores',cat:'Categoría',group:'Grupo'})[n]||'Datos')+' · '+JSON.stringify(v))).join('<br>'):'Sin registro'
 dialog('Revisar versiones',x.batch.ops.map(o=>'<p><b>Actual</b><br>'+show(d[o.table][o.id])+'</p><p><b>Recibida</b><br>'+show(o.value)+'</p>').join('')+select('choice','Versión para el resumen',[['local','Mantener actual'],['other','Aplicar recibida']]),'Resolver y archivar ambas',async a=>{
 let data=a.choice==='local'?state.data:apply(state.data,x.batch,true)
 let batch=changes(state.data,data);batch.resolves=x.batch.id;batch.alternate=x.batch.ops.map(o=>({table:o.table,id:o.id,value:d[o.table][o.id]??null}))
 for(let o of x.batch.ops)if(!batch.ops.some(b=>b.id===o.id&&b.table===o.table))batch.ops.push({...o,was:o.value,value:d[o.table][o.id]??null})
 await persist({...state,data,queue:[...state.queue,batch],history:[...state.history,{batch:x.batch,decision:batch}],conflicts:state.conflicts.filter(v=>v!==x)});setTimeout(runSync,100)
 })
}
function statusUpdate(){if($('.status'))$('.status').textContent='● '+indicator()}
async function runSync(){
 if(tech||!auth||!navigator.onLine||state?.sample||!state||working||dlg.open)return
 working=true;status='Sincronizando';statusUpdate()
 try{
 let next=await sync(auth,k,state)
 next.lastSync=Date.now();next.issue='';await persist(next);status=next.queue.length?'Pendiente':'Sincronizado'
 if(!dlg.open&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))render()
 }catch(e){status='Pendiente';if(e.message==='Reconectar Google'){auth=null;status=e.message}state.issue=e.message;if(page===3)render();notice(e.message)}
 finally{working=false;statusUpdate();}
}
async function click(cmd){
 let [op,id]=cmd.split(':')
 if(tech&&!['team','signal','leave','close','lock','print','emit','meaning'].includes(op))return
 if(op==='team'){
 cat=cats[Number(id)]||'';color='';search='';showAll=id==='all';render();return
 }
 if(op==='signal'){
 const target=colors[Math.min(2,Number(id))]
 color=color===target?'':target
 render()
 document.querySelector('#teamList')?.scrollIntoView({block:'nearest'})
 return
 }
 if(op==='print')return reports()
 if(op==='close'){dlg.close();dlg.replaceChildren();setTimeout(runSync,100);return}
 if(op==='lock'){lock();return}
 if(working)return notice('Espera a que termine la sincronización.')
 if(op==='relink'){
 check(auth&&!state.sample,'Conecta Google primero')
 return dialog('Vincular después de rotar',pin+password('next','Nueva clave de recuperación del otro equipo'),'Comprobar y vincular',async a=>{
 await throttle(()=>unlock(vault,a.pin))
 const secret=a.next.trim(),newKey=await key(raw(secret)),folder=await auth.folder(state.folder)
 const latest=(await auth.list(folder)).filter(x=>x.name.startsWith('snapshot-')).sort((a,b)=>b.createdTime.localeCompare(a.createdTime))[0]
 check(latest,'Falta la instantánea de rotación')
 const snap=await open(newKey,await auth.read(latest.id))
 check(snap.schema===4,'Verifica la carpeta')
 const next=await sync(auth,newKey,{...state,snapshot:'',folder})
 const record=await wrap(vault,secret,a.pin);record.payload=await seal(newKey,next);await write(record)
 state=next;vault=record;k=newKey;status=''
 })
 }
 if(op==='rotate'||op==='compact'){
 check(auth&&navigator.onLine&&!state.sample,'Conecta Google primero')
 if(op==='compact')return protectedAction('Crear instantánea y descartar lotes anteriores',async()=>{check(!state.conflicts.length,'Resuelve los conflictos primero.');await persist(await sync(auth,k,state,true))})
 return dialog('Rotar clave',pin+mute('Sincroniza ambos equipos primero. Los demás dispositivos deberán volver a vincularse. Se desactiva la biometría local.'),'Generar nueva clave',async a=>{
 await throttle(()=>unlock(vault,a.pin))
 const secret=b64(random(32))
 dialog('Guarda la nueva clave','<code style="overflow-wrap:anywhere">'+esc(secret)+'</code>'+field('suffix','Últimos 6 caracteres'),'Rotar y subir instantánea',async x=>{
 check(x.suffix===secret.slice(-6),'Los caracteres no coinciden')
 const record=await wrap(vault,secret,a.pin),newKey=await key(raw(secret))
 await logEvent('Rotación de clave')
 const next=await rotate(auth,k,state,newKey)
 record.rev=vault.rev;record.payload=await seal(newKey,next);await write(record)
 vault=record;k=newKey;state=next
 })
 })
 }
 if(op==='face'){working=authorizing=true;try{await enter(await open(await usePass(vault.bio),vault.bio.box))}catch{notice('Biometría no disponible. Usa tu PIN.')}finally{working=authorizing=false}return}
 if(op==='reset')return gate(back+password('secret','Clave de recuperación'),'Recuperar acceso',async a=>{
 await throttle(async()=>open(await key(raw(a.secret.trim())),vault.payload));upgrade(a.secret.trim())
 })
 if(op==='leave')return lock()
 if(op==='roles')return roles()
 if(op==='kine')return setup()
 if(op==='coach')return coachGate()
 if(op==='technical'||op==='coach-reset')return coachSettings(op==='coach-reset')
 if(op==='coach-disable')return protectedAction('Deshabilitar acceso técnico',async()=>{delete vault.dt;await logEvent('Deshabilitar acceso técnico')})
 if(op==='showkey')return protectedAction('Ver clave de recuperación',reveal)
 if(op==='bio')return protectedAction('Activar biometría',async secret=>{authorizing=true;try{vault.bio=await register(secret);await persist(state)}finally{authorizing=false}})
 if(op==='audit')return dialog('Bitácora',vals(d.audit).sort((a,b)=>b.at.localeCompare(a.at)).map(x=>'<details><summary>'+esc(x.actor+' · '+x.action+' · '+new Date(x.at).toLocaleString('es-CL'))+'</summary><pre>'+esc(JSON.stringify(x.before,null,2))+'</pre></details>').join('')||none)
 if(op==='page'||op==='status'){search="";cat="";showAll=false;color='';page=op==='status'?3:+id;render();scrollTo(0,0);return}
 if(op==='void')return annul(id,cmd.split(':')[2])
 if(op==='removed')return removed()
 if(op==='record')return record(id)
 if(op==='case')return editCase(id)
 if(op==='individual'){session();const input=dlg.querySelector('[name=player]');input.value=id;input.dispatchEvent(new Event('change',{bubbles:true}));return}
 if(op==='quick')return quick(id)
 if(op==='force')return force(id)
 if(op==='season')return season()
 if(op==='info')return dialog(...defs[id])
 if(op==='meaning')return dialog('Disponibilidad','Disponibles sobre nómina activa visible. Limitado incluye restricciones y fases 5 en adelante sin alta. Baja corresponde a las fases iniciales. El ajuste manual predomina.')
 if(op==='pending')return pendingList()
 if(op==='notify')return enableNotifications()
 if(op==='later'||op==='done')return update(z=>{z.tasks[id]={done:op==='done',until:plus(today(),1)}}).then(()=>{pendingList();render()})
 if(op==='new')return session()
 if(op==='continue')return session(id)
 if(op==='edit')return session(null,id)
 if(op==='visit')return request(id)
 if(op==='request')return request(null,id)
 if(op==='template')return download('nomina-ejemplo.txt',template)
 if(op==='player')return player(id)
 if(op==='protocol')return protocol()
 if(op==='lists')return lists()
 if(op==='resolve')return resolve(+id)
 if(op==='end')return dialog('Dar de alta','<p>'+esc(label(d.cases[id]))+'</p>'+date('end','Fecha de alta')+boxes('release',config(d).release),'Confirmar alta',(a,f)=>update(data=>Object.assign(data.cases[id],{end:a.end,release:f.getAll('release')})))
 if(op==='clear')return dialog('Salir de la demo','Se borrarán las fichas ficticias y todo lo ingresado en la demostración. Conserva tu clave de recuperación.','Empezar con nómina vacía',async()=>{page=3;await persist({...state,data:empty(),sample:false,queue:[]})})
 if(op==='theme'){localStorage.theme=document.documentElement.classList.contains('dark')?'claro':'oscuro';theme();render()}
 if(['xlsx','csv','csvS'].includes(op))return exportFile(d,op)
 if(op==='backup')return download('clinicaslq-'+today()+'.json',JSON.stringify(await seal(k,{...state,folder:''})))
 if(op==='connect'){
 check(!state.sample,'Sal de la demo antes de conectar Google.')
 let client=$('[name=client]').value.trim();check(/^[\w.-]+\.apps\.googleusercontent\.com$/.test(client),'Ingresa el ID de cliente de Google Cloud.');localStorage.client=client
 authorizing=true;try{auth=await google(client);await runSync()}finally{authorizing=false}
 }
 if(op==='sync'){check(auth,'Conecta Google primero.');await runSync()}
 if(op==='out'){auth=null;status='Conectar Google';lock()}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-id]');if(el)click(el.dataset.id).catch(e=>notice(e.message))})
document.addEventListener('submit',async e=>{
 e.preventDefault();let form=e.target,a=new FormData(form),fn=submit,b=form.querySelector('button.primary')
 if(working||b.disabled)return
 b.disabled=true;working=true
 try{await fn(Object.fromEntries(a),a);if(form.closest('dialog')&&submit===fn){dlg.close();dlg.replaceChildren();render();notice('Operación completada')}}
 catch(err){form.querySelector('.error').textContent=err.message}
 finally{b.disabled=false;working=false;}
})
document.addEventListener('change',async e=>{
 let a=e.target
 if(a.name==='client'){localStorage.client=a.value.trim();return}
 if(a.name==='insured'){
 const first=!vals(d.visits).some(x=>x.player===a.value)
 $('[name=type]').value=first?types[0]:types[1]
 return
 }
 if(a.name==='player'){let found=vals(d.cases).find(x=>x.player===a.value&&!x.end);$('#current').textContent=found?'Continuación · '+label(found):'Lesión nueva';$('#diagnosis').hidden=!!found;return}
 if(a.id==='roster'){
 const file=a.files[0];a.value=''
 if(!file||working)return
 working=true
 try{
 const plan=planRoster(await file.text(),state.data)
 if(plan.errors.length)return dialog('Revisa la nómina',plan.errors.map(esc).join('<br>')+'<p>No se importó ninguna fila.</p>')
 const block=(title,rows)=>'<details><summary>'+title+' · '+rows.length+'</summary>'+rows.map(p=>esc(p.name+' · '+p.cat+(p.other?' (también en '+p.other+')':''))).join('<br>')+'</details>'
 dialog('Actualizar nómina','<p>'+esc(plan.groups.join(', '))+'</p>'+block('Nuevos',plan.added)+block('Se reactivan',plan.back)+block('Ya registrados',plan.kept)+block('Líneas repetidas',plan.repeated)+block('Ausentes en este archivo',plan.absent)+
 (plan.possible.length?block('Posible cambio de categoría',plan.possible)+'<label><input type="checkbox" required> Son personas distintas. Si cambió de categoría, cancela y edita su ficha antes de importar.</label>':'')+
 (plan.absent.length?select('mode','Cómo actualizar',[['add','Solo agregar y reactivar'],['full','Inactivar también a los ausentes']])+'<p>Elige inactivar solo si incluiste la lista completa de cada categoría indicada. Se conserva el historial.</p>':'')+
 '<label><input type="checkbox" required> Revisé los nombres e iniciales y las categorías.</label>','Confirmar nómina',x=>update(data=>saveRoster(data,plan,x.mode==='full')))
 }catch(err){notice(err.message)}finally{working=false}
 return
 }
 if(a.id==='file'){
 let file=a.files[0];a.value='';if(!file||working)return;working=true
 try{
 let backup=file.name.endsWith('.json'),data,info='',restore
 if(backup){check(!vals(d.players).length,'Restaura en una instalación vacía.');restore=migrate(await open(k,JSON.parse(await file.text())));data=validate(restore.data);check(!restore.sample||state.sample,'Los respaldos de demostración solo se abren en la demo.')}
 else {let result=await readFile(file,state.data);data=result.data;info=result.info}
 dialog('Confirmar importación','<p>'+vals(data.players).length+' jugadores, '+vals(data.sessions).length+' sesiones y '+vals(data.visits).length+' visitas en total.</p><p>'+esc(info)+'</p><p>Revisa las coincidencias de nombre e inicial antes de confirmar.</p>'+vals(data.players).map(p=>esc(p.name+' · '+p.cat)).join('<br>'),'Importar',async()=>{if(backup){auth=null;await persist({...restore,folder:'',receipts:{},backup:0,queue:[changes(empty(),data)]})}else await update(a=>Object.assign(a,data))})
 }catch(e){notice(e.message)}finally{working=false}return
 }
 if(tech&&!['color','cat'].includes(a.id))return
 if(a.id==='color')color=a.value
 else if(a.id==='year'&&a.checkValidity()&&a.value)year=a.value
 else if(a.id==='month')month=a.value
 else if(a.id==='cat')cat=a.value
 else if(a.name==='when'&&a.value)when=a.value
 else return
 render()
})
for(let t of ['pointerdown','keydown','touchstart','scroll'])addEventListener(t,()=>{last=Date.now()},{passive:true})
function idle(){}
setInterval(()=>{if(!document.hidden)runSync()},45000)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state||tech)&&!authorizing&&!printing)lock();else if(!document.hidden)runSync()})
addEventListener('focus',()=>{idle();if(auth&&Date.now()-(state?.lastSync||0)>5000)runSync()})
addEventListener('online',()=>{statusUpdate();runSync()});addEventListener('offline',statusUpdate)
addEventListener('pageshow',e=>{if(e.persisted)lock()})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(trackVersion).catch(()=>notice('No se instaló el modo sin conexión.'))
try{vault=await load();roles()}catch{app.textContent='No se pudo abrir el almacenamiento local. Verifica los permisos de Safari.'}

const optional=(n,t,items,v)=>select(n,t,[['','Sin indicar'],...items],v).replace('required','')
const num=(n,t,v,max=10)=>field(n,t,v,'number','min="0" step="any" max="'+max+'"')
const boxes=(n,list,chosen=[])=>'<div class="choices">'+list.map(i=>'<label><input type="checkbox" name="'+n+'" value="'+esc(i)+'" '+(chosen.includes(i)?'checked':'')+'>'+esc(i)+'</label>').join('')+'</div>'
function protocol(){
 const cfg=config(d)
 dialog('Protocolo','Una opción por línea. En fases y favoritos usa nombre | elementos separados por coma. Cada criterio de fase es obligatorio. Los planes iniciados conservan su versión.'+Object.keys(defaults).map(k=>'<label>'+titles[k]+'<textarea required name="'+k+'">'+esc(cfg[k].join('\n'))+'</textarea></label>').join('')+field('days','Alertar después de estos días',cfg.days||28,'number','required min="1"'),'Guardar',a=>update(z=>{
 for(let k in defaults){a[k]=a[k].split('\n').map(x=>x.trim()).filter(Boolean);check(a[k].length,'Lista vacía')}
 z.settings.protocol=a
 }))
}
function episodeFields(a={}){
 const cfg=config(d)
 return select('kind','Tipo de episodio',['Lesión','Enfermedad'],a.kind)+select('illness','Si es enfermedad',cfg.illness,a.dx)+select('loss','¿Impide entrenar o competir plenamente?',['Sí','No'],a.loss===false?'No':'Sí')+
 '<details><summary>Características y retorno</summary>'+date('absence','Primer día de ausencia computable (por defecto, inicio)',a.absence||'',true)+bodyMap()+['region','side','tissue','mechanism','moment','surface'].map(k=>optional(k,titles[k],cfg[k],a[k])).join('')+field('eta','Retorno estimado',a.eta,'date','')+optional('previous','Recaída de',vals(d.cases).filter(x=>x.end&&x.id!==a.id).map(x=>[x.id,label(x)]),a.previous)+'</details>'
}
function bodyMap(){
 const shapes=['M52 3h36v37H52z','M57 41h26v13H57z','M25 55h90v18H25z','M22 74h18v70H22zM100 74h18v70h-18z','M19 145h22v20H19zM99 145h22v20H99z','M42 75h56v56H42z','M42 132h56v24H42z','M42 157h26v50H42zM72 157h26v50H72z','M42 208h26v18H42zM72 208h26v18H72z','M42 227h26v49H42zM72 227h26v49H72z','M42 277h26v14H42zM72 277h26v14H72z','M32 292h36v18H32zM72 292h36v18H72z']
 return '<svg data-map="1" viewBox="0 0 140 315" width="270" style="display:block;margin:auto">'+shapes.map((s,i)=>'<path data-region="'+defaults.region[i]+'" d="'+s+'" fill="'+(i%2?'#dba500':'#557fae')+'"><title>'+defaults.region[i]+'</title></path>').join('')+'</svg>'
}
function rehab(ep={},x={}){
 const cfg=config(d),g=progress(d,ep,x.date||'9999')
 return '<div id="evaluation">'+optional('evaluation','Evaluación en',['Entrenamiento','Partido'],x.evaluation)+'</div><details><summary>Fase, dolor, pruebas y esfuerzo</summary>'+optional('phase','Fase',phases(d,ep).map((p,i)=>[String(i+1),(i+1)+' · '+p.title]),String(x.phase||g.last?.phase||''))+'<div id="criteria"></div>'+field('reason','Motivo de ajuste de fase',x.reason,'text','')+num('rest','Dolor en reposo (0–10)',x.rest)+num('pain','Dolor en actividad (0–10)',x.pain)+optional('test','Prueba',cfg.tests,x.test)+num('healthy','Lado sano',x.healthy,99999)+num('injured','Lado lesionado',x.injured,99999)+'<output id="lsi"></output>'+num('rpe','Esfuerzo RPE (0–10)',x.rpe)+num('minutes','Minutos',x.minutes,1440)+field('follow','Próximo test',x.follow,'date','')+'</details>'
}
function wireRehab(ep={},x={}){
 const f=dlg.querySelector('form'),el=f.elements
 if(el.player)el.player.onchange=()=>{
 const current=vals(d.cases).find(a=>a.player===el.player.value&&!a.end)
 ep=current||{}
 el.phase.innerHTML=options([['','Sin indicar'],...phases(d,ep).map((p,i)=>[String(i+1),(i+1)+' · '+p.title])],String(progress(d,ep).last?.phase||''))
 phase();show()
 }
 for(const n of ['pain','rest'])el[n].onchange=()=>{
 const previous=sessions(d,ep).filter(s=>s.date<(x.date||el.date?.value||today())&&s[n]!==''&&s[n]!=null).at(-1)
 if(previous&&el[n].value!==''&&+el[n].value>+previous[n]){
 f.querySelectorAll('#criteria input').forEach(a=>a.checked=false)
 dlg.querySelector('.error').textContent='Aumentó el dolor. Vuelve a marcar los criterios que siguen vigentes.'
 }
 }
 function show(){
 $('#evaluation').hidden=!new FormData(f).getAll('tx').includes('Evaluación')
 $('#lsi').textContent='Simetría · '+symmetry(Object.fromEntries(new FormData(f)))
 if(el.kind){el.illness.parentNode.hidden=el.kind.value!=='Enfermedad';$('#diagnosis').hidden=el.kind.value==='Enfermedad'||!!$('#current')?.textContent.startsWith('Continuación')}
 }
 function phase(){
 let i=+el.phase.value,items=phases(d,ep)[i-1]?.items||[],last=sessions(d,ep).filter(s=>s.phase===i&&s.date<=(x.date||'9999')).at(-1)
 $('#criteria').innerHTML=!i?'':items.length?boxes('criteria',items,last?.criteria||[]):'<label><input name="complete" type="checkbox" '+(last?.complete?'checked':'')+'> Fase completada</label>'
 }
 f.oninput=show;el.phase.onchange=phase
 f.onclick=e=>{let r=e.target.dataset.region;if(r&&el.region&&config(d).region.includes(r))el.region.value=r}
 show();phase()
}


let color='',search='',tech=false,showAll=false
const matches=p=>!search||norm(p.name).includes(norm(search))
const searchBar=()=>'<input type="search" id="search" value="'+esc(search)+'" placeholder="Buscar por nombre" aria-label="Buscar por nombre">'
function teamCategories(data){
 const used=new Set(activePlayers(data).map(p=>p.cat))
 return categories(data).filter(c=>used.has(c)||!data.settings.retired?.includes(c))
}
function injuryTotals(data){
 const totals=new Map()
 for(const a of vals(data.cases)){
 if(a.kind==='Enfermedad'||a.loss===false)continue
 const month=a.start.slice(0,7),key=JSON.stringify([month,a.cat])
 const record=totals.get(key)||{month,cat:a.cat,count:0}
 record.count++;totals.set(key,record)
 }
 return [...totals.values()]
}
function reduced(data){
 return activePlayers(data).map(p=>{
 const {a,g,color}=availability(data,p)
 return {name:p.name,cat:p.cat,color,injury:!!a&&a.kind!=='Enfermedad',phase:g?.phase||0,days:a?duration(a):0,eta:a?.eta||'',percent:g?.percent||0}
 })
}
const colors=['Baja','Limitado','Disponible']
const trendColors=['#b53638','#bd7700','#128055']
function home(){
 let list=tech?technical:reduced(d).map((p,i)=>({...p,player:allPlayers()[i]}))
 list=list.filter(p=>(!cat||p.cat===cat)&&matches(p)).sort((a,b)=>colors.indexOf(a.color)-colors.indexOf(b.color))
 let count=(items,c)=>items.filter(p=>p.color===c).length
 const groups=tech?cats:teamCategories(state.data)
 const title='<h1>Disponibilidad del plantel</h1>'+(tech?actions(btn('leave','Cambiar perfil'),btn('print','Informes PDF','deep'),btn('lock','Bloquear')):shortcuts()+btn('pending','Pendientes · '+reminders().length,'pending'))
 const picker='<div class="teams">'+groups.map(c=>btn('team:'+cats.indexOf(c),esc(c),c===cat?'primary':'deep')).join('')+btn('team:all','Todas',showAll?'primary':'')+'</div>'
 if(!cat&&!showAll&&!search)return title+'<h2>Elige una categoría</h2>'+picker
 const filtered=list.filter(p=>!color||p.color===color)
 const available=count(list,colors[2])
 const labels=['Baja','Limitados','Disponibles','Disponibilidad']
 return title+'<details class="teamSwitch"><summary>'+esc(cat||'Todas las categorías')+' · Cambiar categoría</summary>'+picker+'</details>'+
 '<div class="cards signals">'+labels.map((label,i)=>{
 const target=Math.min(i,2)
 const value=i===3?(list.length?Math.round(100*available/list.length)+' %':'—'):count(list,colors[i])
 return btn('signal:'+i,label+'<b>'+value+'</b>','metric signal s'+target+(color===colors[target]?' selected':''))
 }).join('')+'</div>'+
 '<div class="row"><h2>'+esc(color||'Plantel')+' · '+filtered.length+'</h2>'+actions(color?btn('signal:'+colors.indexOf(color),'Ver todos'):'',btn('meaning','ⓘ'))+'</div>'+
 '<div id="teamList" class="grid">'+(filtered.length?'':mute('Sin jugadores para este filtro.'))+filtered.map(p=>{
 let a=p.player&&availability(d,p.player).a,g=a&&progress(d,a)
 return '<article class="panel" style="border-left:5px solid '+trendColors[colors.indexOf(p.color)]+'"><div class="row"><b>'+esc(p.name)+' · '+esc(p.cat)+'</b><strong>'+esc(p.color)+'</strong></div>'+
 (a?esc(a.dx):'')+(p.phase?'<p>'+p.days+' días · Fase '+p.phase+' · '+p.percent+' %</p><progress value="'+p.percent+'" max="100"></progress>'+mute('Retorno estimado '+fmt(p.eta)):'')+
 (g?'<details><summary>'+esc(g.title)+'</summary>'+esc(g.detail)+'</details>':'')+
 (tech?'':actions(btn('record:'+p.player.id,'Ficha'),btn('force:'+p.player.id,'Estado'),a?btn('continue:'+a.id,'Sesión','primary'):btn('individual:'+p.player.id,'Atención','primary')))+'</article>'
 }).join('')+'</div>'
}
document.addEventListener('input',e=>{
 if(e.target.id==='search'){search=e.target.value;render();$('#search').focus()}
})
function force(id){
 dialog('Ajustar disponibilidad',select('override','Estado',[['auto','Automático'],...colors],d.players[id].override)+field('reason','Motivo'),'Guardar',a=>update(z=>Object.assign(z.players[id],{override:a.override==='auto'?'':a.override,overrideReason:a.reason})))
}
function season(){
 const players=allPlayers(),next=p=>{let group=l.cats.filter(c=>/femenina/i.test(c)===/femenina/i.test(p.cat));return group[group.indexOf(p.cat)+1]||p.cat}
 dialog('Cambio de temporada',date('effective','Vigente desde')+players.map(p=>select('move'+p.id,esc(p.name+' · '+p.cat),[...new Set([p.cat,...l.cats])],next(p))).join('')+'<label><input type="checkbox" required> Confirmo los cambios revisados</label>','Cambiar temporada',a=>update(z=>{
 z.settings.effective=a.effective;for(const p of players)z.players[p.id].cat=a['move'+p.id]
 }))
}
function quick(id){
 const cfg=config(d),players=allPlayers().filter(p=>matches(p)&&(!cat||cat===p.cat))
 dialog('Registro rápido',date('date','Fecha')+select('dx','Diagnóstico para lesiones nuevas',Object.keys(l.dx))+optional('fav','Favorito',cfg.favorites.map(x=>[x,x.split('|')[0]]))+boxes('tx',l.tx)+mute('Se continúa el episodio abierto o se crea una lesión.')+players.map(p=>'<label><input type="checkbox" name="players" value="'+esc(p.id)+'" '+(p.id===id?'checked':'')+'>'+esc(p.name+' · '+p.cat)+'</label>').join(''),'Guardar sesiones',(a,f)=>update(z=>{
 let tx=[...new Set([...f.getAll('tx'),...(a.fav.split('|')[1]||'').split(',').map(x=>x.trim()).filter(Boolean)])]
 check(tx.length&&f.getAll('players').length,'Selecciona jugadores y tratamientos')
 for(let pid of f.getAll('players')){
 const ep=availability(d,d.players[pid]).a,episode=ep?.id||uid(),key=uid()
 if(!ep)z.cases[episode]={id:episode,player:pid,cat:d.players[pid].cat,start:a.date,end:'',dx:a.dx,group:l.dx[a.dx]}
 z.sessions[key]={id:key,date:a.date,episode,tx,notes:'',...(ep&&progress(d,ep).last?{phase:progress(d,ep).phase,criteria:progress(d,ep).checked,complete:progress(d,ep).last.complete}:{})}
 }
 }))
}
const defs={players:['Jugadores','Personas con sesión en el período'],sessions:['Atenciones','Sesiones válidas'],episodes:['Episodios atendidos','Casos distintos con sesión'],inj:['Lesiones con baja','Inicios con ausencia en el período'],ill:['Enfermedades','Enfermedades iniciadas en el período'],open:['Abiertas','Lesiones con baja iniciadas y sin alta'],days:['Días de baja','Ausencia por lesión dentro del período'],mean:['Media (días)','Suma de duraciones dividida por altas'],median:['Mediana (días)','Centro de las duraciones con alta'],coverage:['Cobertura (%)','Jugadores con sesión vigente por nómina del período'],surgeries:['Cirugías','Visitas quirúrgicas por fecha']}
function metrics(r){return {...r,inj:r.news.length,sessions:r.sessions.length}}
const decimal=x=>x==null?'—':x.toLocaleString('es-CL',{maximumFractionDigits:2})
function statistics(){
 let r=clinical(d,year,month,cat),actual=metrics(r),prior=clinical(d,String(+year-1),month,cat),prev=metrics(prior)
 let series=[r,prior].map(x=>months.map((_,i)=>x.annual.filter(s=>+s.date.slice(5,7)===i+1).length))
 return '<p>Variación frente al mismo período de '+(+year-1)+'</p><div class="cards">'+Object.entries(defs).map(([k,[title]])=>{
 let a=actual[k],b=prev[k],change=a!=null&&b!=null?a-b:null
 return '<div class="metric">'+title+btn('info:'+k,'ⓘ')+'<b>'+decimal(a)+'</b>'+mute('Δ '+decimal(change)+' · '+(b&&change!=null?decimal(change*100/b)+' %':'—'))+'</div>'
 }).join('')+'</div>'+panel('Atenciones de enero a diciembre','<svg viewBox="0 0 340 120">'+series.map((s,i)=>'<polyline fill="none" stroke="'+(i?'#d59603':'currentColor')+'" stroke-width="3" points="'+s.map((v,j)=>(5+j*30)+','+(110-100*v/Math.max(1,...series.flat()))).join(' ')+'"/>').join('')+'</svg>'+mute('Trazo principal '+year+' · Dorado '+(+year-1)))+
 bars('Gravedad al alta',countBy(r.closed,a=>severity(duration(a))),r.closed.length)
}


function timeline(a,anonymous=false){
 const events=[{date:a.start,title:'Inicio'}]
 if(a.absence)events.push({date:a.absence,title:'Inicio de baja'})
 for(let s of sessions(d,a)){
 let tests=s.test?esc(s.test)+' · '+esc(s.healthy)+' / '+esc(s.injured)+' · '+symmetry(s):''
 events.push({date:s.date,title:'Kinesiología · '+esc(s.tx.join(', ')),detail:anonymous?'':[
 s.phase?'Fase '+s.phase:'',...(s.criteria||[]).map(esc),s.reason&&esc(s.reason),tests,s.rest&&'Reposo '+esc(s.rest),s.pain&&'Actividad '+esc(s.pain),s.rpe&&'RPE '+esc(s.rpe),s.minutes&&esc(s.minutes)+' min',esc(s.notes)].filter(Boolean).join(' · '),edit:btn('edit:'+s.id,'Editar')+btn('void:sessions:'+s.id,'Anular')})
 }
 if(a.end)events.push({date:a.end,title:'Alta y retorno deportivo',detail:anonymous?'':esc(a.release?.join(', '))})
 return ordered(events).map(x=>line(fmt(x.date)+' · '+x.title,x.detail||'',anonymous?'':x.edit||'')).join('')
}
function insuranceHistory(id,editing=false){
 const visits=ordered(vals(d.visits).filter(v=>v.player===id))
 return visits.length?panel('Historial de seguro',visits.map(v=>line(fmt(v.date)+' · '+esc(v.type),'N.º '+esc(v.number)+' · '+esc(v.facility)+mute(esc(visitNotes(v))),editing?btn('visit:'+v.id,'Editar'):'')).join('')):''
}
function record(id){
 const p=d.players[id],episodes=vals(d.cases).filter(x=>x.player===id).sort((a,b)=>a.start.localeCompare(b.start))
 dialog(name(id)+' · '+esc(p.cat),actions(btn('player:'+id,'Ficha personal'),btn('request:'+id,'Nueva solicitud'))+insuranceHistory(id,true)+episodes.map(a=>{
 const g=progress(d,a)
 return panel(esc(a.dx),mute(duration(a)+' días · Retorno estimado '+fmt(a.eta))+'<p>'+esc(g.title)+' · '+g.percent+' %</p>'+actions(btn('case:'+a.id,'Corregir episodio'),btn('void:cases:'+a.id,'Anular episodio'))+timeline(a))
 }).join(''))
}
function editCase(id){
 let a=d.cases[id]
 dialog('Corregir episodio',date('start','Inicio',a.start)+date('end','Alta y retorno',a.end,true)+field('dx','Diagnóstico',a.dx)+episodeFields(a)+field('justification','Motivo de corrección'),'Guardar',f=>update(z=>{
 const {justification,...fields}=f
 Object.assign(z.cases[id],fields,{loss:f.loss==='Sí',dx:f.kind==='Enfermedad'?f.illness:f.dx,group:f.kind==='Enfermedad'?'Enfermedad':l.dx[f.dx]||f.dx,correction:justification})
 }))
}
function annul(table,id){
 const item=state.data[table][id]
 const last=table==='sessions'&&!item.void&&vals(d.sessions).filter(x=>x.episode===item.episode).length===1
 const label=item.void?'Restaurar registro':table==='visits'?'Eliminar solicitud':table==='sessions'?'Eliminar atención':'Anular episodio'
 dialog(label,mute(last?'Es la única atención. También se anulará el episodio. El seguro se conserva.':item.void?'Se verificará que no haya duplicados.':'Puedes recuperar los registros eliminados desde Configuración → Anulados.')+field('reason','Motivo obligatorio'),'Confirmar',a=>update(z=>{
 check(a.reason.trim(),'Escribe un motivo')
 Object.assign(z[table][id],{void:!item.void,change:{reason:a.reason,date:new Date().toISOString(),status:item.void?'Vigente':'Anulado'}})
 if((table==='cases'&&!item.void)||last){
 const ep=z.cases[last?item.episode:id]
 // Desvincula las visitas antiguas antes de anular su episodio clínico.
 for(const v of vals(z.visits))if(v.episode===ep.id&&!v.player){
 v.player=ep.player;v.cat=ep.cat;delete v.episode
 }
 }
 if(table==='sessions'){
 const episode=z.cases[item.episode]
 if(last)Object.assign(episode,{void:true,change:{...z.sessions[id].change,session:id}})
 if(item.void&&episode.void&&episode.change?.session===id)Object.assign(episode,{void:false,change:z.sessions[id].change})
 }
 if(table==='cases'&&item.void&&item.change?.session){
 const session=z.sessions[item.change.session]
 Object.assign(session,{void:false,change:z.cases[id].change})
 }
 }))
}
function removed(){
 dialog('Registros anulados',['cases','sessions','visits'].flatMap(t=>vals(state.data[t]).filter(x=>x.void).map(x=>line(name(x.player||state.data.cases[x.episode].player)+' · '+fmt(x.date||x.start),esc((x.dx||x.type||'Sesión')+' · '+x.change.reason),btn('void:'+t+':'+x.id,'Restaurar')))).join('')||none)
}


const kinds=['Resumen mensual','Categoría y período','Jugador','Episodio','Enfermedades','Disponibilidad','Nómina','Sesiones','Seguro','Lesiones','Tratamientos','Diagnósticos','Catálogos']
function reports(){
 const now=today()
 dialog('Informes A4','<p class="warning">Contiene datos de salud de menores de edad. Controla quién recibe el PDF.</p>'+
 select('report','Informe',tech?['Disponibilidad','Lesiones por categoría']:kinds)+
 (tech?select('category','Categoría',[['','Todas'],...cats],cat).replace('required','')+field('year','Temporada de lesiones',now.slice(0,4),'number','required min="1901" max="9998"')+select('month','Mes de lesiones',[['','Temporada completa'],...months.map((m,i)=>[String(i+1).padStart(2,'0'),m])]).replace('required',''):'')+
 (tech?'':select('mode','Contenido',['Seudonimizado','Completo'])+select('person','Para ficha individual',vals(d.players).map(x=>[x.id,x.name+' · '+x.cat])).replace('required','')+optional('episode','Para episodio',vals(d.cases).map(x=>[x.id,label(x)]))+
 optional('category','Categoría (vacío para todas)',cats,cat)+field('year','Temporada',year,'number','required min="1901" max="9998"')+optional('month','Mes',months.map((m,i)=>[String(i+1).padStart(2,'0'),m]),month||now.slice(5,7))),
 'Imprimir / guardar PDF',async a=>{
 const anonymous=tech||a.mode!=='Completo'
 const content=reportHTML(a,anonymous)
 await logEvent('Solicitud de impresión · '+a.report+' · '+(anonymous?'Seudonimizado':'Completo'),tech?'Técnico':'Kinesiólogo')
 dlg.close();dlg.replaceChildren()
 const page=document.createElement('section');page.id='paper';page.innerHTML=content
 document.body.append(page);printing=true
 const cleanup=()=>{page.remove();printing=false}
 window.addEventListener('afterprint',cleanup,{once:true})
 await page.querySelector('img').decode().catch(()=>{})
 window.print();setTimeout(cleanup,120000)
 })
}
function reportHTML(a,anon){
 const kind=a.report,y=a.year||today().slice(0,4),m=a.month||'',c=a.category||''
 check(kind!=='Resumen mensual'||m,'Selecciona el mes')
 const safe=tech?technical:reduced(d)
 const code=i=>'J-'+String(i+1).padStart(3,'0')
 const header='<img width="60" src="escudo.png" alt="San Luis"><h1>Clínica SLQ · '+esc(kind)+'</h1><p>Temporada '+esc(y)+' '+esc(months[+m-1]||'')+' '+esc(c)+' · '+(anon?'Seudonimizado':'Completo')+'</p>'
 const footer='<footer>Documento confidencial. Contiene datos de salud de menores de edad. Emisión '+fmt(today())+'</footer>'
 const row=(...xs)=>'<p>'+xs.map(esc).filter(Boolean).join(' · ')+'</p>'
 const roster=safe.map((p,i)=>!c||p.cat===c?row(anon?code(tech?i:Object.keys(d.players).indexOf(allPlayers()[i].id)):p.name,p.cat,p.color,p.days+' días','Fase '+p.phase,p.percent+' %',fmt(p.eta)):'').join('')
 if(tech){
 const injury=kind==='Lesiones por categoría'
 check(!injury||dtView.totals,'Pide al kinesiólogo que ingrese una vez para actualizar la vista del plantel.')
 const groups=c?[c]:[...new Set([...cats,...(dtView.totals||[]).map(t=>t.cat)])]
 const sections=groups.map(group=>{
 const team=safe.filter(p=>p.cat===group)
 const available=team.filter(p=>p.color===colors[2]).length
 const total=(dtView.totals||[]).filter(t=>t.cat===group&&t.month.startsWith(y+(m?'-'+m:''))).reduce((n,t)=>n+t.count,0)
 if(!team.length&&(!injury||!total))return ''
 const detail=safe.map((p,i)=>p.cat===group&&(!injury||p.injury)?row(code(i),p.color,p.days+' días',p.phase?'Fase '+p.phase+' · '+p.percent+' %':'','Retorno estimado '+fmt(p.eta)):'').join('')
 return '<h2>'+esc(group)+'</h2>'+row(...colors.map(s=>s+' · '+team.filter(p=>p.color===s).length),team.length?Math.round(100*available/team.length)+' % disponible':'')+
 (injury?row('Lesiones nuevas con baja del período',total)+'<h3>Lesiones abiertas al corte · '+team.filter(p=>p.injury).length+'</h3>':'')+detail
 }).join('')
 return header+row('Disponibilidad al corte',new Date(dtView.at).toLocaleString('es-CL'))+(sections||'Sin registros')+footer
 }
 if(kind==='Disponibilidad'||kind==='Nómina')return header+roster+footer
 const r=clinical(d,y,m,c),ids=Object.keys(d.players)
 const who=id=>anon?code(ids.indexOf(id)):d.players[id].name
 const episodes=vals(d.cases).filter(e=>kind==='Jugador'?e.player===a.person:kind==='Episodio'?e.id===a.episode:(!c||e.cat===c)&&e.start>=r.from&&e.start<r.to&&(kind==='Enfermedades'?e.kind==='Enfermedad':e.kind!=='Enfermedad'))
 let out=''
 if(['Categoría y período','Resumen mensual'].includes(kind)){
 const t=metrics(r)
 out=Object.entries(defs).map(([k,[title]])=>row(title,decimal(t[k]))).join('')+countBy(r.closed,x=>severity(duration(x))).map(x=>row(...x)).join('')+'<h2>Disponibilidad actual</h2>'+roster
 }else if(kind==='Seguro'){
 out=ordered(r.visits).map(v=>row(who(v.player),fmt(v.date),v.type,...(anon?[]:[v.number,v.facility,visitNotes(v)]))).join('')
 }else if(kind==='Sesiones')out=ordered(r.sessions).map(s=>row(who(d.cases[s.episode].player),fmt(s.date),s.tx.join(', '),anon?'':s.notes)).join('')
 else if(kind==='Tratamientos'||kind==='Diagnósticos')out=countBy(kind==='Tratamientos'?r.sessions.flatMap(s=>s.tx):r.news.map(x=>x.group),x=>x).map(x=>row(...x)).join('')
 else if(kind==='Catálogos')out=[l.cats,l.tx,Object.keys(l.dx),...Object.keys(defaults).map(k=>config(d)[k])].map(xs=>row(...xs)).join('')
 else{
 check(kind!=='Episodio'||episodes.length,'Selecciona un episodio')
 out=(kind==='Jugador'&&!anon?insuranceHistory(a.person)+row(d.players[a.person].name,d.players[a.person].cat,'Autorización',d.players[a.person].consent,fmt(d.players[a.person].consentDate)):'')+episodes.sort((a,b)=>a.start.localeCompare(b.start)).map(e=>{
 const g=progress(d,e)
 return '<h2>'+esc(who(e.player))+' · '+esc(e.cat)+'</h2>'+row(anon?e.kind||'Lesión':e.dx,fmt(e.start),'Alta '+fmt(e.end),duration(e)+' días','Retorno estimado '+fmt(e.eta),'Fase '+g.phase,g.percent+' %')+
 timeline(e,anon)
 }).join('')
 }
 return header+(out||'Sin registros')+footer
}


function reminders(){
 const tasks=[]
 const add=(key,p,title,date)=>{
 if(!date||date>plus(today(),7))return
 const id=key+'-'+date,done=d.tasks?.[id]
 if(!done?.done&&!(done?.until>today()))tasks.push({id,title,p,date})
 }
 for(const a of vals(d.cases)){
 if(a.end)continue
 if(duration(a)>Number(config(d).days||28))add('open'+a.id,a.player,'Episodio prolongado',a.start)
 add('return'+a.id,a.player,'Retorno estimado',a.eta)
 }
 for(const s of vals(d.sessions))add('test'+s.id,d.cases[s.episode].player,'Test de seguimiento',s.follow)
 for(const v of vals(d.visits)){
 const p=v.player
 if(v.closed!=='Cerrada')add('close'+v.id,p,'Solicitud sin cierre',v.date)
 if(!v.docs||v.docs==='Pendiente')add('doc'+v.id,p,'Documentación pendiente',v.date)
 add('control'+v.id,p,'Control médico',v.control)
 }
 return ordered(tasks)
}
function pendingList(){
 dialog('Pendientes',btn('notify','Activar avisos locales')+mute('Próximos siete días y atrasados. Posponer hasta mañana.')+(reminders().map(t=>line(name(t.p)+' · '+esc(t.title),fmt(t.date),actions(btn('later:'+t.id,'Posponer'),btn('done:'+t.id,'Hecho')))).join('')||none))
}
async function enableNotifications(){
 try{
 check('Notification' in window&&await Notification.requestPermission()==='granted','')
 localStorage.notifications='yes';await notifyLocal(true)
 }catch{dlg.querySelector('.error').textContent='Avisos del sistema no disponibles. Los pendientes quedan en esta lista.'}
}
async function notifyLocal(force=false){
 if(!state||tech||!d||localStorage.notifications!=='yes'||!('Notification' in window)||Notification.permission!=='granted'||!reminders().length||!force&&localStorage.notified===today())return
 const sw=await navigator.serviceWorker.ready
 await sw.showNotification('Clínica SLQ',{body:'Tienes pendientes por revisar.'});localStorage.notified=today()
}
async function risk(){
 const node=$('#risks');if(!node||!state)return
 const late=state.queue.some(x=>Date.now()-Date.parse(x.at)>86400000)
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone
 const persisted=await navigator.storage?.persisted?.().catch(()=>false)
 node.innerHTML=(late?'<div class="warning">Hay cambios sin sincronizar hace más de 24 horas. Conecta Google y guarda un respaldo.</div>':'')+(!installed||!persisted?'<div class="warning">El navegador puede eliminar los datos locales. En Safari usa Compartir → Añadir a pantalla de inicio. Si ya está instalada, comprueba tus respaldos.</div>':'')
 notifyLocal().catch(()=>{})
}
setInterval(risk,60000)
function trackVersion(reg){
 function offer(){
 if(!reg.waiting||!navigator.serviceWorker.controller||$('#upgrade'))return
 const button=document.createElement('button');button.id='upgrade';button.className='primary';button.textContent='Actualización disponible, toca para actualizar'
 button.onclick=()=>{if(working||dlg.open)return notice('Termina de guardar antes de actualizar');navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting?.postMessage('UPDATE')}
 document.body.prepend(button)
 }
 offer();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',offer))
}
