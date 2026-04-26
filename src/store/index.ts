import { create } from 'zustand';

export type AlertPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type SurvivorStatus = 'trapped' | 'injured' | 'safe';
export type ResourceType = 'medical' | 'food' | 'rescue';

export interface Alert {
  id: string;
  userId: string;
  message: string;
  location: [number, number]; // x, z coordinates in 3D space
  status: SurvivorStatus;
  priority: AlertPriority;
  timestamp: string;
}

export interface Survivor {
  id: string;
  name: string;
  status: SurvivorStatus;
  lastSeen: string;
  location: [number, number];
}

export interface Resource {
  id: string;
  type: ResourceType;
  name: string;
  capacity: number;
  available: number;
  location: [number, number];
}

export interface NetworkNode {
  id: string;
  isActive: boolean;
  signalStrength: number; // 0 to 100
  location: [number, number];
  connections: string[]; // IDs of connected nodes
}

export interface DangerZone {
  id: string;
  location: [number, number];
  radius: number;
  intensity: number; // 0 to 1
  type: 'fire' | 'flood' | 'collapse';
}

interface SimulationState {
  isDisasterMode: boolean;
  timeElapsed: number; // For timeline slider mapping
  alerts: Alert[];
  survivors: Survivor[];
  resources: Resource[];
  networkNodes: NetworkNode[];
  dangerZones: DangerZone[];
  
  // Actions
  toggleDisasterMode: () => void;
  setTimeElapsed: (time: number) => void;
  triggerNewAlert: () => void;
  simulateNodeFailure: () => void;
  expandDangerZones: () => void;
  resolveAlert: (id: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

// Mock initial data
const initialSurvivors: Survivor[] = [
  { id: 'S1', name: 'John Doe', status: 'trapped', lastSeen: '10 mins ago', location: [-5, 5] },
  { id: 'S2', name: 'Jane Smith', status: 'injured', lastSeen: '2 mins ago', location: [3, 2] },
  { id: 'S3', name: 'Alex Johnson', status: 'safe', lastSeen: 'Just now', location: [7, -4] },
];

const initialAlerts: Alert[] = [
  {
    id: generateId(),
    userId: 'S1',
    message: 'Trapped under rubble, need immediate assistance!',
    location: [-5, 5],
    status: 'trapped',
    priority: 'HIGH',
    timestamp: new Date().toISOString(),
  },
  {
    id: generateId(),
    userId: 'S2',
    message: 'Medical help needed, broken leg.',
    location: [3, 2],
    status: 'injured',
    priority: 'MEDIUM',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
  }
];

const initialResources: Resource[] = [
  { id: 'R1', type: 'medical', name: 'Sector 1 Med Camp', capacity: 50, available: 12, location: [8, -5] },
  { id: 'R2', type: 'food', name: 'Central Food Station', capacity: 200, available: 85, location: [6, -6] },
  { id: 'R3', type: 'rescue', name: 'Alpha Squad', capacity: 10, available: 4, location: [0, 0] },
];

const initialNodes: NetworkNode[] = [
  { id: 'N1', isActive: true, signalStrength: 90, location: [-6, 6], connections: ['N2', 'N3'] },
  { id: 'N2', isActive: true, signalStrength: 75, location: [0, 5], connections: ['N1', 'N4'] },
  { id: 'N3', isActive: true, signalStrength: 85, location: [-5, 0], connections: ['N1', 'N5'] },
  { id: 'N4', isActive: false, signalStrength: 0, location: [4, 4], connections: ['N2', 'N6'] },
  { id: 'N5', isActive: true, signalStrength: 60, location: [-2, -3], connections: ['N3', 'N7'] },
  { id: 'N6', isActive: true, signalStrength: 95, location: [6, 2], connections: ['N4', 'N8'] },
  { id: 'N7', isActive: true, signalStrength: 40, location: [2, -5], connections: ['N5', 'N8'] },
  { id: 'N8', isActive: true, signalStrength: 88, location: [7, -3], connections: ['N6', 'N7'] },
];

const initialZones: DangerZone[] = [
  { id: 'Z1', location: [-4, 4], radius: 3, intensity: 0.8, type: 'collapse' },
  { id: 'Z2', location: [2, 3], radius: 2.5, intensity: 0.6, type: 'fire' },
];

export const useStore = create<SimulationState>((set) => ({
  isDisasterMode: true,
  timeElapsed: 0,
  alerts: initialAlerts,
  survivors: initialSurvivors,
  resources: initialResources,
  networkNodes: initialNodes,
  dangerZones: initialZones,

  toggleDisasterMode: () => set((state) => ({ isDisasterMode: !state.isDisasterMode })),
  
  setTimeElapsed: (time) => set({ timeElapsed: time }),
  
  triggerNewAlert: () => set((state) => {
    const newAlert: Alert = {
      id: generateId(),
      userId: `U${Math.floor(Math.random() * 1000)}`,
      message: 'Emergency SOS Signal detected',
      location: [Math.random() * 16 - 8, Math.random() * 16 - 8],
      status: 'trapped',
      priority: 'HIGH',
      timestamp: new Date().toISOString(),
    };
    return { 
      alerts: [newAlert, ...state.alerts],
      survivors: [...state.survivors, {
        id: newAlert.userId,
        name: `Unknown Survivor ${newAlert.userId}`,
        status: newAlert.status,
        lastSeen: 'Just now',
        location: newAlert.location
      }]
    };
  }),
  
  simulateNodeFailure: () => set((state) => {
    const activeNodes = state.networkNodes.filter((n) => n.isActive);
    if (activeNodes.length === 0) return state;
    
    const nodeToFail = activeNodes[Math.floor(Math.random() * activeNodes.length)];
    return {
      networkNodes: state.networkNodes.map((n) => 
        n.id === nodeToFail.id ? { ...n, isActive: false, signalStrength: 0 } : n
      )
    };
  }),
  
  expandDangerZones: () => set((state) => ({
    dangerZones: state.dangerZones.map((z) => ({
      ...z,
      radius: z.radius * 1.2,
      intensity: Math.min(1, z.intensity * 1.1)
    }))
  })),

  resolveAlert: (id) => set((state) => ({
    alerts: state.alerts.filter((a) => a.id !== id)
  }))
}));
