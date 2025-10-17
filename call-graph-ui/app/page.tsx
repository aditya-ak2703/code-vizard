"use client"
import dynamic from 'next/dynamic';
const Graph = dynamic(() => import('../components/graph'), { ssr: false });

export default function Home() {
  return (
    <div style={{height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column'}}>
      <div style={{height: '30px', width: '100vw'}}>Call Graph</div>
      <div style={{flexGrow: 1, width: '100vw'}}>
        <Graph/>
      </div>
    </div>
  );
}
