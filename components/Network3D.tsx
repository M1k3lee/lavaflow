'use client'

import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Line } from '@react-three/drei'
import * as THREE from 'three'
import { TransactionFlow } from './VisualizationDataProvider'
import { formatAddress } from '@/lib/utils'

interface Node3DProps {
  position: [number, number, number]
  id: string
  value: number
  type: 'sender' | 'receiver' | 'both'
  isSelected?: boolean
}

interface NodeSphereProps extends Node3DProps {
  onClick: (id: string) => void
  inValue: number
  outValue: number
  txs: number
}

function NodeSphere({ position, id, value, type, isSelected, onClick, inValue, outValue, txs }: NodeSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const size = Math.max(0.2, Math.min(0.8, Math.sqrt(value) * 0.1))
  
  const color = type === 'sender' ? '#f97316' : type === 'receiver' ? '#10b981' : '#8b5cf6'
  const currentColor = isSelected ? '#fbbf24' : hovered ? color : color
  
  useFrame((state) => {
    if (meshRef.current) {
      // Gentle pulsing animation
      const baseScale = isSelected ? 1.2 : hovered ? 1.1 : 1
      const pulse = baseScale + Math.sin(state.clock.elapsedTime * 2) * 0.1
      meshRef.current.scale.setScalar(pulse)
    }
  })

  return (
    <group position={position}>
      <mesh 
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick(id)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={isSelected ? 1 : hovered ? 0.7 : 0.4}
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>
      
      {/* Enhanced glow effect */}
      <mesh>
        <sphereGeometry args={[size * 1.8, 16, 16]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={0.3}
          transparent
          opacity={hovered || isSelected ? 0.5 : 0.2}
        />
      </mesh>
      
      {/* Ring around node */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 1.2, size * 0.05, 8, 32]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={currentColor}
          emissiveIntensity={0.6}
          transparent
          opacity={hovered || isSelected ? 0.8 : 0.4}
        />
      </mesh>
      
      {/* Type indicator particles */}
      {type === 'both' && (
        <>
          <mesh position={[size * 0.8, size * 0.8, 0]}>
            <sphereGeometry args={[size * 0.15, 8, 8]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1} />
          </mesh>
          <mesh position={[-size * 0.8, -size * 0.8, 0]}>
            <sphereGeometry args={[size * 0.15, 8, 8]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1} />
          </mesh>
        </>
      )}
    </group>
  )
}

interface Connection3DProps {
  start: [number, number, number]
  end: [number, number, number]
  value: number
}

function ConnectionLine({ start, end, value }: Connection3DProps) {
  const points = useMemo(() => [new THREE.Vector3(...start), new THREE.Vector3(...end)], [start, end])
  const width = Math.max(0.02, Math.min(0.1, Math.sqrt(value) * 0.01))
  
  return (
    <Line
      points={points}
      color="#ef4444"
      lineWidth={width}
      opacity={0.4}
    />
  )
}

interface Network3DProps {
  transactionFlows: TransactionFlow[]
}

export function Network3D({ transactionFlows }: Network3DProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const { nodes, links } = useMemo(() => {
    if (!transactionFlows || transactionFlows.length === 0) {
      return { nodes: [], links: [] }
    }

    const nodeMap = new Map<string, { 
      id: string
      value: number
      type: 'sender' | 'receiver' | 'both'
      inValue: number
      outValue: number
      txs: number
    }>()

    const linkData: Array<{ source: string; target: string; value: number }> = []

    transactionFlows.forEach((tx) => {
      if (!nodeMap.has(tx.from)) {
        nodeMap.set(tx.from, { 
          id: tx.from, 
          value: 0, 
          type: 'sender',
          inValue: 0,
          outValue: 0,
          txs: 0
        })
      }
      const fromNode = nodeMap.get(tx.from)!
      fromNode.outValue += tx.amount
      fromNode.value += tx.amount
      fromNode.txs += 1
      if (fromNode.type === 'receiver') fromNode.type = 'both'

      if (!nodeMap.has(tx.to)) {
        nodeMap.set(tx.to, { 
          id: tx.to, 
          value: 0, 
          type: 'receiver',
          inValue: 0,
          outValue: 0,
          txs: 0
        })
      }
      const toNode = nodeMap.get(tx.to)!
      toNode.inValue += tx.amount
      toNode.value += tx.amount
      toNode.txs += 1
      if (toNode.type === 'sender') toNode.type = 'both'

      linkData.push({
        source: tx.from,
        target: tx.to,
        value: tx.amount,
      })
    })

    const sortedNodes = Array.from(nodeMap.values()).sort((a, b) => b.value - a.value)
    const topNodes = sortedNodes.slice(0, 30)
    const topNodeIds = new Set(topNodes.map(n => n.id))
    const filteredLinks = linkData.filter(l => topNodeIds.has(l.source) || topNodeIds.has(l.target))

    // Position nodes in 3D space (spherical distribution)
    const positionedNodes = topNodes.map((node, index) => {
      const phi = Math.acos(-1 + (2 * index) / topNodes.length)
      const theta = Math.sqrt(topNodes.length * Math.PI) * phi
      const radius = 3
      const x = radius * Math.cos(theta) * Math.sin(phi)
      const y = radius * Math.sin(theta) * Math.sin(phi)
      const z = radius * Math.cos(phi)
      
      return {
        ...node,
        position: [x, y, z] as [number, number, number],
        inValue: node.inValue,
        outValue: node.outValue,
        txs: node.txs || 0
      }
    })

    const positionedLinks = filteredLinks.map(link => {
      const sourceNode = positionedNodes.find(n => n.id === link.source)
      const targetNode = positionedNodes.find(n => n.id === link.target)
      if (sourceNode && targetNode) {
        return {
          ...link,
          start: sourceNode.position,
          end: targetNode.position
        }
      }
      return null
    }).filter(Boolean) as Array<{ source: string; target: string; value: number; start: [number, number, number]; end: [number, number, number] }>

    return { nodes: positionedNodes, links: positionedLinks }
  }, [transactionFlows])

  if (transactionFlows.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌐</div>
          <p className="text-gray-400 text-lg mb-2">No transaction data available</p>
          <p className="text-gray-500 text-sm">Waiting for transactions to build 3D network...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🌐 3D Network Graph</h3>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Senders</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Receivers</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-purple-500" />
            <span>Both</span>
          </div>
        </div>
      </div>

      <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-1">Nodes</p>
            <p className="text-white font-bold text-lg">{nodes.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Connections</p>
            <p className="text-white font-bold text-lg">{links.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Transactions</p>
            <p className="text-white font-bold text-lg">{transactionFlows.length}</p>
          </div>
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-black" style={{ height: '600px' }}>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={60} />
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-5, -5, -5]} intensity={0.5} color="#8b5cf6" />
          
          {/* Enhanced fiber connections with multiple strands */}
          {links.map((link, index) => {
            const baseConnection = (
              <ConnectionLine
                key={`${link.source}-${link.target}-${index}`}
                start={link.start}
                end={link.end}
                value={link.value}
              />
            )
            
            // Add additional fiber strands for visual richness
            const strands = []
            for (let i = 0; i < 2; i++) {
              const offset = (i - 0.5) * 0.1
              const midPoint = [
                (link.start[0] + link.end[0]) / 2 + offset,
                (link.start[1] + link.end[1]) / 2 + offset,
                (link.start[2] + link.end[2]) / 2 + offset
              ]
              
              strands.push(
                <line key={`strand-${index}-${i}`}>
                  <bufferGeometry>
                    <bufferAttribute
                      attach="attributes-position"
                      count={3}
                      array={new Float32Array([
                        ...link.start,
                        ...midPoint,
                        ...link.end
                      ])}
                      itemSize={3}
                    />
                  </bufferGeometry>
                  <lineBasicMaterial 
                    color={i === 0 ? '#8b5cf6' : '#3b82f6'} 
                    transparent 
                    opacity={0.2}
                    linewidth={0.5}
                  />
                </line>
              )
            }
            
            return (
              <group key={`connection-group-${index}`}>
                {baseConnection}
                {strands}
              </group>
            )
          })}
          
          {/* Nodes */}
          {nodes.map((node) => (
            <NodeSphere
              key={node.id}
              position={node.position}
              id={node.id}
              value={node.value}
              type={node.type}
              isSelected={selectedNode === node.id}
              onClick={setSelectedNode}
              inValue={node.inValue}
              outValue={node.outValue}
              txs={node.txs}
            />
          ))}
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={5}
            maxDistance={15}
            autoRotate
            autoRotateSpeed={1}
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-xs text-gray-300">
          <p className="mb-2 font-semibold">3D Network:</p>
          <p>🖱️ Drag to rotate</p>
          <p>🔍 Scroll to zoom</p>
          <p>👆 Click nodes for details</p>
          <p>🌐 Nodes float in 3D space</p>
        </div>
      </div>

      {/* Node Details Modal */}
      {selectedNode && (() => {
        const node = nodes.find(n => n.id === selectedNode)
        if (!node) return null
        
        return (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedNode(null)}>
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">🌐 Node Details</h3>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Address</p>
                  <p className="text-white font-mono text-sm break-all">{formatAddress(node.id)}</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Type</p>
                    <p className={`font-semibold ${
                      node.type === 'sender' ? 'text-orange-400' :
                      node.type === 'receiver' ? 'text-green-400' : 'text-purple-400'
                    }`}>
                      {node.type === 'sender' ? 'Sender' : node.type === 'receiver' ? 'Receiver' : 'Both'}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Transactions</p>
                    <p className="text-white font-bold text-lg">{node.txs}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Total Value</p>
                    <p className="text-white font-bold text-lg">{node.value.toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Total In</p>
                    <p className="text-green-400 font-bold text-xl">{node.inValue.toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Total Out</p>
                    <p className="text-orange-400 font-bold text-xl">{node.outValue.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <a
                    href={`https://www.mintscan.io/lava/account/${node.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-center transition-colors"
                  >
                    View on Mintscan →
                  </a>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

