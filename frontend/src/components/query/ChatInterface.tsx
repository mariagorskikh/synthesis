"use client";

import React, { useRef, useEffect, useState } from "react";
import { Send, Bot, User, Users, Zap } from "lucide-react";
import { cn, formatDate, getInitials } from "@/lib/utils";
import type { ChatMessage } from "@/types";

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSend: (text: string) => void;
  mode: "single" | "multi" | "swarm";
  selectedCount: number;
}

export function ChatInterface({
  messages,
  onSend,
  mode,
  selectedCount,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const placeholderText =
    mode === "swarm"
      ? "Ask the entire mesh..."
      : mode === "multi"
      ? `Ask ${selectedCount} agents...`
      : selectedCount > 0
      ? "Ask this agent..."
      : "Select an agent first...";

  return (
    <div className="flex h-full flex-col rounded-lg border border-white/[0.04] bg-[#121214]">
      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-white/[0.04] px-4 py-2.5">
        {mode === "swarm" ? (
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600/15">
            <Zap className="h-3.5 w-3.5 text-red-400" />
          </div>
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.05]">
            {mode === "multi" ? (
              <Users className="h-3.5 w-3.5 text-neutral-400" />
            ) : (
              <Bot className="h-3.5 w-3.5 text-neutral-400" />
            )}
          </div>
        )}
        <div>
          <p className="text-xs font-medium text-neutral-200">
            {mode === "swarm"
              ? "Swarm Query"
              : mode === "multi"
              ? `${selectedCount} Agents`
              : selectedCount > 0
              ? "Agent Chat"
              : "No Agent"}
          </p>
          <p className="text-[0.65rem] text-neutral-600">
            {mode === "swarm"
              ? "Query entire organization"
              : mode === "multi"
              ? "Multi-agent query"
              : "One-on-one conversation"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <Bot className="mx-auto h-8 w-8 text-neutral-800" />
              <p className="mt-2 text-xs text-neutral-600">
                {mode === "swarm"
                  ? "Query all agents simultaneously"
                  : "Start a conversation"}
              </p>
              {mode === "swarm" && (
                <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                  {[
                    "What are the blockers across all teams?",
                    "Who has expertise in Kubernetes?",
                    "Summarize this week's progress",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => onSend(suggestion)}
                      className="text-[0.65rem] px-2.5 py-1 rounded-md bg-white/[0.03] text-neutral-500 hover:bg-red-600/5 hover:text-red-400 transition border border-white/[0.04] hover:border-red-600/20"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-2",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {msg.role === "assistant" && (
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-[9px] font-bold text-neutral-400">
                {msg.agent_name ? getInitials(msg.agent_name) : "AI"}
              </div>
            )}

            <div
              className={cn(
                "max-w-[80%] rounded-lg px-3 py-2",
                msg.role === "user"
                  ? "bg-red-600/10 border border-red-600/20 text-neutral-200"
                  : "bg-white/[0.03] border border-white/[0.04] text-neutral-300"
              )}
            >
              {msg.role === "assistant" && msg.agent_name && (
                <p className="mb-0.5 text-[0.65rem] font-medium text-red-400">
                  {msg.agent_name}
                </p>
              )}
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              <p className="text-[0.6rem] text-neutral-700 mt-1">
                {formatDate(msg.timestamp)}
              </p>
            </div>

            {msg.role === "user" && (
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.05]">
                <User className="h-3 w-3 text-neutral-500" />
              </div>
            )}
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/[0.04] p-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholderText}
            disabled={mode !== "swarm" && selectedCount === 0}
            className="flex-1 h-8 rounded-md border border-white/[0.06] bg-white/[0.03] px-3 text-sm text-[#ededed] placeholder:text-neutral-600 focus:border-red-600/30 focus:outline-none focus:ring-1 focus:ring-red-600/50 disabled:opacity-50 transition-colors duration-150"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || (mode !== "swarm" && selectedCount === 0)}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
