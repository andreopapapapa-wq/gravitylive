import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync('index.html','utf8')
const nodes={},get=id=>nodes[id]??={value:'',dataset:{},innerHTML:'',setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},classList:{toggle(){}}}
let time=0
const env=vm.createContext({document:{getElementById:get,querySelector:get,addEventListener(){}},location:{hash:''},Audio:class{pause(){}},setInterval(){},requestAnimationFrame(){},Date:{now:()=>time},AbortSignal,fetch:async()=>({ok:true,json:async()=>({answer:'Проверено'})})})
const run=x=>vm.runInContext(x,env)
run(html.split('<script>')[1].split('</script>')[0])
run("$('disco').onclick();$('battle').onclick()")
function check(ms,m){time=ms;run('tick()');assert.equal(run('mode'),m)}
check(29999,'dance');check(30000,'rap');for(let i=0;i<12;i++){check(30000+i*2500,'rap');assert.equal(get('line').textContent,run('clips')[40+i].text)}check(59999,'rap');check(60000,'')
run("$('pass').value='test';$('amount').value='51';$('nick').value='Сова';$('donorText').value='Где Пухля?';$('testPay').onclick()")
await new Promise(r=>setImmediate(r))
check(60001,'chat');assert.equal(get('line').textContent,'Где Пухля?')
check(66001,'chat');assert.equal(get('line').textContent,'Проверено')
check(72000,'');assert.equal(run('reader'),1)
check(899999,"");assert.equal(run("active"),false);check(900000,"");assert.equal(run("active"),true)
run("for(let i=0;i<50;i++)$('vote').onclick()")
assert.equal(run('n'),50)
console.log('Timing, roles, simulated donation and quest OK')
assert.equal(run('active'),false)
check(1800000,'');assert.equal(run('active'),true);assert.equal(run('n'),0)
check(1920000,'');assert.equal(run('active'),false)

