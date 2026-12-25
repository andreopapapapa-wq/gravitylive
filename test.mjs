import {route,collect} from './donations.mjs'
import assert from 'node:assert/strict'
const d={name:'donation',username:'Лиса',currency:'RUB',message_type:'text',message:'Привет!',amount:50}
for(const [amount,message,type] of [[20,'Да','dance'],[25,'','rap'],[20.01,'Да','chat'],[50,'Привет','chat'],[40,'','thanks'],[100,'х.у.й','thanks']])assert.equal(route({...d,amount,message}).type,type)
assert.equal(route({...d,currency:'USD'}),null)
process.env.DA_ACCESS_TOKEN='mock'
const mock=async()=>({ok:true,json:async()=>({data:[5,5,4,3].map(id=>({...d,id}))})})
assert.deepEqual((await collect(null,mock)).events,[])
assert.deepEqual((await collect(3,mock)).events.map(e=>e.id),[4,5])
assert.deepEqual((await collect(5,mock)).events,[])
console.log('OK')
