"use client";

import { useState } from "react";
import {
  Activity,
  Users,
  MessageSquare,
  Network,
  TrendingUp,
  LayoutDashboard,
  Zap,
} from "lucide-react";
import { OrgGraph } from "@/components/dashboard/OrgGraph";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import type { Agent, ActivityItem, OrgMetrics } from "@/types";

const DEMO_AGENTS: Agent[] = [
  { id: "1", user_id: "u1", name: "Sarah Chen", avatar_url: "", role_title: "CEO", expertise_tags: ["Strategy", "Leadership", "Fundraising"], description: "Chief Executive Officer with 15 years in tech leadership", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 12, created_at: "2024-01-15", updated_at: "2024-03-10" },
  { id: "2", user_id: "u2", name: "Marcus Johnson", avatar_url: "", role_title: "CTO", expertise_tags: ["Architecture", "Cloud", "AI/ML"], description: "Chief Technology Officer leading engineering org", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 24, created_at: "2024-01-15", updated_at: "2024-03-12" },
  { id: "3", user_id: "u3", name: "Emily Rodriguez", avatar_url: "", role_title: "Head of Engineering", expertise_tags: ["Backend", "DevOps", "Kubernetes"], description: "Leads the platform engineering team", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 18, created_at: "2024-02-01", updated_at: "2024-03-11" },
  { id: "4", user_id: "u4", name: "Alex Kim", avatar_url: "", role_title: "Marketing Lead", expertise_tags: ["Growth", "Content", "Analytics"], description: "Drives marketing strategy and growth", status: "idle", llm_provider: "openai", llm_model: "gpt-4o-mini", config: {}, knowledge_count: 8, created_at: "2024-02-10", updated_at: "2024-03-08" },
  { id: "5", user_id: "u5", name: "Dr. Priya Patel", avatar_url: "", role_title: "Data Scientist", expertise_tags: ["ML", "Python", "NLP", "Statistics"], description: "Lead data scientist focused on NLP and recommendation systems", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 31, created_at: "2024-02-15", updated_at: "2024-03-13" },
  { id: "6", user_id: "u6", name: "Jordan Taylor", avatar_url: "", role_title: "Product Manager", expertise_tags: ["Product", "UX", "Roadmap", "Agile"], description: "Senior PM owning the core product experience", status: "idle", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 15, created_at: "2024-02-20", updated_at: "2024-03-09" },
];

const DEMO_CONNECTIONS = [
  { source: "1", target: "2" },
  { source: "2", target: "3" },
  { source: "2", target: "5" },
  { source: "3", target: "5" },
  { source: "4", target: "6" },
  { source: "6", target: "3" },
  { source: "1", target: "6" },
  { source: "4", target: "1" },
];

const DEMO_ACTIVITIES: ActivityItem[] = [
  { id: "a1", type: "query", description: "Swarm query: \"What are the biggest blockers across all teams?\"", agents_involved: ["1", "2", "3", "6"], timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: "a2", type: "communication", description: "Marcus's agent asked Emily's agent about Kubernetes deployment status", agents_involved: ["2", "3"], timestamp: new Date(Date.now() - 1200000).toISOString() },
  { id: "a3", type: "knowledge_update", description: "Dr. Priya uploaded 3 new research papers to knowledge base", agents_involved: ["5"], timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: "a4", type: "query", description: "Alex queried Jordan's agent about Q2 product roadmap", agents_involved: ["4", "6"], timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: "a5", type: "agent_created", description: "New agent created for Jordan Taylor (Product Manager)", agents_involved: ["6"], timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: "a6", type: "communication", description: "Sarah's agent broadcast company-wide OKR update to all agents", agents_involved: ["1", "2", "3", "4", "5", "6"], timestamp: new Date(Date.now() - 172800000).toISOString() },
];

