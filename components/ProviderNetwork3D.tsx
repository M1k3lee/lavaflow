'use client'

import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei'
import * as THREE from 'three'
import { ProviderMetrics } from '@/lib/alerts'
import { formatAddress, formatNumber, getColorByLatency } from '@/lib/utils'

interface ProviderNode3DProps {
  position: [number, number, number]
  provider: ProviderMetrics
  index: number
  onClick: (provider: ProviderMetrics) => void
  isSelected: boolean
}

function ProviderNode({ position, provider, index, onClick, isSelected }: ProviderNode3DProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  
  // Size based on relay count and QoS score
  const baseSize = 0.2 + Math.sqrt(provider.relay_count / 100000) * 0.3
  const size = Math.max(0.15, Math.min(0.6, baseSize))
  
  // Color based on latency
  const color = getColorByLatency(provider.latency_ms)
  const currentColor = isSelected ? '#fbbf24' : hovered ? '#fb923c' : color

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      const float = Math.sin(state.clock.elapsedTime * 0.5 + index) * 0.1
      meshRef.current.position.y = position[1] + float
      
      // Slow rotation
      meshRef.current.rotation.x += 0.01
      meshRef.current.rotation.y += 0.01
      
      // Pulse when selected or hovered
      const baseScale = isSelected ? 1.3 : hovered ? 1.2 : 1
      const pulse = baseScale + Math.sin(state.clock.elapsedTime * 2 + index) * 0.1
      meshRef.current.scale.setScalar(pulse)
    }
  })

  return (
    <group position={position}>
      {/* Main node */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick(provider)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <icosahedronGeometry args={[size, 1]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={isSelected ? 1 : hovered ? 0.8 : 0.5}
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>
      
      {/* Glow effect */}
      <mesh>
        <icosahedronGeometry args={[size * 1.5, 1]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={0.2}
          transparent
          opacity={hovered || isSelected ? 0.5 : 0.3}
        />
      </mesh>
      
      {/* Performance indicator rings */}
      {provider.uptime_percentage > 0.99 && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[size * 1.2, size * 0.05, 8, 16]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.8}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}
      
      {/* QoS score indicator */}
      {provider.qos_score > 90 && (
        <mesh position={[size * 0.8, size * 0.8, size * 0.8]}>
          <sphereGeometry args={[size * 0.15, 8, 8]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#fbbf24"
            emissiveIntensity={1.5}
          />
        </mesh>
      )}
      
      {/* Chain label for top performers */}
      {index < 5 && (
        <Text
          position={[0, size + 0.3, 0]}
          fontSize={0.1}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {provider.chain}
        </Text>
      )}
    </group>
  )
}

function FiberConnection3D({ 
  start, 
  end, 
  color, 
  index,
  strength 
}: { 
  start: [number, number, number]
  end: [number, number, number]
  color: string
  index: number
  strength: number
}) {
  const lineRef = useRef<THREE.Line>(null)
  const points = useMemo(() => [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end)
  ], [start, end])

  useFrame((state) => {
    if (lineRef.current) {
      // Animate with wave effect
      const wave = Math.sin(state.clock.elapsedTime * 2 + index) * 0.05 * strength
      // The wave effect is visual only - the line geometry stays the same
    }
  })

  // Create multiple fiber strands for richness
  const strands = []
  for (let i = 0; i < 3; i++) {
    const offset = (i - 1) * 0.03
    const midPoint = new THREE.Vector3()
      .addVectors(new THREE.Vector3(...start), new THREE.Vector3(...end))
      .multiplyScalar(0.5)
    
    // Add wave to mid point
    const direction = new THREE.Vector3()
      .subVectors(new THREE.Vector3(...end), new THREE.Vector3(...start))
      .normalize()
    
    const perpendicular = new THREE.Vector3(-direction.y, direction.x, direction.z)
    midPoint.add(perpendicular.multiplyScalar(offset))
    
    strands.push(
      <line key={`strand-${i}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={3}
            array={new Float32Array([...start, midPoint.x, midPoint.y, midPoint.z, ...end])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial 
          color={color} 
          transparent 
          opacity={i === 1 ? 0.6 : 0.3}
          linewidth={i === 1 ? 1.5 : 1}
        />
      </line>
    )
  }

  return <group>{strands}</group>
}

interface ProviderNetwork3DProps {
  providers: ProviderMetrics[]
}

export function ProviderNetwork3D({ providers }: ProviderNetwork3DProps) {
  const [selectedProvider, setSelectedProvider] = useState<ProviderMetrics | null>(null)
  
  const { nodes, connections } = useMemo(() => {
    if (!providers || providers.length === 0) {
      return { nodes: [], connections: [] }
    }

    // Limit to top 40 providers for performance
    const topProviders = [...providers]
      .sort((a, b) => (b.qos_score || 0) - (a.qos_score || 0))
      .slice(0, 40)

    // Position providers in 3D space (spherical distribution with some clustering)
    const positionedNodes = topProviders.map((provider, index) => {
      // Create clusters based on chain
      const chainIndex = providers.findIndex(p => p.chain === provider.chain) % 5
      const phi = Math.acos(-1 + (2 * (index + chainIndex)) / (topProviders.length + 5))
      const theta = Math.sqrt((topProviders.length + 5) * Math.PI) * phi
      const radius = 2.5 + (provider.qos_score || 0) / 50
      const x = radius * Math.cos(theta) * Math.sin(phi)
      const y = radius * Math.sin(theta) * Math.sin(phi)
      const z = radius * Math.cos(phi)
      
      return {
        provider,
        position: [x, y, z] as [number, number, number],
        index
      }
    })

    // Create connections between providers with similar performance
    const conns: Array<{
      start: [number, number, number]
      end: [number, number, number]
      color: string
      strength: number
    }> = []
    
    for (let i = 0; i < positionedNodes.length; i++) {
      for (let j = i + 1; j < positionedNodes.length; j++) {
        const node1 = positionedNodes[i]
        const node2 = positionedNodes[j]
        
        // Connect if they're on the same chain or have similar QoS
        const sameChain = node1.provider.chain === node2.provider.chain
        const similarQoS = Math.abs((node1.provider.qos_score || 0) - (node2.provider.qos_score || 0)) < 10
        
        if (sameChain || similarQoS) {
          const dx = node1.position[0] - node2.position[0]
          const dy = node1.position[1] - node2.position[1]
          const dz = node1.position[2] - node2.position[2]
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
          
          // Only connect if close enough
          if (distance < 3) {
            const color1 = getColorByLatency(node1.provider.latency_ms)
            const color2 = getColorByLatency(node2.provider.latency_ms)
            const colorMix = new THREE.Color(color1).lerp(new THREE.Color(color2), 0.5)
            const strength = sameChain ? 1 : 0.5
            
            conns.push({
              start: node1.position,
              end: node2.position,
              color: `#${colorMix.getHexString()}`,
              strength
            })
          }
        }
      }
    }

    return { nodes: positionedNodes, connections: conns }
  }, [providers])

  if (!providers || providers.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">
          🌐 Provider Network 3D
        </h3>
        <div className="h-[600px] rounded-lg overflow-hidden bg-slate-900/50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🌐</div>
            <p className="text-gray-400 text-lg mb-2">No provider data available</p>
            <p className="text-gray-500 text-sm">Provider network will appear here once data is available</p>
            <p className="text-gray-500 text-xs mt-2">The API is fetching validator data from Lava Network...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">
          🌐 Provider Network 3D
        </h3>
        <div className="text-sm text-gray-400">
          {nodes.length} providers • {connections.length} connections
        </div>
      </div>

      <div className="h-[600px] w-full rounded-lg overflow-hidden border border-slate-700 bg-black relative">
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[0, 2, 6]} fov={60} />
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-5, -5, -5]} intensity={0.5} color="#8b5cf6" />
          <pointLight position={[0, 5, 0]} intensity={0.5} color="#10b981" />
          
          {/* Beautiful fiber network connections */}
          {connections.map((conn, index) => (
            <FiberConnection3D
              key={`conn-${index}`}
              start={conn.start}
              end={conn.end}
              color={conn.color}
              index={index}
              strength={conn.strength}
            />
          ))}
          
          {/* Provider nodes */}
          {nodes.map((node) => (
            <ProviderNode
              key={node.provider.address}
              position={node.position}
              provider={node.provider}
              index={node.index}
              onClick={setSelectedProvider}
              isSelected={selectedProvider?.address === node.provider.address}
            />
          ))}
          
          {/* Central hub */}
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial
              color="#f97316"
              emissive="#f97316"
              emissiveIntensity={2}
            />
          </mesh>
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={4}
            maxDistance={12}
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-xs text-gray-300">
          <p className="mb-2 font-semibold">Network Visualization:</p>
          <p>🌐 Icosahedron nodes = Providers</p>
          <p>🕸️ Fiber connections = Network links</p>
          <p>👆 Click nodes for details</p>
          <p>🔄 Auto-rotating view</p>
          <div className="mt-2 pt-2 border-t border-slate-700">
            <p className="text-gray-400 text-xs">Size = Relay Count</p>
            <p className="text-gray-400 text-xs">Color = Latency</p>
            <p className="text-gray-400 text-xs">Ring = High Uptime</p>
          </div>
        </div>
      </div>

      {/* Provider Details Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedProvider(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-white">🌐 Provider Details</h3>
              <button
                onClick={() => setSelectedProvider(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Address</p>
                <p className="text-white font-mono text-sm break-all">{selectedProvider.address}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Chain</p>
                  <p className="text-white font-semibold text-lg">{selectedProvider.chain}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">QoS Score</p>
                  <p className="text-white font-bold text-xl">{selectedProvider.qos_score}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Latency</p>
                  <p className={`font-bold text-lg ${getColorByLatency(selectedProvider.latency_ms).replace('bg-', 'text-')}`}>
                    {selectedProvider.latency_ms}ms
                  </p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Uptime</p>
                  <p className="text-white font-bold text-lg">
                    {(selectedProvider.uptime_percentage * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Success Rate</p>
                  <p className="text-white font-bold text-lg">
                    {(selectedProvider.success_rate * 100).toFixed(2)}%
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Total Relays</p>
                <p className="text-white font-bold text-xl">
                  {formatNumber(selectedProvider.relay_count)}
                </p>
              </div>

              <div className="flex gap-2 pt-4">
                <a
                  href={`/providers/${encodeURIComponent(selectedProvider.address)}`}
                  className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-center transition-colors"
                >
                  View Full Details →
                </a>
                <button
                  onClick={() => setSelectedProvider(null)}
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

