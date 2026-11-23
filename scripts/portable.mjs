import {readFile,writeFile,copyFile} from 'node:fs/promises';
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
let portable=html;
for(const match of [...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g)]){
  const code=await readFile(new URL('../dist/'+match[1].replace(/^\.\//,''),import.meta.url),'utf8');
  if(/^\s*import\s/m.test(code))throw new Error('Portable-Datei benötigt ein einzelnes JavaScript-Bundle ohne Importe.');
  portable=portable.replace(match[0],()=>'<script type="module">'+code.replace(/<\/script/gi,'<\\/script')+'</script>');
}
for(const match of [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]){
  const css=await readFile(new URL('../dist/'+match[1].replace(/^\.\//,''),import.meta.url),'utf8');portable=portable.replace(match[0],()=>'<style>'+css+'</style>');
}
portable=portable.replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g,'');
const license=await readFile(new URL('../node_modules/three/LICENSE',import.meta.url),'utf8');
portable=portable.replace('</head>','<!-- Three.js license\n'+license.replace(/--/g,'—')+'\n-->\n</head>');
await writeFile(new URL('../Unterricht-starten.html',import.meta.url),portable);
await copyFile(new URL('../Unterricht-starten.html',import.meta.url),new URL('../dist/Unterricht-starten.html',import.meta.url));
console.log('Offline-Datei fertig: Unterricht-starten.html (per Doppelklick, ohne Server)');
