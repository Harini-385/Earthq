'use client';

import { useStore, Survivor } from '@/store';
import { Users, Activity, HeartPulse, LocateFixed } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SurvivorItem = ({ survivor }: { survivor: Survivor }) => {
  const statusColors = {
    safe: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    injured: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    trapped: 'text-red-400 bg-red-400/10 border-red-400/20'
  };

  const statusIcons = {
    safe: <HeartPulse className="w-4 h-4 text-emerald-400" />,
    injured: <Activity className="w-4 h-4 text-orange-400" />,
    trapped: <HeartPulse className="w-4 h-4 text-red-500 animate-pulse" />
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition-colors group cursor-crosshair"
      onClick={() => {
        // In a real app, this would fly the camera to the survivor on the map
        console.log(`Focus on survivor ${survivor.id} at ${survivor.location}`);
      }}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-full border ${statusColors[survivor.status]}`}>
          {statusIcons[survivor.status]}
        </div>
        <div>
          <h4 className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors flex items-center gap-2">
            {survivor.name}
            <LocateFixed className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h4>
          <p className="text-xs text-neutral-400">ID: {survivor.id} • {survivor.lastSeen}</p>
        </div>
      </div>
      
      <div className={`text-xs px-2 py-1 rounded capitalize border ${statusColors[survivor.status]}`}>
        {survivor.status}
      </div>
    </motion.div>
  );
};

export default function SurvivorTrackingPanel() {
  const survivors = useStore((state) => state.survivors);
  
  const stats = {
    total: survivors.length,
    safe: survivors.filter(s => s.status === 'safe').length,
    injured: survivors.filter(s => s.status === 'injured').length,
    trapped: survivors.filter(s => s.status === 'trapped').length,
  };

  return (
    <div className="glass-panel w-80 h-full max-h-[calc(100vh-120px)] flex flex-col pointer-events-auto">
      <div className="p-4 border-b border-white/10 bg-black/20">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-blue-400" />
          Survivor Tracking
        </h2>
        
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-white/5 rounded p-2">
            <div className="text-lg font-bold text-white">{stats.total}</div>
            <div className="text-[10px] text-neutral-400 uppercase tracking-wider">Total</div>
          </div>
          <div className="bg-red-500/10 rounded p-2 border border-red-500/20">
            <div className="text-lg font-bold text-red-500">{stats.trapped}</div>
            <div className="text-[10px] text-red-400/80 uppercase tracking-wider">Trap</div>
          </div>
          <div className="bg-orange-500/10 rounded p-2 border border-orange-500/20">
            <div className="text-lg font-bold text-orange-500">{stats.injured}</div>
            <div className="text-[10px] text-orange-400/80 uppercase tracking-wider">Inj</div>
          </div>
          <div className="bg-emerald-500/10 rounded p-2 border border-emerald-500/20">
            <div className="text-lg font-bold text-emerald-500">{stats.safe}</div>
            <div className="text-[10px] text-emerald-400/80 uppercase tracking-wider">Safe</div>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 sidebar-scroll">
        <AnimatePresence>
          {survivors.map((survivor) => (
            <SurvivorItem key={survivor.id} survivor={survivor} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
