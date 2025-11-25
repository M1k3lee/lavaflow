'use client'

import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { BlockActivity } from './VisualizationDataProvider'
import { formatAddress, formatNumber } from '@/lib/utils'

interface NetworkGlobe3DProps {
  blockActivities: BlockActivity[]
}

interface ActivityPointProps {
  position: [number, number, number]
  value: number
  height: string
  activity: BlockActivity
  onClick: (activity: BlockActivity) => void
  isSelected: boolean
}

function ActivityPoint({ position, value, height, activity, onClick, isSelected }: ActivityPointProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const size = Math.max(0.08, Math.min(0.25, Math.sqrt(value) * 0.06))
  const color = isSelected ? '#fbbf24' : hovered ? '#fb923c' : '#f97316'
  
  useFrame((state) => {
    if (meshRef.current) {
      const baseScale = isSelected ? 1.3 : hovered ? 1.2 : 1
      const scale = baseScale + Math.sin(state.clock.elapsedTime * 3 + value) * 0.2
      meshRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group position={position}>
      <mesh 
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick(activity)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 1.2 : hovered ? 1 : 0.8}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      
      {/* Enhanced glow */}
      <mesh>
        <sphereGeometry args={[size * 1.5, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={hovered || isSelected ? 0.6 : 0.3}
        />
      </mesh>
      
      {/* Connection line to surface with pulse */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([
              position[0], position[1], position[2],
              position[0] * 1.05, position[1] * 1.05, position[2] * 1.05
            ])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial 
          color={color} 
          opacity={hovered || isSelected ? 0.6 : 0.3} 
          transparent 
          linewidth={hovered || isSelected ? 3 : 2}
        />
      </line>
      
      {/* Ring indicator */}
      {value > 10 && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[size * 1.2, size * 0.05, 8, 16]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.8}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}
    </group>
  )
}

export function NetworkGlobe3D({ blockActivities }: NetworkGlobe3DProps) {
  const [selectedActivity, setSelectedActivity] = useState<BlockActivity | null>(null)
  
  const activityPoints = useMemo(() => {
    if (!blockActivities || blockActivities.length === 0) return []
    
    return blockActivities.slice(0, 50).map((activity, index) => {
      // Distribute points on sphere surface
      const phi = Math.acos(-1 + (2 * index) / blockActivities.length)
      const theta = Math.sqrt(blockActivities.length * Math.PI) * phi
      const radius = 1.1
      const x = radius * Math.cos(theta) * Math.sin(phi)
      const y = radius * Math.sin(theta) * Math.sin(phi)
      const z = radius * Math.cos(phi)
      
      return {
        position: [x, y, z] as [number, number, number],
        value: activity.value,
        height: activity.height,
        activity: activity
      }
    })
  }, [blockActivities])

  if (blockActivities.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌍</div>
          <p className="text-gray-400 text-lg mb-2">No activity data available</p>
          <p className="text-gray-500 text-sm">Waiting for blocks to render globe...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🌍 3D Network Globe</h3>
        <div className="text-xs text-gray-400">
          {blockActivities.length} activity points
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-black" style={{ height: '600px' }}>
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 4]} fov={60} />
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-5, -5, -5]} intensity={0.5} color="#f97316" />
          
          {/* Globe sphere */}
          <mesh>
            <sphereGeometry args={[1, 64, 64]} />
            <meshStandardMaterial
              color="#1e293b"
              emissive="#0f172a"
              emissiveIntensity={0.2}
              metalness={0.3}
              roughness={0.7}
              wireframe={false}
            />
          </mesh>
          
          {/* Grid lines */}
          <mesh>
            <sphereGeometry args={[1.01, 32, 32]} />
            <meshStandardMaterial
              color="#334155"
              wireframe
              transparent
              opacity={0.2}
            />
          </mesh>
          
          {/* Activity points */}
          {activityPoints.map((point, index) => (
            <ActivityPoint
              key={`${point.height}-${index}`}
              position={point.position}
              value={point.value}
              height={point.height}
              activity={point.activity}
              onClick={setSelectedActivity}
              isSelected={selectedActivity?.height === point.height}
            />
          ))}
          
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={2.5}
            maxDistance={8}
            autoRotate
            autoRotateSpeed={1}
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-xs text-gray-300">
          <p className="mb-2 font-semibold">Network Globe:</p>
          <p>🌍 Activity points on sphere</p>
          <p>🔄 Auto-rotating</p>
          <p>👆 Click points for details</p>
          <p>🔍 Scroll to zoom</p>
        </div>
      </div>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedActivity(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-white">🌍 Activity Point Details</h3>
              <button
                onClick={() => setSelectedActivity(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Block Height</p>
                  <p className="text-white font-bold text-xl">{selectedActivity.height}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Transactions</p>
                  <p className="text-white font-bold text-xl">{selectedActivity.transactionCount}</p>
                </div>
              </div>

              <div className="p-4 bg-slate-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Activity Value</p>
                <p className="text-white font-bold text-lg">{formatNumber(selectedActivity.value)}</p>
              </div>

              {selectedActivity.proposer && (
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Proposer</p>
                  <p className="text-white font-mono text-sm break-all">
                    {formatAddress(selectedActivity.proposer)}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <a
                  href={`/explorer?block=${selectedActivity.height}`}
                  className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-center transition-colors"
                >
                  View in Explorer →
                </a>
                <button
                  onClick={() => setSelectedActivity(null)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

