import {execFileSync} from 'node:child_process';
execFileSync(process.env.PYTHON || (process.platform==='win32'?'python':'python3'),['-X','utf8','scripts/sync.py'],{stdio:'inherit'});
import {readFileSync,writeFileSync,readdirSync,mkdirSync,copyFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as Icons from 'lucide-react';

const symbols={book:'BookOpen',compass:'Compass',tent:'Tent',bag:'Backpack',branch:'GitFork',mine:'Pickaxe',leaf:'Sprout',box:'Package',apple:'Apple',coins:'Coins',village:'Castle',map:'Map',badge:'Award',gear:'Cog',list:'ListChecks',library:'Library'};
mkdirSync('src/generated',{recursive:true});
const rules=Object.entries(symbols).map(([cls,icon])=>{
 const svg=renderToStaticMarkup(createElement(Icons[icon],{size:18,strokeWidth:1.75}));
 const uri='data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
 return '.rb-'+cls+'{--rb-icon:url("'+uri+'")}';
});
writeFileSync('src/generated/icons.css',rules.join('\n'));
copyFileSync('node_modules/d3/dist/d3.min.js','static/tools/d3.min.js');
copyFileSync('node_modules/d3/LICENSE','static/tools/d3-LICENSE.txt');
for(const family of ['inter','manrope']){
 const base='node_modules/@fontsource-variable/'+family;
 copyFileSync(base+'/files/'+family+'-latin-wght-normal.woff2','static/img/'+family+'.woff2');
 copyFileSync(base+'/LICENSE','static/img/'+family+'-LICENSE.txt');
}
const clean = text=>text.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/<[^>]*>/g,' ').replace(/[|*~#]/g,' ').replace(/\s+/g,' ').trim();
const index=[];
for(const filename of readdirSync('docs').sort().filter(x=>/\.mdx?$/.test(x))){
 let data=readFileSync('docs/'+filename,'utf8').replace(/<details className="rb-archive">[\s\S]*?<\/details>/g,'');
 if(filename==='production-audit.mdx')data=data.split('## Decision history')[0];
 if(filename==='history.mdx')data=data.split('\n').map(line=>line.startsWith('- [')?line.replace(/(\*\*\w+\*\*).*/,'$1 Historical record. See the working register for current rules.'):line.startsWith('- ')||line.startsWith('| ')?'':line).join('\n');
 const title=JSON.parse(data.match(/^title: (.+)$/m)[1]);
 const slug=data.match(/^slug: (.+)$/m)[1];
 const path='/docs'+slug+(slug.endsWith('/')?'':'/');
 let anchor='',heading='',label=title;
 index.push({title,label,path,body:''});
 for(const line of data.split(/\r?\n---\r?\n/).slice(1).join('\n').split('\n')){
  if(!line||/^(import |\$\$|\\|<Simulator|<Pathways|<Tools|<CatalogDownload|<ToolDownloads|P_\{|\| [-:]+ \|)/.test(line))continue;
  const sec=line.match(/^##+ (.+?) \{#([^\}]+)\}/);
  if(sec){heading=sec[1];anchor='#'+sec[2];index.push({title,label:heading,path:path+anchor,body:''});continue;}
  const id=line.match(/<Jump id="([^"]+)"/);
  if(id)anchor='#'+id[1];
  const raw=clean(line.replace(/^- \[.\] /,''));
  if(raw.length<4)continue;
  if(id && /^[se]\d{2}$/.test(id[1])){
    label=clean(line.split('|')[1]);
    index.push({title,label,path:path+anchor,body:raw});
    continue;
  }
  if(id?.[1]?.startsWith('ot')){
    const cols=line.split('|');
    label=clean(cols[1]).split(' · ')[0];
    index.push({title,label,path:path+anchor,body:raw});
    continue;
  }
  let lead=line.match(/\*\*([^\*]+)\*\*/);
  const task=line.match(/^- \[.\] /);
  label=task&&lead?lead[1]+' · '+heading:(line.startsWith('| **M')?lead[1]:heading||title);
  index.push({title,label,path:path+anchor,body:raw});
 }
}
writeFileSync('static/search-index.json',JSON.stringify(index));
console.log('Indexed '+index.length+' entries.');
