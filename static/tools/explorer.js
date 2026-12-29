(()=>{
'use strict';
const root=document.getElementById('rb-explorer'), get=k=>root.querySelector('[data-el="'+k+'"]'), start=root.dataset.start;
root.innerHTML = `
<div class="split">
 <div class="cluster" role="group" aria-label="Catalog"><button class="btn" type="button" data-list="h">Harvest</button><button class="btn" type="button" data-list="m">Manufacture</button><button class="btn" type="button" data-list="p">Construction</button></div>
 <button class="btn btn-ghost" type="button" data-action="back">← Back</button>
</div>
<div class="stack">
 <div class="labels">
  <label class="form-label">Collection<select class="form-select" data-el="group"></select></label>
  <label class="form-label"><span data-el="what">Item</span><select class="form-select" data-el="which"></select></label>
 </div>
 <div class="split">
  <details data-el="browse" style="width:100%"><summary class="cursor-interaction" data-el="browseLabel">Browse items</summary><div class="stack"><div data-el="records"></div><div data-el="pages" class="split"></div></div></details>
 </div>
</div>
<div class="content">
 <div class="stack">
  <div data-el="history" class="cluster text-small"></div>
  <div class="split" aria-live="polite"><h2 data-el="name"></h2><span class="text-small text-muted mono" data-el="badge"></span></div>
  <div data-el="options" class="pick"></div>
 </div>
 <div class="chart" data-el="chart">
  <svg data-el="line" class="wire" aria-hidden="true"></svg>
  <div class="lane start"><div class="cap text-small" data-el="lTitle"></div><div class="nodes" data-el="left"></div><div class="more center" data-el="lMore"></div></div>
  <div class="middle"><div class="focus stack" data-el="focus"></div></div>
  <div class="lane end"><div class="cap text-small" data-el="rTitle"></div><div class="nodes" data-el="right"></div><div class="more center" data-el="rMore"></div></div>
 </div>
 <div class="stack" data-el="rules"></div>
 <div data-el="related" class="cluster"></div>
</div>
<div class="fold">
 <div class="goal" data-el="tracer"><label class="form-label">Trace a route to<select class="form-select" data-el="goal"></select></label><div class="flowline" data-el="chain"></div></div>
 <details data-el="plan"><summary class="cursor-interaction">Make or trade · skills and quantities</summary><div class="manual" data-el="supplies"></div></details>
</div>
`;
const list=explorerCatalog;
const map=new Map(list.map(z=>[z.n,z])),byCode=new Map(),variants={},market=new Set(),picks={},back=[],dry=new Map(),alias=new Map(),uses=new Map(),relations=new Map();
const el=(tag,cls='',value)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e};
const div=(s,c='')=>el('div',c,s),sub=s=>div(s,'text-small text-muted'),muted=s=>el('span','text-muted text-small',s),fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2}),mu=v=>fmt(v)+' MU';
function btn(text,fn,cls=''){let e=el('button','btn'+(cls?' '+cls:''),text);e.type='button';e.addEventListener('click',fn);return e}
const ordered=(s,a)=>[...a].sort((x,y)=>Number(!s.includes(x))-Number(!s.includes(y)));
const stage=g=>({h:'Harvest',m:'Manufacture',p:'Construction'})[g];
function opt(sel,n,s){let e=el('option','',s);e.value=n;sel.append(e)}
function addRel(x,y){if(!relations.has(x))relations.set(x,new Set());relations.get(x).add(y)}
for(let z of list){
 if(z.alias)alias.set(z.alias,z.n);
 if(z.id)byCode.set(z.id,z);
 uses.set(z.n,[]);
 if(z.pond){addRel(z.n,z.pond[0]);addRel(z.pond[0],z.n);addRel('Wheat',z.n)}
 if(z.bed){addRel(z.n,'Carp and water spinach');addRel('Carp and water spinach',z.n)}
 if(z.keeper){addRel(z.n,z.keeper);addRel(z.keeper,z.n)}
}
map.get('Basic dried fish')?.v.forEach(([n],i)=>dry.set(n,i));
const norm=n=>dry.has(n)?'Basic dried fish':alias.get(n)||n;
function variantsFor(z){return z.v?z.v.map(x=>x[1]):z.pick?z.pick.map(a=>a.map(k=>[k,1])):[z.a||[]]}
function idx(z){return variants[z.n]||0}
function inputs(z){if(z.v)return z.v[idx(z)][1];if(z.pick)return z.pick.map((a,i)=>[a[picks[z.n]?.[i]||0],1]);return z.a||[]}
for(let z of list){
 for(let line of variantsFor(z))for(let [n,q] of line){const r=uses.get(norm(n));if(!r)throw Error('Unresolved item '+n);if(!r.includes(z.n))r.push(z.n)}
}
function match(z,n,choose){
 let a=variantsFor(z);let j=a.findIndex(line=>line.some(([m])=>m===n));
 if(j<0)j=a.findIndex(line=>line.some(([m])=>norm(m)===norm(n)));
 if(j<0)return;
 let pair=a[j].find(([m])=>m===n)||a[j].find(([m])=>norm(m)===norm(n));
 if(choose){
  if(z.v)variants[z.n]=j;
  if(z.pick){picks[z.n]??=[];picks[z.n][j]=z.pick[j].indexOf(pair[0])}
  if(dry.has(pair[0]))variants['Basic dried fish']=dry.get(pair[0]);
 }
 return pair;
}
const requestedItem=new URLSearchParams(location.search).get('item');
const initial=map.get(requestedItem)||map.get(start);
let origin='',current=initial,collection='all',page=0,leftPage=0,rightPage=0,goal='',tierView='';const saved={h:'Copper ore',m:'Pressure plate',p:'Bridge'};saved[current.g]=current.n;
function setChoice(z,n){if(dry.has(n))variants[z.n]=dry.get(n)}
function go(n,from,returning=false){
 let z=map.get(norm(n));if(!z)return;
 if(!returning&&z!==current){back.push([current.n,collection,page,goal,leftPage,rightPage,origin]);if(back.length>32)back.shift()}
 if(from)match(z,from,true);setChoice(z,n);
 if(!returning){origin=from?norm(from):'';leftPage=rightPage=0;let at=inputs(z).findIndex(([k])=>norm(k)===origin);if(at>=0)leftPage=Math.floor(at/(root.clientWidth<=540?3:4));page=0;goal='';if(!inGroup(z,collection)||z.g!==current.g)collection='all'}
 current=z;saved[z.g]=z.n;
 get('browse').open=false;get('plan').open=false;
 render();
}
function goBack(k=back.length-1){if(k<0)return;let [n,c,p,g,l,r,from]=back[k];back.splice(k);collection=c;page=p;goal=g;leftPage=l;rightPage=r;origin=from;go(n,null,true)}
root.querySelector('[data-action=back]').onclick=()=>goBack();
root.querySelectorAll('button[data-list]').forEach(b=>{b.onclick=()=>{let g=b.dataset.list;if(g!==current.g)go(saved[g])}});
const resource=z=>z.f?'Special forest':z.trial?'Aquaponics':z.s;
function groupOf(z){return z.g==='h'?resource(z):z.g==='p'?z.s:z.tool?'Tool upgrades':z.s}
function inGroup(z,g){if(g==='all')return true;if(g==='alltools')return !!z.tool;return g.startsWith('s:')?z.s===g.slice(2):groupOf(z)===g}
function badge(z){return [z.id,z.t===4?'Mastery':z.t?'Tier '+z.t:'',z.s+(z.u!=null?' '+z.u:'')].filter(Boolean).join(' · ')}
function optionName(z){return (z.id?z.id+' · ':'')+z.n+(z.u!=null?' · '+z.u:'')}
function allIn(g){return list.filter(z=>z.g===g)}
function catalog(){
 const all=allIn(current.g),group=get('group'),which=get('which');
 for(let b of root.querySelectorAll('[data-list]')){let g=b.dataset.list;b.setAttribute('aria-pressed',String(g===current.g));b.textContent=stage(g)+' · '+allIn(g).length}
 root.querySelector('[data-action=back]').disabled=!back.length;
 group.replaceChildren();opt(group,'all','All '+({h:'resources',m:'items',p:'builds'})[current.g]+' ('+all.length+')');
 let names=[...new Set(all.map(groupOf))];
 if(current.g==='m')names=['Tool upgrades','Machinery','Shipbuilding','Engineering','Culinary',...names.filter(n=>!['Tool upgrades','Machinery','Shipbuilding','Engineering','Culinary'].includes(n)).sort()];
 for(let n of names){let key=current.g==='m'&&!['Tool upgrades','Machinery','Shipbuilding','Engineering','Culinary'].includes(n)?'s:'+n:n;opt(group,key,n+' ('+all.filter(z=>inGroup(z,key)).length+')')}
 group.value=collection;
 let items=all.filter(z=>inGroup(z,collection)).sort((a,b)=>collection==='all'?a.n.localeCompare(b.n):a.id&&b.id?a.id.localeCompare(b.id):(a.u||0)-(b.u||0)||a.n.localeCompare(b.n));
 which.replaceChildren();
 for(let z of items)opt(which,z.n,collection==='all'?z.n+(z.id?' · '+z.id:''):optionName(z));
 which.value=current.n;
 get('what').textContent={h:'Resource',m:'Item',p:'Build'}[current.g];
 group.onchange=()=>{let val=group.value;let z=all.find(y=>inGroup(y,val));if(!z)return;let old=collection;go(z.n);collection=val;if(back.length&&back.at(-1)[0]!==current.n)back.at(-1)[1]=old;page=0;catalog()};
 which.onchange=()=>go(which.value);
 const nav=get('pages'),rec=get('records'),count=Math.ceil(items.length/8);
 get('browseLabel').textContent='Browse table · '+items.length+' entries';
 function records(){
  page=Math.max(0,Math.min(count-1,page));let tbl=el('table','table table-sm'),tr=tbl.createTHead().insertRow();
  ['Item','Source','Uses'].forEach(t=>tr.append(el('th','',t)));let body=tbl.createTBody();
  for(let z of items.slice(8*page,8*page+8)){
   let row=body.insertRow();row.insertCell().append(btn(z.n,()=>go(z.n),z===current?'btn-primary':'btn-ghost'));
   row.insertCell().textContent=badge(z);row.insertCell().textContent=uses.get(z.n).length;
  }
  rec.replaceChildren(tbl);nav.replaceChildren();if(count>1)pager(nav,page,count,i=>{page=i;records()})
 }
 get('browse').ontoggle=()=>{if(get('browse').open){page=Math.floor(items.indexOf(current)/8);records()}};
 if(get('browse').open)records()
}
function pager(parent,i,c,change){
 let prev=btn('‹',()=>change(i-1),'btn-ghost'),next=btn('›',()=>change(i+1),'btn-ghost');
 prev.setAttribute('aria-label','Previous page');next.setAttribute('aria-label','Next page');prev.disabled=i===0;next.disabled=i===c-1;
 let row=div(undefined,'edge');row.append(prev,muted((i+1)+' / '+c),next);parent.append(row)
}
function price(z){
 if(z.by)return mu(z.p)+' · shared output';
 if(z.t===4)return z.value?mu(z.v?z.v[idx(z)][2]:z.value)+' in parts':'Player trade';
 if(z.fee)return mu(z.fee)+' contribution';
 let p=z.v?.[idx(z)]?.[2]??z.p;
 return p!=null?mu(p)+(z.act==='encounter'?' · order':' · offer'):z.trial?'Joint harvest':z.g==='p'?'Plot work':z.n==='Sweet cider'?'Player trade':'No buyback'
}
function picker(parent,label,items,i,fn){
 let l=el('label','form-label',label),s=el('select','form-select');items.forEach((v,j)=>opt(s,j,v));s.value=i;
 s.onchange=()=>fn(+s.value);l.append(s);parent.append(l)
}
function requirement(z){
 if(z.t===4)return z.s+' · '+(z.grade?'Build '+z.grade:z.id||'Blueprint');
 return z.s+(z.u!=null?' '+z.u:'')
}
function wire(){
 const svg=get('line'),area=get('chart');svg.replaceChildren();
 if(!area.clientWidth)return;
 const vertical=root.clientWidth<=540;
 // Wrapped mobile grids retain their existing single connector.
 for(const col of ['left','right']){
  const side=get(col),columns=getComputedStyle(side).gridTemplateColumns.trim().split(/\s+/).length;
  side.classList.toggle('wire-group',vertical&&side.children.length>columns);
 }
 const box=area.getBoundingClientRect(),mid=get('focus').getBoundingClientRect();
 const ns='http://www.w3.org/2000/svg',create=(t,a)=>{let e=document.createElementNS(ns,t);for(let [k,v] of Object.entries(a))e.setAttribute(k,v);return e};
 svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
 for(const col of ['left','right']){
  const side=get(col),nodes=[...side.children],isL=col==='left',group=side.classList.contains('wire-group');
  for(const [i,e] of nodes.entries()){
   if(group&&i>0)continue;
   // Use the visible card boundary; on mobile the boundary includes its caption.
   const node=(group?side:vertical?e:e.querySelector('button')||e).getBoundingClientRect();
   const diff=group?0:(i-(nodes.length-1)/2)*Math.min(9,(vertical?mid.width:mid.height)/(nodes.length+1));
   let x1,y1,x2,y2,dx,dy;
   if(vertical){
    const source=isL?node:mid,target=isL?mid:node;
    x1=source.left+source.width/2-box.left+(isL?0:diff);
    x2=target.left+target.width/2-box.left+(isL?diff:0);
    y1=source.bottom-box.top;y2=target.top-box.top-.5;
    dx=0;dy=(y2-y1)*.52;
   }else{
    x1=(isL?node.right:mid.right)-box.left;x2=(isL?mid.left:node.left)-box.left-.5;
    y1=(isL?node.top+node.height/2:mid.top+mid.height/2+diff)-box.top;
    y2=(isL?mid.top+mid.height/2+diff:node.top+node.height/2)-box.top;
    dx=(x2-x1)*.58;dy=0;
   }
   const style={stroke:'var(--blue)',fill:'none','stroke-width':1.25,'stroke-linecap':'round',opacity:.77};
   svg.append(create('path',{...style,'data-side':col,'data-index':i,d:'M '+x1+' '+y1+' C '+(x1+dx)+' '+(y1+dy)+' '+(x2-dx)+' '+(y2-dy)+' '+x2+' '+y2}));
   svg.append(create('path',{...style,d:vertical?'M '+(x2-3)+' '+(y2-4)+' l 3 4 3 -4':'M '+(x2-4)+' '+(y2-3)+' l 4 3 -4 3'}));
  }
 }
}

