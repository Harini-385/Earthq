'use client';

import { useStore } from '@/store';
import { Power, Flame, AlertCircle, WifiOff, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ControlPanel() {
  const { 
    isDisasterMode, 
    toggleDisasterMode, 
    triggerNewAlert,
    simulateNodeFailure,
    expandDangerZones,
    timeElapsed,
    setTimeElapsed
  } = useStore();

  return (
    <div className="glass-panel w-full max-w-2xl px-6 py-4 pointer-events-auto flex items-center justify-between mx-auto">
      
      {/* Simulation Controls */}
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleDisasterMode}
          className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
            isDisasterMode 
              ? 'bg-red-500/20 border-red-500/50 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
              : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Power className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            {isDisasterMode ? 'ACTIVE' : 'STANDBY'}
          </span>
        </button>

        <div className="h-12 w-px bg-white/10 mx-2" />

        <div className="flex gap-2">
          <button 
            onClick={triggerNewAlert}
            disabled={!isDisasterMode}
            className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm text-white group transition-colors"
          >
            <AlertCircle className="w-4 h-4 text-orange-400 group-hover:scale-110 transition-transform" />
            Trigger SOS
          </button>
          
          <button 
            onClick={simulateNodeFailure}
            disabled={!isDisasterMode}
            className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm text-white group transition-colors"
          >
            <WifiOff className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
            Drop Node
          </button>
          
          <button 
            onClick={expandDangerZones}
            disabled={!isDisasterMode}
            className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm text-white group transition-colors"
          >
            <Flame className="w-4 h-4 text-yellow-500 group-hover:scale-110 transition-transform" />
            Spread Fire
          </button>
        </div>
      </div>

      {/* Timeline Slider */}
      <div className="flex-1 max-w-xs ml-8">
        <div className="flex justify-between items-end mb-2">
          <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            Simulation Timeline
          </label>
          <span className="text-xs font-mono text-blue-400">{timeElapsed}H</span>
        </div>
        
        <div className="relative w-full h-8 flex items-center">
          <input 
            type="range"
            min="0"
            max="72"
            value={timeElapsed}
            onChange={(e) => setTimeElapsed(parseInt(e.target.value))}
            className="w-full absolute z-10 opacity-0 cursor-pointer h-full"
          />
          
          {/* Custom Track */}
          <div className="w-full h-1.5 bg-black/60 rounded-full border border-white/10 overflow-hidden absolute">
            <motion.div 
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
              style={{ width: `${(timeElapsed / 72) * 100}%` }}
              layoutId="timeline-progress"
            />
          </div>
          
          {/* Custom Thumb */}
          <motion.div 
            className="w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] absolute z-0 pointer-events-none"
            style={{ left: `calc(${(timeElapsed / 72) * 100}% - 8px)` }}
          />
        </div>
        
        <div className="flex justify-between text-[10px] text-neutral-500 mt-1 font-mono">
          <span>T+0</span>
          <span>T+24</span>
          <span>T+48</span>
          <span>T+72</span>
        </div>
      </div>
      
    </div>
  );
}
