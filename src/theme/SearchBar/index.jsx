import React,{useState,useEffect,useRef} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {Search,ArrowRight,X,CornerDownLeft} from 'lucide-react';
import {createPortal} from 'react-dom';
import MiniSearch from 'minisearch';
import {useHistory} from '@docusaurus/router';

const common=[['Skill & recipe planner','skill-planner'],['Machinery catalog','catalog'],['Ordinary tools','ordinary-tools'],['Inventory & trade','inventory'],['Municipal pricing','prices'],['Land ownership','plots'],['Open decisions','decisions']].map(([title,path])=>({title,label:title,path:'/docs/'+path+'/',body:''}));
function excerpt(body,query){
 if(!body)return '';
 const word=query.toLowerCase().split(/\s+/).sort((a,b)=>b.length-a.length)[0];
 const start=Math.max(0,body.toLowerCase().indexOf(word)-44);
 return (start?'…':'')+body.slice(start,start+138)+(body.length>start+138?'…':'');
}
export default function SearchBar(){
 const [open,setOpen]=useState(false),[query,setQ]=useState(''),[selected,select]=useState(0);
 const [engine,setEngine]=useState(null),[failed,setFailed]=useState(false);
 const opener=useRef(null),input=useRef(null),list=useRef(null),dialog=useRef(null);
 const src=useBaseUrl('/search-index.json'), history=useHistory();
 const show=()=>{setQ('');select(0);setOpen(true)};
 useEffect(()=>{
  const shortcut=e=>{
   if((e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable)){
    e.preventDefault();if(!open)show();
   }
  };
  window.addEventListener('keydown',shortcut);return ()=>window.removeEventListener('keydown',shortcut);
 },[open]);
 useEffect(()=>{
  if(!open)return;
  const el=dialog.current;el.showModal();input.current.focus();
  const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
  const stop=history.listen(()=>setOpen(false));
  return ()=>{stop();el.close();document.body.style.overflow=overflow;opener.current?.focus({preventScroll:true})};
 },[open]);
 useEffect(()=>{
  if(!open||engine)return;
  let stopped=false;setFailed(false);
  fetch(src).then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{
   if(stopped)return;
   const ms=new MiniSearch({fields:['label','title','body'],storeFields:['label','title','body','path']});
   ms.addAll(rows.map((r,id)=>({...r,id})));setEngine(ms);
  }).catch(()=>{if(!stopped)setFailed(true)});
  return ()=>{stopped=true};
 },[open,engine,src]);
 const q=query.trim();
 const hits=React.useMemo(()=>{
  if(!q)return common;
  if(!engine)return [];
  const seen=new Set();
  const found=engine.search(q,{prefix:true,combineWith:'AND',boost:{label:3,title:1.8}});
  if (/^[dtph]\d+[a-z]?$/i.test(q)) {
    const exact=hit=>hit.label.split(' ')[0].toLowerCase()===q.toLowerCase();
    found.sort((a,b)=>Number(exact(b))-Number(exact(a)));
  }
  return found.filter(hit=>{
    if(seen.has(hit.path))return false;seen.add(hit.path);return true;
  }).slice(0,16);
 },[engine,q]);
 useEffect(()=>{list.current?.children[selected]?.scrollIntoView({block:'nearest'})},[selected,q]);
 function keys(e){
  if(!hits.length)return;
  if(e.key==='Enter'){e.preventDefault();list.current?.children[selected]?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();select(x=>(x+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length);
  }
 }
 return <>
  <button ref={opener} type="button" className="rb-search-trigger" onClick={show} aria-label="Search documentation"><Search size={17}/><span>Search docs</span><kbd>Ctrl K</kbd></button>
  {open&&createPortal(<dialog className="rb-dialog" ref={dialog} aria-label="Search the guide" onCancel={()=>setOpen(false)} onClick={e=>{if(e.target===dialog.current)setOpen(false)}}>
   <div><div className="rb-input"><Search size={21}/><input ref={input} type="search" placeholder="Search skills, recipes, decisions…" value={query} onKeyDown={keys} onChange={e=>{setQ(e.target.value);select(0)}} aria-label="Search terms"/>
    <button type="button" aria-label="Close search" onClick={()=>setOpen(false)}><X size={18}/></button>
   </div>
   <div className="rb-hit-status" aria-live="polite">{q?(failed?'Search index unavailable':!engine?'Loading search…':hits.length?'Results':'No results. Try a skill or a decision ID.'):'Popular pages'}</div>
   <div ref={list} className="rb-hit-list">{hits.map((r,i)=><Link key={r.path} onClick={()=>setOpen(false)} className={i===selected?'is-active':''} to={r.path}>
    <span><strong>{r.label}</strong>{r.title!==r.label&&<small>{r.title}</small>}{r.body&&<p>{excerpt(r.body,q)}</p>}</span>
    {i===selected?<CornerDownLeft size={16}/>:<ArrowRight size={16}/>}</Link>)}</div>
   <div className="rb-search-foot">↑ ↓ &nbsp; Navigate &nbsp; &nbsp; Enter &nbsp; Open &nbsp; &nbsp; Esc &nbsp; Close</div></div>
  </dialog>,document.body)}
 </>
}
