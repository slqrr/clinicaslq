import {activePlayers,planRoster,saveRoster,template,fingerprint} from './roster.js'
const allPlayers=()=>activePlayers(d)
const visitNotes=x=>[x?.exams,x?.notes].filter(Boolean).join(' · ')
import {cats,types,uid,today,plus,diff,check,vals,empty,validate,demo,report,changes,apply,norm} from './core.js'
import {load,write,key,raw,b64,random,derive,seal,open} from './storage.js'
import {download,exportFile,readFile} from './files.js'
import {google,sync} from './sync.js'
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('dialog'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=x=>x?x.split('-').reverse().join('/'):'—',btn=(id,label,cls='')=>`<button type="button" class="${cls}" data-id="${esc(id)}">${label}</button>`,field=(name,label,value='',type='text',attrs='required')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`,options=(list,value)=>list.map(a=>{let [v,l]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`}).join(''),select=(name,label,list,value)=>`<label>${label}<select required name="${name}">${options(list,value)}</select></label>`,panel=(title,x)=>'<section class="panel"><h2>'+title+'</h2>'+x+'</section>',actions=(...x)=>'<div class="actions">'+x.join('')+'</div>',mute=x=>'<span class="sub">'+x+'</span>',date=(n,l,x=today(),opt=false)=>field(n,l,x,'date',(opt?'':'required')+' max="'+today()+'"'),none=mute('Sin registros'),pages=['Resumen','Registro diario','Uso de seguro','Configuración','Instrucciones'],months='Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ')
const paths=['M3 20V9h4v11zM10 20V4h4v16zM17 20V12h4v8z','M5 4h14v17H5zM8 2v4m8-4v4M8 11h8m-8 5h6','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 11h8m-4-4v8','M3 6h18M3 12h18M3 18h18M8 3v6m8 0v6m-7 0v6','M3 4q4-2 9 1 5-3 9-1v16q-4-2-9 1-5-3-9-1zM12 5v16','M5 10h14v11H5zM8 10V7a4 4 0 018 0v3m-4 4v3']
const icon=j=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+paths[j]+'"/></svg>'
let vault,k,state,d,l,page=0,year=today().slice(0,4),month='',cat='',when=today(),query='',auth,working=false,status='',timer,last=Date.now(),submit,prepared,recovery,mode='',lockPending=false
const pin=field('pin','PIN de cuatro dígitos','','password','required inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off"')
function theme(){document.documentElement.classList.toggle('dark',localStorage.theme==='oscuro'||(!localStorage.theme&&matchMedia('(prefers-color-scheme:dark)').matches))}
theme()
function notice(t){let a=$('#notice');a.textContent=t;clearTimeout(timer);timer=setTimeout(()=>a.textContent='',4500)}
function dialog(title,content,save,fn){dlg.innerHTML='<form><div class="row"><h2>'+title+'</h2>'+btn('close','Cerrar')+'</div>'+content+'<div class="error" role="alert"></div>'+(save?'<button class="primary">'+save+'</button>':'')+'</form>';submit=fn;dlg.showModal()}
function gate(body,label,fn){app.innerHTML='<div class="gate"><article><img src="escudo.png" alt="San Luis"><br><small>San Luis de Quillota</small><h1>Clínica SLQ</h1>Fútbol formativo<form>'+body+'<div class="error" role="alert"></div><button class="primary">'+label+'</button></form></article></div>';submit=fn}
function setup(){
 if(vault)return gate('<h2>Desbloquear</h2>'+pin+btn('reset','Usar clave de recuperación'),'Ingresar',async a=>{
 check(Date.now()>+(localStorage.wait||0),'Espera un minuto e inténtalo otra vez.')
 try{k=await key(raw(await open(await derive(a.pin,vault.salt),vault.box)));state=await open(k,vault.payload)}catch{if((localStorage.fails=+(localStorage.fails||0)+1)%5===0)localStorage.wait=Date.now()+60000;throw Error('PIN incorrecto o bóveda dañada.')}
 localStorage.fails=0;start()})
 gate('<h2>Configura este dispositivo</h2>'+pin+field('repeat','Repite el PIN','','password','required inputmode="numeric" maxlength="4"')+select('mode','Datos iniciales',[['demo','Probar con datos ficticios'],['blank','Comenzar sin datos'],['join','Conectar otro dispositivo o restaurar']])+field('secret','Clave de recuperación si ya tienes una','','text','autocomplete="off" autocapitalize="none" autocorrect="off"'),'Continuar',async a=>{
 check(a.pin===a.repeat,'Los PIN no coinciden');mode=a.mode
 recovery=mode==='join'?a.secret.trim():b64(random(32));check(raw(recovery).length===32,'Usa la clave del dispositivo original')
 await enroll(a.pin,recovery,mode==='demo')
 })
}
async function enroll(code,secret,sample){
 let salt=b64(random(16));k=await key(raw(secret))
 const box=await seal(await derive(code,salt),secret)
 if(vault){state=await open(k,vault.payload);vault={...vault,box,salt};await persist(state);start();return}
 state={data:sample?demo():empty(),sample,queue:[],seen:[],conflicts:[],history:[],folder:'',backup:0}
 vault={salt,box};await persist(state)
 gate('<h2>Guarda tu clave de recuperación</h2><p>La necesitarás en el Mac, el iPhone y para recuperar tus respaldos. Guárdala en tu gestor de contraseñas.</p><code>'+esc(secret)+'</code><label><input type="checkbox" required> Ya la guardé en un lugar seguro</label>','Abrir Clínica SLQ',start)
}
function start(){recovery=null;last=Date.now();navigator.storage?.persist?.().catch(()=>{});render()}
async function persist(next){let record={...vault,payload:await seal(k,next)};await write(record);vault=record;state=next;d=state.data;l=d.settings.lists}
function lock(){auth=null;state=k=d=l=submit=prepared=recovery=null;dlg.close();dlg.innerHTML='';app.innerHTML='';location.reload()}
async function update(fn){
 let data=structuredClone(d);fn(data);validate(data)
 let batch=changes(d,data);if(!batch.ops.length)return
 await persist({...state,data,queue:[...state.queue,batch]});status='';setTimeout(runSync,250)
}
function name(id){return esc(d.players[id]?.name)}
const label=a=>d.players[a.player].name+' · '+a.cat+' · '+a.dx+' · '+fmt(a.start)
const line=(title,detail,buttons='')=>'<div class="line"><div><b>'+title+'</b>'+mute(detail)+'</div>'+buttons+'</div>'
function countBy(a,fn){let m=new Map();for(let x of a){let z=fn(x);m.set(z,(m.get(z)||0)+1)}return [...m].sort((a,b)=>b[1]-a[1])}
function bars(title,items,denom,unit=''){return panel(title,items.map(([a,b])=>'<div class="bar"><div class="row"><span>'+esc(a)+'</span><b>'+b+unit+(denom?' · '+(b*100/denom).toLocaleString('es-CL',{maximumFractionDigits:1})+'%':'')+'</b></div><progress value="'+b+'" max="'+Math.max(1,...items.map(x=>x[1]))+'"></progress></div>').join('')||none)}
function active(){
 let open=vals(d.cases).filter(a=>!a.end&&(!cat||a.cat===cat)).sort((a,b)=>a.start.localeCompare(b.start))
 return panel('En tratamiento hoy · '+open.length,open.map(a=>line(name(a.player)+' · '+esc(a.cat),esc(a.dx)+' · '+(diff(a.start,today())+1)+' días',actions(btn('continue:'+a.id,'Sesión','primary'),btn('end:'+a.id,'Alta')))).join('')||none)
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
 let r=report(d,year,month,cat),n=r.news,s=r.sessions,v=r.visits,rank=a=>a.slice(0,5).map(x=>[d.players[x.player].name+' · '+x.dx+' · '+fmt(x.start),diff(x.start,x.end)])
 let numToday=new Set(vals(d.sessions).filter(a=>a.date===today()).map(a=>d.cases[a.episode].player)).size;let metrics={'Jugadores únicos':r.players,'Atenciones':s.length,'Lesiones nuevas':n.length,'Días de baja':r.days,'Episodios atendidos':r.episodes,'Visitas de seguro':v.length,'Cirugías':r.surgeries,'Promedio al alta':r.closed.length?(r.closed.reduce((a,b)=>a+diff(b.start,b.end),0)/r.closed.length).toLocaleString('es-CL',{maximumFractionDigits:1})+' d':'—'}
 let freq=months.map((_,j)=>r.annual.filter(a=>+a.date.slice(5,7)===j+1).length)
 return '<div class="hero"><small>Fútbol formativo</small><h1>Resumen</h1><p>'+fmt(today())+' · '+numToday+(numToday===1?' jugador atendido':' jugadores atendidos')+' hoy</p></div>'+shortcuts()+
 '<div class="filters"><input aria-label="Año" id="year" type="number" min="1901" max="9998" value="'+year+'"><select id="month" aria-label="Mes">'+options([['','Todo el año'],...months.map((m,j)=>[String(j+1).padStart(2,'0'),m])],month)+'</select><select id="cat" aria-label="Categoría">'+options([['','Todas'],...cats],cat)+'</select></div><div class="cards">'+Object.entries(metrics).map(([t,x])=>'<div class="metric"><small>'+t+'</small><b>'+x+'</b></div>').join('')+'</div><div class="grid">'+active()+panel('Atenciones por mes · '+year,'<div class="bars">'+freq.map((x,j)=>'<div>'+x+'<i style="height:'+Math.round(105*x/Math.max(1,...freq))+'px"></i>'+months[j]+'</div>').join('')+'</div>')+
 bars('Lesiones por categoría',countBy(n,a=>a.cat),n.length)+bars('Lesiones por diagnóstico',countBy(n,a=>a.group),n.length)+bars('Más lesiones · 5 jugadores',countBy(n,a=>d.players[a.player].name+' · '+a.cat).slice(0,5),n.length)+bars('Tratamientos por sesión',countBy(s.flatMap(a=>a.tx),x=>x),s.length)+bars('Recuperaciones más largas',rank([...r.closed].reverse()),0,' días')+bars('Recuperaciones más breves',rank(r.closed),0,' días')+bars('Seguro por tipo de visita',countBy(v,a=>a.type),v.length)+bars('Diagnósticos específicos',countBy(n,a=>a.dx),n.length)+coverage()+bars('Días en tratamiento activo hoy',vals(d.cases).filter(a=>!a.end&&(!cat||cat===a.cat)).map(a=>[d.players[a.player].name+' · '+a.cat,diff(a.start,today())+1]).sort((a,b)=>b[1]-a[1]).slice(0,5),0,' días')+'</div>'
}
function shortcuts(){return actions(btn('new','＋ Nueva atención','primary'),btn('request','＋ Nueva solicitud','deep'))}
function daily(){
 const rows=vals(d.sessions).filter(x=>x.date===when),t=[...new Set([...l.tx,...rows.flatMap(x=>x.tx)])]
 return '<h1>Registro diario</h1>'+shortcuts()+date('when','Fecha de atención',when)+panel(rows.length+' jugadores atendidos','<div class="scroll"><table><thead><tr>'+['Jugador','Categoría','Diagnóstico','Inicio','Alta','Días de baja',...t,'Notas'].map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>{let a=d.cases[x.episode];return '<tr><td>'+btn('edit:'+x.id,name(a.player))+'</td>'+[a.cat,a.dx,fmt(a.start),fmt(a.end),diff(a.start,a.end||plus(today(),1))].map(z=>'<td>'+esc(z)+'</td>').join('')+t.map(z=>'<td class="mark">'+(x.tx.includes(z)?'x':'')+'</td>').join('')+'<td>'+esc(x.notes)+'</td></tr>'}).join('')+'</tbody></table></div>'+mute('Toca el nombre para editar. Desliza la tabla para ver todos los tratamientos.'))+active()+panel('Historial',vals(d.sessions).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>line(fmt(x.date)+' · '+name(d.cases[x.episode].player),esc(x.tx.join(', ')),btn('edit:'+x.id,'Editar'))).join('')||none)
}
function insurance(){return '<h1>Uso de seguro</h1>'+shortcuts()+'<br>'+panel('Solicitudes por fecha',vals(d.visits).sort((a,b)=>b.date.localeCompare(a.date)).map(a=>line(fmt(a.date)+' · '+name(d.cases[a.episode].player),'N.º '+esc(a.number)+' · '+esc(a.type)+'<br>'+esc(a.facility||'')+mute(esc(visitNotes(a))),btn('visit:'+a.id,'Editar'))).join('')||none)}
function config(){
 return '<h1>Configuración</h1><div class="grid">'+panel('Nóminas por categoría','<div class="row"><img class="shirt" src="camiseta.png" alt="Camiseta de San Luis">'+btn('player','＋ Agregar jugador','primary')+'</div><label>Importar nómina TXT<input id="roster" type="file" accept=".txt,text/plain"></label>'+btn('template','Descargar ejemplo TXT')+mute('Nombre, apellido y categoría. Solo se guarda la inicial del apellido.')+cats.map(c=>{let ps=allPlayers().filter(a=>a.cat===c);return '<details><summary>'+c+' · '+ps.length+'</summary>'+ps.map(a=>line(esc(a.name),'',btn('player:'+a.id,'Editar'))).join('')+'</details>'}).join('')+'<details><summary>Inactivos · '+(vals(d.players).length-allPlayers().length)+'</summary>'+vals(d.players).filter(p=>p.active===false).map(p=>line(esc(p.name),esc(p.cat),btn('player:'+p.id,'Editar'))).join('')+'</details>')+panel('Cuenta y apariencia',actions(btn('theme','Tema '+(document.documentElement.classList.contains('dark')?'claro':'oscuro')),btn('lock','Bloquear'),btn('lists','Editar listas'))+'<hr>'+field('client','ID de cliente de Google',localStorage.client||'','text','placeholder="…apps.googleusercontent.com"')+actions(btn('connect','Conectar Google','primary'),btn('sync','Sincronizar'),btn('out','Cerrar sesión de Google'))+mute('Respaldo semanal al sincronizar. Último respaldo: '+(state.backup?new Date(state.backup).toLocaleDateString('es-CL'):'ninguno')))+panel('Archivos',actions(btn('xlsx','Excel'),btn('csv','CSV diario'),btn('csvS','CSV seguro'),btn('backup','Respaldo cifrado'))+'<label>Importar Excel, CSV o respaldo<input type="file" id="file" accept=".xlsx,.csv,.json"></label>'+mute('Excel y CSV se descargan sin cifrado.'))+panel('Sincronización',indicator()+'<p>'+state.queue.length+' cambios pendientes</p><div id="compare"></div>'+mute('Versión 3 · Última sincronización correcta '+(state.lastSync?new Date(state.lastSync).toLocaleString('es-CL'):'sin confirmar'))+(state.issue?'<p class="warning">'+esc(state.issue)+'</p>':'')+state.conflicts.map((x,j)=>line('Conflicto '+(j+1),esc(x.reason),btn('resolve:'+j,'Revisar'))).join('')+mute(state.history.length+' versiones archivadas en el respaldo local'))+'</div>'
}
function help(){return '<h1>Instrucciones</h1>'+[
['1. Prepara tu nómina','Sal de la demostración. En Configuración importa el TXT con nombre, apellido y categoría. Usa la opción de inactivar ausentes solo con nóminas completas. Si coinciden en la misma categoría, revisa la nómina antes de guardar.'],
['2. Registra la atención','Usa Nueva atención para iniciar una lesión. Continúa desde En tratamiento y marca todas las prestaciones. El alta se puede fechar hoy o en un día anterior. Cada recaída empieza otra lesión.'],
['3. Activa el seguro','Abre Nueva solicitud y selecciona el episodio. Registra primero la sala de urgencias y luego cada visita con su propia solicitud. Anota el establecimiento y detalla los exámenes en Notas.'],
['4. Lee el resumen','La baja incluye el inicio y excluye el día del alta. Sin alta se cuenta hasta hoy. Los episodios atendidos tienen sesión dentro del período. Los rankings usan lesiones iniciadas en el período y comparan duraciones completas solo con alta. Se muestran hasta cinco resultados por ranking. Los porcentajes usan lesiones nuevas, sesiones o visitas según el gráfico. Varias marcas pueden superar el 100 %.'],
['5. Respalda y sincroniza','Guarda la clave de recuperación fuera del teléfono. Conecta Google desde Configuración. En otro dispositivo elige Conectar otro dispositivo e ingresa la misma clave. Si se vence el acceso, vuelve a conectar. No borres datos del navegador con cambios pendientes.'],
['6. Privacidad','Evita identificadores en las notas y exámenes. La sesión se bloquea a los cinco minutos. El PIN protege la apertura local, pero tiene solo 10.000 combinaciones. Resguarda el dispositivo y los archivos exportados.']].map(([a,b])=>panel(a,b)).join('')}
function indicator(){return !navigator.onLine?'Sin conexión':state.sample?'Demostración':state.conflicts.length?'Revisar conflictos':status||(!auth?'Conectar Google'+(state.queue.length?' · '+state.queue.length:''):state.queue.length?'Pendiente':'Sincronizado')}
function render(){
 d=state.data;l=d.settings.lists
 app.innerHTML='<header><div class="brand"><img src="escudo.png" alt=""><div>Clínica SLQ<small>San Luis de Quillota</small></div></div><div class="actions">'+btn('status','● '+esc(indicator()),'status')+btn('lock',icon(5)+'<span class="sr">Bloquear</span>')+'</div></header><nav>'+pages.map((a,j)=>btn('page:'+j,icon(j)+a,j===page?'active':'')).join('')+'</nav><div class="wrap">'+(state.sample?'<div class="warning row">Datos ficticios'+btn('clear','Salir de la demo')+'</div>':'')+(state.conflicts.length?'<div class="warning">Hay versiones por revisar en Configuración.</div>':'')+[summary,daily,insurance,config,help][page]()+'</div>';if(page===3)compare()
}
async function compare(){
 const node=$('#compare')
 if(!node)return
 const folder=state.folder?await fingerprint(state.folder):'sin vincular'
 const signature=await fingerprint(d)
 node.innerHTML='<p>Carpeta '+folder+'<br>Datos '+signature+'</p>'+mute('Compara ambos valores en el iPhone y el Mac después de sincronizar.')+'<p>'+allPlayers().length+' activos · '+vals(d.sessions).length+' sesiones · '+vals(d.visits).length+' solicitudes</p>'
}
function notes(x){return '<label>Notas<textarea name="notes" maxlength="1500" placeholder="Sin datos identificatorios">'+esc(x?.notes)+'</textarea></label>'}
function session(id,existing){
 let x=d.sessions[existing],ep=d.cases[x?.episode||id],first=x&&x.date===ep.start
 if(!allPlayers().length&&!ep)return player()
 let choices=[...new Set([...l.tx,...(x?.tx||[])])]
 dialog(x?'Editar atención':ep?'Continuar tratamiento':'Nueva atención',
 (ep?'<p>'+esc(label(ep))+'</p>':select('player','Jugador de la nómina',[['','Selecciona jugador'],...allPlayers().sort((a,b)=>a.name.localeCompare(b.name)).map(a=>[a.id,a.name+' · '+a.cat])])+'<div id="current"></div>')+
 (first?mute('Inicio · '+fmt(ep.start)):date('date','Fecha',x?.date||(page===1?when:today())))+
 (!ep||first?'<div id="diagnosis">'+select('dx','Diagnóstico específico',[...new Set([...Object.keys(l.dx),...(ep?[ep.dx]:[])])],ep?.dx)+'</div>':'')+
 (first?date('end','Alta opcional',ep.end,true):'')+'<h3>Tratamientos</h3><div class="choices">'+choices.map(v=>'<label><input type="checkbox" name="tx" value="'+esc(v)+'" '+(x?.tx.includes(v)?'checked':'')+'>'+esc(v)+'</label>').join('')+'</div>'+notes(x),'Guardar atención',async(a,form)=>{
 let t=form.getAll('tx');check(t.length,'Marca al menos un tratamiento')
 let date=x&&first?x.date:a.date,active=ep||vals(d.cases).find(b=>b.player===a.player&&!b.end)
 await update(data=>{
 let episode=active?.id||uid(),key=x?.id||uid()
 if(!active)data.cases[episode]={id:episode,start:date,player:a.player,cat:d.players[a.player].cat,dx:a.dx,group:l.dx[a.dx],end:''}
 if(first)Object.assign(data.cases[episode],{end:a.end,dx:a.dx,group:a.dx===ep.dx?ep.group:l.dx[a.dx]})
 data.sessions[key]={id:key,episode,date,tx:t,notes:a.notes}
 });when=date
 })
}
function player(id){
 let p=d.players[id]
 dialog(p?'Editar jugador':'Agregar jugador',field('name','Nombre e inicial de apellido',p?.name||'','text','required placeholder="Ej. Diego M."')+select('cat','Categoría',cats,p?.cat)+select('state','Estado',['Activo','Inactivo'],p?.active===false?'Inactivo':'Activo'),'Guardar en nómina',a=>update(data=>{let k=id||uid();data.players[k]={id:k,name:a.name.trim().replace(/\.?$/,'.'),cat:a.cat,active:a.state==='Activo'}}))
}
function request(id){
 let x=d.visits[id];check(vals(d.cases).length,'Primero registra una atención para vincular el seguro.')
 dialog(x?'Editar solicitud':'Nueva solicitud',select('episode','Jugador y episodio',[['','Selecciona un episodio'],...vals(d.cases).sort((a,b)=>b.start.localeCompare(a.start)).map(a=>[a.id,label(a)])],x?.episode)+field('number','N.º de solicitud',x?.number)+date('date','Fecha de visita',x?.date)+select('type','Tipo de atención',types,x?.type)+field('facility','Establecimiento',x?.facility,'text','maxlength="150" placeholder="Clínica u hospital"')+notes({notes:visitNotes(x)}),'Guardar solicitud',a=>update(data=>{let k=id||uid();data.visits[k]={...a,id:k,number:a.number.trim()}}))
}
function lists(){
 dialog('Editar listas','<p>Una opción por línea. Para diagnósticos, separa el nombre y el grupo con |.</p>'+['cats','tx','dx'].map((n,j)=>'<label>'+['Categorías activas','Tratamientos','Diagnóstico | Grupo'][j]+'<textarea required name="'+n+'">'+esc((j===2?Object.entries(l.dx).map(a=>a.join(' | ')):l[n]).join('\n'))+'</textarea></label>').join(''),'Guardar listas',a=>update(data=>{
 let split=n=>[...new Set(a[n].split('\n').map(x=>x.trim()).filter(Boolean))]
 let dx=split('dx').map(x=>x.split('|').map(y=>y.trim()));check(dx.every(x=>x.length===2&&x[0]&&x[1]),'Escribe diagnóstico | grupo')
 data.settings.lists={cats:split('cats'),tx:split('tx'),dx:Object.fromEntries(dx)}
 }))
}
function resolve(i){
 let x=state.conflicts[i],show=a=>a?(a.episode&&d.cases[a.episode]?esc(label(d.cases[a.episode]))+'<br>':a.player&&d.players[a.player]?name(a.player)+'<br>':'')+Object.entries(a).filter(([n])=>!['id','player','episode'].includes(n)).map(([n,v])=>esc((({date:'Fecha',start:'Inicio',end:'Alta',dx:'Diagnóstico',name:'Nombre',tx:'Tratamientos',notes:'Notas',number:'Solicitud',type:'Tipo',facility:'Establecimiento',active:'Activo',exams:'Exámenes anteriores',cat:'Categoría',group:'Grupo'})[n]||'Datos')+' · '+JSON.stringify(v))).join('<br>'):'Sin registro'
 dialog('Revisar versiones',x.batch.ops.map(o=>'<p><b>Actual</b><br>'+show(d[o.table][o.id])+'</p><p><b>Recibida</b><br>'+show(o.value)+'</p>').join('')+select('choice','Versión para el resumen',[['local','Mantener actual'],['other','Aplicar recibida']]),'Resolver y archivar ambas',async a=>{
 let data=a.choice==='local'?d:apply(d,x.batch,true)
 let batch=changes(d,data);batch.resolves=x.batch.id;batch.alternate=x.batch.ops.map(o=>({table:o.table,id:o.id,value:d[o.table][o.id]??null}))
 for(let o of x.batch.ops)if(!batch.ops.some(b=>b.id===o.id&&b.table===o.table))batch.ops.push({...o,was:o.value,value:d[o.table][o.id]??null})
 await persist({...state,data,queue:[...state.queue,batch],history:[...state.history,{batch:x.batch,decision:batch}],conflicts:state.conflicts.filter(v=>v!==x)});setTimeout(runSync,100)
 })
}
function statusUpdate(){if($('.status'))$('.status').textContent='● '+indicator()}
async function runSync(){
 if(!auth||!navigator.onLine||state?.sample||!state||working||dlg.open)return
 working=true;status='Sincronizando';statusUpdate()
 try{
 let next=await sync(auth,k,state)
 next.lastSync=Date.now();next.issue='';await persist(next);status=next.queue.length?'Pendiente':'Sincronizado'
 if(!dlg.open&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))render()
 }catch(e){status='Pendiente';if(e.message==='Reconectar Google'){auth=null;status=e.message}state.issue=e.message;if(page===3)render();notice(e.message)}
 finally{working=false;statusUpdate();if(lockPending)lock()}
}
async function click(cmd){
 let [op,id]=cmd.split(':')
 if(op==='close'){dlg.close();setTimeout(runSync,100);return}
 if(op==='lock'){lock();return}
 if(working)return notice('Espera a que termine la sincronización.')
 if(op==='reset')return gate(field('secret','Clave de recuperación')+pin,'Establecer PIN',a=>enroll(a.pin,a.secret.trim()))
 if(op==='page'||op==='status'){page=op==='status'?3:+id;render();scrollTo(0,0);return}
 if(op==='new')return session()
 if(op==='continue')return session(id)
 if(op==='edit')return session(null,id)
 if(op==='visit'||op==='request')return request(id)
 if(op==='template')return download('nomina-ejemplo.txt',template)
 if(op==='player')return player(id)
 if(op==='lists')return lists()
 if(op==='resolve')return resolve(+id)
 if(op==='end')return dialog('Dar de alta','<p>'+esc(label(d.cases[id]))+'</p>'+date('end','Fecha de alta'),'Confirmar alta',a=>update(data=>data.cases[id].end=a.end))
 if(op==='clear')return dialog('Salir de la demo','Se borrarán las fichas ficticias y todo lo ingresado en la demostración. Conserva tu clave de recuperación.','Empezar con nómina vacía',async()=>{page=3;await persist({...state,data:empty(),sample:false,queue:[]})})
 if(op==='theme'){localStorage.theme=document.documentElement.classList.contains('dark')?'claro':'oscuro';theme();render()}
 if(['xlsx','csv','csvS'].includes(op))return exportFile(d,op)
 if(op==='backup')return download('clinicaslq-'+today()+'.json',JSON.stringify(await seal(k,{...state,folder:''})))
 if(op==='connect'){
 check(!state.sample,'Sal de la demo antes de conectar Google.')
 let client=$('[name=client]').value.trim();check(/^[\w.-]+\.apps\.googleusercontent\.com$/.test(client),'Ingresa el ID de cliente de Google Cloud.');localStorage.client=client
 auth=await google(client);await runSync()
 }
 if(op==='sync'){check(auth,'Conecta Google primero.');await runSync()}
 if(op==='out'){auth=null;status='Conectar Google';lock()}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-id]');if(el)click(el.dataset.id).catch(e=>notice(e.message))})
