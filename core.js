export const cats=[11,12,13,14,15,16,18,20].map(n=>'Sub-'+n)
export const types=['Sala de urgencias','Control','Kinesiología','Cirugía','Exámenes','Alta médica','Otro']
export const tx=['Educación','Ejercicio terapéutico','Trabajo de campo','Termoterapia','Crioterapia','Flexibilidad','Trote-carrera','Otros']
export const uid=()=>crypto.randomUUID(), day=86400000, today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago'}).format(new Date()), plus=(d,n)=>new Date(Date.parse(d)+day*n).toISOString().slice(0,10),diff=(a,b)=>(Date.parse(b)-Date.parse(a))/day
export const check=(t,m)=>{if(!t)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),norm=s=>s.trim().toLowerCase()
export const empty=()=>({audit:{},exposure:{},tasks:{},players:{},cases:{},sessions:{},visits:{},settings:{lists:{cats:[...cats],tx:[...tx],dx:{'Esguince de tobillo grado I':'Esguince','Esguince de tobillo grado II':'Esguince','Contusión de muslo':'Contusión','Desgarro de aductores':'Lesión muscular','Tendinopatía rotuliana':'Tendinopatía','Sobrecarga de gemelos':'Sobrecarga'}}}})
export const vals=Object.values
export function validate(d){
 const original=d;d=live(d);const seen=new Set(),once=(k,m)=>{check(!seen.has(k),m);seen.add(k)},date=x=>check(/^\d{4}-\d\d-\d\d$/.test(x)&&plus(x,0)===x&&x<=today(),'Revisa las fechas. No se admiten fechas futuras.')
 const {players:p,cases:c,settings:{lists:l}}=d
 check(l.cats.length&&l.tx.length&&Object.keys(l.dx).length&&l.cats.every(x=>typeof x==="string"&&x.trim())&&new Set(l.cats).size===l.cats.length,'Revisa las listas')
 for(let a of vals(p)){if(a.birth)date(a.birth);check(/^\p{L}+(?:[- ]\p{L}+)* [\p{L}]\.$/u.test(a.name)&&categories(d).includes(a.cat),'Usa solo un nombre e inicial, por ejemplo Bruno M.');once('p'+norm(a.name)+a.cat,'Nombre e inicial repetidos en esa categoría. Revisa la nómina.')}
 let last={}
 for(let a of vals(c).sort((a,b)=>a.start.localeCompare(b.start))){
 date(a.start);check(p[a.player]&&categories(d).includes(a.cat)&&a.dx&&a.group,'Revisa jugador, categoría y diagnóstico')
 check(!last[a.player]||last[a.player]<=a.start,'Hay otra baja abierta o superpuesta. Revisa el alta.')
 if(a.absence){date(a.absence);check(a.absence>=a.start&&(!a.end||a.absence<=a.end),"Revisa el primer día de ausencia")}
 if(a.end){date(a.end);check(a.end>=a.start,'El alta debe ser posterior o igual al inicio')}
 last[a.player]=a.end||'9999'
 }
 const first=new Set()
 for(let a of vals(d.sessions)){let b=c[a.episode];date(a.date);check(b&&a.date>=b.start&&(!b.end||a.date<=b.end),'Hay sesiones fuera del período de tratamiento.');once('s'+b.player+a.date,'Ya existe una atención para este jugador ese día');if(a.date===b.start)first.add(b.id)}
 for(const x of vals(d.exposure)){date(x.date);check(categories(d).includes(x.cat)&&+x.min>0&&+x.count>0&&Number.isInteger(+x.count),'Exposición inválida')}
 let starts=new Set()
 for(let a of vals(d.visits).sort((a,b)=>a.date.localeCompare(b.date)||Number(b.type===types[0])-Number(a.type===types[0]))){
 date(a.date);check(p[a.player]&&a.number.trim()&&types.includes(a.type),'Revisa solicitud, jugador y tipo de visita');once('v'+norm(a.number),'Solicitud repetida')
 if(!starts.has(a.player))check(a.type===types[0],'La primera visita debe ser sala de urgencias')
 starts.add(a.player)}
 return original
}
export const women=['Sub-16 femenina','Sub-19 femenina']
export function categories(d){return [...new Set([...d.settings.lists.cats,...(d.settings.custom?[]:women),...(d.settings.retired||[])])]}
// Las solicitudes antiguas conservan su referencia original en el diario cifrado.
export function visitPlayer(d,v){
 const ep=d.cases[v.episode],player=v.player||ep?.player
 return {...v,player,cat:v.cat||ep?.cat||d.players[player]?.cat}
}
export function live(d){
 const keep=(t,test)=>Object.fromEntries(Object.entries(t||{}).filter(([,x])=>!x.void&&test(x)))
 const cases=keep(d.cases,()=>true)
 return {...d,cases,sessions:keep(d.sessions,x=>!d.cases[x.episode]?.void),visits:Object.fromEntries(vals(d.visits).filter(x=>!x.void&&(x.player||!d.cases[x.episode]?.void)).map(x=>[x.id,visitPlayer(d,x)]))}
}
export function migrate(s){
 check(s&&(!s.schema||s.schema<=4)&&s.data?.settings?.lists&&['players','sessions','cases','visits'].every(t=>s.data[t]&&typeof s.data[t]==='object'&&!Array.isArray(s.data[t])),'Respaldo incompatible')
 const data=validate({...empty(),...s.data})
 return {...s,schema:4,data}
}
export const loss=a=>a.loss!==false, duration=a=>loss(a)?diff(a.absence||a.start,a.end||plus(today(),1)):0
export const severity=n=>n===0?'Sin días':n<=3?'Mínima':n<=7?'Leve':n<=28?'Moderada':'Grave'
export function clinical(data,y,m='',cat='',moment=''){
 const d=live(data),r=report(d,y,m,cat),within=x=>x>=r.from&&x<r.to
 const events=vals(d.cases).filter(x=>(!cat||cat===x.cat)&&(!moment||x.moment===moment)),inj=events.filter(x=>x.kind!=='Enfermedad'&&loss(x)),news=inj.filter(x=>within(x.start))
 const closed=news.filter(x=>x.end).map(duration).sort((a,b)=>a-b),n=closed.length
 const days=inj.reduce((s,x)=>s+Math.max(0,diff((x.absence||x.start)>r.from?(x.absence||x.start):r.from,[r.to,x.end||plus(today(),1)].sort()[0])),0)
 const roster=vals(d.players).filter(p=>membership(p).some(x=>x.active&&x.from<r.to&&(!x.to||x.to>r.from)&&(!cat||x.cat===cat)))
 const attended=roster.filter(p=>r.sessions.some(x=>d.cases[x.episode].player===p.id&&membership(p).some(z=>z.active&&z.from<=x.date&&(!z.to||z.to>x.date)&&(!cat||z.cat===cat))))
 return {...r,days,news,closed:news.filter(x=>x.end).sort((a,b)=>duration(a)-duration(b)),ill:events.filter(x=>x.kind==='Enfermedad'&&within(x.start)).length,open:news.length-n,mean:n?closed.reduce((a,b)=>a+b)/n:null,median:n?(closed[Math.floor(n/2)]+closed[Math.floor((n-1)/2)])/2:null,coverage:roster.length?100*attended.length/roster.length:null}
}
export const membership=p=>p.periods||[{from:'0001-01-01',cat:p.cat,active:p.active!==false}]
export function demo(){
 const d=empty(),dx=Object.keys(d.settings.lists.dx),names=['Lucas M.','Bruno A.','Tomás P.','Matías D.','Nicolás R.','Felipe S.','Benjamín C.','Gabriel V.']
 for(let i=0;i<12;i++){let j=i%8,player='demo'+j,cat=cats[j],start=plus(today(),-114+i*10),end=i>9?'':plus(start,4+i%6),id=uid(),x=dx[i%6]
 d.players[player]={id:player,name:names[j],cat};d.cases[id]={id,player,cat,start,end,dx:x,group:d.settings.lists.dx[x]}
 for(let k of [0,2,4]){let key=uid();d.sessions[key]={id:key,date:plus(start,k),episode:id,tx:[tx[k],tx[1]],notes:''}}
 if(i%3===0)for(let k of [0,1]){let key=uid();d.visits[key]={id:key,date:plus(start,k),episode:id,number:'DEMO-'+i+k,type:types[k&&i===3?3:k],facility:'Centro de ejemplo',notes:k?'':'Radiografía'}}
 }return validate(d)
}
export function report(d,year,month='',cat=''){
 d=live(d);let from=year+'-'+(month||'01')+'-01',to=month?plus(plus(from,32).slice(0,7)+'-01',0):(+year+1)+'-01-01'
 let fits=a=>!cat||a.cat===cat,inDate=x=>x>=from&&x<to,all=vals(d.cases).filter(fits),news=all.filter(a=>inDate(a.start)),filter=a=>fits(d.cases[a.episode]),annual=vals(d.sessions).filter(a=>filter(a)&&a.date.startsWith(year)),sessions=annual.filter(a=>inDate(a.date)),visits=vals(d.visits).filter(a=>fits(a)&&inDate(a.date))
 let days=all.reduce((s,a)=>{let end=a.end||plus(today(),1);return s+Math.max(0,diff(a.start>from?a.start:from,end<to?end:to))},0)
 return {from,to,sessions,news,days,visits,players:new Set(sessions.map(a=>d.cases[a.episode].player)).size,episodes:new Set(sessions.map(a=>a.episode)).size,surgeries:visits.filter(a=>a.type==='Cirugía').length,annual,closed:news.filter(a=>a.end).sort((a,b)=>diff(a.start,a.end)-diff(b.start,b.end))}
}
export function changes(before,after){
 const ops=[]
 for(let table in empty())for(let id of new Set([...Object.keys(before[table]),...Object.keys(after[table])])){
 let was=before[table][id]??null,value=after[table][id]??null
 if(!eq(was,value))ops.push({table,id,was,value})
 }
 return {id:uid(),at:new Date().toISOString(),ops}
}
export function apply(data,batch,force=false){
 let copy=structuredClone(data)
 for(let o of batch.ops){
 check(Object.hasOwn(empty(),o.table)&&!['__proto__','prototype','constructor'].includes(o.id),'Cambio inválido')
 const table=copy[o.table],cur=table[o.id]??null
 check(force||eq(cur,o.was)||eq(cur,o.value),'Dos versiones de un registro')
 if(o.value===null)delete table[o.id];else table[o.id]=o.value
 }
 return validate(copy)
}
