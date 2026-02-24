"use client";

import React from "react";
import {
  MessageSquare,
  Link2,
  Database,
  Bot,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { ActivityItem } from "@/types";

const ACTIVITY_ICONS: Record<ActivityItem["type"], React.ElementType> = {
  query: MessageSquare,
  communication: Link2,
  knowledge_update: Database,
  agent_created: Bot,
};

const ACTIVITY_COLORS: Record<ActivityItem["type"], string> = {
  query: "text-red-400 bg-red-600/10",
  communication: "text-amber-400 bg-amber-600/10",
  knowledge_update: "text-emerald-400 bg-emerald-600/10",
  agent_created: "text-rose-400 bg-rose-600/10",
};

interface ActivityFeedProps {
  activities: ActivityItem[];
  className?: string;
  maxItems?: number;
}

export function ActivityFeed({
  activities,
  className,
  maxItems = 20,
}: ActivityFeedProps) {
  const displayedActivities = activities.slice(0, maxItems);

  return (
    <div className={cn("space-y-0.5", className)}>
      {displayedActivities.length > 0 ? (
        <div className="space-y-0.5">
          {displayedActivities.map((activity) => {
            const Icon = ACTIVITY_ICONS[activity.type] || MessageSquare;
            const colorClasses =
              ACTIVITY_COLORS[activity.type] || "text-neutral-500 bg-white/5";

            return (
              <div
                key={activity.id}
                className="flex items-start gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-white/[0.02]"
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded",
                    colorClasses
                  )}
                >
                  <Icon className="h-3 w-3" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-neutral-400 leading-snug">
                    {activity.description}
                  </p>
                  <span className="text-[0.6rem] text-neutral-700">
                    {formatDate(activity.timestamp)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center py-6">
          <p className="text-xs text-neutral-600">No recent activity</p>
        </div>
      )}
    </div>
  );
}
