import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {ArrowRight, BookOpen, ListChecks} from 'lucide-react';
import {Hero,Pathways,PageFooter} from '../components/Guide';

export default function Home(){
 return <Layout title="Game design guide" description="Explore Rimebridge, a cooperative Roblox sandbox. Follow its village systems, skills, recipes and economy." noFooter>
 <main className="rb-home">
  <Hero/>
  <section className="home-width home-section">
   <div className="rb-header"><h2>Explore the systems</h2><Link to="/docs/">All documentation <ArrowRight size={16}/></Link></div>
   <Pathways/>
   <div className="home-more">
     <Link to="/docs/session/"><BookOpen size={20}/><span>Walk through a play session</span><ArrowRight size={17}/></Link>
     <Link to="/docs/tests/"><ListChecks size={20}/><span>Review the playtest checklist</span><ArrowRight size={17}/></Link>
   </div>
  </section>
 </main>
 <PageFooter/>
 </Layout>
}