// Build the offline single-file distribution without a bundler or a web server.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read = name => readFileSync(name,'utf8');
const types = {svg:'image/svg+xml',woff2:'font/woff2',wav:'audio/wav'};
const html=read('index.html')
 .replace('<link rel="stylesheet" href="game.css">',()=>'<style>'+read('game.css')+'</style>')
 .replace(/<script src="([\w.]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
 .replace(/assets\/[\w-]+\.(svg|woff2|wav)/g,(file,type)=>'data:'+types[type]+';base64,'+readFileSync(file).toString('base64'));
const licenses=['Nunito','Lilita'].map(font=>read('assets/'+font+'-LICENSE.txt')).join('\n');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/School-Tycoon.html',html+'\n<!--\n'+licenses.replaceAll('--','- -')+'\n-->\n');

