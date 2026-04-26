'use client';

import { useStore, NetworkNode } from '@/store';
import { Wifi, WifiOff, ActivitySquare, ServerCrash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NodeItem = ({ node }: { node: NetworkNode }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-3 rounded-lg border ${node.isActive ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${node.isActive ? 'text-emerald-400 bg-emerald-400/20 shadow-[0_0_15px_rgba(52,211,153,0.3)]' : 'text-red-400 bg-red-400/20'}`}>
            {node.isActive ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4 animate-pulse" />}
          </div>
          <div>
            <h4 className="text-sm font-bold text-white tracking-wide">Node {node.id}</h4>
            <p className="text-[10px] text-neutral-400 font-mono">
              {node.isActive ? 'ONLINE' : 'OFFLINE'}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <span className={`text-xs font-bold ${node.isActive ? 'text-emerald-400' : 'text-red-500'}`}>
            {node.signalStrength}%
          </span>
          <div className="flex gap-0.5 mt-1">
            {[1, 2, 3, 4].map((bar) => (
              <div 
                key={bar}
                className={`w-1 h-3 rounded-full ${
                  !node.isActive ? 'bg-red-500/30' : 
                  (node.signalStrength >= bar * 25) ? 'bg-emerald-500' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function NetworkPanel() {
  const nodes = useStore((state) => state.networkNodes);
  
  const activeNodes = nodes.filter(n => n.isActive).length;
  const offlineNodes = nodes.length - activeNodes;
  const avgSignal = Math.round(
    nodes.filter(n => n.isActive).reduce((acc, curr) => acc + curr.signalStrength, 0) / (activeNodes || 1)
  );

  return (
    <div className="glass-panel w-80 flex flex-col pointer-events-auto">
      <div className="p-4 border-b border-white/10 bg-black/40">
        <h2 className="text-lg font-semibold text-white flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ActivitySquare className="w-4 h-4 text-indigo-400" />
            Mesh Network
          </span>
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {activeNodes}
            </span>
            <span className="flex items-center gap-1 text-red-500">
              <ServerCrash className="w-3 h-3" />
              {offlineNodes}
            </span>
          </div>
        </h2>
        
        <div className="mt-3 bg-black/50 p-3 rounded border border-white/5 flex justify-between items-center">
          <div>
            <div className="text-[10px] text-neutral-400 uppercase tracking-wider">Avg Signal Quality</div>
            <div className="text-sm font-bold text-indigo-400">{avgSignal}% - STABLE</div>
          </div>
          <div className="h-8 w-16 relative flex items-end gap-1 opacity-80">
            {[40, 70, 50, 90, 85, 95].map((h, i) => (
              <motion.div 
                key={i}
                initial={{ height: '10%' }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: i * 0.2 }}
                className="w-2 bg-indigo-500 rounded-t-sm"
              />
            ))}
          </div>
        </div>
      </div>
      
      <div className="p-4 flex flex-col gap-2 max-h-[300px] overflow-y-auto">
        <AnimatePresence>
          {nodes.map((node) => (
            <NodeItem key={node.id} node={node} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
