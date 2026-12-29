/* Skill previews use the generated explorer catalog, not a second recipe database. */
function createRimebridgeSkillCatalog(root,defs,records){
 const node=(tag,cls='',text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const button=(cls,text,action)=>{const b=node('button',cls,text);b.type='button';b.addEventListener('click',action);return b};
 const makePanel=(cls,id)=>{const p=node('section','rbt-catalog '+cls);p.id=id;p.hidden=true;p.setAttribute('role','region');p.setAttribute('aria-label','Skill catalog');return p};
 const pop=makePanel('rbt-catalog-pop','rbt-catalog-pop'),full=makePanel('rbt-catalog-full','rbt-catalog-full');
 root.querySelector('#rbt-map').after(pop,full);
 const bySkill=new Map(defs.map(d=>[d[0],[]]));
 const byproducts=new Map();
 for(const r of records){
  bySkill.get(r.s)?.push(r);
  if(r.by)for(const variant of r.v||[])for(const [name] of variant[1]){
   if(!byproducts.has(name))byproducts.set(name,new Set());byproducts.get(name).add(r.n);
  }
 }
 const compare=(a,b)=>(a.u??a.grade??1000)-(b.u??b.grade??1000)||((a.id||a.n).localeCompare(b.id||b.n,undefined,{numeric:true}));
 for(const list of bySkill.values())list.sort(compare);
 let active=null,anchor=null,expanded=false,filter='',level='all';
 const format=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
 const inputList=a=>a.map(([n,q])=>format(q)+' × '+n).join(' · ');
 const scores=o=>Object.entries(o||{}).map(([s,n])=>s+' '+n).join(' · ');
 const line=(parent,text)=>{if(text)parent.append(node('div','text-small text-muted',text))};
 const sourceLink=(r)=>{const a=node('a','rbt-catalog-link','Open in explorer');a.href='./'+(r.g==='h'?'harvest':'manufacturing')+'-explorer.html?item='+encodeURIComponent(r.n);a.target='_blank';a.rel='noopener';a.title='Opens in a new tab';return a};
 const setButtonState=()=>root.querySelectorAll('.rbt-catalog-icon').forEach(b=>{
  b.setAttribute('aria-expanded',String(active!==null&&b===anchor));b.setAttribute('aria-controls',expanded&&b===anchor?full.id:pop.id);
 });
 function close(restore=false){
  const prior=anchor;active=null;anchor=null;expanded=false;pop.hidden=full.hidden=true;setButtonState();
  if(restore&&prior?.isConnected)prior.focus({preventScroll:false});
 }
 function reposition(){
  if(pop.hidden||!anchor?.isConnected)return;
  const bounds=root.getBoundingClientRect(),a=anchor.getBoundingClientRect(),m=6;
  pop.style.maxHeight=Math.max(120,Math.min(370,bounds.height-2*m))+'px';
  const h=pop.offsetHeight,w=pop.offsetWidth;
  const below=a.bottom-bounds.top+m,above=a.top-bounds.top-h-m;
  const y=below+h<=bounds.height?below:above>=0?above:Math.max(0,bounds.height-h);
  pop.style.top=Math.max(0,y)+'px';
  pop.style.left=Math.max(0,Math.min(a.right-bounds.left-w,bounds.width-w))+'px';
 }
 function expand(){
  expanded=true;filter='';level='all';pop.hidden=true;render();
  full.scrollIntoView({block:'nearest',behavior:'instant'});full.querySelector('input,button')?.focus({preventScroll:true});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(expanded&&!full.hidden)full.scrollIntoView({block:'nearest',behavior:'instant'})}));
 }
 function header(panel,list){
  const h=node('div','rbt-catalog-head'),text=node('div'),title=node('h3','',active[0]);
  const type=active[1]===4?'Mastery · no additional slot':'Tier '+active[1];
  text.append(title,node('div','text-small text-muted',type+' · '+list.length+' catalog '+(list.length===1?'entry':'entries')));
  const x=button('rbt-catalog-close','×',()=>close(true));x.setAttribute('aria-label','Close '+active[0]+' catalog');h.append(text,x);panel.append(h);
 }
 function row(r,detail){
  const box=node('div','rbt-catalog-row');box.dataset.item=r.n;
  const rank=r.u!=null?String(r.u):r.grade!=null?'Build '+r.grade:r.id||'Bill';
  const label=node('span','rbt-catalog-level',rank);label.title=r.u!=null?'Required skill level':r.grade!=null?'Build grade':'Mastery bill';
  const text=node('div'),name=node('div','rbt-catalog-name',r.n);text.append(name);
  if(detail){
   const meta=node('div','rbt-catalog-meta');
   line(meta,r.g==='h'?'Resource / harvest':'Recipe / manufactured output');
   line(meta,r.r?(r.r+' '+r.w+' required'):'');
   line(meta,r.k?'Project: '+r.k:'');
   if(r.req){
    line(meta,r.via?'Earned route: '+r.via:'');
    line(meta,Object.keys(r.req).length?(r.grade?'Earn one listed builder route at build grade; scores: ':'Builder scores: ')+scores(r.req):'');
   }
   if(r.operator)line(meta,'Operator scores: '+scores(r.operator));
   if(r.operate)line(meta,'Operation: '+r.operate);
   if(r.a?.length)line(meta,'Inputs: '+inputList(r.a));
   if(r.sec!=null)line(meta,format(r.sec)+' s per batch');
   if(r.fee!=null)line(meta,'Contribution: '+format(r.fee)+' MU');
   if(r.value!=null&&!r.v)line(meta,'Parts value: '+format(r.value)+' MU');
   if(r.p!=null)line(meta,'Catalog value: '+format(r.p)+' MU');
   if(byproducts.has(r.n))line(meta,'Shared outputs: '+[...byproducts.get(r.n)].join(' · '));
   if(r.m)line(meta,r.m);
   text.append(meta);
   if(r.v?.length){
    const variants=node('details','rbt-catalog-detail');variants.append(node('summary','',r.v.length+' recipe '+(r.v.length===1?'variant':'variants')));
    for(const [n,a,price,sec] of r.v){
     const v=node('div','rbt-catalog-variant');v.append(node('div','rbt-catalog-name',n));line(v,inputList(a||[]));if(price!=null)line(v,'Catalog value: '+format(price)+' MU');if(sec!=null)line(v,format(sec)+' s per batch');variants.append(v);
    }
    text.append(variants);
   }
   text.append(sourceLink(r));
  }else{
   if(r.a?.length)line(text,inputList(r.a.slice(0,2))+(r.a.length>2?' …':''));
   else if(r.v?.length)line(text,r.v.length+' recipe variants');
   else if(r.req)line(text,scores(r.req));
   else if(r.k)line(text,r.k);
  }
  box.append(label,text);return box;
 }
 function matches(r){
  if(level!=='all'&&String(r.u??r.grade??'bill')!==level)return false;
  if(!filter)return true;
  const words=[r.n,r.id,r.m,r.k,r.r,r.via,...(r.a||[]).map(a=>a[0]),...(r.v||[]).flatMap(v=>[v[0],...(v[1]||[]).map(a=>a[0])]),...Object.keys(r.req||{})].filter(Boolean).join(' ').toLowerCase();
  return words.includes(filter.toLowerCase());
 }
 function listRows(target,list,detail){
  target.replaceChildren();
  const visible=detail?list.filter(matches):list;
  if(!visible.length)target.append(node('div','rbt-catalog-empty','No matching entries.'));
  else for(const r of visible)target.append(row(r,detail));
  return visible.length;
 }
 function render(){
  if(!active)return;
  const list=bySkill.get(active[0])||[],panel=expanded?full:pop;
  panel.replaceChildren();panel.hidden=false;header(panel,list);
  if(!list.length){
   const note=node('div','rbt-catalog-note',active[0]==='Navigation'?'Navigation trains through NPC wayfinding tasks and deliberate exploration. It has no gathered resources or manufactured recipes.':'No catalog entries recorded for this skill.');
   if(active[0]==='Navigation'){
    const link=node('a','rbt-catalog-link','Navigation and Cartography guide');link.href='../docs/cartography/';link.target='_blank';link.rel='noopener';note.append(node('br'),link);
   }
   panel.append(note);
  }else{
   const target=node('div','rbt-catalog-list');
   if(expanded){
    const filters=node('div','rbt-catalog-filters'),label=node('label','form-label','Search catalog'),search=node('input','form-control');
    search.type='search';search.placeholder='Item or ingredient';search.value=filter;label.append(search);
    const levelLabel=node('label','form-label',active[1]===4?'Build grade':'Required skill level'),select=node('select','form-select');
    const opt=(v,t)=>{const o=node('option','',t);o.value=v;select.append(o)};
    opt('all','All '+(active[1]===4?'bills':'levels'));
    const ls=[...new Set(list.map(r=>r.u??r.grade??'bill'))];
    for(const n of ls)opt(String(n),n==='bill'?'Other Mastery bills':String(n));
    select.value=level;levelLabel.append(select);filters.append(label,levelLabel);panel.append(filters,target);
    const status=node('span','text-small text-muted');status.setAttribute('aria-live','polite');
    const refresh=()=>{status.textContent=listRows(target,list,true)+' of '+list.length+' entries';target.scrollTop=0};
    search.addEventListener('input',()=>{filter=search.value.trim();refresh()});select.addEventListener('change',()=>{level=select.value;refresh()});refresh();
    const footer=node('div','rbt-catalog-footer'),back=button('btn','Return to skill',()=>close(true));footer.append(status,back);panel.append(footer);
   }else{panel.append(target);listRows(target,list,false)}
  }
  if(!expanded){const footer=node('div','rbt-catalog-footer');footer.append(button('btn rbt-catalog-open','Expand catalog ↓',expand));panel.append(footer)}
  else if(!list.length){const footer=node('div','rbt-catalog-footer');footer.append(button('btn','Return to skill',()=>close(true)));panel.append(footer)}
  setButtonState();reposition();
 }
 function open(def,b){
  if(active&&anchor===b){close();return}
  active=def;anchor=b;expanded=false;filter='';level='all';full.hidden=true;render();pop.querySelector('.rbt-catalog-close')?.focus({preventScroll:true});
 }
 function add(holder,index){
  const def=defs[index],b=button('rbt-catalog-icon','',()=>open(def,b));
  b.dataset.skill=def[0];b.title='Preview '+def[0]+' catalog';b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',pop.id);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 20 20');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.5');svg.setAttribute('aria-hidden','true');
  const rect=document.createElementNS(svg.namespaceURI,'rect');for(const [k,v] of Object.entries({x:3,y:3,width:14,height:14,rx:2}))rect.setAttribute(k,v);
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M7 7h6M7 10h6M7 13h4');path.setAttribute('stroke-linecap','round');svg.append(rect,path);b.append(svg);holder.append(b);
 }
 document.addEventListener('pointerdown',e=>{if(active&&!expanded&&!pop.contains(e.target)&&!e.target.closest('.rbt-catalog-icon'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();close(true)}});
 return {add,close,reposition};
}
