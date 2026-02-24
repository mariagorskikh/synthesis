"use client";

import { Workflow, Plus, Play, Clock, Users } from "lucide-react";

const DEMO_WORKFLOWS = [
  {
    id: "w1",
    name: "Weekly Status Synthesis",
    description:
      "Automatically queries all team leads for weekly updates and synthesizes into an executive summary",
    agents: ["Sarah Chen", "Marcus Johnson", "Emily Rodriguez", "Jordan Taylor"],
    lastRun: "2024-03-13T10:00:00Z",
    schedule: "Every Monday 9:00 AM",
    status: "active",
  },
  {
    id: "w2",
    name: "Technical Architecture Review",
    description:
      "Routes architecture proposals through CTO, Head of Eng, and Data Science for multi-perspective review",
    agents: ["Marcus Johnson", "Emily Rodriguez", "Dr. Priya Patel"],
    lastRun: "2024-03-11T14:00:00Z",
    schedule: "On demand",
    status: "active",
  },
  {
    id: "w3",
    name: "Customer Insight Pipeline",
    description:
      "Aggregates insights from Marketing, Product, and Engineering to identify customer pain points",
    agents: ["Alex Kim", "Jordan Taylor", "Emily Rodriguez"],
    lastRun: "2024-03-10T09:00:00Z",
    schedule: "Every Wednesday",
    status: "idle",
  },
  {
    id: "w4",
    name: "New Hire Onboarding Assistant",
    description:
      "Guides new employees through knowledge from every department to accelerate onboarding",
    agents: ["Sarah Chen", "Marcus Johnson", "Alex Kim", "Jordan Taylor"],
    lastRun: null,
    schedule: "Triggered on new hire",
    status: "draft",
  },
];

export default function WorkflowsPage() {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Workflow className="w-4 h-4 text-red-500" />
          <h1 className="text-sm font-semibold text-white">Workflows</h1>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md transition text-xs">
          <Plus className="w-3.5 h-3.5" />
          New Workflow
        </button>
      </div>

      <div className="grid gap-3">
        {DEMO_WORKFLOWS.map((wf) => (
          <div
            key={wf.id}
            className="bg-[#121214] border border-white/[0.04] rounded-lg p-4 hover:bg-white/[0.02] transition group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-medium text-white">{wf.name}</h3>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      wf.status === "active"
                        ? "bg-emerald-600/10 text-emerald-400 border border-emerald-600/20"
                        : wf.status === "idle"
                        ? "bg-amber-600/10 text-amber-400 border border-amber-600/20"
                        : "bg-white/[0.03] text-neutral-500 border border-white/[0.06]"
                    }`}
                  >
                    {wf.status}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mb-3">
                  {wf.description}
                </p>
                <div className="flex items-center gap-4 text-[10px] text-neutral-600">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {wf.agents.length} agents
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {wf.schedule}
                  </span>
                  {wf.lastRun && (
                    <span className="flex items-center gap-1">
                      <Play className="w-3 h-3" />
                      Last: {new Date(wf.lastRun).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <button className="opacity-0 group-hover:opacity-100 transition px-2.5 py-1 bg-red-600/10 text-red-400 rounded-md text-xs hover:bg-red-600/20 flex items-center gap-1">
                <Play className="w-3 h-3" />
                Run
              </button>
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              {wf.agents.map((name, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.03] text-[10px] text-neutral-400"
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-red-600/20 flex items-center justify-center text-[7px] font-bold text-red-400">
                    {name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  {name.split(" ")[0]}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
