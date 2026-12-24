import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const root='dist',scripts=['app.js','public.js'];
const hashes=Object.fromEntries(scripts.map(f=>[f,'sha256-'+createHash('sha256').update(readFileSync(join(root,f))).digest('base64')]));
function walk(dir){for(let e of readdirSync(dir,{withFileTypes:true})){let p=join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.html')){let html=readFileSync(p,'utf8');html=html.replace(/<script\b([^>]*\bsrc=["']\/(app\.js|public\.js)["'][^>]*)>/g,(_,attrs,file)=>'<script '+attrs.replace(/\s+(?:integrity|crossorigin)=["'][^"']*["']/g,'').trim()+' integrity="'+hashes[file]+'" crossorigin="anonymous">');writeFileSync(p,html)}}}
walk(root);
let csp=["default-src 'self'","script-src "+Object.values(hashes).map(x=>"'"+x+"'").join(' ')+" 'strict-dynamic' 'self'","style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","font-src 'self' data:","connect-src 'self' https://pulsavante-netlify-api.segundolmx.workers.dev","media-src 'self' blob:","object-src 'none'","base-uri 'self'","frame-ancestors 'none'","form-action 'self'","upgrade-insecure-requests"].join('; ');
writeFileSync(join(root,'_headers'),'/*\n  Content-Security-Policy: '+csp+'\n  Strict-Transport-Security: max-age=31536000; includeSubDomains\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/assets/*\n  Cache-Control: public, max-age=86400\n/materials/*\n  Cache-Control: public, max-age=86400\n');
