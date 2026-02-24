"use client";

import { useState } from "react";
import { Users, Search, Filter } from "lucide-react";
import { AgentCard } from "@/components/agent/AgentCard";
import type { Agent } from "@/types";

const DEMO_AGENTS: Agent[] = [
  { id: "1", user_id: "u1", name: "Sarah Chen", avatar_url: "", role_title: "CEO", expertise_tags: ["Strategy", "Leadership", "Fundraising", "Operations"], description: "Chief Executive Officer with 15 years in tech leadership. Expert in scaling organizations from seed to Series C.", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 12, created_at: "2024-01-15", updated_at: "2024-03-10" },
  { id: "2", user_id: "u2", name: "Marcus Johnson", avatar_url: "", role_title: "CTO", expertise_tags: ["Architecture", "Cloud", "AI/ML", "System Design"], description: "Chief Technology Officer leading engineering org. Deep expertise in distributed systems and AI infrastructure.", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 24, created_at: "2024-01-15", updated_at: "2024-03-12" },
  { id: "3", user_id: "u3", name: "Emily Rodriguez", avatar_url: "", role_title: "Head of Engineering", expertise_tags: ["Backend", "DevOps", "Kubernetes", "Go", "Rust"], description: "Leads the platform engineering team. Kubernetes expert, previously at Google Cloud.", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 18, created_at: "2024-02-01", updated_at: "2024-03-11" },
  { id: "4", user_id: "u4", name: "Alex Kim", avatar_url: "", role_title: "Marketing Lead", expertise_tags: ["Growth", "Content", "Analytics", "SEO", "Brand"], description: "Drives marketing strategy and growth. Expert in B2B SaaS marketing and content strategy.", status: "idle", llm_provider: "openai", llm_model: "gpt-4o-mini", config: {}, knowledge_count: 8, created_at: "2024-02-10", updated_at: "2024-03-08" },
  { id: "5", user_id: "u5", name: "Dr. Priya Patel", avatar_url: "", role_title: "Data Scientist", expertise_tags: ["ML", "Python", "NLP", "Statistics", "Deep Learning"], description: "Lead data scientist focused on NLP and recommendation systems. PhD from MIT.", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 31, created_at: "2024-02-15", updated_at: "2024-03-13" },
  { id: "6", user_id: "u6", name: "Jordan Taylor", avatar_url: "", role_title: "Product Manager", expertise_tags: ["Product", "UX", "Roadmap", "Agile", "User Research"], description: "Senior PM owning the core product experience. 8 years in product management across B2B and B2C.", status: "idle", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 15, created_at: "2024-02-20", updated_at: "2024-03-09" },
];

const ALL_TAGS = Array.from(
  new Set(DEMO_AGENTS.flatMap((a) => a.expertise_tags))
);

export default function AgentsPage() {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filtered = DEMO_AGENTS.filter((agent) => {
    if (
      search &&
      !agent.name.toLowerCase().includes(search.toLowerCase()) &&
      !agent.role_title.toLowerCase().includes(search.toLowerCase()) &&
      !agent.expertise_tags.some((t) =>
        t.toLowerCase().includes(search.toLowerCase())
      )
    ) {
      return false;
    }
    if (selectedTag && !agent.expertise_tags.includes(selectedTag)) return false;
    if (statusFilter && agent.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-4 h-4 text-red-500" />
        <h1 className="text-sm font-semibold text-white">Agents</h1>
        <span className="text-xs text-neutral-600">{DEMO_AGENTS.length}</span>
      </div>

      {/* Search + Status Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-600" />
          <input
            type="text"
            placeholder="Search by name, role, or expertise..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-md text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-red-600/50 focus:border-red-600/30"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-neutral-600" />
          {["active", "idle", "offline"].map((status) => (
            <button
              key={status}
              onClick={() =>
                setStatusFilter(statusFilter === status ? null : status)
              }
              className={`px-2.5 py-1.5 rounded-md text-xs transition capitalize ${
                statusFilter === status
                  ? "bg-red-600/10 text-red-400 border border-red-600/20"
                  : "bg-white/[0.03] text-neutral-500 hover:bg-white/[0.06] border border-transparent"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Tag Chips */}
      <div className="flex flex-wrap gap-1.5">
        {ALL_TAGS.slice(0, 12).map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            className={`px-2 py-0.5 rounded text-xs transition ${
              selectedTag === tag
                ? "bg-red-600/10 text-red-400 border border-red-600/20"
                : "bg-white/[0.03] text-neutral-500 hover:bg-white/[0.06] border border-transparent"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((agent) => (
          <AgentCard key={agent.id} agent={agent} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 text-xs text-neutral-600">
          No agents found matching your criteria.
        </div>
      )}
    </div>
  );
}
