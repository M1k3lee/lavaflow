'use client'

import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { Block } from '@/lib/lava-api'
import { TransactionFlow } from './VisualizationDataProvider'

interface NetworkFiber3DProps {
  blocks: Block[]
  transactionFlows: TransactionFlow[]
}

function FiberConnection({ 
  start, 
  end, 
  color, 
  index 
}: { 
  start: [number, number, number]
  end: [number, number, number]
  color: string
  index: number
}) {
  const lineRef = useRef<THREE.Line>(null)
  const points = useMemo(() => [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end)
  ], [start, end])

  useFrame((state) => {
    if (lineRef.current) {
      // Animate the line with a wave effect
      const wave = Math.sin(state.clock.elapsedTime * 2 + index) * 0.1
      const midPoint = new THREE.Vector3()
        .addVectors(new THREE.Vector3(...start), new THREE.Vector3(...end))
        .multiplyScalar(0.5)
      
      // Create a subtle wave in the middle
      const direction = new THREE.Vector3()
        .subVectors(new THREE.Vector3(...end), new THREE.Vector3(...start))
        .normalize()
      
      const perpendicular = new THREE.Vector3(-direction.y, direction.x, direction.z)
      midPoint.add(perpendicular.multiplyScalar(wave))
    }
  })

  return (
    <line ref={lineRef as any}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={points.length}
          array={new Float32Array(points.flatMap(p => [p.x, p.y, p.z]))}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial 
        color={color} 
        transparent 
        opacity={0.6}
        linewidth={1}
      />
    </line>
  )
}

function FiberNode({ 
  position, 
  color, 
  size,
  onClick,
  isSelected
}: { 
  position: [number, number, number]
  color: string
  size: number
  onClick?: () => void
  isSelected?: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const currentColor = isSelected ? '#fbbf24' : hovered ? color : color

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle pulsing
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.1
      meshRef.current.scale.setScalar(pulse)
      
      // Slow rotation
      meshRef.current.rotation.x += 0.005
      meshRef.current.rotation.y += 0.005
    }
  })

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={isSelected ? 1 : hovered ? 0.8 : 0.5}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[size * 1.5, 12, 12]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={0.2}
          transparent
          opacity={0.3}
        />
      </mesh>
    </group>
  )
}

export function NetworkFiber3D({ blocks, transactionFlows }: NetworkFiber3DProps) {
  const [selectedNode, setSelectedNode] = useState<number | null>(null)
  
  const { nodes, connections } = useMemo(() => {
    // Create nodes from blocks
    const blockNodes = blocks.slice(0, 30).map((block, index) => {
      const angle = (index / blocks.length) * Math.PI * 2 * 2
      const radius = 2 + (index / blocks.length) * 1.5
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      const y = (index / blocks.length) * 3 - 1.5
      
      const txCount = block.txs?.length || 0
      const size = 0.15 + (txCount / 10) * 0.1
      
      // Beautiful color palette
      const colors = [
        '#f97316', // Orange
        '#10b981', // Green
        '#8b5cf6', // Purple
        '#3b82f6', // Blue
        '#ec4899', // Pink
        '#f59e0b', // Amber
        '#06b6d4', // Cyan
      ]
      const color = colors[index % colors.length]
      
      return {
        position: [x, y, z] as [number, number, number],
        color,
        size,
        block,
        id: index
      }
    })

    // Create connections between nearby nodes
    const conns: Array<{
      start: [number, number, number]
      end: [number, number, number]
      color: string
    }> = []
    
    for (let i = 0; i < blockNodes.length; i++) {
      for (let j = i + 1; j < blockNodes.length; j++) {
        const node1 = blockNodes[i]
        const node2 = blockNodes[j]
        
        // Calculate distance
        const dx = node1.position[0] - node2.position[0]
        const dy = node1.position[1] - node2.position[1]
        const dz = node1.position[2] - node2.position[2]
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
        
        // Connect nodes that are close to each other
        if (distance < 2.5) {
          // Interpolate color between nodes
          const colorMix = new THREE.Color(node1.color).lerp(new THREE.Color(node2.color), 0.5)
          conns.push({
            start: node1.position,
            end: node2.position,
            color: `#${colorMix.getHexString()}`
          })
        }
      }
    }

    return { nodes: blockNodes, connections: conns }
  }, [blocks])

  if (blocks.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🕸️</div>
          <p className="text-gray-400 text-lg mb-2">No blocks available</p>
          <p className="text-gray-500 text-sm">Waiting for blocks to create fiber network...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🕸️ Network Fiber Visualization</h3>
        <div className="text-xs text-gray-400">
          {nodes.length} nodes • {connections.length} connections
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-black" style={{ height: '600px' }}>
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 2, 6]} fov={60} />
          <ambientLight intensity={0.3} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-5, -5, -5]} intensity={0.5} color="#8b5cf6" />
          <pointLight position={[0, 5, 0]} intensity={0.5} color="#10b981" />
          
          {/* Beautiful fiber connections */}
          {connections.map((conn, index) => (
            <FiberConnection
              key={`conn-${index}`}
              start={conn.start}
              end={conn.end}
              color={conn.color}
              index={index}
            />
          ))}
          
          {/* Nodes */}
          {nodes.map((node) => (
            <FiberNode
              key={node.id}
              position={node.position}
              color={node.color}
              size={node.size}
              onClick={() => setSelectedNode(node.id)}
              isSelected={selectedNode === node.id}
            />
          ))}
          
          {/* Central hub with pulsing effect */}
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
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
          <p className="mb-2 font-semibold">Fiber Network:</p>
          <p>🕸️ Interconnected nodes</p>
          <p>🌈 Colorful fiber connections</p>
          <p>👆 Click nodes to explore</p>
          <p>🔄 Auto-rotating view</p>
        </div>
      </div>

      {/* Node Details */}
      {selectedNode !== null && nodes[selectedNode] && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedNode(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">🕸️ Node Details</h3>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Block Height</p>
                <p className="text-white font-bold">
                  {nodes[selectedNode].block.height || nodes[selectedNode].block.header?.height || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Transactions</p>
                <p className="text-white font-bold">
                  {nodes[selectedNode].block.txs?.length || 0}
                </p>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


