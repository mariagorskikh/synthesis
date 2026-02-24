"use client";

import React from "react";
import { Map, Save, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

interface CanvasToolbarProps {
  showMinimap: boolean;
  onToggleMinimap: () => void;
}

export function CanvasToolbar({ showMinimap, onToggleMinimap }: CanvasToolbarProps) {
  const buttons = [
    {
      icon: Map,
      label: "Toggle Minimap",
      onClick: onToggleMinimap,
      active: showMinimap,
    },
    {
      icon: Save,
      label: "Save Layout",
      onClick: () => {},
      active: false,
    },
    {
      icon: LayoutGrid,
      label: "Auto Layout",
      onClick: () => {},
      active: false,
    },
  ];

  return (
    <div className="flex items-center gap-0.5 rounded-md border border-white/[0.04] bg-[#0a0a0b]/90 p-1">
      {buttons.map((button) => {
        const Icon = button.icon;
        return (
          <button
            key={button.label}
            onClick={button.onClick}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded transition-colors duration-150",
              button.active
                ? "bg-red-600/10 text-red-400"
                : "text-neutral-500 hover:bg-white/5 hover:text-neutral-300"
            )}
            aria-label={button.label}
            title={button.label}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
