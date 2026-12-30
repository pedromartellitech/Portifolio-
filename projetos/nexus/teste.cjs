const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(process.argv[2]||'index.html','utf8');
const model=Function(html.split('<script>')[1].split('</script>')[0]+';return simulate')();
for(const n of [40,100,180])for(const stop of [0,1,3]){
 const same=model([n,0,20,0,25,0],stop);
 assert.deepEqual(same.mean[0],same.mean[1]);
 const a=model([n,70,8,0,25,6500],stop),b=model([n,70,8,20,25,8500],stop);
 assert.deepEqual(a,model([n,70,8,0,25,6500],stop));
 a.runs.forEach(([x,y],i)=>{
  assert.equal(x[3]+x[4],y[3]+y[4]);
  assert.equal(y[4],y[0]+y[1]+y[2]);
  assert.equal(y[5]-x[5],(y[3]-x[3])*25-6500);
  assert.ok(b.runs[i][1][3]>=y[3]);
  assert.ok(y.slice(0,5).every(v=>v>=0));
 });
 if(n===100) console.log(stop,a.mean[1],b.mean[1]);
}
console.log('OK');
const compare=Function(html.split('<script>')[1].split('</script>')[0]+';return comparePlans')();
const base=[100,70,8,0,25,6500,0];
const pick=(p,budget,goal)=>compare(p,model(p,p[6]),budget,goal).best;
assert.equal(pick(base,0,'saldo').cost,0);
assert.equal(pick(base,7000,'saldo').cost,6500);
assert.equal(pick(base,10000,'saldo').cost,8500);
const loss=[100,70,8,0,1,40000,0];
assert.equal(pick(loss,40000,'saldo').cost,0);
assert.ok(pick(loss,40000,'fila').gain<0);
assert.equal(pick([40,70,8,0,25,6500,0],40000,'saldo').cost,0);
console.log('Orçamento, perdas, prioridades e demanda baixa • OK');
const capacity=Function(html.split('<script>')[1].split('</script>')[0]+';return capacityTest')();
const impact=capacity(base,model(base,0));
assert.ok(impact[2]>impact[0]&&impact[2]>impact[1]);
console.log('Reforço isolado',impact);
