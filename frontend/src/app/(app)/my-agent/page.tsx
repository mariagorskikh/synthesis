"use client";

import { AgentWizard } from "@/components/agent/AgentWizard";
import { Bot } from "lucide-react";

export default function MyAgentPage() {
  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-4 h-4 text-red-500" />
          <h1 className="text-sm font-semibold text-white">Create Agent</h1>
        </div>
        <p className="text-xs text-neutral-500">
          Configure your personal AI agent
        </p>
      </div>
      <AgentWizard />
    </div>
  );
}
