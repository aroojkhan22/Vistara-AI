const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto')
vm.runInNewContext(['fashion','digits','engine'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')+`
for(let model of [fashion,digits]){
 assert.equal(crypto.createHash('sha256').update(bytes(model.weights)).digest('hex'),model.sha256)
 let max=0
 for(let [truth,data,ref] of model.samples){
  let pred=classify(bytes(data),model)
  max=Math.max(max,...ref.map((x,i)=>Math.abs(x-pred.logits[i])))
  assert.equal(pred.scores[0][0],ref.indexOf(Math.max(...ref)))
 }
 assert(max<.001)
 assert.equal(model.cm.flat().reduce((x,y)=>x+y),10000)
 console.log(model.acc,model.samples.length,max)
}`,{crypto,console,atob,assert})
