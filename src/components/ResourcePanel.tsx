'use client';

import { useStore, Resource } from '@/store';
import { Package, ShieldPlus, Utensils, Construction } from 'lucide-react';
import { motion } from 'framer-motion';

const ResourceItem = ({ resource }: { resource: Resource }) => {
  const percentage = (resource.available / resource.capacity) * 100;
  
  const statusColors = {
    medical: 'text-red-400 bg-red-400/20 shadow-[0_0_10px_rgba(248,113,113,0.5)] border-red-400/50',
    food: 'text-orange-400 bg-orange-400/20 shadow-[0_0_10px_rgba(251,146,60,0.5)] border-orange-400/50',
    rescue: 'text-blue-400 bg-blue-400/20 shadow-[0_0_10px_rgba(96,165,250,0.5)] border-blue-400/50'
  };

  const icons = {
    medical: <ShieldPlus className="w-5 h-5 text-red-400" />,
    food: <Utensils className="w-5 h-5 text-orange-400" />,
    rescue: <Construction className="w-5 h-5 text-blue-400" />
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-3 hover:bg-white/10 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg border ${statusColors[resource.type]}`}>
            {icons[resource.type]}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{resource.name}</h4>
            <p className="text-xs text-neutral-400 capitalize">{resource.type} Unit</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-lg font-bold text-white">{resource.available}</div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wide">Available</div>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="w-full bg-black/50 h-2 rounded-full overflow-hidden border border-white/5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full rounded-full ${
            percentage > 50 ? 'bg-emerald-500' : percentage > 20 ? 'bg-yellow-500' : 'bg-red-500'
          }`}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-neutral-500">
        <span>0</span>
        <span>{resource.capacity} Max</span>
      </div>
    </div>
  );
};

export default function ResourcePanel() {
  const resources = useStore((state) => state.resources);

  return (
    <div className="glass-panel w-80 flex flex-col pointer-events-auto">
      <div className="p-4 border-b border-white/10 bg-black/40">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Package className="w-4 h-4 text-emerald-400" />
          Resource Management
        </h2>
      </div>
      
      <div className="p-4 flex flex-col gap-3 max-h-[400px] overflow-y-auto">
        {resources.map((resource) => (
          <ResourceItem key={resource.id} resource={resource} />
        ))}
      </div>
    </div>
  );
}
