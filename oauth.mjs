import {randomUUID} from 'node:crypto'
const {DA_CLIENT_ID:client_id,DA_CLIENT_SECRET:client_secret,DA_REDIRECT_URI:redirect_uri}=process.env
let state,until,refresh,expires=0
export function authorize(res){
 if(!client_id||!client_secret||!redirect_uri?.startsWith('https://'))throw Error('Проверь DA_CLIENT_ID, DA_CLIENT_SECRET и DA_REDIRECT_URI')
 state=randomUUID();until=Date.now()+600000
 res.setHeader('Set-Cookie','da_state='+state+'; HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600')
 return 'https://www.donationalerts.com/oauth/authorize?'+new URLSearchParams({client_id,redirect_uri,response_type:'code',scope:'oauth-donation-index',state})
}
async function exchange(fields){
 const r=await fetch('https://www.donationalerts.com/oauth/token',{method:'POST',body:new URLSearchParams({client_id,client_secret,redirect_uri,...fields}),signal:AbortSignal.timeout(15000)})
 const data=await r.json()
 if(!r.ok||!data.access_token)throw Error('Повтори вход через DonationAlerts')
 process.env.DA_ACCESS_TOKEN=data.access_token
 refresh=data.refresh_token||refresh
 expires=Date.now()+1000*(data.expires_in||3600)-60000
}
export async function renew(){
 if(refresh&&Date.now()>expires)await exchange({grant_type:'refresh_token',refresh_token:refresh})
}
export async function callback(req,res){
 const u=new URL(req.url,'https://localhost').searchParams
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 try{
 if(!state||Date.now()>until||u.get('state')!==state||!req.headers.cookie?.split('; ').includes('da_state='+state)||!u.get('code'))throw Error()
 state=null
 await exchange({grant_type:'authorization_code',code:u.get('code')})
 res.writeHead(303,{Location:'/#authorized'});res.end()
 }catch{res.writeHead(400,{'Content-Type':'text/plain;charset=utf-8'});res.end('Вход не выполнен. Вернись в студию и повтори авторизацию.')}
}
