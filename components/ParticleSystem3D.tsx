'use client'

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { TransactionFlow } from './VisualizationDataProvider'

interface ParticleSystem3DProps {
  transactionFlows: TransactionFlow[]
}

function ParticleField({ particles }: { particles: Float32Array }) {
  const pointsRef = useRef<THREE.Points>(null)

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.x = state.clock.elapsedTime * 0.1
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.15
    }
  })

  return (
    <Points ref={pointsRef} positions={particles}>
      <PointMaterial
        transparent
        color="#f97316"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </Points>
  )
}

export function ParticleSystem3D({ transactionFlows }: ParticleSystem3DProps) {
  const particles = useMemo(() => {
    const count = Math.min(transactionFlows.length * 10, 5000) // Max 5000 particles
    const positions = new Float32Array(count * 3)
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      // Create particles in a sphere
      const radius = 3 + Math.random() * 2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.random() * 2 - 1)
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i3 + 2] = radius * Math.cos(phi)
    }
    
    return positions
  }, [transactionFlows.length])

  if (transactionFlows.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">✨</div>
          <p className="text-gray-400 text-lg mb-2">No transaction data</p>
          <p className="text-gray-500 text-sm">Waiting for transactions to generate particles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">✨ 3D Particle System</h3>
        <div className="text-xs text-gray-400">
          {transactionFlows.length} transactions • {particles.length / 3} particles
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-black" style={{ height: '600px' }}>
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={75} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          
          <ParticleField particles={particles} />
          
          {/* Central glow */}
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.5, 32, 32]} />
            <meshStandardMaterial
              color="#f97316"
              emissive="#f97316"
              emissiveIntensity={2}
            />
          </mesh>
          
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={4}
            maxDistance={10}
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-xs text-gray-300">
          <p className="mb-2 font-semibold">Particle System:</p>
          <p>✨ Each particle represents activity</p>
          <p>🔄 Auto-rotating 3D view</p>
          <p>🔍 Scroll to zoom</p>
        </div>
      </div>
    </div>
  )
}


