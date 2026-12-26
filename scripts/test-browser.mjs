import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../backend/worker.js';
const require=createRequire(import.meta.url);
let playwright;try{playwright=require('playwright')}catch{playwright=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')}
let sqlite=new DatabaseSync(':memory:');for(let f of ['schema','isolation','seed','history','cms','operations','demo-adjustments','seed-reports','visual-assets','visual-distribution'])sqlite.exec(readFileSync('backend/'+f+'.sql','utf8'));
class St{constructor(sql,args=[]){this.sql=sql;this.args=args}bind(...a){return new St(this.sql,a)}async first(){return sqlite.prepare(this.sql).get(...this.args)||null}async all(){return {results:sqlite.prepare(this.sql).all(...this.args)}}async run(){return {meta:{changes:Number(sqlite.prepare(this.sql).run(...this.args).changes)}}}}
let binding={prepare:s=>new St(s),batch:async ss=>Promise.all(ss.map(s=>s.run()))};
let env={DB:binding,PROD_DB:binding,DEV_ORIGIN:'http://localhost:4173'};
let headers=readFileSync('dist/_headers','utf8').match(/Content-Security-Policy: (.*)/)[1];
let server=createServer((req,res)=>{let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=resolve('dist','.'+path);if(!file.startsWith(resolve('dist')+'/')&&file!==resolve('dist')){res.writeHead(403).end();return}if(existsSync(file)&&statSync(file).isDirectory())file+='/index.html';if(!existsSync(file)){res.writeHead(404).end();return}let ct=({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.xml':'application/xml'})[extname(file)]||'application/octet-stream';res.writeHead(200,{'content-type':ct,'content-security-policy':headers});res.end(readFileSync(file))});
await new Promise(r=>server.listen(4173,r));
let browser=await playwright.chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
 for(let width of [360,390,768,1024,1440,1920]){
  sqlite.exec('DELETE FROM rate_limits');
  let page=await browser.newPage({viewport:{width,height:850}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('401 (Unauthorized)'))errors.push(m.text())});
  await page.route('https://pulsavante-netlify-api.segundolmx.workers.dev/**',async route=>{
   let r=route.request(),headers={...r.headers(),origin:'http://localhost:4173'};
   let response=await worker.fetch(new Request(r.url(),{method:r.method(),headers,...(r.postData()?{body:r.postData()}: {})}),env);
   await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto('http://localhost:4173/?login=1');
  if([390,1440].includes(width))await page.screenshot({path:'/tmp/pulse-login-'+width+'.png'});await page.locator('[data-act="role"][data-id="design"]').click();
  assert.equal(await page.locator('[name=email]').inputValue(),'design@pulsavante.demo');
  assert.equal(await page.locator('[name=password]').inputValue(),'Pulsavante#2026');
  await page.locator('#loginForm button[type=submit]').click();
  await page.locator('.app-shell').waitFor({timeout:15000});
  await page.locator('.workspace').waitFor();
  await page.waitForTimeout(250);
  if([390,1440].includes(width))await page.screenshot({path:'/tmp/pulse-panel-'+width+'.png'});
  if(width===1440){await page.locator('.side-item[data-act=page][data-id=task]').click();await page.locator('.workspace').waitFor();await page.waitForTimeout(300)}
  let dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));
  assert.ok(dimensions.scroll<=dimensions.width+1,JSON.stringify({width,...dimensions}));
  assert.deepEqual(errors,[],JSON.stringify({width,errors}));
  await page.close();console.log('PASS browser '+width);
 }
}finally{await browser.close();server.close();sqlite.close()}
