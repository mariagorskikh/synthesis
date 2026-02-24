"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { cn, getInitials, getAvatarGradient, getStatusColor } from "@/lib/utils";
import type { Agent } from "@/types";

interface SimpleConnection {
  source: string;
  target: string;
}

interface OrgGraphProps {
  agents: Agent[];
  connections: SimpleConnection[];
  className?: string;
}

interface NodePosition {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  agent: Agent;
}

export function OrgGraph({ agents, connections, className }: OrgGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  const [nodes, setNodes] = useState<NodePosition[]>([]);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  // Initialize node positions in a circle
  useEffect(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const w = rect.width || 600;
    const h = rect.height || 400;
    setDimensions({ width: w, height: h });

    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) * 0.35;

    const initialNodes: NodePosition[] = agents.map((agent, i) => {
      const angle = (2 * Math.PI * i) / agents.length - Math.PI / 2;
      return {
        id: agent.id,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        vx: 0,
        vy: 0,
        agent,
      };
    });
    setNodes(initialNodes);
  }, [agents]);

  // Simple force simulation
  const simulate = useCallback(() => {
    setNodes((prevNodes) => {
      if (prevNodes.length === 0) return prevNodes;

      const next = prevNodes.map((n) => ({ ...n }));
      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;

      for (let i = 0; i < next.length; i++) {
        // Center gravity
        next[i].vx += (centerX - next[i].x) * 0.001;
        next[i].vy += (centerY - next[i].y) * 0.001;

        // Repulsion between all nodes
        for (let j = i + 1; j < next.length; j++) {
          const dx = next[j].x - next[i].x;
          const dy = next[j].y - next[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const minDist = 120;

          if (dist < minDist) {
            const force = ((minDist - dist) / dist) * 0.05;
            next[i].vx -= dx * force;
            next[i].vy -= dy * force;
            next[j].vx += dx * force;
            next[j].vy += dy * force;
          }
        }
      }

      // Attraction along connections
      for (const conn of connections) {
        const source = next.find((n) => n.id === conn.source);
        const target = next.find((n) => n.id === conn.target);
        if (source && target) {
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const idealDist = 180;
          const force = ((dist - idealDist) / dist) * 0.01;

          source.vx += dx * force;
          source.vy += dy * force;
          target.vx -= dx * force;
          target.vy -= dy * force;
        }
      }

      // Apply velocity with damping
      for (const n of next) {
        n.vx *= 0.9;
        n.vy *= 0.9;
        n.x += n.vx;
        n.y += n.vy;

        // Keep within bounds
        const padding = 40;
        n.x = Math.max(padding, Math.min(dimensions.width - padding, n.x));
        n.y = Math.max(padding, Math.min(dimensions.height - padding, n.y));
      }

      return next;
    });

    animationRef.current = requestAnimationFrame(simulate);
  }, [connections, dimensions]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(simulate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [simulate]);

  // Resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full min-h-[300px] w-full overflow-hidden rounded-lg border border-white/[0.04] bg-[#0a0a0b]",
        className
      )}
    >
      {/* Connection lines */}
      <svg
        className="absolute inset-0 h-full w-full"
        style={{ pointerEvents: "none" }}
      >
        {connections.map((conn) => {
          const source = nodes.find((n) => n.id === conn.source);
          const target = nodes.find((n) => n.id === conn.target);
          if (!source || !target) return null;
          return (
            <line
              key={`${conn.source}-${conn.target}`}
              x1={source.x}
              y1={source.y}
              x2={target.x}
              y2={target.y}
              stroke="rgba(220, 38, 38, 0.2)"
              strokeWidth={1}
              strokeDasharray="4 4"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-16"
                dur="2s"
                repeatCount="indefinite"
              />
            </line>
          );
        })}
      </svg>

      {/* Agent nodes */}
      {nodes.map((node) => {
        const gradient = getAvatarGradient(node.id);
        const initials = getInitials(node.agent.name);
        const statusColor = getStatusColor(node.agent.status);

        return (
          <div
            key={node.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 group"
            style={{
              left: node.x,
              top: node.y,
              transition: "left 0.1s linear, top 0.1s linear",
            }}
          >
            <div className="relative flex flex-col items-center">
              {/* Avatar */}
              <div
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white ring-1 ring-white/[0.06] transition-transform group-hover:scale-110",
                  gradient
                )}
              >
                {initials}
                <div
                  className={cn(
                    "absolute -bottom-px -right-px h-2.5 w-2.5 rounded-full border-2 border-[#0a0a0b]",
                    statusColor
                  )}
                />
              </div>

              {/* Name tooltip */}
              <div className="mt-0.5 rounded bg-[#121214]/90 px-1.5 py-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                <p className="whitespace-nowrap text-[0.6rem] font-medium text-neutral-300">
                  {node.agent.name}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Empty state */}
      {agents.length === 0 && (
        <div className="flex h-full items-center justify-center">
          <p className="text-xs text-neutral-600">No agents in the mesh</p>
        </div>
      )}
    </div>
  );
}
