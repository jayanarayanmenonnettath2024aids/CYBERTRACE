import React, { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Terminal, Globe } from 'lucide-react';

const CustomNode = ({ data }) => {
  const isNetwork = data.type === 'network';
  const Icon = isNetwork ? Globe : Terminal;
  
  return (
    <div className={`px-4 py-3 rounded-lg shadow-xl border-2 ${isNetwork ? 'border-amber-500/50 bg-amber-500/10' : 'border-rose-500/50 bg-rose-500/10'} min-w-[150px] backdrop-blur-md`}>
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-md ${isNetwork ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="text-sm font-bold text-slate-200">{data.label}</div>
          <div className="text-xs text-slate-400 uppercase tracking-wider mt-0.5">{data.type}</div>
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  process: CustomNode,
  network: CustomNode,
  unknown: CustomNode,
};

export default function AttackGraph({ graphData }) {
  // Simple layout logic for MVP since NetworkX didn't provide coordinates
  const initialNodes = useMemo(() => {
    if (!graphData?.nodes) return [];
    return graphData.nodes.map((node, index) => ({
      id: node.id,
      type: node.data.type || 'unknown',
      position: { x: 250 * (index % 3), y: 150 * Math.floor(index / 3) },
      data: node.data,
    }));
  }, [graphData]);

  const initialEdges = useMemo(() => {
    if (!graphData?.edges) return [];
    return graphData.edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      animated: true,
      style: { stroke: '#f43f5e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#f43f5e' },
    }));
  }, [graphData]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update when graphData changes
  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        className="bg-slate-950"
        defaultEdgeOptions={{ zIndex: 0 }}
      >
        <Controls className="bg-slate-800 border-slate-700 fill-slate-300" />
        <MiniMap 
          nodeColor={(n) => {
            if (n.type === 'network') return '#f59e0b';
            return '#f43f5e';
          }}
          maskColor="rgba(15, 23, 42, 0.8)"
          className="bg-slate-900 border-slate-800"
        />
        <Background color="#334155" gap={16} size={1} />
      </ReactFlow>
    </div>
  );
}