const DEMO_METRICS: OrgMetrics = {
  total_agents: 6,
  active_agents: 4,
  total_queries: 284,
  total_connections: 8,
  queries_today: 23,
  top_agents: [
    { id: "5", name: "Dr. Priya Patel", query_count: 67 },
    { id: "2", name: "Marcus Johnson", query_count: 52 },
    { id: "3", name: "Emily Rodriguez", query_count: 48 },
  ],
  top_topics: [
    { topic: "Architecture", count: 34 },
    { topic: "ML/AI", count: 28 },
    { topic: "Product Roadmap", count: 22 },
    { topic: "Kubernetes", count: 19 },
    { topic: "Growth Strategy", count: 15 },
  ],
  knowledge_coverage: [
    { area: "Engineering", coverage: 85 },
    { area: "Data Science", coverage: 92 },
    { area: "Product", coverage: 70 },
    { area: "Marketing", coverage: 55 },
    { area: "Leadership", coverage: 60 },
  ],
};

export default function DashboardPage() {
  const [metrics] = useState<OrgMetrics>(DEMO_METRICS);
  const [agents] = useState<Agent[]>(DEMO_AGENTS);
  const [activities] = useState<ActivityItem[]>(DEMO_ACTIVITIES);

  const statCards = [
    { label: "TOTAL AGENTS", value: metrics.total_agents, icon: Users, dot: "bg-red-500" },
    { label: "ACTIVE", value: metrics.active_agents, icon: Activity, dot: "bg-emerald-500" },
    { label: "QUERIES TODAY", value: metrics.queries_today, icon: MessageSquare, dot: "bg-amber-500" },
    { label: "CONNECTIONS", value: metrics.total_connections, icon: Network, dot: "bg-rose-500" },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <LayoutDashboard className="w-4 h-4 text-red-500" />
        <h1 className="text-sm font-semibold text-white">Dashboard</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="bg-[#121214] border border-white/[0.04] rounded-lg p-3"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className={`w-1.5 h-1.5 rounded-full ${stat.dot}`} />
              <span className="text-xs text-neutral-500 uppercase tracking-wide">
                {stat.label}
              </span>
            </div>
            <div className="text-2xl font-semibold text-white stat-num">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-3">
        {/* Org Graph */}
        <div className="lg:col-span-2 bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-white flex items-center gap-2">
              <Network className="w-3.5 h-3.5 text-red-500" />
              Agent Mesh
            </h2>
            <span className="text-[10px] text-neutral-600">
              {agents.length} agents connected
            </span>
          </div>
          <OrgGraph agents={agents} connections={DEMO_CONNECTIONS} />
        </div>

        {/* Activity Feed */}
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <h2 className="text-sm font-medium text-white flex items-center gap-2 mb-3">
            <Activity className="w-3.5 h-3.5 text-red-500" />
            Recent Activity
          </h2>
          <ActivityFeed activities={activities} />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-2 gap-3">
        {/* Top Agents */}
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <h2 className="text-sm font-medium text-white flex items-center gap-2 mb-3">
            <TrendingUp className="w-3.5 h-3.5 text-red-500" />
            Most Queried Agents
          </h2>
          <div className="space-y-2">
            {metrics.top_agents.map((agent, i) => (
              <div
                key={agent.id}
                className="flex items-center justify-between py-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-neutral-600 w-5">
                    #{i + 1}
                  </span>
                  <span className="text-sm text-white">{agent.name}</span>
                </div>
                <span className="text-xs text-neutral-500">
                  {agent.query_count} queries
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge Coverage */}
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <h2 className="text-sm font-medium text-white flex items-center gap-2 mb-3">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            Knowledge Coverage
          </h2>
          <div className="space-y-3">
            {metrics.knowledge_coverage.map((area) => (
              <div key={area.area}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-neutral-400">{area.area}</span>
                  <span className="text-xs text-neutral-600">
                    {area.coverage}%
                  </span>
                </div>
                <div className="w-full bg-white/[0.04] rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-500 transition-all"
                    style={{ width: `${area.coverage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
