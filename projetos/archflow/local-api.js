import {seedProjects} from "./catalog.js";
const KEY="pm.archflow.public.v1";
const clone=x=>structuredClone(x);
let temporary=null;
const date=()=>new Date().toISOString();
const key=()=>crypto.randomUUID();
export function storageMode(){try{const probe=KEY+".probe";localStorage.setItem(probe,"1");localStorage.removeItem(probe);return "navegador"}catch{return "sessão"}}
function read(){
 if(storageMode()==="sessão"){return clone(temporary??(temporary={projects:seedProjects(),snapshots:{}}))}
 try{const raw=localStorage.getItem(KEY);if(raw){const x=JSON.parse(raw);if(Array.isArray(x.projects)&&x.snapshots&&typeof x.snapshots==="object"){
 if(!x.nexusAdded){
 const entry=seedProjects().find(p=>p.id==="nexus");
 if(entry){if(!x.projects.some(p=>p.id==="nexus"))x.projects.push(entry);x.nexusAdded=true;write(x)}
 }
 const original=x.projects.find(p=>p.id==="nexus");
 if((original?.revision===1||(original?.revision===2 && original.name==="NEXUS" && original.model?.elements?.length===7 && original.updated_at==="2026-12-30T00:00:00.000Z")) && ["NEXUS 0.2.0 · Dados sintéticos. No site, o histórico fica no navegador. A instalação Docker usa FastAPI e PostgreSQL ao salvar.","Simulação no navegador com dados sintéticos. Os componentes são funções locais do mesmo arquivo HTML."].includes(original.description)){
 const latest=seedProjects().find(p=>p.id==="nexus");
 if(latest && latest.description!==original.description){Object.assign(original,latest,{revision:original.revision+1});write(x)}
 }
 return x;
 }throw Error("Formato inválido")}}
 catch{throw Error("Não foi possível ler os projetos locais. Exporte ou limpe o armazenamento deste site antes de reiniciar.")}
 return {projects:seedProjects(),snapshots:{},nexusAdded:true};
}
function write(data){
 if(storageMode()==="sessão"){temporary=clone(data);return}
 try{localStorage.setItem(KEY,JSON.stringify(data))}catch{throw Error("Não foi possível salvar. Exporte o modelo para não perder as alterações.")}
}
const kinds=new Set(["person","web","mobile","service","database","cache","queue","gateway","cloud","external","storage","worker","security","observability"]);
function check(m){
 if(!m||m.schema_version!=="1.0")throw Error("Versão AOS-ADL não suportada.");
 for(const [k,max] of [["elements",500],["relationships",3000],["requirements",1000],["decisions",1000]]) {
  if(!Array.isArray(m[k])||m[k].length>max||new Set(m[k].map(x=>x?.id)).size!==m[k].length||m[k].some(x=>typeof x?.id!=="string"||!x.id||x.id.length>100))throw Error("Lista inválida: "+k);
 }
 const ids=new Set(m.elements.map(x=>x.id));
 const str=(v,max)=>typeof v==="string"&&v.length<=max;
 for(const e of m.elements)if(!kinds.has(e.kind)||!str(e.name,100)||!e.name.trim()||!str(e.technology,120)||!str(e.description,2000)||!Number.isFinite(e.x)||!Number.isFinite(e.y)||Math.abs(e.x)>100000||Math.abs(e.y)>100000||!Number.isInteger(e.replicas)||e.replicas<1||e.replicas>1000||typeof e.public!=="boolean")throw Error("Componente inválido.");
 for(const r of m.relationships)if(!ids.has(r.source)||!ids.has(r.target)||!str(r.label,100)||!str(r.protocol,60))throw Error("Conexão inválida.");
 for(const r of m.requirements)if(!str(r.title,250)||!r.title.trim()||!str(r.type,80)||!str(r.status,80)||(r.element_id!=null&&!ids.has(r.element_id)))throw Error("Requisito inválido.");
 for(const r of m.decisions)if(!str(r.title,250)||!r.title.trim()||!str(r.context,4000)||!str(r.decision,4000)||!str(r.status,80))throw Error("Decisão inválida.");
 return clone(m);
}
function review(model){
 const m=check(model),findings=[],adj=new Map(m.elements.map(e=>[e.id,[]])),touched=new Set(),active=new Set(),done=new Set();
 const add=(code,severity,title,detail,element_id=null)=>findings.push({code,severity,title,detail,element_id});
 for(const r of m.relationships){adj.get(r.source).push(r.target);touched.add(r.source);touched.add(r.target);if(!r.protocol.trim()||r.protocol==="A definir")add("CONNECTION_PROTOCOL","info","Protocolo não definido","Conexão "+(r.label||r.id)+" sem protocolo definido.",r.source)}
 function visit(n){active.add(n);for(const v of adj.get(n)){if(active.has(v))add("CYCLE","warning","Dependência circular","Existe um ciclo direcionado; avalie se é intencional.",n);else if(!done.has(v))visit(v)}active.delete(n);done.add(n)}
 for(const e of m.elements){
  if(!done.has(e.id))visit(e.id);
  if(!touched.has(e.id)&&m.elements.length>1)add("ISOLATED","info","Componente isolado",e.name+" não possui conexões.",e.id);
  if(e.public&&e.kind==="database")add("PUBLIC_DB","critical","Banco exposto publicamente",e.name+" foi marcado como público; revise a exposição.",e.id);
  if(["service","database","gateway","queue"].includes(e.kind)&&e.replicas===1)add("SINGLE_REPLICA","warning","Redundância não declarada",e.name+" tem uma instância declarada; avalie recuperação e disponibilidade.",e.id);
  if(!e.technology.trim())add("TECH_UNDEFINED","info","Tecnologia não definida",e.name+" não possui tecnologia declarada.",e.id);
 }
 for(const r of m.requirements)if(!r.element_id)add("UNMAPPED_REQ","info","Requisito não rastreado",r.title);
 return {findings,summary:Object.fromEntries(["critical","warning","info"].map(s=>[s,findings.filter(f=>f.severity===s).length])),scope:"Análise estrutural do modelo declarado, não é teste real de segurança ou desempenho."};
}
function fields(body){if(typeof body?.name!=="string"||!body.name.trim()||body.name.length>100||typeof(body.description??"")!=="string"||(body.description??"").length>2000)throw Error("Nome ou descrição inválidos.");return {name:body.name.trim(),description:body.description??"",model:check(body.model)}}
// Adaptador compatível com as rotas da beta, sem servidor nem chamadas de rede.
export async function api(path,method="GET",body){
 if(path==="/validate"&&method==="POST")return review(body);
 const data=read(),parts=path.split("/").filter(Boolean),id=parts[1],snap=parts[2]==="snapshots";
 if(parts[0]!=="projects")throw Error("Operação desconhecida.");
 if(!id&&method==="GET"){if(storageMode()==="navegador"&&!localStorage.getItem(KEY))write(data);return clone(data.projects)}
 if(!id&&method==="POST"){const p={...fields(body),id:key(),revision:1,created_at:date(),updated_at:date()};data.projects.unshift(p);write(data);return clone(p)}
 const i=data.projects.findIndex(p=>p.id===id);if(i<0)throw Error("Projeto não encontrado.");const p=data.projects[i];
 if(snap&&method==="GET")return clone(data.snapshots[id]??[]);
 if(snap&&method==="POST"){if(typeof body?.label!=="string"||!body.label.trim()||body.label.length>100)throw Error("Informe um nome de versão válido.");const s={id:key(),project_id:id,label:body.label,created_at:date(),model:clone(p.model)};(data.snapshots[id]??=[]).unshift(s);write(data);return clone(s)}
 if(method==="GET")return clone(p);
 if(method==="PUT"){if(body.revision!==p.revision)throw Error("Projeto alterado em outra aba. Reabra antes de salvar.");const updated={...p,...fields(body),revision:p.revision+1,updated_at:date()};data.projects[i]=updated;write(data);return clone(updated)}
 if(method==="DELETE"){data.projects.splice(i,1);delete data.snapshots[id];write(data);return null}
 throw Error("Operação não suportada.");
}
