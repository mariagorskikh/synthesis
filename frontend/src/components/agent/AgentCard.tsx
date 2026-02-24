"use client";

import React from "react";
import Link from "next/link";
import { Database } from "lucide-react";
import { cn, getInitials, getStatusColor, getAvatarGradient } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import type { Agent } from "@/types";

interface AgentCardProps {
  agent: Agent;
  className?: string;
}

export function AgentCard({ agent, className }: AgentCardProps) {
  const gradient = getAvatarGradient(agent.id);
  const initials = getInitials(agent.name);
  const statusColor = getStatusColor(agent.status);
  const visibleTags = agent.expertise_tags.slice(0, 3);

  return (
    <Link href={`/agents/${agent.id}`}>
      <div
        className={cn(
          "rounded-lg border border-white/[0.04] bg-[#121214] p-3 transition-all duration-150 hover:border-white/[0.08] cursor-pointer",
          className
        )}
      >
        {/* Row: avatar | name+role | status */}
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white",
                gradient
              )}
            >
              {initials}
            </div>
            <div
              className={cn(
                "absolute -bottom-px -right-px h-2 w-2 rounded-full border border-[#121214]",
                statusColor
              )}
            />
          </div>

          {/* Name + role */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-200">
              {agent.name}
            </p>
            <p className="truncate text-xs text-neutral-500">
              {agent.role_title}
            </p>
          </div>

          {/* Status dot */}
          <div
            className={cn(
              "h-2 w-2 shrink-0 rounded-full",
              statusColor
            )}
          />
        </div>

        {/* Tags */}
        {visibleTags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {visibleTags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[0.6rem]">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Knowledge count */}
        <div className="mt-2 flex items-center gap-1 text-[0.65rem] text-neutral-500">
          <Database className="h-3 w-3" />
          <span>
            {agent.knowledge_count} doc{agent.knowledge_count === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </Link>
  );
}
