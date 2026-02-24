"use client";

import { useState } from "react";
import { Settings, Users, Shield, Key, Activity, Clock, Eye, EyeOff, Check } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

const DEMO_USERS = [
  { id: "u1", name: "Sarah Chen", email: "sarah@synapse.ai", role: "admin", team: "Executive", lastActive: "2024-03-13T15:30:00Z" },
  { id: "u2", name: "Marcus Johnson", email: "marcus@synapse.ai", role: "admin", team: "Engineering", lastActive: "2024-03-13T14:45:00Z" },
  { id: "u3", name: "Emily Rodriguez", email: "emily@synapse.ai", role: "manager", team: "Engineering", lastActive: "2024-03-13T16:00:00Z" },
  { id: "u4", name: "Alex Kim", email: "alex@synapse.ai", role: "employee", team: "Marketing", lastActive: "2024-03-12T11:00:00Z" },
  { id: "u5", name: "Dr. Priya Patel", email: "priya@synapse.ai", role: "employee", team: "Data Science", lastActive: "2024-03-13T16:20:00Z" },
  { id: "u6", name: "Jordan Taylor", email: "jordan@synapse.ai", role: "manager", team: "Product", lastActive: "2024-03-13T10:00:00Z" },
];

const DEMO_AUDIT = [
  { id: "al1", user: "Sarah Chen", action: "Swarm query executed", details: "Query: 'What are Q1 blockers?'", time: "2024-03-13T15:30:00Z" },
  { id: "al2", user: "Marcus Johnson", action: "Agent updated", details: "Updated expertise tags", time: "2024-03-13T14:45:00Z" },
  { id: "al3", user: "Dr. Priya Patel", action: "Knowledge uploaded", details: "3 research papers (12 chunks)", time: "2024-03-13T12:00:00Z" },
  { id: "al4", user: "Emily Rodriguez", action: "Connection created", details: "Connected to Dr. Priya Patel's agent", time: "2024-03-13T11:00:00Z" },
  { id: "al5", user: "Jordan Taylor", action: "Agent queried", details: "Queried Marcus's agent about architecture", time: "2024-03-12T16:00:00Z" },
  { id: "al6", user: "Alex Kim", action: "Workflow created", details: "New workflow: Customer Insight Pipeline", time: "2024-03-12T14:00:00Z" },
];

type Tab = "api-keys" | "users" | "security" | "audit";

