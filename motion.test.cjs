const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const element = () => ({append(child){this.child=child},querySelector(){return this.child}})
const nodes = {}
const app = vm.createContext({performance, document:{
  getElementById:id=>nodes[id]=element(), querySelectorAll:()=>[element(),element(),element()],
  createElement:element, addEventListener(){}
}, window:{removeEventListener(){}}, clearTimeout})
const run = code => vm.runInContext(code,app)
run(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0])
let t=0
function feed(count,g,step=20,beta=0,gamma=0,alpha=0){
  for(let i=0;i<count;i++) app.sample({timeStamp:t+=step,
    accelerationIncludingGravity:{x:0,y:0,z:g*9.80665},rotationRate:{beta,gamma,alpha}})
}
run('reset()')
feed(20,1)
assert.ok(run('ready'))
feed(2,0)
feed(1,1)
assert.equal(run('flight'),null)
feed(26,0,20,720,-360,180)
feed(1,2,20,4000)
assert.equal(run('JSON.stringify(result.angles.map(Math.round))'),'[360,-180,90]')
assert.equal(run('result.duration'),500)
feed(20,1)
feed(10,0)
feed(1,0,150)
assert.ok(run('!flight && !ready'))
feed(20,1)
feed(11,0,10,360)
feed(5,1)
assert.equal(run('result.duration'),100)
feed(1,1,20,null)
assert.equal(nodes.state.textContent,'Paused')
console.log('Motion checks passed')
