"use client";

import { useState } from "react";
import { MessageSquare, Users, Zap } from "lucide-react";
import { ChatInterface } from "@/components/query/ChatInterface";
import { SwarmResults } from "@/components/query/SwarmResults";
import type { Agent, ChatMessage } from "@/types";
import { cn } from "@/lib/utils";

const DEMO_AGENTS: Agent[] = [
  { id: "1", user_id: "u1", name: "Sarah Chen", avatar_url: "", role_title: "CEO", expertise_tags: ["Strategy", "Leadership"], description: "", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 12, created_at: "", updated_at: "" },
  { id: "2", user_id: "u2", name: "Marcus Johnson", avatar_url: "", role_title: "CTO", expertise_tags: ["Architecture", "Cloud", "AI/ML"], description: "", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 24, created_at: "", updated_at: "" },
  { id: "3", user_id: "u3", name: "Emily Rodriguez", avatar_url: "", role_title: "Head of Engineering", expertise_tags: ["Backend", "DevOps"], description: "", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 18, created_at: "", updated_at: "" },
  { id: "5", user_id: "u5", name: "Dr. Priya Patel", avatar_url: "", role_title: "Data Scientist", expertise_tags: ["ML", "Python", "NLP"], description: "", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 31, created_at: "", updated_at: "" },
  { id: "6", user_id: "u6", name: "Jordan Taylor", avatar_url: "", role_title: "Product Manager", expertise_tags: ["Product", "UX"], description: "", status: "idle", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 15, created_at: "", updated_at: "" },
];

type QueryMode = "single" | "multi" | "swarm";

interface SwarmResultData {
  synthesized_response: string;
  individual_responses: {
    agent_id: string;
    agent_name: string;
    response: string;
    relevance_score: number;
  }[];
}

export default function QueryPage() {
  const [mode, setMode] = useState<QueryMode>("swarm");
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [swarmResult, setSwarmResult] = useState<SwarmResultData | null>(null);

  const modes = [
    { id: "single" as const, label: "Talk to One", icon: MessageSquare },
    { id: "multi" as const, label: "Talk to Many", icon: Users },
    { id: "swarm" as const, label: "Swarm Query", icon: Zap },
  ];

  const toggleAgent = (id: string) => {
    setSelectedAgents((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleSend = (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      if (mode === "swarm") {
        setSwarmResult({
          synthesized_response: `Based on insights from across the organization:\n\n**Summary:** ${text}\n\nThe engineering team reports that the current sprint is on track with 3 major features in progress. The data science team has completed the NLP model training with 94% accuracy. Marketing is preparing the Q2 launch campaign, and the product team has finalized the roadmap for the next quarter.\n\n**Key Takeaway:** Cross-functional alignment is strong, with the main bottleneck being the cloud infrastructure migration timeline.`,
          individual_responses: DEMO_AGENTS.slice(0, 4).map((a) => ({
            agent_id: a.id,
            agent_name: a.name,
            response: `From ${a.role_title} perspective: This relates to our ${a.expertise_tags[0]} work. We're making solid progress on current initiatives and have identified key areas for improvement in our domain.`,
            relevance_score: Math.random() * 0.4 + 0.6,
          })),
        });
      } else {
        const agentName =
          mode === "single" && selectedAgents.length > 0
            ? DEMO_AGENTS.find((a) => a.id === selectedAgents[0])?.name ||
              "Agent"
            : "Synapse";
        const reply: ChatMessage = {
          id: `msg-${Date.now()}-reply`,
          role: "assistant",
          content: `Based on my knowledge base, here's what I can tell you about "${text}":\n\nThis is a great question. From my expertise area, I can share that our team has been actively working on related initiatives. The key insights are:\n\n1. Current progress is ahead of schedule\n2. We've identified 3 optimization opportunities\n3. Cross-team collaboration has been very effective this quarter\n\nWould you like me to dive deeper into any of these areas?`,
          agent_name: agentName,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, reply]);
      }
    }, 1500);
  };

  return (
    <div className="h-[calc(100vh-0px)] flex flex-col">
      {/* Header */}
      <div className="p-4 pb-0">
        <h1 className="text-sm font-semibold text-white mb-3">
          Query Interface
        </h1>

        {/* Mode Tabs */}
        <div className="flex gap-4 border-b border-white/[0.04]">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                setSwarmResult(null);
              }}
              className={cn(
                "flex items-center gap-1.5 pb-2 text-xs transition border-b-2 -mb-px",
                mode === m.id
                  ? "border-red-600 text-white"
                  : "border-transparent text-neutral-500 hover:text-neutral-300"
              )}
            >
              <m.icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden p-4 gap-3">
        {/* Agent Selector */}
        {mode !== "swarm" && (
          <div className="w-56 bg-[#121214] border border-white/[0.04] rounded-lg p-3 overflow-y-auto shrink-0">
            <h3 className="text-xs font-medium text-neutral-400 mb-2 uppercase tracking-wide">
              {mode === "single" ? "Select Agent" : "Select Agents"}
            </h3>
            <div className="space-y-1">
              {DEMO_AGENTS.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => {
                    if (mode === "single") setSelectedAgents([agent.id]);
                    else toggleAgent(agent.id);
                  }}
                  className={cn(
                    "w-full text-left px-2.5 py-2 rounded-md transition flex items-center gap-2",
                    selectedAgents.includes(agent.id)
                      ? "bg-red-600/10 border border-red-600/20"
                      : "hover:bg-white/[0.03] border border-transparent"
                  )}
                >
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white",
                      selectedAgents.includes(agent.id)
                        ? "bg-red-600"
                        : "bg-white/[0.06]"
                    )}
                  >
                    {agent.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <div className="text-xs text-white">{agent.name}</div>
                    <div className="text-[10px] text-neutral-600">
                      {agent.role_title}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat / Results */}
        <div className="flex-1 flex flex-col">
          {mode === "swarm" && swarmResult ? (
            <SwarmResults
              result={swarmResult}
              onClear={() => setSwarmResult(null)}
            />
          ) : (
            <ChatInterface
              messages={messages}
              onSend={handleSend}
              mode={mode}
              selectedCount={
                mode === "swarm" ? DEMO_AGENTS.length : selectedAgents.length
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
