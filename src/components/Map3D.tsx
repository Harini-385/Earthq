'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Html } from '@react-three/drei';
import { useStore } from '@/store';
import { useRef, useMemo, useLayoutEffect, useCallback, useEffect } from 'react';
import * as THREE from 'three';

// Seeded random for deterministic building placement
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// --- City Buildings ---

type BuildingType = 'glass' | 'concrete' | 'residential';

interface BuildingData {
  position: [number, number, number];
  scale: [number, number, number];
  color: THREE.Color;
  windowColor: THREE.Color;
  buildingType: BuildingType;
}

// Glass facade colors (white tones)
const GLASS_COLORS = [
  '#ffffff', '#f8f8f8', '#f0f0f5', '#fafafa',
  '#f5f5f5', '#efefef', '#f2f2f8', '#fcfcfc',
  '#f8f8ff', '#f0f0f8', '#f5f5ff', '#fafbff',
];

// Concrete / stone building colors (white tones)
const CONCRETE_COLORS = [
  '#ffffff', '#f5f5f5', '#ebebeb', '#f0f0f0',
  '#e8e8e8', '#f2f2f2', '#ededed', '#f8f8f8',
  '#eaeaea', '#f0f0f0', '#e9e9e9', '#f3f3f3',
];

// Residential building colors (white tones)
const RESIDENTIAL_COLORS = [
  '#ffffff', '#f7f7f7', '#f0f0f0', '#fafafa',
  '#f3f3f3', '#eeeeee', '#f5f5f5', '#f9f9f9',
  '#f1f1f1', '#f6f6f6', '#f4f4f4', '#fbfbfb',
];

// Window glow colors (warm interior light)
const WINDOW_WARM = [
  '#ffd699', '#ffe4b5', '#ffcc80', '#ffc266',
  '#ffe0a0', '#ffd480', '#ffdb99', '#ffe8c0',
];

const WINDOW_COOL = [
  '#a0d2ff', '#80c0ff', '#b0d8ff', '#e0e8ff',
  '#c0d8ff', '#90c8ff', '#d0e0ff', '#b8d4ff',
];

function generateBuildings(seed: number): BuildingData[] {
  const rng = seededRandom(seed);
  const buildings: BuildingData[] = [];

  const blockSize = 3;
  const roadWidth = 1.4;
  const cellSize = 1.2;
  const gridRange = 3;

  for (let bx = -gridRange; bx <= gridRange; bx++) {
    for (let bz = -gridRange; bz <= gridRange; bz++) {
      const blockCenterX = bx * (blockSize * cellSize + roadWidth);
      const blockCenterZ = bz * (blockSize * cellSize + roadWidth);

      // Sparse buildings near center (disaster zone)
      if (Math.abs(bx) <= 1 && Math.abs(bz) <= 1) {
        if (rng() > 0.25) continue;
      }

      for (let lx = 0; lx < blockSize; lx++) {
        for (let lz = 0; lz < blockSize; lz++) {
          if (rng() < 0.12) continue; // empty lots

          const x = blockCenterX + (lx - blockSize / 2 + 0.5) * cellSize;
          const z = blockCenterZ + (lz - blockSize / 2 + 0.5) * cellSize;

          // Determine building type based on height and randomness
          const typeRoll = rng();
          const isSkyscraper = rng() < 0.14;
          const isMedium = rng() < 0.4;

          let height: number;
          let buildingType: BuildingType;
          let colorPalette: string[];
          let windowPalette: string[];

          if (isSkyscraper) {
            height = 3.5 + rng() * 5;
            buildingType = 'glass';
            colorPalette = GLASS_COLORS;
            windowPalette = WINDOW_COOL;
          } else if (typeRoll < 0.4) {
            height = isMedium ? 1.8 + rng() * 2.5 : 1.0 + rng() * 1.5;
            buildingType = 'concrete';
            colorPalette = CONCRETE_COLORS;
            windowPalette = WINDOW_WARM;
          } else {
            height = 0.6 + rng() * 1.8;
            buildingType = 'residential';
            colorPalette = RESIDENTIAL_COLORS;
            windowPalette = WINDOW_WARM;
          }

          // Glass buildings are narrower and taller, concrete wider
          const widthX = buildingType === 'glass'
            ? 0.35 + rng() * 0.35
            : 0.5 + rng() * 0.5;
          const widthZ = buildingType === 'glass'
            ? 0.35 + rng() * 0.35
            : 0.5 + rng() * 0.5;

          const colorIdx = Math.floor(rng() * colorPalette.length);
          const windowIdx = Math.floor(rng() * windowPalette.length);

          buildings.push({
            position: [x, height / 2, z],
            scale: [widthX, height, widthZ],
            color: new THREE.Color(colorPalette[colorIdx]),
            windowColor: new THREE.Color(windowPalette[windowIdx]),
            buildingType,
          });
        }
      }
    }
  }

  return buildings;
}

