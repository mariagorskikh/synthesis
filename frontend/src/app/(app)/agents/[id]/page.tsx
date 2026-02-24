"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MessageSquare,
  Database,
  Network,
  Clock,
  Zap,
  Send,
} from "lucide-react";
import Link from "next/link";
import {
  cn,
  getInitials,
  getAvatarGradient,
  getStatusColor,
  formatDate,
} from "@/lib/utils";
import type { Agent, ChatMessage } from "@/types";

const DEMO_AGENTS: Record<string, Agent> = {
  "1": { id: "1", user_id: "u1", name: "Sarah Chen", avatar_url: "", role_title: "CEO", expertise_tags: ["Strategy", "Leadership", "Fundraising", "Operations"], description: "Chief Executive Officer with 15 years in tech leadership. Expert in scaling organizations from seed to Series C. Previously VP at Stripe and founding team at two successful startups.", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 12, created_at: "2024-01-15T00:00:00Z", updated_at: "2024-03-10T00:00:00Z" },
  "2": { id: "2", user_id: "u2", name: "Marcus Johnson", avatar_url: "", role_title: "CTO", expertise_tags: ["Architecture", "Cloud", "AI/ML", "System Design"], description: "Chief Technology Officer leading engineering org of 45 engineers. Deep expertise in distributed systems and AI infrastructure. Former principal engineer at AWS.", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 24, created_at: "2024-01-15T00:00:00Z", updated_at: "2024-03-12T00:00:00Z" },
  "3": { id: "3", user_id: "u3", name: "Emily Rodriguez", avatar_url: "", role_title: "Head of Engineering", expertise_tags: ["Backend", "DevOps", "Kubernetes", "Go", "Rust"], description: "Leads the platform engineering team of 18 engineers. Kubernetes expert who built Google Cloud's container orchestration platform.", status: "active", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 18, created_at: "2024-02-01T00:00:00Z", updated_at: "2024-03-11T00:00:00Z" },
  "5": { id: "5", user_id: "u5", name: "Dr. Priya Patel", avatar_url: "", role_title: "Data Scientist", expertise_tags: ["ML", "Python", "NLP", "Statistics", "Deep Learning"], description: "Lead data scientist focused on NLP and recommendation systems. PhD from MIT in computational linguistics. Published 12 papers in top ML conferences.", status: "active", llm_provider: "anthropic", llm_model: "claude-sonnet-4-5-20250929", config: {}, knowledge_count: 31, created_at: "2024-02-15T00:00:00Z", updated_at: "2024-03-13T00:00:00Z" },
  "6": { id: "6", user_id: "u6", name: "Jordan Taylor", avatar_url: "", role_title: "Product Manager", expertise_tags: ["Product", "UX", "Roadmap", "Agile", "User Research"], description: "Senior PM owning the core product experience. 8 years across B2B/B2C products at Figma and Notion.", status: "idle", llm_provider: "openai", llm_model: "gpt-4o", config: {}, knowledge_count: 15, created_at: "2024-02-20T00:00:00Z", updated_at: "2024-03-09T00:00:00Z" },
};

export default function AgentProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const agent = DEMO_AGENTS[id] || DEMO_AGENTS["2"];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: input,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    setTimeout(() => {
      const reply: ChatMessage = {
        id: `msg-${Date.now()}-reply`,
        role: "assistant",
        content: `Thanks for asking! Based on my knowledge as ${agent.role_title}, I can share that:\n\nOur team has been making excellent progress in the ${agent.expertise_tags[0]} area. We've recently completed several key initiatives and are now focused on scaling our impact.\n\nI'd be happy to go deeper on any specific aspect of ${agent.expertise_tags.slice(0, 2).join(" or ")}. What interests you most?`,
        agent_name: agent.name,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, reply]);
    }, 1200);
  };

  return (
    <div className="p-4">
      <Link
        href="/agents"
        className="text-xs text-neutral-500 hover:text-white transition flex items-center gap-1 mb-4"
      >
        <ArrowLeft className="w-3 h-3" />
        Back to Directory
      </Link>

      <div className="grid lg:grid-cols-3 gap-3">
        {/* Profile */}
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4 space-y-4">
          <div className="text-center">
            <div
              className={cn(
                "w-16 h-16 rounded-xl bg-gradient-to-br flex items-center justify-center text-xl font-bold text-white mx-auto mb-3",
                getAvatarGradient(agent.id)
              )}
            >
              {getInitials(agent.name)}
            </div>
            <h2 className="text-sm font-semibold text-white">{agent.name}</h2>
            <p className="text-xs text-neutral-500">{agent.role_title}</p>
            <div className="flex items-center justify-center gap-1.5 mt-1.5">
              <div
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  getStatusColor(agent.status)
                )}
              />
              <span className="text-[10px] text-neutral-600 capitalize">
                {agent.status}
              </span>
            </div>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            {agent.description}
          </p>

          <div>
            <h3 className="text-[10px] font-medium text-neutral-600 uppercase tracking-wide mb-1.5">
              Expertise
            </h3>
            <div className="flex flex-wrap gap-1">
              {agent.expertise_tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded text-[10px] bg-red-600/10 text-red-400 border border-red-600/20"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2 text-xs">
              <Database className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-neutral-500">
                {agent.knowledge_count} documents indexed
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Zap className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-neutral-500">
                {agent.llm_provider} / {agent.llm_model}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Network className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-neutral-500">5 connections</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-neutral-500">
                Updated {formatDate(agent.updated_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Chat */}
        <div
          className="lg:col-span-2 bg-[#121214] border border-white/[0.04] rounded-lg flex flex-col"
          style={{ height: "calc(100vh - 140px)" }}
        >
          <div className="p-3 border-b border-white/[0.04] flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5 text-red-500" />
            <span className="text-xs font-medium text-white">
              Chat with {agent.name}&apos;s Agent
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full text-neutral-600 text-xs">
                <div className="text-center">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p>Start a conversation with {agent.name}&apos;s agent</p>
                  <p className="text-[10px] mt-1 text-neutral-700">
                    Ask about{" "}
                    {agent.expertise_tags.slice(0, 3).join(", ")}
                  </p>
                </div>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2",
                    msg.role === "user"
                      ? "bg-red-600/10 border border-red-600/20 text-white"
                      : "bg-white/[0.03] border border-white/[0.06] text-neutral-300"
                  )}
                >
                  {msg.agent_name && (
                    <div className="text-[10px] text-red-400 mb-0.5 font-medium">
                      {msg.agent_name}
                    </div>
                  )}
                  <p className="text-xs whitespace-pre-wrap">{msg.content}</p>
                  <div className="text-[10px] text-neutral-600 mt-1">
                    {formatDate(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-white/[0.04]">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder={`Ask ${agent.name}'s agent anything...`}
                className="flex-1 px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-md text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
              <button
                onClick={handleSend}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
