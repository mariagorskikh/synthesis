"use client";

import React from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn, getInitials, getStatusColor, getAvatarGradient } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import type { Agent } from "@/types";

interface AgentNodeData {
  agent: Agent;
  isActive: boolean;
  [key: string]: unknown;
}

export function AgentNode({ data }: NodeProps) {
  const { agent, isActive } = data as unknown as AgentNodeData;

  const statusColor = getStatusColor(agent.status);
  const gradient = getAvatarGradient(agent.id);
  const initials = getInitials(agent.name);
  const visibleTags = agent.expertise_tags.slice(0, 2);

  return (
    <>
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-neutral-700"
      />

      <div
        className={cn(
          "relative rounded-lg border border-white/[0.06] bg-[#121214] p-3 transition-all duration-200 max-w-[160px]",
          isActive && "border-red-600/30 shadow-[0_0_12px_rgba(220,38,38,0.08)]"
        )}
      >
        <div className="flex flex-col items-center gap-1.5">
          {/* Avatar */}
          <div className="relative">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white",
                gradient
              )}
            >
              {initials}
            </div>
            {/* Status dot */}
            <div
              className={cn(
                "absolute -bottom-px -right-px h-2 w-2 rounded-full border border-[#121214]",
                statusColor
              )}
            />
          </div>

          {/* Name */}
          <p className="w-full truncate text-center text-xs font-medium text-neutral-200">
            {agent.name}
          </p>

          {/* Role */}
          <p className="w-full truncate text-center text-[0.65rem] leading-none text-neutral-500">
            {agent.role_title}
          </p>

          {/* Tags */}
          {visibleTags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-0.5 mt-0.5">
              {visibleTags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[0.6rem] px-1 py-0">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-neutral-700"
      />
    </>
  );
}
