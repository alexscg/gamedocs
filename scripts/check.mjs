// Check the compiled files, including nested paths, search results, and simulator assets.
// Usage from the project root: node scripts/check.mjs [build-directory]
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, resolve, sep} from 'node:path';

const root = resolve(process.argv[2] || 'build');
const prefix = (process.env.BASE_URL || '/').replace(/^\/+|\/+$/g, '');
const base = prefix ? '/'+prefix+'/' : '/';
const origin = 'https://preview.invalid';
const read = file => readFileSync(join(root,file),'utf8');
const paths = readdirSync(root,{recursive:true}).filter(f=>statSync(join(root,f)).isFile()).map(f=>f.split(sep).join('/'));
const files = new Set(paths);
const html = new Map();
const issues = new Set();
const frames = new Set();
let links=0;
for (const file of paths.filter(f=>f.endsWith('.html'))) {
  const text = read(file);
  const ids = new Set([...text.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
  html.set(file,{text,ids});
}
function check(source, value) {
  if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return;
  const url = new URL(value.replaceAll('&amp;', '&'),origin+base+source);
  const path = decodeURIComponent(url.pathname);
  if (!path.startsWith(base)) {
    issues.add(source+' links outside '+base+': '+value);
    return;
  }
  let dest = path.slice(base.length);
  if (!dest || dest.endsWith('/')) dest+='index.html';
  if (!files.has(dest)) issues.add(source+' is missing '+dest);
  const hash = decodeURIComponent(url.hash.slice(1));
  if (hash && html.has(dest) && !html.get(dest).ids.has(hash)) {
    issues.add('Missing anchor '+dest+'#'+hash+' from '+source);
  }
  links++;
}
for (const [file,{text}] of html) {
  for (const a of text.matchAll(/<(a|link|img|script|iframe|source)\b[^>]*?\s(?:href|src)="([^"]+)"/gi)) {
    check(file,a[2]);
    if(a[1]==='iframe') frames.add(a[2]);
  }
}
for(const css of paths.filter(f=>f.endsWith('.css'))){
  for(const ref of read(css).matchAll(/\burl\(\s*["']?([^'")\s]+)["']?\s*\)/g)) check(css,ref[1]);
}
const results=JSON.parse(read('search-index.json'));
for(const item of results) check('index.html',base+item.path.replace(/^\/+/,''));
for(const needed of ['index.html','docs/index.html','tools/index.html','Rimebridge-Machine-Catalog.pdf','img/rimebridge.png']){
  if(!files.has(needed))issues.add('Missing '+needed);
}
const sourceDocs = readdirSync('docs').filter(f=>f.endsWith('.mdx'));
for(const file of sourceDocs){
  const mdx = readFileSync(join('docs',file),'utf8');
  const slug=mdx.match(/^slug: (.+)$/m)?.[1];
  if(!slug)issues.add('Missing slug in '+file);
  else check('index.html',base+'docs'+slug.replace(/\/$/,'')+'/');
}
for(const tool of paths.filter(f=>f.startsWith('tools/') && f.endsWith('.html') && !f.endsWith('/index.html'))){
  if(!frames.has(base+tool))issues.add('Missing embed '+tool);
}
if(issues.size){
  console.error([...issues].slice(0,30).join('\n'));
  console.error(issues.size+' issues');
  process.exitCode=1;
}else{
  console.log('Checked '+sourceDocs.length+' documents, '+frames.size+' interactive tools, '+results.length+' search entries and '+links+' local references at '+base);
}
