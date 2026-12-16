import {derive,open,seal,raw,b64,random,key} from './storage.js'
import {check} from './core.js'
export async function wrap(v,secret,pin,phrase){
 check(/^\d{6}$/.test(pin)&&phrase.trim().length>=12,'Usa seis dígitos y una frase de al menos 12 caracteres')
 let salt=b64(random(16)),pinSalt=b64(random(16))
 return {rev:v?.rev||0,schema:4,salt,pinSalt,box:await seal(await derive(phrase,salt),secret),pinBox:await seal(await derive(pin,pinSalt),secret)}
}
export async function unlock(v,pin){
 return v.schema===4?open(await derive(pin,v.pinSalt),v.pinBox):open(await derive(pin,v.salt),v.box)
}
export async function usePass(bio){
 const res=await navigator.credentials.get({publicKey:{challenge:random(32),allowCredentials:[{id:raw(bio.id),type:'public-key'}],userVerification:'required',extensions:{prf:{eval:{first:raw(bio.salt)}}}}})
 const output=res?.getClientExtensionResults().prf?.results?.first
 check(output,'PRF no disponible. Usa el PIN.')
 return key(output)
}
export async function register(secret){
 check(window.PublicKeyCredential,'Usa el PIN en este dispositivo.')
 const credential=await navigator.credentials.create({publicKey:{challenge:random(32),rp:{name:'Clínica SLQ'},user:{id:random(16),name:'Kinesiología SLQ',displayName:'Kinesiología SLQ'},pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},extensions:{prf:{}}}})
 check(credential?.getClientExtensionResults().prf?.enabled,'Este autenticador no ofrece PRF. Usa el PIN.')
 const bio={id:b64(credential.rawId),salt:b64(random(32))}
 bio.box=await seal(await usePass(bio),secret)
 return bio
}
export async function throttle(fn){
 const seconds=Math.ceil((Number(localStorage.wait||0)-Date.now())/1000)
 check(!(seconds>0),'Espera '+seconds+' segundos. El contador local puede eludirse.')
 try{const answer=await fn();localStorage.fails=0;localStorage.wait=0;return answer}
 catch(e){const fails=Number(localStorage.fails||0)+1;localStorage.fails=fails;localStorage.wait=Date.now()+1000*2**Math.min(9,fails-1);throw Error('Credencial incorrecta. Espera '+2**Math.min(9,fails-1)+' segundos.')}
}
