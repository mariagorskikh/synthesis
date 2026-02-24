"use client";

import { BarChart3, TrendingUp, Users, MessageSquare, Brain, Clock } from "lucide-react";

const HOURLY_DATA = [
  4, 6, 2, 1, 0, 1, 3, 12, 18, 22, 19, 15, 20, 24, 21, 17, 14, 18, 11, 8, 5,
  3, 2, 1,
];
const DAILY_DATA = [45, 52, 38, 67, 71, 23, 31];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AnalyticsPage() {
  const maxHourly = Math.max(...HOURLY_DATA);
  const maxDaily = Math.max(...DAILY_DATA);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-red-500" />
        <h1 className="text-sm font-semibold text-white">Analytics</h1>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Total Queries (7d)",
            value: "327",
            change: "+12%",
            icon: MessageSquare,
            dot: "bg-red-500",
          },
          {
            label: "Active Agents",
            value: "4/6",
            change: "67%",
            icon: Users,
            dot: "bg-emerald-500",
          },
          {
            label: "Avg Response Time",
            value: "1.2s",
            change: "-8%",
            icon: Clock,
            dot: "bg-amber-500",
          },
          {
            label: "Knowledge Docs",
            value: "108",
            change: "+24",
            icon: Brain,
            dot: "bg-rose-500",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#121214] border border-white/[0.04] rounded-lg p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${stat.dot}`} />
                <stat.icon className="w-3.5 h-3.5 text-neutral-600" />
              </div>
              <span className="text-[10px] text-emerald-400 font-medium">
                {stat.change}
              </span>
            </div>
            <div className="text-xl font-semibold text-white stat-num">
              {stat.value}
            </div>
            <div className="text-[10px] text-neutral-600 mt-0.5">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {/* Queries by hour */}
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <h3 className="text-xs font-medium text-white mb-3 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-red-500" />
            Queries Today (by hour)
          </h3>
          <div className="flex items-end gap-0.5 h-32">
            {HOURLY_DATA.map((val, i) => (
              <div
                key={i}
                className="flex-1 flex flex-col items-center gap-0.5"
              >
                <div
                  className="w-full bg-gradient-to-t from-red-600/50 to-rose-500/50 rounded-t-sm min-h-[2px] transition-all hover:from-red-500/70 hover:to-rose-400/70"
                  style={{ height: `${(val / maxHourly) * 100}%` }}
                />
                {i % 4 === 0 && (
                  <span className="text-[8px] text-neutral-600">{i}h</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Queries by day */}
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <h3 className="text-xs font-medium text-white mb-3 flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-red-500" />
            Queries This Week
          </h3>
          <div className="flex items-end gap-2 h-32">
            {DAILY_DATA.map((val, i) => (
              <div
                key={i}
                className="flex-1 flex flex-col items-center gap-1"
              >
                <span className="text-[10px] text-neutral-500">{val}</span>
                <div
                  className="w-full bg-gradient-to-t from-red-700/50 to-red-500/50 rounded-t-md min-h-[2px] transition-all hover:from-red-600/70 hover:to-red-400/70"
                  style={{ height: `${(val / maxDaily) * 100}%` }}
                />
                <span className="text-[10px] text-neutral-600">{DAYS[i]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Agent Activity Rankings */}
      <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
        <h3 className="text-xs font-medium text-white mb-3">
          Agent Activity Rankings
        </h3>
        <div className="space-y-2">
          {[
            { name: "Dr. Priya Patel", role: "Data Scientist", queries: 67, knowledge: 31, connections: 4 },
            { name: "Marcus Johnson", role: "CTO", queries: 52, knowledge: 24, connections: 5 },
            { name: "Emily Rodriguez", role: "Head of Engineering", queries: 48, knowledge: 18, connections: 4 },
            { name: "Jordan Taylor", role: "Product Manager", queries: 41, knowledge: 15, connections: 3 },
            { name: "Sarah Chen", role: "CEO", queries: 38, knowledge: 12, connections: 4 },
            { name: "Alex Kim", role: "Marketing Lead", queries: 24, knowledge: 8, connections: 2 },
          ].map((agent, i) => (
            <div key={agent.name} className="flex items-center gap-3 py-1.5">
              <span className="text-xs font-mono text-neutral-600 w-5">
                #{i + 1}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white font-medium">
                    {agent.name}
                  </span>
                  <span className="text-[10px] text-neutral-600">
                    {agent.role}
                  </span>
                </div>
                <div className="w-full bg-white/[0.04] rounded-full h-1 mt-1">
                  <div
                    className="h-1 rounded-full bg-gradient-to-r from-red-600 to-rose-500"
                    style={{ width: `${(agent.queries / 67) * 100}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-neutral-600">
                <span>{agent.queries} queries</span>
                <span>{agent.knowledge} docs</span>
                <span>{agent.connections} links</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
