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
