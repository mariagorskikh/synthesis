"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Edge,
  type Node,
  BackgroundVariant,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AgentNode } from "@/components/canvas/AgentNode";
import { ConnectionEdge } from "@/components/canvas/ConnectionEdge";
import { CanvasToolbar } from "@/components/canvas/CanvasToolbar";
import type { Agent } from "@/types";

const DEMO_AGENTS: Agent[] = [
  { id: "1", user_id: "u1", name: "Sarah Chen", avatar_url: "", role_title: "CEO", expertise_tags: ["Strategy", "Leadership", "Fundraising"], description: "", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 12, created_at: "", updated_at: "" },
  { id: "2", user_id: "u2", name: "Marcus Johnson", avatar_url: "", role_title: "CTO", expertise_tags: ["Architecture", "Cloud", "AI/ML"], description: "", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 24, created_at: "", updated_at: "" },
  { id: "3", user_id: "u3", name: "Emily Rodriguez", avatar_url: "", role_title: "Head of Engineering", expertise_tags: ["Backend", "DevOps", "K8s"], description: "", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 18, created_at: "", updated_at: "" },
  { id: "4", user_id: "u4", name: "Alex Kim", avatar_url: "", role_title: "Marketing Lead", expertise_tags: ["Growth", "Content", "Analytics"], description: "", status: "idle", llm_provider: "openai", llm_model: "gpt-4o-mini", config: {}, knowledge_count: 8, created_at: "", updated_at: "" },
  { id: "5", user_id: "u5", name: "Dr. Priya Patel", avatar_url: "", role_title: "Data Scientist", expertise_tags: ["ML", "Python", "NLP"], description: "", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 31, created_at: "", updated_at: "" },
  { id: "6", user_id: "u6", name: "Jordan Taylor", avatar_url: "", role_title: "Product Manager", expertise_tags: ["Product", "UX", "Roadmap"], description: "", status: "idle", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 15, created_at: "", updated_at: "" },
];

function buildInitialNodes(): Node[] {
  const positions = [
    { x: 400, y: 50 },
    { x: 250, y: 200 },
    { x: 550, y: 200 },
    { x: 100, y: 380 },
    { x: 400, y: 380 },
    { x: 650, y: 380 },
  ];
  return DEMO_AGENTS.map((agent, i) => ({
    id: agent.id,
    type: "agentNode",
    position: positions[i],
    data: { agent, isActive: agent.status === "active" },
  }));
}

function buildInitialEdges(): Edge[] {
  const connections = [
    { source: "1", target: "2", animated: true },
    { source: "1", target: "4", animated: false },
    { source: "2", target: "3", animated: true },
    { source: "2", target: "5", animated: true },
    { source: "3", target: "5", animated: false },
    { source: "4", target: "6", animated: false },
    { source: "6", target: "3", animated: true },
    { source: "1", target: "6", animated: false },
  ];
  return connections.map((c, i) => ({
    id: `e${i}`,
    source: c.source,
    target: c.target,
    type: "communicationEdge",
    animated: c.animated,
    data: { messageCount: Math.floor(Math.random() * 20) + 1 },
  }));
}

export default function CanvasPage() {
  const nodeTypes = useMemo(() => ({ agentNode: AgentNode }), []);
  const edgeTypes = useMemo(() => ({ communicationEdge: ConnectionEdge }), []);
  const [nodes, , onNodesChange] = useNodesState(buildInitialNodes());
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildInitialEdges());
  const [showMinimap, setShowMinimap] = useState(true);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: "communicationEdge",
            animated: true,
            data: { messageCount: 0 },
          },
          eds
        )
      );
    },
    [setEdges]
  );

  return (
    <div className="h-screen w-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        defaultEdgeOptions={{ type: "communicationEdge" }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="rgba(255,255,255,0.03)"
        />
        <Controls className="!bg-[#121214] !border-white/[0.06]" />
        {showMinimap && (
          <MiniMap
            nodeColor={(n) =>
              n.data?.isActive ? "#dc2626" : "#404040"
            }
            maskColor="rgba(0, 0, 0, 0.7)"
            className="!bg-[#121214]/80"
          />
        )}
        <Panel position="top-left" className="!m-3">
          <div className="bg-[#121214] border border-white/[0.04] rounded-lg px-3 py-2">
            <h2 className="text-sm font-medium text-white">Canvas</h2>
            <p className="text-[10px] text-neutral-500">
              {nodes.length} agents &middot; {edges.length} connections
            </p>
          </div>
        </Panel>
        <Panel position="top-right" className="!m-3">
          <CanvasToolbar
            showMinimap={showMinimap}
            onToggleMinimap={() => setShowMinimap((v) => !v)}
          />
        </Panel>
      </ReactFlow>
    </div>
  );
}