interface ApiKeyState {
  openai: string;
  anthropic: string;
  google: string;
}

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("api-keys");
  const [apiKeys, setApiKeys] = useState<ApiKeyState>({
    openai: "",
    anthropic: "",
    google: "",
  });
  const [showKey, setShowKey] = useState<Record<string, boolean>>({
    openai: false,
    anthropic: false,
    google: false,
  });
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({
    openai: true,
    anthropic: true,
    google: false,
  });
  const [securityToggles, setSecurityToggles] = useState([true, true, false, false]);

  const tabs = [
    { id: "api-keys" as const, label: "API Keys", icon: Key },
    { id: "users" as const, label: "Users & Roles", icon: Users },
    { id: "security" as const, label: "Security", icon: Shield },
    { id: "audit" as const, label: "Audit Log", icon: Activity },
  ];

  const providers = [
    {
      key: "openai" as const,
      name: "OpenAI",
      models: "GPT-4o, GPT-4o-mini, GPT-3.5 Turbo",
    },
    {
      key: "anthropic" as const,
      name: "Anthropic",
      models: "Claude 3 Opus, Claude 3 Sonnet, Claude 3 Haiku",
    },
    {
      key: "google" as const,
      name: "Google AI",
      models: "Gemini Pro, Gemini Ultra",
    },
  ];

  const handleSaveKey = (provider: keyof ApiKeyState) => {
    if (apiKeys[provider].trim()) {
      setSavedKeys((prev) => ({ ...prev, [provider]: true }));
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Settings className="w-4 h-4 text-red-500" />
        <h1 className="text-sm font-semibold text-white">Settings</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/[0.04]">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex items-center gap-1.5 pb-2 text-xs transition border-b-2 -mb-px",
              tab === t.id
                ? "border-red-600 text-white"
                : "border-transparent text-neutral-500 hover:text-neutral-300"
            )}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* API Keys Tab */}
      {tab === "api-keys" && (
        <div className="space-y-3">
          {providers.map((provider) => (
            <div
              key={provider.key}
              className="bg-[#121214] border border-white/[0.04] rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-medium text-white">
                    {provider.name}
                  </h3>
                  <p className="text-[10px] text-neutral-600">
                    {provider.models}
                  </p>
                </div>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-medium",
                    savedKeys[provider.key]
                      ? "bg-emerald-600/10 text-emerald-400 border border-emerald-600/20"
                      : "bg-white/[0.03] text-neutral-600 border border-white/[0.06]"
                  )}
                >
                  {savedKeys[provider.key] ? "configured" : "not configured"}
                </span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type={showKey[provider.key] ? "text" : "password"}
                    value={apiKeys[provider.key]}
                    onChange={(e) =>
                      setApiKeys((prev) => ({
                        ...prev,
                        [provider.key]: e.target.value,
                      }))
                    }
                    placeholder={
                      savedKeys[provider.key]
                        ? "sk-...configured"
                        : "Enter API key..."
                    }
                    className="w-full px-3 py-1.5 pr-8 bg-white/[0.03] border border-white/[0.06] rounded-md text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-red-600/50 font-mono"
                  />
                  <button
                    onClick={() =>
                      setShowKey((prev) => ({
                        ...prev,
                        [provider.key]: !prev[provider.key],
                      }))
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-400 transition"
                  >
                    {showKey[provider.key] ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <button
                  onClick={() => handleSaveKey(provider.key)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs transition flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {tab === "users" && (
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.04]">
                <th className="text-left px-4 py-2 text-[10px] font-medium text-neutral-600 uppercase tracking-wider">
                  User
                </th>
                <th className="text-left px-4 py-2 text-[10px] font-medium text-neutral-600 uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left px-4 py-2 text-[10px] font-medium text-neutral-600 uppercase tracking-wider">
                  Team
                </th>
                <th className="text-left px-4 py-2 text-[10px] font-medium text-neutral-600 uppercase tracking-wider">
                  Role
                </th>
                <th className="text-left px-4 py-2 text-[10px] font-medium text-neutral-600 uppercase tracking-wider">
                  Last Active
                </th>
              </tr>
            </thead>
            <tbody>
              {DEMO_USERS.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-white/[0.04] hover:bg-white/[0.01]"
                >
                  <td className="px-4 py-2.5 text-xs text-white font-medium">
                    {user.name}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-neutral-500">
                    {user.email}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-neutral-500">
                    {user.team}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-[10px] font-medium",
                        user.role === "admin"
                          ? "bg-red-600/10 text-red-400 border border-red-600/20"
                          : user.role === "manager"
                          ? "bg-amber-600/10 text-amber-400 border border-amber-600/20"
                          : "bg-white/[0.03] text-neutral-500 border border-white/[0.06]"
                      )}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-neutral-600">
                    {formatDate(user.lastActive)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Security Tab */}
      {tab === "security" && (
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg p-4">
          <h3 className="text-xs font-medium text-white mb-3">
            Knowledge Access Controls
          </h3>
          <div className="space-y-2">
            {[
              "Agents can auto-respond to queries from same team",
              "Cross-team queries require manager approval",
              "Executive queries bypass approval requirements",
              "Knowledge shared by default within department",
            ].map((setting, i) => (
              <label
                key={i}
                className="flex items-center justify-between py-2 cursor-pointer"
              >
                <span className="text-xs text-neutral-400">{setting}</span>
                <button
                  onClick={() =>
                    setSecurityToggles((prev) => {
                      const next = [...prev];
                      next[i] = !next[i];
                      return next;
                    })
                  }
                  className={cn(
                    "w-8 h-5 rounded-full transition flex items-center px-0.5",
                    securityToggles[i] ? "bg-red-600" : "bg-white/[0.08]"
                  )}
                >
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      securityToggles[i] ? "translate-x-3" : "translate-x-0"
                    )}
                  />
                </button>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Audit Log Tab */}
      {tab === "audit" && (
        <div className="bg-[#121214] border border-white/[0.04] rounded-lg overflow-hidden">
          <div className="divide-y divide-white/[0.04]">
            {DEMO_AUDIT.map((entry) => (
              <div
                key={entry.id}
                className="px-4 py-3 flex items-center gap-3 hover:bg-white/[0.01]"
              >
                <Clock className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-white">
                      {entry.user}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {entry.action}
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-600">
                    {entry.details}
                  </p>
                </div>
                <span className="text-[10px] text-neutral-600 shrink-0">
                  {formatDate(entry.time)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
