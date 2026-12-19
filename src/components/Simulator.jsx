import React,{useEffect,useRef,useState} from 'react';
import {useColorMode} from '@docusaurus/theme-common';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {Maximize2,Minimize2} from 'lucide-react';

export default function Simulator({name,title}){
  const ref=useRef(null);
  const [height,setHeight]=useState(430);
  const [wide,setWide]=useState(false);
  const {colorMode}=useColorMode();
  const url=useBaseUrl('/tools/'+name+'.html');
  const sendTheme=()=>ref.current?.contentWindow?.postMessage({mode:colorMode||'dark'},window.location.origin);
  useEffect(()=>{
    const receive=ev=>{
      if(ev.origin===location.origin&&ev.source===ref.current?.contentWindow&&Number.isFinite(ev.data?.rbHeight)){
        setHeight(Math.max(120,Math.min(15000,ev.data.rbHeight)));
      }
    };
    window.addEventListener('message',receive);
    sendTheme();
    return ()=>window.removeEventListener('message',receive);
  },[colorMode]);
  useEffect(()=>{
    if(!wide)return;
    const onKey=e=>{if(e.key==='Escape')setWide(false)};
    const inside=ref.current?.contentWindow;
    inside?.addEventListener('keydown',onKey);
    const original=document.body.style.overflow;
    document.body.style.overflow='hidden';
    window.addEventListener('keydown',onKey);
    return ()=>{inside?.removeEventListener('keydown',onKey);document.body.style.overflow=original;window.removeEventListener('keydown',onKey)};
  },[wide]);
  return <section className={'rb-simulator'+(wide?' rb-wide':'')} aria-label={title}>
    <div className="simbar"><span>{title}</span><button type="button" onClick={()=>setWide(!wide)} aria-expanded={wide}>
      {wide?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {wide?'Close':'Expand'}</button></div>
    <iframe ref={ref} title={title} src={url} onLoad={sendTheme} style={{height:height+'px'}} />
  </section>
}