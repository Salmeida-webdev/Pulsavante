import {DatabaseSync} from 'node:sqlite';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('backend/schema.sql','utf8'));
db.exec(readFileSync('backend/seed.sql','utf8'));
db.exec(readFileSync('backend/visual-distribution.sql','utf8'));
const rows=db.prepare("SELECT id,brand,type,data FROM records WHERE type IN ('campaign','post','ad') ORDER BY brand,type,updated DESC,id").all();
const groups=new Map();
for(const row of rows){
 const path=JSON.parse(row.data).image;
 assert.ok(existsSync('dist'+path),row.id+' '+path);
 const key=row.brand+':'+row.type;
 const paths=groups.get(key)||[];
 if(paths.length)assert.notEqual(path,paths.at(-1),'Fotos consecutivas repetidas: '+key);
 paths.push(path);groups.set(key,paths);
}
assert.equal(new Set(rows.map(r=>JSON.parse(r.data).image)).size>=80,true);
console.log('PASS: distribuição visual de '+rows.length+' registros, '+new Set(rows.map(r=>JSON.parse(r.data).image)).size+' imagens.');
