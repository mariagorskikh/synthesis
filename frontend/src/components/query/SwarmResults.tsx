"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import { cn, getInitials, getAvatarGradient } from "@/lib/utils";

interface SwarmResultData {
  synthesized_response: string;
  individual_responses: {
    agent_id: string;
    agent_name: string;
    response: string;
    relevance_score: number;
  }[];
}

interface SwarmResultsProps {
  result: SwarmResultData;
  onClear: () => void;
}

export function SwarmResults({ result, onClear }: SwarmResultsProps) {
  const sortedResponses = [...result.individual_responses].sort(
    (a, b) => b.relevance_score - a.relevance_score
  );

  return (
    <div className="flex-1 overflow-y-auto space-y-3 p-1">
      {/* Back button */}
      <button
        onClick={onClear}
        className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        New query
      </button>

      {/* Synthesized response */}
      <div className="rounded-lg border border-white/[0.04] bg-[#121214] p-4 border-l-2 border-l-red-600">
        <p className="text-[0.65rem] uppercase tracking-wide text-red-400 mb-2">
          Synthesized Response
        </p>
        <p className="text-sm leading-relaxed text-neutral-300 whitespace-pre-wrap">
          {result.synthesized_response}
        </p>
      </div>

      {/* Individual responses */}
      <div>
        <p className="mb-2 text-[0.65rem] uppercase tracking-wide text-neutral-600">
          Individual Responses ({sortedResponses.length})
        </p>
        <div className="space-y-2">
          {sortedResponses.map((resp) => {
            const relevancePercent = Math.round(resp.relevance_score * 100);

            return (
              <div
                key={resp.agent_id}
                className="rounded-lg border border-white/[0.04] bg-[#121214] p-3"
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white",
                      getAvatarGradient(resp.agent_id)
                    )}
                  >
                    {getInitials(resp.agent_name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-neutral-200">
                        {resp.agent_name}
                      </p>
                      <span className="text-[0.65rem] text-neutral-500 shrink-0">
                        {relevancePercent}%
                      </span>
                    </div>

                    {/* Score bar */}
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/[0.04]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-500"
                        style={{ width: `${relevancePercent}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-neutral-400 whitespace-pre-wrap leading-relaxed">
                      {resp.response}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
