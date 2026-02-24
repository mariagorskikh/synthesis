"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bot,
  Network,
  MessageSquare,
  Users,
  Workflow,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Agent", href: "/my-agent", icon: Bot },
  { label: "Canvas", href: "/canvas", icon: Network },
  { label: "Query", href: "/query", icon: MessageSquare },
  { label: "Agents", href: "/agents", icon: Users },
  { label: "Workflows", href: "/workflows", icon: Workflow },
  { label: "Settings", href: "/admin", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col bg-[#0a0a0b] transition-all duration-300 ease-in-out",
        "border-r border-white/[0.04]",
        isExpanded ? "w-[220px]" : "w-14"
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Brand */}
      <div className="flex h-12 items-center gap-2.5 px-3.5 shrink-0">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 28 28"
            className="h-7 w-7"
            fill="none"
          >
            <polygon
              points="14,1 25.5,7.5 25.5,20.5 14,27 2.5,20.5 2.5,7.5"
              fill="#dc2626"
              opacity="0.9"
            />
            <text
              x="14"
              y="18"
              textAnchor="middle"
              fill="white"
              fontSize="13"
              fontWeight="700"
              fontFamily="Space Grotesk, sans-serif"
            >
              S
            </text>
          </svg>
        </div>
        {isExpanded && (
          <span className="text-xs font-semibold uppercase tracking-widest text-[#ededed] whitespace-nowrap"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            SYNAPSE
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-1.5 py-3">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            pathname?.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-all duration-150",
                isActive
                  ? "bg-red-600/[0.08] text-red-400"
                  : "text-neutral-500 hover:bg-white/[0.03] hover:text-neutral-300"
              )}
              title={!isExpanded ? item.label : undefined}
            >
              {/* Active left border */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2px] rounded-r bg-red-600" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-red-400"
                    : "text-neutral-600 group-hover:text-neutral-400"
                )}
              />
              {isExpanded && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="shrink-0 border-t border-white/[0.04] p-1.5">
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex w-full items-center justify-center rounded-md p-2 text-neutral-600 transition-colors hover:bg-white/[0.03] hover:text-neutral-400"
          aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          {isExpanded ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>
      </div>
    </aside>
  );
}
