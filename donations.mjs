import {blocked} from './filter.mjs'
export function route(d){
 const cents=Math.round(Number(d.amount)*100)
 if(d.currency!=='RUB'||!Number.isSafeInteger(cents)||cents<=0||Math.abs(cents-d.amount*100)>0.00001)return null
 let nick=String(d.username||'Аноним').trim()
 const msg=d.message_type==='text'?String(d.message||'').replace(/\s+/gu,' ').trim():''
 const unsafe=blocked(nick)||blocked(msg)||blocked(nick+' '+msg)||/[<>\p{Cf}]/u.test(msg)
 nick=blocked(nick)?'Аноним':nick.replace(/[^а-яёa-z0-9 ._-]/giu,'').trim().slice(0,18)||'Аноним'
 const type=cents===2000?'dance':cents===2500?'rap':(!unsafe&&msg&&msg.length<=500?'chat':'thanks')
 return {id:d.id,nick,cents,type,msg:type==='chat'?msg:''}
}
export async function collect(after,fetcher=fetch){
 const token=process.env.DA_ACCESS_TOKEN
 if(!token)throw Error('Сначала войди через DonationAlerts')
 const events=new Map()
 let cursor=after||0
 for(let page=1;page<=30;page++){
 const r=await fetcher('https://www.donationalerts.com/api/v1/alerts/donations?page='+page,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('DonationAlerts '+r.status+(r.status===401?' — обнови OAuth-токен':''))
 const {data,links}=await r.json()
 if(!Array.isArray(data))throw Error('Ошибка формата DonationAlerts')
 for(const d of data){
 if(!Number.isSafeInteger(d.id))throw Error('Некорректный ID')
 cursor=Math.max(cursor,d.id)
 if(after!==null&&d.id>after&&d.name==='donation'){
 const item=route(d);if(item)events.set(d.id,item)
 }}
 if(after===null||!links?.next||data.some(d=>d.id<=after))return {cursor,events:[...events.values()].sort((a,b)=>a.id-b.id)}
 }
 throw Error('Слишком много новых платежей. Проверь историю вручную.')
}
