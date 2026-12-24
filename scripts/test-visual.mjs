import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {landingMarkup} from '../dist/landing.js';
import {cardArtwork,recordHighlights,recordLabel} from '../dist/card-art.js';
for(const lang of ['pt','en']){
 const html=landingMarkup(lang),paths=[...html.matchAll(/src="(\/assets\/[^"]+)"/g)].map(m=>m[1]);
 assert.equal(paths.length,new Set(paths).size,'Imagens repetidas na landing');
 for(const p of paths)assert.ok(existsSync('dist'+p),'Imagem ausente '+p);
 assert.equal((html.match(/DEMO/g)||[]).length,1,'Aviso deve ficar apenas no rodapé');
 assert.ok(html.includes('Desenvolvido por LMX Soluções Digitais/Segundo Almeida'));
}
const index=readFileSync('dist/index.html','utf8');
assert.ok(index.includes(landingMarkup()),'Landing estática desatualizada');
assert.ok(index.includes('fetchpriority="high"')&&index.includes('rel="preload"'));
for(const type of ['campaign','post','brand','asset','social','lead','order','automation','report','task','message']){
 assert.equal(cardArtwork({id:type,type,data:{}}),'','Sem ilustração genérica: '+type);
 assert.ok(recordLabel(type));
}
const photo=cardArtwork({type:'campaign',data:{image:'/assets/sport-1.webp'}});
assert.ok(photo.includes('data-card-image')&&!photo.includes('<svg'));
assert.equal(cardArtwork({type:'campaign',data:{image:'javascript:alert(1)'}}),'');
assert.ok(cardArtwork({id:'a1',type:'asset',data:{contentType:'image/png'}}).includes('data-file-id="a1"'));
assert.ok(recordHighlights({type:'campaign',data:{spend:0,revenue:1234}}).includes('Investimento'));
assert.ok(!recordHighlights({type:'task',data:{priority:'<script>'}}).includes('<script>'));
function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())walk(p);else if(e.name==='index.html'){
 const html=readFileSync(p,'utf8');assert.ok(html.includes('agency-intro'),p);
 for(const m of html.matchAll(/src="(\/assets\/[^"]+)"/g))assert.ok(existsSync('dist'+m[1]),p+' '+m[1]);
}}}
walk('dist/agencia');walk('dist/en/agency');
console.log('PASS: landing estática, imagens únicas, recursos visuais e 22 páginas institucionais.');
