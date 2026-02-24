"use client";

import Link from "next/link";
import {
  Brain,
  Zap,
  Network,
  MessageSquare,
  BarChart3,
  Shield,
  ArrowRight,
  Hexagon,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Personal AI Agents",
    description:
      "Every employee creates their own AI agent, powered by their domain knowledge.",
  },
  {
    icon: Network,
    title: "Visual Agent Canvas",
    description:
      "Drag-and-drop workspace where agents form a living organizational mesh.",
  },
  {
    icon: Zap,
    title: "Swarm Intelligence",
    description:
      "Query your entire org at once. Get synthesized answers from all teams.",
  },
  {
    icon: MessageSquare,
    title: "Agent-to-Agent Chat",
    description:
      "Agents communicate autonomously, sharing knowledge in real-time.",
  },
  {
    icon: BarChart3,
    title: "Knowledge Analytics",
    description:
      "See your org's intelligence coverage, identify gaps, track knowledge flow.",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description:
      "RBAC, audit logs, knowledge access controls. Enterprise-grade from day one.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.04] bg-[#0a0a0b]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hexagon className="w-5 h-5 text-red-600" strokeWidth={2.5} />
            <span className="text-xs font-semibold text-white uppercase tracking-widest">
              Synapse
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="px-3 py-1.5 text-xs bg-red-600 hover:bg-red-700 text-white rounded-md transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-5">
            <span className="text-white">Your org&apos;s intelligence,</span>
            <br />
            <span className="gradient-text">connected.</span>
          </h1>
          <p className="text-sm text-neutral-400 max-w-lg mx-auto mb-8">
            Every employee creates a personal AI agent. Agents connect into a
            visual mesh. Query one person, a team, or your entire organization.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition"
            >
              Launch Synapse
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/canvas"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm text-neutral-300 rounded-lg hover:bg-white/5 transition border border-white/[0.06]"
            >
              View Canvas
            </Link>
          </div>
        </div>

        {/* Mesh Visualization */}
        <div className="max-w-3xl mx-auto mt-16 relative">
          <div className="aspect-video rounded-xl bg-[#121214] border border-white/[0.04] overflow-hidden relative">
            <svg
              className="absolute inset-0 w-full h-full opacity-40"
              viewBox="0 0 800 450"
            >
              <defs>
                <linearGradient
                  id="line-grad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#dc2626" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.3" />
                </linearGradient>
              </defs>
              <line x1="200" y1="120" x2="400" y2="200" stroke="url(#line-grad)" strokeWidth="1" className="edge-animated" />
              <line x1="400" y1="200" x2="600" y2="150" stroke="url(#line-grad)" strokeWidth="1" className="edge-animated" />
              <line x1="400" y1="200" x2="350" y2="330" stroke="url(#line-grad)" strokeWidth="1" className="edge-animated" />
              <line x1="200" y1="120" x2="150" y2="280" stroke="url(#line-grad)" strokeWidth="1" className="edge-animated" />
              <line x1="600" y1="150" x2="650" y2="300" stroke="url(#line-grad)" strokeWidth="1" className="edge-animated" />
              <line x1="350" y1="330" x2="650" y2="300" stroke="url(#line-grad)" strokeWidth="1" className="edge-animated" />
              {[
                { x: 200, y: 120, label: "CEO" },
                { x: 400, y: 200, label: "CTO" },
                { x: 600, y: 150, label: "Eng" },
                { x: 150, y: 280, label: "Mkt" },
                { x: 350, y: 330, label: "PM" },
                { x: 650, y: 300, label: "Data" },
              ].map((node, i) => (
                <g key={i}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="28"
                    fill="rgba(220, 38, 38, 0.08)"
                    stroke="rgba(220, 38, 38, 0.4)"
                    strokeWidth="1"
                    className="agent-glow"
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="16"
                    fill="rgba(220, 38, 38, 0.15)"
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill="white"
                    fontSize="10"
                    fontWeight="500"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-[10px] text-neutral-600 uppercase tracking-widest mb-1">
                  Live Agent Mesh
                </div>
                <div className="text-lg font-semibold gradient-text">
                  6 Agents Connected
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-lg border border-white/[0.04] bg-[#121214] p-4 hover:bg-white/[0.03] transition group"
              >
                <div className="w-8 h-8 rounded-md bg-red-600/10 flex items-center justify-center mb-3 group-hover:bg-red-600/15 transition">
                  <feature.icon className="w-4 h-4 text-red-500" />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">
                  {feature.title}
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-6 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-neutral-600">
          <div className="flex items-center gap-2">
            <Hexagon className="w-3.5 h-3.5" />
            <span>Synapse</span>
          </div>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
