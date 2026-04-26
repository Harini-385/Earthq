'use client';

import { useStore, Alert as AlertType } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, MapPin, CheckCircle2, Clock } from 'lucide-react';

const AlertItem = ({ alert }: { alert: AlertType }) => {
  const resolveAlert = useStore((state) => state.resolveAlert);

  const colors = {
    HIGH: 'bg-red-500/20 border-red-500/50 text-red-500',
    MEDIUM: 'bg-orange-500/20 border-orange-500/50 text-orange-500',
    LOW: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500',
  };

  const icons = {
    HIGH: <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />,
    MEDIUM: <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0" />,
    LOW: <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0" />,
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className={`relative overflow-hidden rounded-lg border p-3 flex flex-col gap-2 ${colors[alert.priority]}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 font-medium">
          {icons[alert.priority]}
          <span className="text-white">SOS: {alert.userId}</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-black/40 text-white/90">
          {alert.priority}
        </span>
      </div>
      
      <p className="text-sm text-neutral-300">{alert.message}</p>
      
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-xs">
        <div className="flex items-center gap-3 text-neutral-400">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            [{alert.location[0].toFixed(1)}, {alert.location[1].toFixed(1)}]
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {new Date(alert.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </span>
        </div>
        
        <button 
          onClick={() => resolveAlert(alert.id)}
          className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-400/10 hover:bg-emerald-400/20 px-2 py-1 rounded"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Resolve
        </button>
      </div>
      
      {/* Background glow effect based on priority */}
      <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full blur-2xl opacity-20 pointer-events-none ${colors[alert.priority].split(' ')[0]}`} />
    </motion.div>
  );
};

export default function AlertDashboard() {
  const alerts = useStore((state) => state.alerts);

  return (
    <div className="glass-panel w-80 h-full max-h-[calc(100vh-120px)] flex flex-col pointer-events-auto overflow-hidden">
      <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between sticky top-0 z-10">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          Active Alerts
        </h2>
        <span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded text-xs font-bold border border-red-500/30">
          {alerts.length} Pending
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {alerts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="h-32 flex flex-col items-center justify-center text-neutral-500 gap-2"
            >
              <CheckCircle2 className="w-8 h-8 opacity-50" />
              <p className="text-sm">No active alerts</p>
            </motion.div>
          ) : (
            alerts.map((alert) => (
              <AlertItem key={alert.id} alert={alert} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