function skillPaths(z){
 if(z.by)return skillPaths(map.get(inputs(z)[0][0]));
 if(z.req){
  if(z.grade)return [Object.keys(z.req).join(' or ')+' · earn a listed route at '+z.grade,...Object.entries(z.req).map(([s,v])=>s+' '+v)];
  return ['Earned route · '+(z.via==='Any'?'Any Shipbuilding route':z.via),...Object.entries(z.req).map(([s,v])=>s+' '+v),...(z.operator?['At the helm · '+Object.entries(z.operator).map(([s,v])=>s+' '+v).join(' + ')+' · Port'+(z.operator['Deep-sea fishing']?' + fishing chain and Waterworks':'')]:[])]
 }
 if(!z.r)return [requirement(z)];
 const prev={'Smelting':'Mining','Stoneworking':'Mining','Sawmilling':'Logging','Fletchery':'Logging','Food preservation':'Fishing or Hunting','Butchery':'Animal husbandry or Hunting','Milling':'Farming','Dairying':'Animal husbandry','Textile production':'Farming or Animal husbandry','Aquaculture':'Fishing','Cartography':'Fishing or Hunting or Logging or Mining or Navigation','Deep Mining':'Mining'};
 let chain=[z.r+' '+z.w,z.s+' '+z.u];if(z.t===3&&prev[z.r])chain.unshift(prev[z.r]+' 80');return chain
}
function details(z){
 let r=get('rules');r.replaceChildren();
 let header=div(undefined,'detail'),master=z.t===4;
 header.append(el('span','compact',master?'Builder requirements':z.g==='h'?'Gathering path':'Crafting path'));
 if(z.g==='p')header.replaceChildren(el('span','compact',z.s));
 else if(z.u!=null||z.by||master){
  for(let [i,v] of skillPaths(z).entries()){
   header.append(muted(i?(master?'+':'→'):'·'));
   header.append(el('span','',v))
  }
 }else header.append(el('span','',z.s));
 r.append(header);
 if(z.by){let y=map.get(inputs(z)[0][0]);if(y.k)r.append(sub('Source batch requires '+y.k+'.'))}
 if(z.g==='m'&&z.r==='Smelting'&&z.s==='Alloying'&&z.n==='Pressure plate')r.append(sub('Buy titanium ingots or reach Mining 90 to smelt them yourself.'));
 if(master)r.append(sub('Earn '+z.s+' and learn this blueprint. Mastery uses no slot.'+(z.s!=='Machinery'?' Builder scores remain under review.':'')));
 if(z.r==='Deep Mining'&&!z.k)r.append(sub('Deep Mining requires Mountain Mines.'));
 const gates=(z.k||'').split(' + ').filter(Boolean);
 if(gates.length){
  let line=div(undefined,'cluster');
  line.append(el('span','pin'),el('span','compact','Village access'));
  for(let g of gates)line.append(btn(g,()=>go(g)));
  r.append(line)
 }
 if(z.operate)r.append(div('Operator · '+z.operate+(z.life?' · '+fmt(z.life)+' uses at Normal quality':''),'text-small'));
 if(z.grade)r.append(div('Assembly · '+z.sec/60+' min · '+mu(z.fee)+' fee'+(z.prior?' · Converts '+z.prior:' · Independent build'),'text-small'));
 if(z.store)r.append(sub('Store · '+mu(z.store)+' for a Normal tool. Higher models come from players.'));
 if(z.sample)r.append(sub('Sample food recipe · Quantities pending review.'));
 if(z.m)r.append(div(z.m,'text-small'));
 if(z.act==='field')r.append(sub('Fertilizer is for scheduled care. One bag treats ten squares.'));
 if(z.pond)r.append(div('Pond route · Fishing 80 → Aquaculture '+z.pond[1]+' · Canals and Waterworks · 1 × '+z.pond[0]+' + 1 × wheat. Average '+z.pond[2]+' fish per 35 s.','text-small'));
 if(z.keeper)r.append(sub('A keeper with Animal husbandry '+map.get(z.keeper).u+' can raise '+z.keeper.toLowerCase()+'.'));
 if(z.fromlive)r.append(sub('A keeper can also obtain a live animal from a hunter. Catching is optional.'));
 let related=get('related');related.replaceChildren();
 if(relations.has(z.n)){
  related.append(muted('Other routes'));
  for(let k of relations.get(z.n))related.append(btn(k,()=>go(k)))
 }
 if(z.pond)related.append(btn('Wheat feed',()=>go('Wheat')));
 if(z.s==='Farming'&&!z.f&&z.n!=='Apples')r.append(sub('Collect the replacement seed with the crop. The village also sells seeds for unlocked crops.'));
 if(z.g==='h'&&z.s==='Aquaculture')r.append(sub('Stock the pond, feed once and collect by hand.'));
 if(z.n==='Carp and water spinach')r.append(sub('Bed harvest · Carp and water spinach use their ordinary sale prices.'));
 if(z.g==='p'&&z.s==='Town Hall'){
  let k={'Port':'Harbor crane','University':'Advanced machine','Canals and Waterworks':'Canal sluice','Mountain Mines':'Mine lift','Bridge':'Bridge reinforcement'}[z.n];if(k)related.append(muted('After opening'),btn(k,()=>go(k)))
 }
 if(z.n==='Sweet cider'){for(let k of ['M02-1','M02-3']){let item=byCode.get(k);related.append(btn(item.n,()=>go(item.n)))}}
 if(z.id==='M02-1'||z.id==='M02-3')related.append(btn('Sweet cider',()=>go('Sweet cider')));
 related.hidden=!related.childElementCount;
}
function flow(){
 let z=current;
 const opts=get('options');opts.replaceChildren();
 if(z.v)picker(opts,z.by?'Source batch':z.t===4?'Metal part':z.s==='Cooking'?'Recipe or portion':'Ingredient option',z.v.map(a=>a[0]),idx(z),i=>{variants[z.n]=i;leftPage=rightPage=0;goal='';flow()});
 if(z.pick)z.pick.forEach((a,i)=>picker(opts,z.n==='Voyage provisions'?'Ocean catch':['Main ingredient','Bread','Cheese'][i],a,picks[z.n]?.[i]||0,j=>{picks[z.n]??=[];picks[z.n][i]=j;flow()}));
 opts.hidden=!opts.childElementCount;
 let before=inputs(z),after=uses.get(z.n).filter(n=>z.n!=='Basic dried fish'||variantsFor(map.get(n)).some(l=>l.some(([m])=>m===z.v[idx(z)][0])));
 let sec=z.v?.[idx(z)]?.[3]||z.sec;
 let center=get('focus');center.replaceChildren(el('h3','',z.n),div(requirement(z),'text-small'),div(price(z),'text-small mono'));
 if(sec&&!z.grade)center.append(div(fmt(sec)+' s per batch','text-small'));
 if(z.n==='Basic dried fish')center.append(sub(z.v[idx(z)][0]));
 if(z.g!=='p')center.append(div(z.t===4||z.g==='h'?'Ungraded':z.t||z.by?'Graded output':'','text-small'));
 const sideSize=root.clientWidth<=540?3:4;
 for(let l of [true,false]){
  let side=get(l?'left':'right'),more=get(l?'lMore':'rMore'),items=l?before:after,count=items.length,c=Math.ceil(count/sideSize);
  let offset=Math.max(0,Math.min((l?leftPage:rightPage),c-1));
  side.replaceChildren();more.replaceChildren();
  let title=l?(z.by?'Source batch':z.act==='care'?'Care cycles':z.act==='field'?'Field care':z.act==='encounter'?'Encounter':count?'Inputs':'Source'):count?'Used in':'Destination';
  get(l?'lTitle':'rTitle').textContent=title+(count>1?' · '+count:'');
  for(let k of items.slice(offset*sideSize,(offset+1)*sideSize)){
   let [name,q]=l?k:[k,0],obj=map.get(norm(name));
   let node=div(undefined,'node');
   let extra=l?(z.by?'Shared output':z.act==='care'?q+' × adult care':z.act==='field'?q+' applications':z.act==='encounter'?'Live capture':z.prior===name?'1 conversion':fmt(q)+(q===1?' unit':' units')):requirement(obj);
   let label=name;
   if(!l&&obj.by)extra='Also produced';
   if(!l&&obj.act==='encounter')extra='Capture instead';
   if(!l&&obj.act==='care')extra='Care · '+requirement(obj);
   if(l&&obj.alias&&name===obj.n)label=obj.alias;
   node.append(btn(label,()=>go(name,l?null:(z.n==='Basic dried fish'?z.v[idx(z)][0]:z.n)),l&&origin===obj.n?'viz-tile btn-primary':'viz-tile'),sub(extra));
   side.append(node)
  }
  if(!count){
   const text=l?(z.f?'Special forest':z.s==='Animal husbandry'?'Pen and feed':z.s==='Farming'?z.n==='Apples'?'Apple sapling':'Seed and field':z.s==='Foraging'?'Wild patch':z.s==='Deep Mining'?'Mountain caves':z.s==='Deep-sea fishing'?'Open ocean':z.m?.split(' · ')[0]||z.s):
   z.f?'Municipal sale only':z.act==='encounter'?'Keeper or wildlife order':z.g==='p'?'Complete the build':z.t===4?'Use or trade':z.n==='Wild berries'?'Eat for relief':z.n==='Radium'?'Collect or sell':z.n==='Sweet cider'?'Drink or trade':z.g==='h'?'No further recipe · sale or trade':'Use, sell or trade';
   side.append(div(text,'node endpoint text-small text-muted'))
  }
  if(c>1)pager(more,offset,c,i=>{if(l)leftPage=i;else rightPage=i;flow()});
  more.hidden=c<=1
 }
 details(z);trace();get('plan').hidden=!before.length||z.act==='encounter'||z.act==='field';
 if(get('plan').open)plan();
 requestAnimationFrame(wire)
}
function trace(){
 let z=current,seen=new Map([[z.n,[z.n]]]),queue=[z.n];
 while(queue.length){let n=queue.shift();for(let k of uses.get(n)){
  if(seen.has(k))continue;
  if(n==='Basic dried fish'&&k==='Smoked stew'&&((seen.get(n).length>1&&seen.get(n).at(-2)!=='Perch')||(z.n===n&&idx(z)!==0)))continue;
  seen.set(k,[...seen.get(n),k]);queue.push(k)
 }}
 seen.delete(z.n);let sel=get('goal');get('tracer').hidden=!seen.size;if(!seen.size)return;
 if(!seen.has(goal))goal=['Submarine','Sailing vessel','Windmill','Bread bowl stew','Hearty stew','Offshore trawler','Industrial cider mill','Iron axe'].find(a=>seen.has(a))||[...seen].sort((a,b)=>b[1].length-a[1].length)[0][0];
 sel.replaceChildren();
 let names=[...seen.keys()].sort((a,b)=>a.localeCompare(b));
 for(let cat of ['Craft','Tools','Mastery','Construction','Harvest']){
  let gr=el('optgroup');gr.label=cat;
  for(let n of names){
   let y=map.get(n);if((y.g==='h'?'Harvest':y.g==='p'?'Construction':y.tool?'Tools':y.t===4?'Mastery':'Craft')!==cat)continue;
   opt(gr,n,n+' · '+(seen.get(n).length-1)+' step'+(seen.get(n).length===2?'':'s'))
  }if(gr.childElementCount)sel.append(gr)
 }
 sel.value=goal;sel.onchange=()=>{goal=sel.value;draw()};
 function draw(){
  let line=get('chain');line.replaceChildren();let path=seen.get(goal);
  path.forEach((name,i)=>{
   if(i){line.append(el('span','tick','→'));line.append(btn(name,()=>{
    for(let j=1;j<=i;j++){
     let f=path[j-1];match(map.get(path[j]),f==='Basic dried fish'?map.get(f).v[idx(map.get(f))][0]:f,true)
    }
    go(name,path[i-1]==='Basic dried fish'?map.get('Basic dried fish').v[idx(map.get('Basic dried fish'))][0]:path[i-1])
   }))}else line.append(el('span','compact',name))
  })
 }
 draw()
}
function plan(){
 let box=get('supplies');box.replaceChildren();const z=current;
 const traded=new Set(),items=new Map(),steps=new Map(),village=new Set(),toTrain=new Map(),possible=new Set();
 let names=new Set();
 const prior={'Smelting':'Mining','Stoneworking':'Mining','Sawmilling':'Logging','Fletchery':'Logging','Food preservation':'Fishing','Butchery':'Animal husbandry','Milling':'Farming','Dairying':'Animal husbandry','Textile production':'Farming','Aquaculture':'Fishing','Cartography':'Fishing','Deep Mining':'Mining'};
 let choices={'Alloying':'Smelting','Carpentry':'Sawmilling','Boatbuilding':'Sawmilling','Blacksmithing':'Smelting','Masonry':'Stoneworking','Pottery':'Stoneworking','Leatherworking':'Butchery','Tailoring':'Textile production','Deep-sea fishing':'Aquaculture','Baking':'Milling','Cooking':'Butchery','Cheesemaking':'Dairying'};
 const train=(a,b)=>toTrain.set(a,Math.max(toTrain.get(a)||0,b));
 function walk(n,mult,route){
  let x=map.get(norm(n));if(!x||route.has(x.n))return;
  if(route.size&&market.has(n)){traded.add(n);items.set(n,(items.get(n)||0)+mult);return}
  if(route.size)names.add(n);
  if(x.k)x.k.split(' + ').forEach(k=>village.add(k));
  if(x.u!=null){train(x.s,x.u);if(x.r){const parents=x.r.split(" or ");train(parents.find(a=>toTrain.has(a))||parents[0],x.w)}}
  if(x.req)for(let [s,u]of Object.entries(x.req))train(s,u);
  if(x.grade)train(Object.keys(x.req).sort((a,b)=>x.req[b]-x.req[a])[0],x.grade);
  let parts=dry.has(n)?x.v[dry.get(n)][1]:inputs(x);
  if(x.act==='encounter'||x.act==='field')parts=[];
  let target=parts.length?steps:items;
  if(route.size)target.set(n,(target.get(n)||0)+mult);
  let next=new Set(route);next.add(x.n);
  if(x.v&&!dry.has(n)&&route.size)possible.add(x);
  for(let [k,q]of parts)walk(k,mult*q,next)
 }
 walk(z.n,1,new Set());
 for(let [skill] of toTrain){
  if(choices[skill]){
   let options=skill==='Alloying'?['Smelting','Deep Mining']:skill==='Carpentry'?['Sawmilling','Fletchery']:skill==='Cooking'?['Butchery','Food preservation']:[choices[skill]];
   train(options.find(a=>toTrain.has(a))||options[0],80)
  }
 }
 for(let [skill] of toTrain)if(prior[skill]){
  let options=skill==='Food preservation'?['Fishing','Hunting']:skill==='Butchery'?['Animal husbandry','Hunting']:skill==='Textile production'?['Farming','Animal husbandry']:skill==='Cartography'?['Fishing','Hunting','Logging','Mining','Navigation']:[prior[skill]];
  train(options.find(a=>toTrain.has(a))||options[0],80);
  if(skill==='Deep Mining')village.add('Mountain Mines');
  if(skill==='Aquaculture')village.add('Canals and Waterworks')
 }
 let top=div(undefined,'split'),acts=div(undefined,'cluster');
 acts.append(btn('Make all',()=>{market.clear();plan()}),btn('Trade for inputs',()=>{market.clear();for(let [k]of inputs(z))market.add(k);plan()}));
 top.append(el('h3','','One sourcing path'),acts);box.append(top);
 if(toTrain.size){
  box.append(div(toTrain.size+' skills on this path · '+(toTrain.size>12?(toTrain.size-12)+' above 12':(12-toTrain.size)+' of 12 slots free'),'compact mono'));
  let levels=div(undefined,'chipline');
  for(let [t,label] of ['Gather & grow','Process & craft','Make & finish'].entries()){
   let rows=[...toTrain].filter(([k])=>(choices[k]?3:prior[k]?2:1)===t+1);
   if(rows.length){let line=div(undefined,'detail');line.append(muted(label),el('span','text-small',rows.map(([k,v])=>k+' '+v).join(' · ')));levels.append(line)}
  }box.append(levels)
 }
 if(village.size)box.append(sub([...village].join(' · ')));
 if(z.t===4)box.append(sub('Each Mastery step also needs its earned route and blueprint.'+(z.via==='Any'?' The skills for your previously earned Shipbuilding route are separate.':'')));
 function table(caption,entries,showTrade=true){
  if(!entries.length)return;
  let t=el('table','table table-sm'),h=t.createTHead().insertRow(),body=t.createTBody();
  h.append(el('th','',caption),el('th','text-end','Qty'));if(showTrade)h.append(el('th','text-end','Source'));
  for(let [n,q] of entries){
   let row=body.insertRow(),c=row.insertCell(),x=map.get(norm(n));c.append(btn(n,()=>go(n),'btn-ghost'));
   if(x.alias&&x.alias===n)c.append(sub('From '+x.n));
   if(x.act==='care')c.append(sub('Adult care'));
   let count=row.insertCell();count.className='text-end';count.textContent=fmt(q);
   if(showTrade){let cell=row.insertCell();cell.className='text-end';let button=btn(traded.has(n)?'Traded':'Trade',()=>{if(market.has(n))market.delete(n);else market.add(n);plan()},'');button.setAttribute('aria-pressed',String(traded.has(n)));button.setAttribute('aria-label','Source '+n+' by trade');cell.append(button)}
  }box.append(t)
 }
 table('Parts and steps',[...steps]);
 table('Gather or trade',[...items]);
 box.append(sub('Amounts follow the chosen recipe for one batch. Counts show input units, including care cycles and shared batches. Reuse any surplus byproducts.'));
 if(possible.size){
   let row=div(undefined,'pick');
   for(let x of possible)picker(row,x.n,x.v.map(v=>v[0]),idx(x),i=>{variants[x.n]=i;plan()});
   box.append(row)
 }
}
get('plan').ontoggle=()=>{if(get('plan').open)plan()};
function render(){
 let z=current;
 get('name').textContent=z.n;get('badge').textContent=badge(z);
 let h=get('history');h.replaceChildren();h.hidden=!back.length;
 back.slice(-3).forEach(([n],i,a)=>{h.append(btn(n,()=>goBack(back.length-a.length+i),'btn-ghost'),muted('›'))});
 catalog();flow()
}
let wide=root.clientWidth>540;
new ResizeObserver(()=>{let w=root.clientWidth>540;if(w!==wide){wide=w;flow()}else requestAnimationFrame(wire)}).observe(get('chart'));
document.fonts?.ready.then(()=>requestAnimationFrame(wire));
render();
})();
