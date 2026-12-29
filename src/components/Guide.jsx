import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {Sprout,Castle,Coins,Factory,Map,GitFork,ArrowUpRight,ArrowRight,Backpack,Hammer,SlidersHorizontal,Pickaxe,ChartNoAxesCombined,Scale,Shapes,NotebookTabs,Download,LandPlot} from 'lucide-react';

const paths = [
  ['Skills & professions','Plan a trade, follow a production chain or retrain for a different craft.',GitFork,'skills'],
  ['Gathering & farming','Compare deposits and catches, choose crops and care for livestock.',Sprout,'resources'],
  ['Village life','See how residents fund projects, admit citizens and open new routes.',Castle,'infrastructure'],
  ['Economy & trade','Follow a resource from its first sale to the price of a finished item.',Coins,'prices'],
  ['Land & property','Explore plot sizes, the cost of ownership and the rules for moving.',Map,'plots'],
  ['Mastery & machinery','Compare three grades of equipment for each of 25 professions.',Factory,'catalog'],
];
const tools=[
  ['Skill & recipe planner','Allocate points and test individual blueprints, builder qualifications and operating skills.',SlidersHorizontal,'skill-planner'],
  ['Skill tree','Explore 32 skills and four Masteries. Trace dependencies and compare production paths with a limited number of skill slots.',GitFork,'skill-tree'],
  ['Harvest explorer','Follow resources and harvests from their sources to the products that use them.',Sprout,'harvest-explorer'],
  ['Manufacturing explorer','Trace ingredients and compare the skills needed to make or buy each part.',Factory,'manufacturing-explorer'],
  ['Production audit','Review the current 614 working entries, exact recipes and pending decisions.',NotebookTabs,'production-audit'],
  ['Extraction success','See how experience changes the chance of coming away empty-handed.',Pickaxe,'extraction'],
  ['Resource odds','Compare the mix of resources a successful attempt can yield.',Shapes,'resource-odds'],
  ['Earnings calculator','Compare municipal earnings, input costs and time spent working.',ChartNoAxesCombined,'earnings'],
  ['Apparent Quality','Compare Standard batches, Artisan scores and automated results for different ingredients.',Scale,'quality'],
  ['Ordinary tools','Compare 124 upgrades, inspect each recipe and see when a new tool pays for itself.',Hammer,'ordinary-tools'],
  ['Inventory pouch','Arrange a stoneworker’s pouch and change the order of spare tools.',Backpack,'inventory'],
  ['Land survey','Advance the village through six projects and watch new plots open.',LandPlot,'land-survey'],
];
export function Hero(){
  const art=useBaseUrl('/img/rimebridge.png');
  return <section className="home-hero">
    <img src={art} alt="A stone bridge crosses a mountain river beside the lights of a village and its windmill." width="2172" height="724" fetchPriority="high" />
    <div className="home-width hero-inner">
      <div className="eyebrow"><span/>Game design documentation</div>
      <h1>Rimebridge</h1>
      <p>A cooperative Roblox sandbox where players master trades, build a village and open routes to the wider world.</p>
      <div className="hero-actions"><Link className="rb-button primary" to="/docs/">Explore the guide <ArrowRight size={18}/></Link>
        <Link className="rb-button ghost" to="/tools/"><SlidersHorizontal size={17}/>Interactive tools</Link></div>
    </div>
  </section>;
}
function Tiles({data}){
 return <div className="rb-tiles">{data.map(([label,text,Icon,path])=>
  <Link key={path} className={'rb-tile tile-'+path} to={'/docs/'+path+'/'+(data===tools?'#interactive':'')}>
    <div><span className="rb-tile-icon"><Icon size={22} strokeWidth={1.75}/></span><ArrowUpRight className="tile-arrow" size={18} strokeWidth={1.65}/></div>
    <h3>{label}</h3><p>{text}</p>
  </Link>)}</div>
}
export function Pathways(){return <Tiles data={paths}/>}
export function Tools({full=false}){
 if(full)return <Tiles data={tools}/>;
 return <div className="rb-tool-links">{tools.map(([label,,Icon,path])=><Link key={path} to={'/docs/'+path+'/#interactive'}><Icon size={17}/>{label}<ArrowRight size={15}/></Link>)}</div>;
}
export function CatalogDownload(){
 return <a className="rb-download" href={useBaseUrl('/Rimebridge-Machine-Catalog.pdf')} download><NotebookTabs size={22}/> <span>Download the machinery catalog <small>PDF · 31 pages · 75 builds</small></span><Download size={18}/></a>;
}
export function ToolDownloads(){
 return <a className="rb-download" href={useBaseUrl('/Rimebridge-Tools.pdf')} download><NotebookTabs size={22}/> <span>Download Tools of the trades <small>PDF · 27 pages · 124 upgrades</small></span><Download size={18}/></a>;
}
