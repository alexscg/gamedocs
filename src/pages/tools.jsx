import React from 'react';
import Layout from '@theme/Layout';
import {Tools} from '../components/Guide';
export default function ToolsPage(){
 return <Layout title="Interactive tools" description="Test skill allocations, resource odds, earnings and village growth.">
 <main className="home-width home-section rb-tools-index">
  <h1>Interactive tools</h1>
  <p>Try a different skill mix, compare two professions or see how a village grows. Every tool opens alongside its rules.</p>
  <Tools full/>
 </main></Layout>
}
