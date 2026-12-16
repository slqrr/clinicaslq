import {visitPlayer,uid,check,validate,norm,vals,types,tx,plus,diff,today,cats} from './core.js'
export function download(name,content){
 let a=document.createElement('a');a.href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:name.endsWith('json')?'application/json':'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const encoder=new TextEncoder(),decoder=new TextDecoder(),bytes=x=>encoder.encode(x),word=(x,n=2)=>Array.from({length:n},(_,j)=>x>>>(8*j)&255),long=x=>word(x,4)
function zip(files){
 let local=[],central=[],size=0,offset=0
 for(let [path,text] of Object.entries(files)){
 let name=bytes(path),data=bytes(text),crc=-1
 for(let b of data){crc^=b;for(let j=0;j<8;j++)crc=crc>>>1^((crc&1)?0xedb88320:0)}
 let meta=[20,0,0,0,0,0,0,0,33,0,...long(~crc),...long(data.length),...long(data.length),...word(name.length),0,0]
 let header=new Uint8Array([80,75,3,4,...meta,...name]),dir=new Uint8Array([80,75,1,2,20,0,...meta,...Array(10).fill(0),...long(offset),...name])
 local.push(header,data);central.push(dir);size+=dir.length;offset+=header.length+data.length
 }
 let n=word(central.length)
 return new Blob([...local,...central,new Uint8Array([80,75,5,6,0,0,0,0,...n,...n,...long(size),...long(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
async function unzip(file){
 let data=await file.arrayBuffer(),dv=new DataView(data),int=i=>dv.getUint32(i,true),short=i=>dv.getUint16(i,true),i=data.byteLength-22
 while(i>=0&&int(i)!==0x06054b50)i--
 check(i>=0,'Excel dañado');let result=new Map(),n=short(i+10),pos=int(i+16),total=0
 for(let j=0;j<n;j++){
 let length=short(pos+28),path=decoder.decode(data.slice(pos+46,pos+46+length)),start=int(pos+42),off=start+30+short(start+26)+short(start+28)
 if(/^xl\/(sharedStrings|worksheets\/sheet\d+|workbook)\.xml$/.test(path)){
 let blob=new Blob([data.slice(off,off+int(pos+20))]);let stream=blob.stream()
 if(short(pos+10)===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
 let reader=stream.getReader(),parts=[]
 for(;;){let {done,value}=await reader.read();if(done)break;total+=value.length;check(total<40000000,'El archivo excede el tamaño permitido');parts.push(value)}
 result.set(path,await new Blob(parts).text())
 }
 pos+=46+length+short(pos+30)+short(pos+32)
 }
 return result
}
function xml(t){return new DOMParser().parseFromString(t,'application/xml')}
const col=n=>n>26?col(Math.floor((n-1)/26))+col((n-1)%26+1):String.fromCharCode(64+n)
const escape=x=>String(x??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function workbook(tables){
 let prefix='http://schemas.openxmlformats.org/',rel=prefix+'officeDocument/2006/relationships',ns=prefix+'spreadsheetml/2006/main',items=Object.entries(tables),rels=arr=>'<Relationships xmlns="'+prefix+'package/2006/relationships">'+arr.map(([type,target],j)=>'<Relationship Id="rId'+(j+1)+'" Type="'+rel+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>',files={}
 files['_rels/.rels']=rels([['officeDocument','xl/workbook.xml']])
 files['xl/_rels/workbook.xml.rels']=rels(items.map((_,j)=>['worksheet','worksheets/sheet'+(j+1)+'.xml']))
 files['[Content_Types].xml']='<Types xmlns="'+prefix+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+['workbook',...items.map((_,j)=>'worksheets/sheet'+(j+1))].map((t,j)=>'<Override PartName="/xl/'+t+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(j?'worksheet':'sheet.main')+'+xml"/>').join('')+'</Types>'
 files['xl/workbook.xml']='<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+items.map(([name],i)=>'<sheet name="'+name+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'
 items.forEach(([,rows],j)=>files['xl/worksheets/sheet'+(j+1)+'.xml']='<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+rows[0].map((x,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+Math.min(55,Math.max(16,...rows.map(r=>String(r[i]||'').length+4)))+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.map((r,k)=>'<row r="'+(k+1)+'">'+r.map((v,i)=>'<c r="'+col(i+1)+(k+1)+'" '+(typeof v==='number'?'t="n"><v>'+v+'</v>':'t="inlineStr"><is><t xml:space="preserve">'+escape(v)+'</t></is>')+'</c>').join('')+'</row>').join('')+'</sheetData><autoFilter ref="A1:'+col(rows[0].length)+rows.length+'"/></worksheet>')
 return zip(files)
}
export function exportFile(d,op){
 let rows=vals(d.sessions).sort((a,b)=>a.date.localeCompare(b.date)),t=[...new Set([...d.settings.lists.tx,...rows.flatMap(x=>x.tx)])],p=x=>d.players[x.player].name
 let r=[['Atención','Jugador','Categoría','Diagnóstico específico','Inicio','Alta','Días de baja',...t,'Observaciones','Grupo'],...rows.map(x=>{let a=d.cases[x.episode],first=x.date===a.start;return [x.date,p(a),a.cat,a.dx,a.start,first?a.end:'',first?diff(a.start,a.end||plus(today(),1)):'',...t.map(v=>x.tx.includes(v)?'x':''),x.notes,a.group]})]
 let s=[['Visita','Jugador','Solicitud','Tipo de atención','Establecimiento','Observaciones','Categoría'],...vals(d.visits).map(x=>{let a=visitPlayer(d,x);return [x.date,p(a),x.number,x.type,x.facility||'',[x.exams,x.notes].filter(Boolean).join(' · '),a.cat]})]
 if(op==='xlsx')return download('clinicaslq.xlsx',workbook({'Registro diario':r,'Uso de seguro':s,'Nómina':[['Nombre','Categoría','Estado','Fecha de nacimiento','Posición'],...vals(d.players).map(x=>[x.name,x.cat,x.active===false?'Inactivo':'Activo',x.birth||'',x.position||''])]}))
 download(op==='csv'?'registro.csv':'seguro.csv','\ufeff'+(op==='csv'?r:s).map(row=>row.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n'))
}
function csv(s){
 let sep=s.split('\n')[0].includes(';')?';':',',rows=[],row=[],v='',quoted=false
 for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===sep||c==='\n')){row.push(v.trim());v='';if(c==='\n'){rows.push(row);row=[]}}
 else v+=c}
 row.push(v.trim());rows.push(row);return rows
}
function date(s){if(!s)return '';if(/^\d+$/.test(s))return plus('1899-12-30',+s);return s.replace(/^(\d\d)[/-](\d\d)[/-](\d{4})$/,'$3-$2-$1')}
export async function readFile(file,base){
 let d=structuredClone(base),tables=[],groups={},aliases=new Map(),duplicates=0,short=0,initial=false
 if(/csv$/i.test(file.name))tables=[csv(await file.text())]
 else{
 let zip=await unzip(file),strings=[...xml(zip.get('xl/sharedStrings.xml')||'<sst/>').querySelectorAll('si')].map(s=>s.textContent)
 for(let [path,text] of zip)if(path.includes('worksheets/')){
 let rows=[]
 for(let node of xml(text).querySelectorAll('row')){
 let a=[];for(let c of node.querySelectorAll('c')){let value=c.querySelector('v')?.textContent||'',t=c.getAttribute('t'),ref=c.getAttribute('r').replace(/\d/g,'')
 let i=[...ref].reduce((n,v)=>26*n+v.charCodeAt(0)-64,0)-1
 a[i]=t==='s'?strings[+value]:t==='inlineStr'?c.textContent:value}
 rows.push(a)
 }
 tables.push(rows)
 }
 }
 for(let rows of tables){let h=rows.findIndex(a=>a.includes('Grupo asignado'));if(h>=0)for(let r of rows.slice(h+1))if(r[3])groups[r[3]]=r[4]}
 for(let mark of ['Nombre','Atención','Visita'])for(let rows of tables){
 let h=rows.findIndex(a=>a.includes(mark)&&a.includes(mark==='Nombre'?'Categoría':'Jugador'));if(h<0)continue
 initial=true;let header=rows[h],get=(r,n)=>String(r[header.indexOf(n)]||'').trim()
 for(let [j,r] of rows.slice(h+1).entries()){
 let val=n=>get(r,n),source=val(mark==='Nombre'?'Nombre':'Jugador');if(!source&&!val(mark))continue
 let where=mark+' fila '+(j+h+2)+'. ',parts=source.match(/^(.+) (\p{L})\.$/u)?.slice(1)||source.split(/\s+/),name=parts[0]+' '+(parts[1]?.[0]?.toUpperCase()||'')+'.',cat=val('Categoría'),start=date(val('Inicio')),time=date(val(mark))
 check(parts.length>=2,where+'Revisa el nombre y la inicial.')
 if(parts[0]==='Ejemplo'&&parts[1]?.length>2)name=parts[1]+' E.'
 if(source!==name)short++
 let alias=norm(name)+cat;check(!aliases.has(alias)||aliases.get(alias)===source,where+'Dos nombres quedarían iguales. Revisa la nómina.');aliases.set(alias,source)
 let player=vals(d.players).find(x=>norm(x.name)===norm(name)&&x.cat===cat)?.id
 if(mark!=='Visita'&&!player){check([...d.settings.lists.cats,...(d.settings.retired||[]),...(d.settings.custom?[]:["Sub-16 femenina","Sub-19 femenina"])].includes(cat),where+'Categoría no admitida: '+cat);player=uid();d.players[player]={id:player,name,cat,...(val('Estado')==='Inactivo'?{active:false}:{})}}
 if(mark==='Nombre'){
 const person=d.players[player]
 if(!person.birth&&val('Fecha de nacimiento'))person.birth=date(val('Fecha de nacimiento'))
 if(!person.position&&val('Posición'))person.position=val('Posición')
 continue
 }
 let matches=vals(d.cases).filter(a=>a.start===start&&(player?a.player===player:!cat&&norm(d.players[a.player].name)===norm(name)))
 let ep=matches[0]
 if(mark==='Visita'){
 if(!player&&matches.length===1)player=ep.player
 check(player,where+'Primero incorpora al jugador a la nómina.');let number=val('Solicitud'),id=uid(),x={id,player,cat:cat||d.players[player].cat,date:time,number,type:val('Tipo de atención'),facility:val('Establecimiento'),notes:[val('Examen 1'),val('Examen 2'),val('Observaciones')].filter(Boolean).join(' · ')}
 let old=vals(d.visits).find(a=>a.number===number)
 if(old){check(['date','player','type'].every(k=>x[k]===visitPlayer(d,old)[k])&&x.facility===(old.facility||'')&&x.notes===[old.exams,old.notes].filter(Boolean).join(' · '),where+'La solicitud tiene otra versión.');duplicates++;continue}
 d.visits[id]=x;continue
 }
 let dx=val('Diagnóstico específico'),end=date(val('Alta'))
 if(!ep){let id=uid();ep=d.cases[id]={id,player,cat,dx,start,end,group:val('Grupo')||groups[dx]||d.settings.lists.dx[dx]||dx}}
 check(dx===ep.dx&&(!end||!ep.end||end===ep.end),where+'Diagnóstico o alta en conflicto.');if(end)ep.end=end
 let marks=header.map((n,i)=>String(r[i]).toLowerCase()==='x'&&i>header.indexOf('Alta')&&i<header.indexOf('Observaciones')?(/^T\d+$/.test(n)?rows[h-1]?.[i]||tx[+n.slice(1)-1]:n):'').filter(Boolean)
 if(val('Tratamiento adicional')&&!marks.includes(val('Tratamiento adicional')))marks.push(val('Tratamiento adicional'))
 let id=uid(),old=vals(d.sessions).find(a=>a.date===time&&d.cases[a.episode].player===player),notes=val('Observaciones')
 if(old){check(old.episode===ep.id&&notes===old.notes&&[...marks].sort().join('|')===[...old.tx].sort().join('|'),where+'Sesión en conflicto.');duplicates++;continue}
 d.sessions[id]={id,date:time,episode:ep.id,tx:marks,notes}
 }
 }
 check(initial,'No se reconocen los encabezados de la planilla.')
 return {data:validate(d),info:short+' nombres abreviados. '+duplicates+' filas idénticas omitidas. Verifica que las notas no incluyan datos personales.'}
}

