import {vals,check,duration,today,plus,live} from './core.js'
export const defaults={
 region:['Cabeza','Cuello','Hombro','Brazo','Mano','Tronco','Cadera','Muslo','Rodilla','Pierna','Tobillo','Pie'],
 side:['Derecho','Izquierdo','Bilateral','Central'],tissue:['Músculo','Tendón','Ligamento','Hueso','Articulación','Otro'],
 mechanism:['Contacto','No contacto'],moment:['Entrenamiento','Partido'],surface:['Pasto natural','Pasto sintético','Otra'],
 illness:['Respiratoria','Gastrointestinal','Otra'],release:['Evaluación clínica','Pruebas funcionales','Autorización de retorno'],
 phases:['Control del dolor e inflamación|Sin dolor en marcha','Movilidad y activación|Rango de movimiento completo','Fuerza y control motor|Fuerza ≥90 % del lado sano,Salto simple sin dolor','Carrera y trabajo de campo individual|Carrera continua 20 min,Cambios de dirección','Entrenamiento grupal sin contacto|Tareas grupales','Entrenamiento con contacto / completo|Contacto progresivo','Alta deportiva y retorno a partido|Autorización clínica'],
 tests:['Salto unipodal','Hop test','Y-balance','Dinamometría'],favorites:['Campo|Trabajo de campo,Trote-carrera']
}
export const titles={region:'Región corporal',side:'Lado',tissue:'Tejido',mechanism:'Mecanismo',moment:'Momento',surface:'Superficie',illness:'Enfermedades',release:'Criterios de alta',phases:'Fases y criterios',tests:'Pruebas funcionales',favorites:'Favoritos'}
export const config=d=>({...defaults,...d.settings.protocol})
export const ordered=a=>a.sort((x,y)=>x.date.localeCompare(y.date)||Number(y.type==='Sala de urgencias')-Number(x.type==='Sala de urgencias'))
export const sessions=(d,a)=>ordered(vals(d.sessions).filter(x=>x.episode===a.id&&!x.void))
export function phases(d,a){return (a.plan||config(d).phases).map(s=>{let [title,c='']=s.split('|');return {title,items:c.split(',').map(x=>x.trim()).filter(Boolean)}})}
export function progress(d,a,until='9999'){
 const list=phases(d,a),scores=list.map(()=>0)
 let phase=1,last=null,checked=[]
 for(const x of sessions(d,a)){
 if(x.date>until||!x.phase)continue
 const i=x.phase-1
 check(list[i],'Fase inexistente')
 if(x.phase>phase&&scores.slice(0,i).some(s=>s<1)||x.phase<phase)check(x.reason?.trim(),'El cambio de fase necesita justificación.')
 scores.fill(0,i+1)
 const items=list[i].items
 checked=x.criteria||[]
 scores[i]=items.length?items.filter(t=>checked.includes(t)).length/items.length:Number(!!x.complete)
 phase=x.phase;last=x
 }
 const percent=Math.floor(100*scores.reduce((a,b)=>a+b,0)/scores.length)
 return {phase,percent,last,checked,scores,title:list[phase-1].title,detail:scores.map(n=>Math.round(n*100)+' %').join(' + ')+' dividido por '+scores.length}
}
export const symmetry=x=>+x.healthy>0&&x.injured!==''&&x.injured!=null?Math.round(1000*x.injured/x.healthy)/10+' %':'—'
export function status(d,p){
 const a=vals(d.cases).find(x=>x.player===p.id&&!x.end&&!x.void)
 const g=a&&progress(d,a)
 return {a,g,color:p.override||(!a?'Disponible':a.loss===false||g.phase>=5?'Limitado':'Baja')}
}
export function verify(d){
 for(const a of vals(d.cases)){
 progress(d,a)
 if(a.previous){let old=d.cases[a.previous];check(old&&old.player===a.player&&old.start<a.start,'Revisa el episodio anterior')}
 if(a.eta)check(a.eta>=a.start,'Retorno estimado anterior al inicio')
 }
 for(const s of vals(d.sessions))for(const k of ['rest','pain','rpe'])if(s[k]!=null&&s[k]!=='')check(+s[k]>=0&&+s[k]<=10,'Escala fuera de rango')
}
