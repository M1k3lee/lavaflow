'use client'

import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Text, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Block } from '@/lib/lava-api'
import { formatAddress, formatNumber } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { parseBlockTime } from '@/lib/date-utils'

interface Block3DProps {
  block: Block
  index: number
  totalBlocks: number
  onClick: (block: Block) => void
  isSelected: boolean
}

function BlockCube({ block, index, totalBlocks, onClick, isSelected }: Block3DProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const height = block.height || block.header?.height || '0'
  const txCount = block.txs?.length || 0
  const proposer = block.proposer || (block.header && 'proposer_address' in block.header ? (block.header as any).proposer_address : '') || ''
  const blockTime = block.time || block.header?.time || ''
  
  // Position blocks in a spiral
  const angle = (index / totalBlocks) * Math.PI * 2 * 3 // 3 full rotations
  const radius = 3 + (index / totalBlocks) * 2
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  const y = (index / totalBlocks) * 4 - 2

  // Size based on transaction count
  const size = 0.3 + (txCount / 10) * 0.2
  const baseColor = txCount > 0 ? '#f97316' : '#64748b'
  const color = isSelected ? '#fbbf24' : hovered ? '#fb923c' : baseColor

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = y + Math.sin(state.clock.elapsedTime + index) * 0.1
      // Slow rotation
      meshRef.current.rotation.y += 0.005
      
      // Pulse effect when selected
      if (isSelected) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1
        meshRef.current.scale.setScalar(pulse)
      } else {
        meshRef.current.scale.setScalar(1)
      }
    }
  })

  return (
    <group position={[x, y, z]}>
      {/* Main block with enhanced graphics */}
      <mesh 
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick(block)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 0.8 : hovered ? 0.6 : 0.3}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      
      {/* Hexagonal pattern overlay */}
      <mesh position={[0, size * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[size * 0.3, size * 0.5, 6]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.4}
        />
      </mesh>
      
      {/* Corner highlights */}
      {[0, 1, 2, 3].map((corner) => {
        const positions = [
          [size * 0.5, size * 0.5, size * 0.5],
          [-size * 0.5, size * 0.5, size * 0.5],
          [size * 0.5, -size * 0.5, size * 0.5],
          [size * 0.5, size * 0.5, -size * 0.5],
        ]
        return (
          <mesh key={corner} position={positions[corner] as [number, number, number]}>
            <sphereGeometry args={[size * 0.08, 8, 8]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={0.8}
            />
          </mesh>
        )
      })}
      
      {/* Decorative corner accents */}
      {txCount > 0 && (
        <>
          <mesh position={[size * 0.6, size * 0.6, size * 0.6]}>
            <sphereGeometry args={[size * 0.15, 8, 8]} />
            <meshStandardMaterial
              color="#10b981"
              emissive="#10b981"
              emissiveIntensity={1}
            />
          </mesh>
          <mesh position={[-size * 0.6, size * 0.6, size * 0.6]}>
            <sphereGeometry args={[size * 0.1, 8, 8]} />
            <meshStandardMaterial
              color="#10b981"
              emissive="#10b981"
              emissiveIntensity={0.8}
            />
          </mesh>
        </>
      )}
      
      {/* Glow ring around block */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 0.8, size * 0.05, 8, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={hovered || isSelected ? 0.6 : 0.3}
        />
      </mesh>
      
      {/* Block height label */}
      {index < 8 && (
        <Text
          position={[0, size + 0.25, 0]}
          fontSize={0.12}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          #{height}
        </Text>
      )}
      
      {/* Transaction count badge */}
      {txCount > 0 && (
        <Text
          position={[size * 0.7, size * 0.7, size * 0.7]}
          fontSize={0.08}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {txCount}
        </Text>
      )}
    </group>
  )
}

interface Blockchain3DProps {
  blocks: Block[]
}

export function Blockchain3D({ blocks }: Blockchain3DProps) {
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null)
  const limitedBlocks = useMemo(() => blocks.slice(0, 50), [blocks]) // Limit to 50 for performance

  const handleBlockClick = (block: Block) => {
    setSelectedBlock(block)
  }

  if (blocks.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎲</div>
          <p className="text-gray-400 text-lg mb-2">No blocks available</p>
          <p className="text-gray-500 text-sm">Waiting for blocks to render 3D visualization...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🎲 3D Blockchain Visualization</h3>
        <div className="text-xs text-gray-400">
          {blocks.length} blocks • {blocks.reduce((sum, b) => sum + (b.txs?.length || 0), 0)} transactions
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-black" style={{ height: '600px' }}>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[0, 2, 8]} fov={50} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#f97316" />
          
          {/* Grid floor */}
          <gridHelper args={[20, 20, '#1e293b', '#0f172a']} position={[0, -3, 0]} />
          
          {/* Beautiful fiber network connections between blocks */}
          {limitedBlocks.map((block, i) => {
            if (i === 0) return null
            const prevBlock = limitedBlocks[i - 1]
            const angle1 = (i / limitedBlocks.length) * Math.PI * 2 * 3
            const angle2 = ((i - 1) / limitedBlocks.length) * Math.PI * 2 * 3
            const radius1 = 3 + (i / limitedBlocks.length) * 2
            const radius2 = 3 + ((i - 1) / limitedBlocks.length) * 2
            const y1 = (i / limitedBlocks.length) * 4 - 2
            const y2 = ((i - 1) / limitedBlocks.length) * 4 - 2
            
            const start: [number, number, number] = [
              Math.cos(angle2) * radius2,
              y2,
              Math.sin(angle2) * radius2
            ]
            const end: [number, number, number] = [
              Math.cos(angle1) * radius1,
              y1,
              Math.sin(angle1) * radius1
            ]
            
            // Color gradient based on transaction count
            const txCount1 = block.txs?.length || 0
            const txCount2 = prevBlock.txs?.length || 0
            const avgTx = (txCount1 + txCount2) / 2
            const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#f97316']
            const color = colors[Math.min(Math.floor(avgTx / 2), colors.length - 1)]
            
            // Create multiple fiber strands for richness
            return (
              <group key={`fiber-group-${i}`}>
                {/* Main connection */}
                <line>
                  <bufferGeometry>
                    <bufferAttribute
                      attach="attributes-position"
                      count={2}
                      array={new Float32Array([...start, ...end])}
                      itemSize={3}
                    />
                  </bufferGeometry>
                  <lineBasicMaterial 
                    color={color} 
                    transparent 
                    opacity={0.5}
                    linewidth={1.5}
                  />
                </line>
                {/* Additional subtle strands */}
                {[0, 1].map((strand) => {
                  const offset = (strand - 0.5) * 0.08
                  const midPoint: [number, number, number] = [
                    (start[0] + end[0]) / 2 + offset,
                    (start[1] + end[1]) / 2 + offset * 0.5,
                    (start[2] + end[2]) / 2 + offset
                  ]
                  return (
                    <line key={`strand-${strand}`}>
                      <bufferGeometry>
                        <bufferAttribute
                          attach="attributes-position"
                          count={3}
                          array={new Float32Array([...start, ...midPoint, ...end])}
                          itemSize={3}
                        />
                      </bufferGeometry>
                      <lineBasicMaterial 
                        color={color} 
                        transparent 
                        opacity={0.2}
                        linewidth={0.8}
                      />
                    </line>
                  )
                })}
              </group>
            )
          })}
          
          {/* Blocks */}
          {limitedBlocks.map((block, index) => (
            <BlockCube 
              key={block.height || index} 
              block={block} 
              index={index} 
              totalBlocks={limitedBlocks.length}
              onClick={handleBlockClick}
              isSelected={selectedBlock?.height === block.height || selectedBlock?.header?.height === block.header?.height}
            />
          ))}
          
          {/* Central light source */}
          <pointLight position={[0, 0, 0]} intensity={2} color="#f97316" />
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={5}
            maxDistance={20}
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-xs text-gray-300">
          <p className="mb-2 font-semibold">Controls:</p>
          <p>🖱️ Click & Drag: Rotate</p>
          <p>🔍 Scroll: Zoom</p>
          <p>👆 Click Blocks: View Details</p>
          <p>📦 Orange = Has Transactions</p>
          <p>⚪ Gray = Empty Block</p>
        </div>
      </div>

      {/* Block Details Modal */}
      {selectedBlock && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedBlock(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-white">📦 Block Details</h3>
              <button
                onClick={() => setSelectedBlock(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Block Height</p>
                  <p className="text-white font-bold text-xl">
                    {selectedBlock.height || selectedBlock.header?.height || 'N/A'}
                  </p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Transactions</p>
                  <p className="text-white font-bold text-xl">
                    {selectedBlock.txs?.length || 0}
                  </p>
                </div>
              </div>

              {selectedBlock.proposer || (selectedBlock.header && 'proposer_address' in selectedBlock.header ? (selectedBlock.header as any).proposer_address : null) ? (
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Proposer</p>
                  <p className="text-white font-mono text-sm break-all">
                    {formatAddress(selectedBlock.proposer || (selectedBlock.header && 'proposer_address' in selectedBlock.header ? (selectedBlock.header as any).proposer_address : '') || '')}
                  </p>
                </div>
              ) : null}

              {selectedBlock.time || selectedBlock.header?.time ? (
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Timestamp</p>
                  <p className="text-white text-sm">
                    {(() => {
                      const date = parseBlockTime(selectedBlock.time || selectedBlock.header?.time || '')
                      return date ? formatDistanceToNow(date, { addSuffix: true }) : 'Unknown'
                    })()}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {selectedBlock.time || selectedBlock.header?.time || ''}
                  </p>
                </div>
              ) : null}

              {selectedBlock.txs && selectedBlock.txs.length > 0 && (
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-2">Transaction Hashes</p>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {selectedBlock.txs.slice(0, 10).map((tx, idx) => (
                      <p key={idx} className="text-white font-mono text-xs break-all">
                        {typeof tx === 'string' ? formatAddress(tx, 12, 8) : 'Transaction ' + (idx + 1)}
                      </p>
                    ))}
                    {selectedBlock.txs.length > 10 && (
                      <p className="text-gray-500 text-xs">... and {selectedBlock.txs.length - 10} more</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <a
                  href={`/explorer?block=${selectedBlock.height || selectedBlock.header?.height}`}
                  className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-center transition-colors"
                >
                  View in Explorer →
                </a>
                <button
                  onClick={() => setSelectedBlock(null)}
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

