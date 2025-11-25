'use client'

import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei'
import * as THREE from 'three'
import { Block } from '@/lib/lava-api'
import { formatAddress } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { parseBlockTime } from '@/lib/date-utils'

interface FlowingBlockProps {
  block: Block
  index: number
  totalBlocks: number
  onClick: (block: Block) => void
  isSelected: boolean
}

function FlowingBlock({ block, index, totalBlocks, onClick, isSelected }: FlowingBlockProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const height = block.height || block.header?.height || '0'
  const txCount = block.txs?.length || 0
  
  // Position in a flowing stream
  const progress = (index / totalBlocks) * 10 - 5
  const x = Math.sin(progress) * 0.5
  const y = progress
  const z = Math.cos(progress) * 0.5
  
  const size = 0.2 + (txCount / 10) * 0.1
  const baseColor = txCount > 0 ? '#f97316' : '#64748b'
  const color = isSelected ? '#fbbf24' : hovered ? '#fb923c' : baseColor

  useFrame((state) => {
    if (meshRef.current) {
      // Flow animation - blocks move along the stream
      const speed = 0.5
      meshRef.current.position.y = y - (state.clock.elapsedTime * speed) % 10
      
      // Reset position when it goes too far
      if (meshRef.current.position.y < -5) {
        meshRef.current.position.y += 10
      }
      
      // Gentle rotation
      meshRef.current.rotation.x += 0.01
      meshRef.current.rotation.y += 0.01
      
      // Pulse when selected
      if (isSelected) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.15
        meshRef.current.scale.setScalar(pulse)
      } else {
        meshRef.current.scale.setScalar(hovered ? 1.1 : 1)
      }
    }
  })

  return (
    <group position={[x, y, z]}>
      {/* Main block with enhanced design */}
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
      >
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 0.9 : hovered ? 0.7 : 0.5}
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>
      
      {/* Decorative edges */}
      <mesh position={[size * 0.5, size * 0.5, size * 0.5]}>
        <boxGeometry args={[size * 0.1, size * 0.1, size * 0.1]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.8}
        />
      </mesh>
      
      {/* Transaction indicator */}
      {txCount > 0 && (
        <>
          <mesh position={[size * 0.6, size * 0.6, size * 0.6]}>
            <sphereGeometry args={[size * 0.25, 12, 12]} />
            <meshStandardMaterial
              color="#10b981"
              emissive="#10b981"
              emissiveIntensity={1.2}
            />
          </mesh>
          {/* Additional small particles for multiple transactions */}
          {txCount > 1 && (
            <>
              <mesh position={[-size * 0.4, size * 0.6, size * 0.6]}>
                <sphereGeometry args={[size * 0.1, 8, 8]} />
                <meshStandardMaterial
                  color="#10b981"
                  emissive="#10b981"
                  emissiveIntensity={1}
                />
              </mesh>
              {txCount > 2 && (
                <mesh position={[size * 0.6, -size * 0.4, size * 0.6]}>
                  <sphereGeometry args={[size * 0.1, 8, 8]} />
                  <meshStandardMaterial
                    color="#10b981"
                    emissive="#10b981"
                    emissiveIntensity={1}
                  />
                </mesh>
              )}
            </>
          )}
        </>
      )}
      
      {/* Glow trail effect */}
      <mesh position={[0, -size * 0.6, 0]}>
        <coneGeometry args={[size * 0.3, size * 0.5, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
          transparent
          opacity={0.5}
        />
      </mesh>
    </group>
  )
}

interface BlockStream3DProps {
  blocks: Block[]
}

export function BlockStream3D({ blocks }: BlockStream3DProps) {
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null)
  const limitedBlocks = blocks.slice(0, 30) // Limit for performance

  const handleBlockClick = (block: Block) => {
    setSelectedBlock(block)
  }

  if (blocks.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌊</div>
          <p className="text-gray-400 text-lg mb-2">No blocks available</p>
          <p className="text-gray-500 text-sm">Waiting for blocks to create stream...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🌊 3D Block Stream</h3>
        <div className="text-xs text-gray-400">
          {blocks.length} blocks flowing
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-black" style={{ height: '600px' }}>
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={60} />
          <ambientLight intensity={0.5} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-5, -5, -5]} intensity={0.3} color="#f97316" />
          
          {/* Stream path visualization */}
          <mesh rotation={[0, 0, 0]}>
            <tubeGeometry args={[
              new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, -5, 0),
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0, 5, 0)
              ]),
              50,
              0.1,
              8,
              false
            ]} />
            <meshStandardMaterial color="#1e293b" transparent opacity={0.3} />
          </mesh>
          
          {/* Flowing blocks */}
          {limitedBlocks.map((block, index) => (
            <FlowingBlock 
              key={block.height || index} 
              block={block} 
              index={index} 
              totalBlocks={limitedBlocks.length}
              onClick={handleBlockClick}
              isSelected={selectedBlock?.height === block.height || selectedBlock?.header?.height === block.header?.height}
            />
          ))}
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={3}
            maxDistance={10}
            autoRotate
            autoRotateSpeed={0.3}
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-xs text-gray-300">
          <p className="mb-2 font-semibold">Block Stream:</p>
          <p>🌊 Blocks flow continuously</p>
          <p>🔄 Auto-rotating view</p>
          <p>👆 Click blocks for details</p>
          <p>📦 Orange = Has transactions</p>
        </div>
      </div>

      {/* Block Details Modal */}
      {selectedBlock && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedBlock(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-white">🌊 Block Details</h3>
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
                </div>
              ) : null}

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