document.addEventListener('submit',async e=>{
 e.preventDefault();let form=e.target,a=new FormData(form),fn=submit,b=form.querySelector('button.primary')
 if(working||b.disabled)return
 b.disabled=true;working=true
 try{await fn(Object.fromEntries(a),a);if(form.closest('dialog')&&submit===fn){dlg.close();render();notice('Guardado en este dispositivo')}}
 catch(err){form.querySelector('.error').textContent=err.message}
 finally{b.disabled=false;working=false;if(lockPending)lock()}
})
document.addEventListener('change',async e=>{
 let a=e.target
 if(a.name==='client'){localStorage.client=a.value.trim();return}
 if(a.name==='episode'){
 const first=!vals(d.visits).some(x=>x.episode===a.value)
 $('[name=type]').value=first?types[0]:types[1]
 return
 }
 if(a.name==='player'){let found=vals(d.cases).find(x=>x.player===a.value&&!x.end);$('#current').textContent=found?'Continuación · '+label(found):'Lesión nueva';$('#diagnosis').hidden=!!found;return}
 if(a.id==='roster'){
 const file=a.files[0];a.value=''
 if(!file||working)return
 working=true
 try{
 const plan=planRoster(await file.text(),d)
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
 if(backup){check(!vals(d.players).length,'Restaura en una instalación vacía.');restore=await open(k,JSON.parse(await file.text()));data=validate(restore.data);check(!restore.sample||state.sample,'Los respaldos de demostración solo se abren en la demo.')}
 else {let result=await readFile(file,d);data=result.data;info=result.info}
 dialog('Confirmar importación','<p>'+vals(data.players).length+' jugadores, '+vals(data.sessions).length+' sesiones y '+vals(data.visits).length+' visitas en total.</p><p>'+esc(info)+'</p><p>Revisa las coincidencias de nombre e inicial antes de confirmar.</p>'+vals(data.players).map(p=>esc(p.name+' · '+p.cat)).join('<br>'),'Importar',async()=>{if(backup){auth=null;await persist({...restore,folder:'',receipts:{},backup:0,queue:[changes(empty(),data)]})}else await update(a=>Object.assign(a,data))})
 }catch(e){notice(e.message)}finally{working=false}return
 }
 if(a.id==='year'&&a.checkValidity()&&a.value)year=a.value
 else if(a.id==='month')month=a.value
 else if(a.id==='cat')cat=a.value
 else if(a.name==='when'&&a.value)when=a.value
 else return
 render()
})
for(let t of ['pointerdown','keydown','touchstart','scroll'])addEventListener(t,()=>{if(state&&Date.now()-last>=300000)return lock();last=Date.now()},{passive:true})
function idle(){if(state&&Date.now()-last>=300000)lock()}
setInterval(idle,3000);setInterval(()=>{if(!document.hidden)runSync()},45000)
document.addEventListener('visibilitychange',()=>{idle();if(!document.hidden)runSync()})
addEventListener('focus',()=>{idle();if(auth&&Date.now()-(state?.lastSync||0)>5000)runSync()})
addEventListener('online',()=>{statusUpdate();runSync()});addEventListener('offline',statusUpdate)
addEventListener('pageshow',e=>{if(e.persisted)lock()})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notice('No se instaló el modo sin conexión.'))
try{vault=await load();setup()}catch{app.textContent='No se pudo abrir el almacenamiento local. Verifica los permisos de Safari.'}
