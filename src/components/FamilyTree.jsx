import { useState, useMemo, useEffect } from 'react'
import { ReactFlow, Background, Controls, useNodesState, useEdgesState } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import MemberNode from './MemberNode'
import { useTheme } from '../hooks/useTheme'
import { buildTreeLayout } from '../utils/treeLayout'

const nodeTypes = { memberNode: MemberNode }

const DOT_COLOR = { light: '#e7e5e4', warm: '#d4c6ac', dark: '#292524' }

export default function FamilyTree({ members }) {
  const [fullscreen, setFullscreen] = useState(false)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  const { theme } = useTheme()

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const { nodes: layoutNodes, edges: layoutEdges } = useMemo(
    () => buildTreeLayout(members),
    [members]
  )

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutEdges)

  // Only rerun when the graph's topology actually changes — prevents React
  // Query refetches (which return new array identities but identical data)
  // from wiping out drag/position state the user just set.
  const nodeFingerprint = useMemo(() => layoutNodes.map(n => `${n.id}:${n.data.docCount}`).join('|'), [layoutNodes])
  const edgeFingerprint = useMemo(() => layoutEdges.map(e => `${e.source}-${e.target}`).join('|'), [layoutEdges])

  useEffect(() => {
    setNodes(layoutNodes)
    setEdges(layoutEdges)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeFingerprint, edgeFingerprint])

  // Close fullscreen on Escape
  useEffect(() => {
    if (!fullscreen) return
    function handleKey(e) { if (e.key === 'Escape') setFullscreen(false) }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [fullscreen])

  const containerClass = fullscreen
    ? 'fixed inset-0 z-50 bg-surface'
    : 'relative w-full h-[min(70vh,620px)] md:h-[520px]'

  return (
    <div className={containerClass}>
      {fullscreen && (
        <button
          onClick={() => setFullscreen(false)}
          className="absolute top-3 right-3 z-10 min-h-11 px-3 bg-surface-card border border-stone-200 rounded-lg text-sm font-medium text-text-secondary hover:bg-surface-hover transition-colors shadow-sm"
        >
          Exit fullscreen
        </button>
      )}
      {!fullscreen && (
        <button
          onClick={() => setFullscreen(true)}
          aria-label="Open family tree fullscreen"
          className="absolute top-3 right-3 z-10 w-11 h-11 flex items-center justify-center bg-surface-card/90 backdrop-blur border border-stone-200/60 rounded-lg text-text-muted hover:text-text-secondary transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>
        </button>
      )}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.02, minZoom: 0.5 }}
        minZoom={0.2}
        maxZoom={2}
      >
        <Background color={DOT_COLOR[theme] || DOT_COLOR.light} gap={24} size={1} />
        <Controls className="!rounded-xl !shadow-lg !shadow-black/10" />
      </ReactFlow>
      {isMobile && !fullscreen && (
        <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-10 rounded-full bg-surface-card/90 backdrop-blur px-3 py-1 text-[11px] text-text-muted border border-stone-200/60">
          Pinch to zoom
        </p>
      )}
    </div>
  )
}
