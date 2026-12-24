import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../backend/worker.js';
let db=new DatabaseSync(':memory:');for(let f of ['schema.sql','isolation.sql','seed.sql','history.sql'])db.exec(readFileSync(new URL('../backend/'+f,import.meta.url),'utf8'));
db.exec("UPDATE records SET data=json_set(data,'$.revision',1,'$.approvalRevision',CASE WHEN status IN ('Aprovada','Agendada','Publicada em simulação') THEN 1 ELSE NULL END,'$.scheduledAt',CASE WHEN status='Agendada' THEN '2026-12-24T12:00:00.000Z' ELSE NULL END) WHERE type='post'");
class St {constructor(sql,args=[]){this.sql=sql;this.args=args}bind(...args){return new St(this.sql,args)}async first(){return db.prepare(this.sql).get(...this.args)||null}async all(){return {results:db.prepare(this.sql).all(...this.args)}}async run(){let r=db.prepare(this.sql).run(...this.args);return {meta:{changes:Number(r.changes)}}}}
let binding={prepare:s=>new St(s),batch:async rows=>Promise.all(rows.map(x=>x.run()))};let env={DB:binding,PROD_DB:binding,FILES:{put:async()=>{},get:async()=>null}};
async function call(path,method='GET',body,token){if(typeof prefix!=='undefined'){path=path.replace(/([?&](?:brand|agency|id)=)(b1|b2|a2|campaign0|automation1)(?=&|$)/g,'$1'+prefix+'$2');if(body){body={...body};for(let k of ['id','brand'])if(['b1','b2','campaign0','automation1'].includes(body[k]))body[k]=prefix+body[k]}}let r=await worker.fetch(new Request('https://api.example/api/'+path,{method,headers:{...(body?{'content-type':'application/json'}:{}),...(token?{authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);return [r.status,await r.json()]}
async function ok(...args){let [s,r]=await call(...args);assert.equal(s,200,JSON.stringify(r));return r}
let prefix;let initial=await ok('demo-session','POST',{role:'admin'}),admin=initial.token;prefix=initial.user.agency.slice(0,-2);let client=(await ok('demo-session','POST',{role:'client'},admin)).token;
let other=await ok('demo-session','POST',{role:'admin'});
assert.equal((await call('versions?id='+prefix+'campaign0','GET',null,other.token))[0],403);
assert.equal((await call('records?type=post&agency='+other.user.agency,'GET',null,admin))[0],403);
assert.equal((await call('me','GET',null,'r.'+admin))[0],401);

assert.equal((await ok('login','POST',{email:'admin@pulsavante.demo',password:'Pulsavante#2026'})).user.role,'admin');
let d=await ok('dashboard?scenario=1','GET',null,admin);assert.equal(d.metrics.spend,2400);assert.equal(d.metrics.revenue,16800);assert.equal(d.metrics.roas,7);assert.equal(d.metrics.leads,240);assert.equal(d.metrics.sales,56);assert.equal(d.monthly.length,12);
assert.equal((await call('records?type=lead&agency=a2','GET',null,admin))[0],403);
assert.equal((await call('records?type=post&brand=b2','GET',null,client))[0],403);
assert.equal((await call('records?type=lead','GET',null,client))[0],403);
let [s,r]=await call('records','POST',{type:'post',brand:'b1',title:'Teste',data:{description:'Versão 1'}},admin);assert.equal(s,201);
assert.equal((await call('action','POST',{id:r.id,version:r.version,action:'publish'},admin))[0],409);
r=await ok('action','POST',{id:r.id,version:r.version,action:'submit'},admin);
r=await ok('action','POST',{id:r.id,version:r.version,action:'changes',payload:{comment:'Revisar'}},client);
assert.equal((await call('action','POST',{id:r.id,version:r.version,action:'publish'},admin))[0],409);
r=await ok('record','PATCH',{id:r.id,version:r.version,data:{description:'Versão 2'}},admin);
r=await ok('action','POST',{id:r.id,version:r.version,action:'submit'},admin);
r=await ok('action','POST',{id:r.id,version:r.version,action:'approve'},client);
r=await ok('action','POST',{id:r.id,version:r.version,action:'publish'},admin);assert.equal(r.status,'Publicada em simulação');
let a=await ok('simulate-comment','POST',{id:'automation1',eventId:'test-event',comment:'GUIA',consent:true},admin);assert.equal(a.matched,true);assert.equal((await ok('simulate-comment','POST',{id:'automation1',eventId:'test-event',comment:'GUIA'},admin)).duplicate,true);
let c=await ok('action','POST',{id:'campaign0',version:1,action:'budgetRequest',payload:{budget:1200}},admin);
c=await ok('action','POST',{id:'campaign0',version:c.version,action:'budgetApprove'},admin);assert.equal(c.data.budget,1200);
let at=await ok('attribution','GET',null,admin);let sums=Object.values(at.models).map(o=>Object.values(o).reduce((a,b)=>a+b,0));assert.ok(sums.every(x=>x===sums[0]));
let dated=await ok('records?type=post&from=2026-01-01&to=2027-01-01','GET',null,admin);assert.ok(dated.total>0);
let generated=await ok('generate','POST',{brand:'b1',idea:'Lançamento',goal:'Conheça'},admin);assert.equal(generated.items.length,5);
let versions=await ok('versions?id='+r.id,'GET',null,admin);assert.ok(versions.items.length>0);
let report=await ok('report-create?brand=b1','POST',{period:'Diário'},admin);assert.equal(report.ok,true);
let queue=await ok('tasks','GET',null,admin);assert.ok(Array.isArray(queue.items));
let ai=await ok('ai-analysis','POST',{},admin);assert.equal(ai.mode,'Regras locais');
console.log('PASS: login, isolamento, cenário financeiro, aprovação, automação idempotente, verba e atribuição.');
