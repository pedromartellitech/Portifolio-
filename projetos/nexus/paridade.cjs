// Execute com Node e Python no PATH, na pasta do projeto.
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const model=Function(html.split('<script>')[1].split('</script>')[0]+';return simulate')();
const presets=JSON.parse(html.match(/const presets=(.*);/)[1].replaceAll("'",'"'));
const py='import json,sys; from motor import Premissas,simular; print(json.dumps(simular(Premissas(**dict(zip(Premissas.model_fields,map(int,sys.argv[1:])))))))';
for(const [label,...p] of [...presets,['Limite',180,100,50,70,100,40000,1]]){
 const server=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',py,...p.map(String)]));
 assert.deepEqual(server,model(p,p[6]));
 console.log(label,'OK');
}
