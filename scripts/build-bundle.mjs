import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const moduleBody=p=>read(p).replace(/^export /gm,'');
let app=read('src/app.js').replace(/^import \{landingMarkup,siteFooter\} from '\.\/landing\.js';\n/,'').replace(/^import \{cardArtwork,recordHighlights,recordLabel\} from '\.\/card-art\.js';\n/,'');
let bundle="const {landingMarkup,siteFooter}=(()=>{\n"+moduleBody('dist/landing.js')+"\nreturn {landingMarkup,siteFooter};\n})();\n"+
 "const {cardArtwork,recordHighlights,recordLabel}=(()=>{\n"+moduleBody('dist/card-art.js')+"\nreturn {cardArtwork,recordHighlights,recordLabel};\n})();\n"+app;
writeFileSync('dist/app.js',bundle);
