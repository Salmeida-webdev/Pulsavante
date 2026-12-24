import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
let js=readFileSync('dist/app.js','utf8'),headers=readFileSync('dist/_headers','utf8'),html=readFileSync('dist/index.html','utf8');
let hash='sha256-'+createHash('sha256').update(js).digest('base64');
assert.ok(!/^import /m.test(js),'O módulo de entrada deve ser independente sob CSP estrita.');
assert.ok(headers.includes("'"+hash+"'")&&html.includes('integrity="'+hash+'"'));
let elements=new Map(),listeners=new Map();
function element(){return {innerHTML:'',dataset:{},classList:{contains:()=>false,add(){},remove(){},toggle(){}},querySelector:()=>({focus(){}})}}
globalThis.document={body:element(),querySelector(s){if(!elements.has(s))elements.set(s,element());return elements.get(s)},querySelectorAll:()=>[],addEventListener(t,f){if(!listeners.has(t))listeners.set(t,[]);listeners.get(t).push(f)}};
globalThis.sessionStorage={getItem:()=>null,removeItem(){}};
globalThis.location={search:'?login=1'};
globalThis.IntersectionObserver=class{observe(){} unobserve(){}};
globalThis.MutationObserver=class{observe(){}};
await import('../dist/app.js');
assert.match(elements.get('#overlay').innerHTML,/Acesso à plataforma/);
assert.match(elements.get('#overlay').innerHTML,/admin@pulsavante.demo/);
assert.ok(listeners.get('click')?.length);
console.log('PASS: bundle independente, integridade CSP e inicialização do acesso.');
