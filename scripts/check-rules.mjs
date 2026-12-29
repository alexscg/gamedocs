// T187. Assertions use the compiled simulators and downloads a player receives.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const build=p=>read('build/'+p);
const tool=name=>build('tools/'+name+'.html');
const value=(page,k)=> {
 const str=page.match(new RegExp('const '+k+'\\s*=\\s*([^\\n]+);'))?.[1];
 assert(str,'Missing '+k);
 try{return JSON.parse(str)}catch(error){
  const pos=error.message.match(/position (\d+)/)?.[1];
  if(!pos||str[pos]!==';')throw error;
  return JSON.parse(str.slice(0,Number(pos)));
 }
};
const doc=name=>read('docs/'+name+'.mdx').split('<details className="rb-archive">')[0];
const audit=JSON.parse(build('data/Rimebridge-D05.json'));
const a=audit.audit,working=audit.entries.filter(x=>x.action!=='Review');
const product=new Map(working.map(x=>[x.name,x]));
const assertSame=(x,y,what)=>assert.ok(JSON.stringify(x)===JSON.stringify(y),what);
const rounded=(x,y,label)=>assert(Math.abs(x-y)<.000001,label+' '+x+' vs '+y);
assertSame(audit,JSON.parse(tool('production-audit').split('<script id="source" type="application/json">')[1].split('</script>')[0]),'Audit review snapshot');
const planner=tool('skill-planner'),tree=tool('skill-tree'),catalog=value(planner,'catalog');
const defs=value(tree,'defs'),edges=value(tree,'tradeEdges'),gates=value(tree,'gates');
const locked=gates.flatMap(g=>g[2]);
assert.equal(defs.length,36);
assert(tree.includes('13 Culinary bills')&&tree.includes('15 Shipbuilding bills'));
assert(doc('balance').includes('| Total | 109 | 0–9 | 80 | 2 | 34 |'),'T64 cap comparison');
assert.equal(defs.filter(d=>d[1]<4&&!locked.includes(d[0])).length,29);
assert.deepEqual([1,2,3,4].map(t=>defs.filter(d=>d[1]===t).length),[7,13,12,4]);
assert.deepEqual(catalog.filter(c=>c.project).map(c=>c.name).sort(),['Aquaculture','Deep Mining','Deep-sea fishing']);
assert.equal(catalog.length,32);
assert.equal(catalog.filter(c=>c.level===1).reduce((s,c)=>s+c.start,0),100);
const seen=new Set();
for(const c of catalog){
 const id=defs.findIndex(d=>d[0]===c.name);
 assert.equal(defs[id][1],c.level);
 if(c.project)assert(gates.find(g=>g[0]===c.project)[2].includes(c.name));
 for(const r of c.routes){
  if(r.source)assert(edges.some(([from,to])=>defs[from][0]===r.source&&to===id),'Missing route '+r.source+' to '+c.name);
  if(c.name==='Navigation')continue;
  r.items.forEach((name,i)=>{
   const e=product.get(name);
   assert(e&&e.skill===c.name&&r.points[i]===e.level&&r.need[i]===e.minimum,name);
   assert(e.parent.split(' or ').includes(r.source),'Wrong parent '+name);
   assert.equal(r.gates[i]||c.project,e.project,name);
   for(const y of e.inputs)assert(r.mats[i].includes(y.qty+' × '+y.item),'Missing exact material '+name);
   seen.add(name);
  });
 }
}
assert.equal(seen.size,612);
assert.deepEqual(working.filter(x=>!seen.has(x.name)).map(x=>x.name).sort(),['Carp and water spinach','Water spinach']);
assert.deepEqual(edges.filter(([,to])=>defs[to][0]==='Cartography').map(([from])=>defs[from][0]).sort(),['Fishing','Hunting','Logging','Mining','Navigation']);
assert.equal(working.filter(x=>x.skill==='Cartography').length,22);
assert.equal(working.filter(x=>x.skill==='Navigation').length,0);
assert.equal(product.get('Legendary Alloy').inputs.length,10);
assert(product.get('Legendary Alloy').inputs.some(x=>x.item==='Lead ore'&&x.qty===1));
assert.equal(product.get('Legendary Alloy').mu,276.5);
assert.equal(product.get('Legendary Alloy').seconds,140);
const explorer=JSON.parse(build('tools/explorer-catalog.js').split('const explorerCatalog = ')[1].trim().slice(0,-1));
const ships=value(planner,'specs');
assert.deepEqual(Object.keys(a.mastery_approvals).sort(),['S01','S02','S03','S04','S10','S11']);
for(const [code,r] of Object.entries(a.mastery_approvals)){
 const spec=ships.find(s=>s.name===r.name),boat=explorer.find(x=>x.n===r.name);
 for(const item of [spec,boat]){
  assert.deepEqual(item.req,r.builder.scores,code);
  assert.deepEqual(item.operator,r.operator.scores,code);
 }
 assert.deepEqual(spec.projects,r.operator.required_projects);
 assert.deepEqual(spec.capacity,r.capacity??null);
 assert(doc('shipbuilding').includes(r.summary),code);
}
for(const [n,score,max] of [['S01',50],['S02',70,3],['S03',60,7]]){
 const r=a.mastery_approvals[n];
 assert.deepEqual(r.operator.scores,{Navigation:score});
 assert.deepEqual(r.operator.required_projects,['Port']);
 if(max)assert.equal(r.capacity.passengers,max);
}
assert.deepEqual(a.mastery_approvals.S03.builder.scores,{Boatbuilding:80,Carpentry:80});
assert(!ships.find(s=>s.name==='Timber barge').operator);
assert(!planner.includes('Voyage provisions'));
assert.equal(value(planner,'otherMasters').Culinary.filter(m=>/^Creamy /.test(m.name)).length,4);
const machinery=value(planner,'machineGroups').flatMap(g=>g.items);
assert.equal(a.downstream.filter(x=>['Machinery','Engineering','Shipbuilding','Culinary'].includes(x.skill)).length,109);
for(const x of a.downstream){
 rounded(x.inputs.reduce((s,y)=>s+y.qty*y.unit_mu,0),x.parts_mu,x.name);
 if(x.skill==='Machinery'){
  assert.equal(x.fee,x.parts_mu,x.code);
  assert.equal(x.target_mu,x.parts_mu+x.credit+x.fee,x.code);
  const model=machinery.find(m=>m.code===x.code);
  assert.equal(model.base,x.parts_mu);
  for(const y of x.inputs){
   const txt=y.qty+' × '+(y.models||[y.item]).join(' / ');
   assert(model.parts.includes(txt)&&doc(x.code.slice(0,3).toLowerCase()).includes(txt),txt+' in '+x.code);
  }
 }
}
const odds=tool('resource-odds'),earning=tool('earnings');
const distribution=runInNewContext(build('tools/gather.js')+'\ndistribution');
const pool=value(odds,'resources'),recipes=value(earning,'recipes');
const quote=runInNewContext(earning.slice(earning.indexOf('const recipes='),earning.indexOf('let records=priceList'))+'\npriceList(10)');
assert.equal(value(earning,'rows').length,614);
assert.equal(quote.length,613);
for(const r of quote){
 const x=product.get(r.n);
 rounded(r.price,x.mu,r.n);
 if(x.net!=null)rounded(r.price-r.inputs.reduce((s,[,q,p])=>s+q*p,0)-r.O,x.net,r.n);
 if(x.seconds)rounded((r.A+r.W)*7,x.seconds,r.n);
}
for(const t of [odds,earning])assert(t.includes('src="gather.js"'));
for(const trade of ['Mining','Logging','Fishing','Hunting']){
 for(const rows of [pool,quote]){
  assert.equal(distribution(rows,trade,0,9,1,false).length,1);
  assertSame(distribution(rows,trade,0,10,1,false).map(x=>x.share),[.5,.5],trade);
  const split=distribution(rows,trade,0,30,1,false);
  split.forEach((x,i)=>rounded(x.share,[.3125,.3125,.275,.1][i],trade));
  rounded(split.reduce((v,x)=>v+x.share*x.price,0)*.7*3600/7,587.25,trade);
  for(const [band,first] of [0,40,70].entries())for(let score=first;score<=100;score++)
   for(const richness of [.7,1,1.3])for(const lodge of [true,false]){
    const group=distribution(rows,trade,band,score,richness,lodge);
    assert(group.every(x=>x.share>=0&&x.share<=1));
    rounded(group.reduce((v,x)=>v+x.share,0),1,trade+' '+score);
   }
 }
}
const ponds=value(earning,'pondYields');
assert.equal(Object.keys(ponds).length,11);
for(const x of a.pond_cycles){
 const [n,d=1]=x.average.split('/').map(Number);
 rounded(ponds[x.stock],n/d,x.stock);
}
rounded(ponds['Whitefish stock']*10,97,'Whitefish');
rounded(ponds['Bluegill stock']*30,341,'Bluegill');
for(const row of value(tool('quality'),'items')){
 const x=product.get(row[0]);assert.equal(row[2],x.level);assert.equal(row[3],x.mu);
 if(x.graded_input_units!=null)assert.equal(row[5].length,x.graded_input_units,x.name);
}
const jobs=value(tool('ordinary-tools'),'jobs');
for(const m of jobs.flatMap(j=>j.tools)){
 const e=product.get(m.name);
 assert.equal(m.price,e.mu);
 assert.deepEqual(m.inputs.map(([item,qty])=>({item,qty})),e.inputs.map(({item,qty})=>({item,qty})));
}
for(const [p,hash] of Object.entries(JSON.parse(read('scripts/catalogs.json')))){
 const bytes=p.endsWith('.pdf')?readFileSync(p):Buffer.from(read(p).replaceAll('\r\n','\n'));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,p+' changed. Run npm run catalogs.');
 if(p.endsWith('.pdf'))assert(bytes.equals(readFileSync(p.replace('static/','build/'))),p);
}
const search=JSON.parse(build('search-index.json'));
for(const r of search){
 assert(!/Carp and watercress|531 MU|30 trainable skills|27 skills before|Basic dried fish|Voyage provisions|S02 operating review is next|19\.325|any ocean catch|Linen cord/i.test(r.body),'Outdated search result '+r.path);
}
for(const [id,term] of [[23,'Water spinach'],[108,'22 edible'],[184,'S01'],[185,'Ocean cutter'],[186,'Carpentry 80'],[187,'614']]){
 assert(search.some(r=>r.path==='/docs/tests/#t'+id&&r.body.includes(term)),'Checklist T'+id);
}
assert(doc('decisions').includes('S05 Timber barge is next'));
assert(build('data/Rimebridge-D05-Register.md').includes('37,240 MU'));
console.log('T187 passed. Verified the skill paths, six role profiles, fixed inputs, pricing, odds, yields, grades, catalog revisions and active search results.');