// Shared building data hook
function useBuildingData() {
  return useMemo(() => {
    const all = generateBuildings(42);
    return {
      glass: all.filter(b => b.buildingType === 'glass'),
      concrete: all.filter(b => b.buildingType === 'concrete'),
      residential: all.filter(b => b.buildingType === 'residential'),
      all,
    };
  }, []);
}

// Generic instanced building renderer
const BuildingInstances = ({
  buildings,
  roughness,
  metalness,
  emissiveColor,
  emissiveIntensity,
  isDisasterMode,
  envMapIntensity = 1,
}: {
  buildings: BuildingData[];
  roughness: number;
  metalness: number;
  emissiveColor: string;
  emissiveIntensity: number;
  isDisasterMode: boolean;
  envMapIntensity?: number;
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const colors = useMemo(() => {
    const arr = new Float32Array(buildings.length * 3);
    buildings.forEach((b, i) => {
      const c = b.color.clone();
      if (isDisasterMode) c.multiplyScalar(0.5);
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    });
    return arr;
  }, [buildings, isDisasterMode]);

  useEffect(() => {
    if (!meshRef.current) return;
    buildings.forEach((b, i) => {
      dummy.position.set(...b.position);
      dummy.scale.set(...b.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [buildings, dummy]);

  useEffect(() => {
    if (!meshRef.current) return;
    meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
  }, [colors]);

  if (buildings.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, buildings.length]}
      castShadow={false}
      receiveShadow={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        roughness={roughness}
        metalness={metalness}
        emissive={isDisasterMode ? '#441111' : emissiveColor}
        emissiveIntensity={emissiveIntensity}
        envMapIntensity={envMapIntensity}
      />
    </instancedMesh>
  );
};

// Window glow overlay for buildings above a height threshold
const WindowGlow = ({ buildings, isDisasterMode }: { buildings: BuildingData[]; isDisasterMode: boolean }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const tallBuildings = useMemo(
    () => buildings.filter(b => b.scale[1] > 1.2),
    [buildings]
  );

  useEffect(() => {
    if (!meshRef.current) return;
    tallBuildings.forEach((b, i) => {
      dummy.position.set(b.position[0], b.position[1], b.position[2]);
      // Slightly larger to wrap the building faces
      dummy.scale.set(b.scale[0] * 1.008, b.scale[1] * 1.008, b.scale[2] * 1.008);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [tallBuildings, dummy]);

  useEffect(() => {
    if (!meshRef.current) return;
    const colors = new Float32Array(tallBuildings.length * 3);
    tallBuildings.forEach((b, i) => {
      const c = isDisasterMode
        ? new THREE.Color('#ff6633').multiplyScalar(0.3)
        : b.windowColor.clone().multiplyScalar(0.6);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    });
    meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
  }, [tallBuildings, isDisasterMode]);

  if (tallBuildings.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, tallBuildings.length]}
      castShadow={false}
      receiveShadow={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        roughness={0.3}
        metalness={0.1}
        emissive={isDisasterMode ? '#ff4422' : '#ffd699'}
        emissiveIntensity={isDisasterMode ? 0.4 : 0.25}
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </instancedMesh>
  );
};

// Composed city component
const City = ({ isDisasterMode }: { isDisasterMode: boolean }) => {
  const data = useBuildingData();

  return (
    <group>
      {/* Glass skyscrapers — reflective, sleek */}
      <BuildingInstances
        buildings={data.glass}
        roughness={0.08}
        metalness={0.92}
        emissiveColor="#0a1628"
        emissiveIntensity={0.2}
        isDisasterMode={isDisasterMode}
        envMapIntensity={2}
      />
      {/* Concrete / commercial — matte, rough */}
      <BuildingInstances
        buildings={data.concrete}
        roughness={0.92}
        metalness={0.05}
        emissiveColor="#0f0f0f"
        emissiveIntensity={0.08}
        isDisasterMode={isDisasterMode}
      />
      {/* Residential — warm, slightly rough */}
      <BuildingInstances
        buildings={data.residential}
        roughness={0.85}
        metalness={0.08}
        emissiveColor="#1a1510"
        emissiveIntensity={0.1}
        isDisasterMode={isDisasterMode}
      />
      {/* Window glow over all buildings */}
      <WindowGlow buildings={data.all} isDisasterMode={isDisasterMode} />
    </group>
  );
};

// --- Subcomponents for the Map ---

const TerrainGrid = () => {
  return (
    <Grid
      position={[0, -0.01, 0]}
      args={[50, 50]}
      cellSize={1}
      cellThickness={1}
      cellColor="#181818"
      sectionSize={5}
      sectionThickness={1.5}
      sectionColor="#333"
      fadeDistance={40}
      fadeStrength={1}
    />
  );
};

const DangerZoneMesh = ({ location, radius, intensity, type }: any) => {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      const t = clock.getElapsedTime();
      materialRef.current.opacity = (Math.sin(t * 2) * 0.2 + 0.4) * intensity;
    }
  });

  const color = type === 'fire' ? '#ef4444' : type === 'flood' ? '#3b82f6' : '#f59e0b';

  return (
    <mesh position={[location[0], 0.02, location[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius, 32]} />
      <meshBasicMaterial ref={materialRef} color={color} transparent opacity={0.6 * intensity} depthWrite={false} />
    </mesh>
  );
};

const SurvivorMarker = ({ location, status }: any) => {
  const color = status === 'safe' ? '#22c55e' : status === 'trapped' ? '#ef4444' : '#f59e0b';
  
  return (
    <group position={[location[0], 0.5, location[1]]}>
      <mesh>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} />
      </mesh>
    </group>
  );
};

const ResourceMarker = ({ location, type, name }: any) => {
  const color = type === 'medical' ? '#ef4444' : type === 'food' ? '#eab308' : '#3b82f6';
  
  return (
    <group position={[location[0], 0.5, location[1]]}>
      <mesh>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      <Html position={[0, 1, 0]} center as="div" className="pointer-events-none select-none">
        <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white whitespace-nowrap border border-white/10">
          {name}
        </div>
      </Html>
    </group>
  );
};

const NetworkLines = () => {
  const nodes = useStore((state) => state.networkNodes);
  
  const lines = useMemo(() => {
    const segments: [THREE.Vector3, THREE.Vector3][] = [];
    nodes.forEach(node => {
      if (!node.isActive) return;
      node.connections.forEach(connId => {
        const target = nodes.find(n => n.id === connId);
        if (target && target.isActive) {
          segments.push([
            new THREE.Vector3(node.location[0], 0.1, node.location[1]),
            new THREE.Vector3(target.location[0], 0.1, target.location[1])
          ]);
        }
      });
    });
    return segments;
  }, [nodes]);

  return (
    <>
      {lines.map((line, i) => (
        <Line key={i} start={line[0]} end={line[1]} />
      ))}
      
      {nodes.map(node => (
        <mesh key={node.id} position={[node.location[0], 0.1, node.location[1]]}>
          <cylinderGeometry args={[0.15, 0.15, 0.2]} />
          <meshStandardMaterial 
            color={node.isActive ? '#10b981' : '#ef4444'} 
            emissive={node.isActive ? '#10b981' : '#ef4444'} 
            emissiveIntensity={node.isActive ? 0.5 : 0}
          />
        </mesh>
      ))}
    </>
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Line = ({ start, end }: { start: THREE.Vector3, end: THREE.Vector3 }) => {
  const ref = useRef<any>(null);
  const geomRef = useRef<THREE.BufferGeometry>(null);

  useLayoutEffect(() => {
    if (geomRef.current) {
      geomRef.current.setFromPoints([start, end]);
    }
  }, [start, end]);

  return (
    <line ref={ref}>
      <bufferGeometry ref={geomRef} />
      <lineBasicMaterial color="#38bdf8" transparent opacity={0.5} linewidth={2} />
    </line>
  );
};

// --- Ground Plane ---

const GroundPlane = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
    <planeGeometry args={[60, 60]} />
    <meshStandardMaterial color="#0a0a0f" roughness={0.9} metalness={0.1} />
  </mesh>
);

// --- Main Map Component ---

export default function Map3D() {
  const isDisasterMode = useStore((state) => state.isDisasterMode);
  const survivors = useStore((state) => state.survivors);
  const resources = useStore((state) => state.resources);
  const dangerZones = useStore((state) => state.dangerZones);

  const handleCreated = useCallback((state: any) => {
    const canvas = state.gl.domElement;
    canvas.addEventListener('webglcontextlost', (e: Event) => {
      e.preventDefault();
      console.warn('WebGL context lost — will attempt restore.');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      console.log('WebGL context restored.');
    });
  }, []);

  return (
    <div className="w-full h-full absolute inset-0 bg-[#050505]">
      <Canvas
        camera={{ position: [5, 12, 18], fov: 45 }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'low-power',
          failIfMajorPerformanceCaveat: false,
        }}
        dpr={[1, 1.5]}
        onCreated={handleCreated}
      >
        <color attach="background" args={['#050508']} />

        {/* Lighting */}
        <ambientLight intensity={isDisasterMode ? 0.2 : 0.5} />
        <directionalLight position={[15, 25, 10]} intensity={isDisasterMode ? 0.3 : 0.7} color="#e8e8ff" />
        <directionalLight position={[-10, 15, -5]} intensity={0.15} color="#4466aa" />
        <hemisphereLight args={['#1a1a3e', '#000000', isDisasterMode ? 0.2 : 0.4]} />
        
        {/* Point lights for city ambient glow */}
        <pointLight position={[0, 8, 0]} intensity={0.3} distance={30} color="#3344aa" />
        {isDisasterMode && (
          <pointLight position={[-4, 3, 4]} intensity={0.5} distance={15} color="#ff4422" />
        )}
        
        <GroundPlane />
        <TerrainGrid />
        
        {/* City */}
        <City isDisasterMode={isDisasterMode} />
        
        {/* Disaster overlays */}
        {isDisasterMode && dangerZones.map(zone => (
          <DangerZoneMesh key={zone.id} {...zone} />
        ))}

        <NetworkLines />

        {resources.map(res => (
          <ResourceMarker key={res.id} {...res} />
        ))}

        {survivors.map(survivor => (
          <SurvivorMarker key={survivor.id} {...survivor} />
        ))}

        <OrbitControls 
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={5}
          maxDistance={45}
        />
      </Canvas>
    </div>
  );
}

