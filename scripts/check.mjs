// Check the compiled files, including nested paths, search results, and simulator assets.
// Usage from the project root: node scripts/check.mjs [build-directory]
import {getBuildInfo} from './build-info.mjs';
import {appendFileSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join, resolve, sep} from 'node:path';

const root = resolve(process.argv[2] || 'build');
const prefix = (process.env.BASE_URL || '/gamedocs/').replace(/^\/+|\/+$/g, '');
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
  // Inspect markup and script sources here. Print-only navigation is generated at runtime.
  const text = read(file).replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>');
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
for(const needed of ['index.html','docs/index.html','tools/index.html','Rimebridge-Machine-Catalog.pdf','Rimebridge-Tools.pdf','sitemap.xml','img/rimebridge.png']){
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
const siteUrl=(process.env.SITE_URL || 'https://alexscg.github.io').replace(/\/+$/,'');
const sitemap=read('sitemap.xml');
const build=getBuildInfo();
let versionedPages=0;
for(const [file,{text}] of html){
  if (file.endsWith('index.html') || file === '404.html') {
    const labels = [...text.matchAll(/<small class="rb-build"[^>]*>([\s\S]*?)<\/small>/g)];
    const badge = labels[0]?.[1] || '';
    const expected = [build.release, build.label];
    if (build.runUrl) expected.push(build.runUrl, build.commitUrl, build.shortSha);
    if (labels.length !== 1 || expected.some(value => !badge.includes(value)) ||
        (build.runUrl && badge.includes('Local build'))) {
      issues.add('Missing or incorrect build version on '+file);
    } else {
      versionedPages++;
    }
  }
  if(!file.endsWith('index.html'))continue;
  const url=siteUrl+base+file.slice(0,-'index.html'.length);
  if(!text.includes('rel="canonical" href="'+url+'"')&&!text.includes('href="'+url+'" rel="canonical"'))issues.add('Bad canonical URL in '+file);
  if(!sitemap.includes('<loc>'+url+'</loc>'))issues.add('Missing sitemap URL '+url);
}
for(const name of ['skill-planner','skill-tree','harvest-explorer','manufacturing-explorer','land-survey','resource-odds','quality','inventory','extraction','earnings','ordinary-tools']){
  if(!frames.has(base+'tools/'+name+'.html'))issues.add('Missing simulator '+name);
}
// Cross-check the shared explorer data against the guide and municipal prices.
const recipes=JSON.parse(read('tools/explorer-catalog.js').split('const explorerCatalog = ')[1].trim().slice(0,-1));
const byName=new Map(recipes.map(item=>[item.n,item]));
if(byName.size!==recipes.length)issues.add('Duplicate explorer entry');
for(const [group,count] of Object.entries({h:123,m:444,p:22})){
  if(recipes.filter(item=>item.g===group).length!==count)issues.add('Incomplete explorer group '+group);
}
const mastery=readFileSync('docs/other-mastery.mdx','utf8');
const components=[...mastery.matchAll(/^\| ([^|\n]+) · (\d+) \| ([^|\n]+) \| [^|\n]+ \| ([\d.]+) \|/gm)];
if(components.length!==23)issues.add('Expected 23 Tier 3 components');
for(const [,trade,level,name,price] of components){
  const item=byName.get(name);
  if(item?.s!==trade||item.t!==3||item.u!==Number(level)||item.p!==Number(price))issues.add('Check component '+name);
}
for(const [prefix,count] of [['S',11],['E',6]]){
  for(let i=1;i<=count;i++){
    const id=prefix+String(i).padStart(2,'0');
    const item=recipes.find(r=>r.id===id);
    if(!item||!results.some(r=>r.path==='/docs/other-mastery/#'+id.toLowerCase()&&r.label.includes(item.n))){
      issues.add('Missing recipe or search entry '+id);
      continue;
    }
    // Accumulate tenths of a monetary unit so fractional prices stay exact.
    for(const [variant,parts,price] of item.v||[['',item.a,item.value]]){
      const cost=parts.reduce((sum,[part,qty])=>sum+Math.round(byName.get(part)?.p*10)*qty,0);
      if(cost!==Math.round(price*10))issues.add('Check parts value for '+id+' '+variant);
    }
  }
}
for (const slug of ['extraction','resource-odds','quality']) {
  const page = read('docs/'+slug+'/index.html');
  if (!page.includes('class="katex-display"') || !page.includes('<math ') || page.includes('class="katex-error"')) {
    issues.add('Check formula rendering on '+slug);
  }
}
const catalog=read('docs/ordinary-tools/index.html');
if([...catalog.matchAll(/ id="ot\d{2}[ab]?"/g)].length!==31)issues.add('Expected 31 ordinary tool activities');
const toolSource=read('tools/ordinary-tools.html');
const jobs=JSON.parse(toolSource.split('const jobs=')[1].split(/;\s*const groups=/)[0]);
const models=jobs.flatMap(j=>j.tools);
if(jobs.length!==31||new Set(jobs.map(j=>j.n)).size!==25||new Set(models.map(t=>t.id)).size!==124)issues.add('Incomplete tool catalog');
for(const job of jobs){
  if(!catalog.includes('id="'+job.key.toLowerCase()+'"'))issues.add('Missing activity '+job.key);
  for(const [i,t] of job.tools.entries()){
    const retail=i===0?Math.floor((Math.round(t.price*100)*125+50)/100)/100:null;
    if(t.equipmentLevel!==i+2||t.retail!==retail||!catalog.includes(t.name))issues.add('Mismatch in '+t.id);
  }
}
const entries=new Set();
for(const type of ['history','tests','plans','decisions']){
  for(const m of readFileSync('docs/'+type+'.mdx','utf8').matchAll(/^- \[[ x]\] <Jump id="(\w+)" \/> \*\*(\w+)\*\*/gm)){
    const id=m[1];
    if(id!==m[2].toLowerCase()||entries.has(id))issues.add('Invalid or duplicate design entry '+id);
    entries.add(id);
    if(!results.some(r=>r.path==='/docs/'+type+'/#'+id&&r.label.startsWith(m[2]+' ')))issues.add('Missing design entry '+id);
  }
}
for(let i=1;i<=25;i++){
  const code='m'+String(i).padStart(2,'0');
  const machine=read('docs/machines/'+code+'/index.html');
  for(let level=1;level<=3;level++)if(!machine.includes(code.toUpperCase()+'-'+level+' ·'))issues.add('Missing machine '+code+'-'+level);
}
if(issues.size){
  console.error([...issues].slice(0,30).join('\n'));
  console.error(issues.size+' issues');
  process.exitCode=1;
}else{
  const version = [build.release, build.label, build.shortSha].filter(Boolean).join(' · ');
  console.log('Verified '+version+' on '+versionedPages+' pages.');
  if (build.runUrl && process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### Rimebridge '+build.release+' · ['+build.label+']('+build.runUrl+') · ['+build.shortSha+']('+build.commitUrl+')\n\nVerified the build footer on '+versionedPages+' pages.\n');
  }
  console.log('Verified '+entries.size+' design log entries, 75 machines, 124 tool upgrades and 3 formula pages.');
  console.log('Verified '+byName.size+' explorer entries, '+components.length+' components and 17 Mastery parts lists.');
  console.log('Checked '+sourceDocs.length+' documents, '+frames.size+' interactive tools, '+results.length+' search entries and '+links+' local references at '+base);
}
