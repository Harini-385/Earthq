"use client";

import dynamic from 'next/dynamic';
const AlertDashboard = dynamic(() => import('@/components/AlertDashboard'), { ssr: false });
const SurvivorTrackingPanel = dynamic(() => import('@/components/SurvivorTrackingPanel'), { ssr: false });
const ResourcePanel = dynamic(() => import('@/components/ResourcePanel'), { ssr: false });
const NetworkPanel = dynamic(() => import('@/components/NetworkPanel'), { ssr: false });
const ControlPanel = dynamic(() => import('@/components/ControlPanel'), { ssr: false });

const Map3D = dynamic(() => import('@/components/Map3D'), { 
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center text-white/50">
      Initializing 3D Simulation...
    </div>
  )
});

export default function Home() {
  return (
    <main className="flex-1 relative w-full h-screen overflow-hidden">
      {/* 3D Map Layer */}
      <div className="absolute inset-0 pointer-events-auto">
        <Map3D />
      </div>
      
      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between z-10 w-full h-full">
        {/* Top Header */}
        <header className="flex justify-between items-start pointer-events-auto">
          <div className="glass-panel px-6 py-4 flex flex-col gap-1 w-64">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
              RescueNet 
              <span className="text-red-500">AI</span>
            </h1>
            <p className="text-xs text-neutral-400 font-medium tracking-wider uppercase">Simulation Center</p>
          </div>
        </header>

        {/* Main Interface Columns */}
        <div className="flex-1 flex justify-between items-start mt-4 mb-4 overflow-hidden pointer-events-none">
          {/* Left Column */}
          <div className="flex flex-col gap-4 h-full pointer-events-none">
            <AlertDashboard />
          </div>
          
          {/* Right Column */}
          <div className="flex flex-col gap-4 h-full w-80 pointer-events-none">
            <div className="flex-1 h-0 pointer-events-auto">
              <SurvivorTrackingPanel />
            </div>
            <div className="shrink-0 pointer-events-auto max-h-[40vh]">
              <NetworkPanel />
            </div>
          </div>
        </div>
        
        {/* Middle/Bottom Floating Panels */}
        <div className="absolute left-[340px] top-[90px] pointer-events-auto">
          <ResourcePanel />
        </div>

        {/* Bottom Bar */}
        <div className="w-full flex justify-center pointer-events-auto">
          <ControlPanel />
        </div>
      </div>
    </main>
  );
}
