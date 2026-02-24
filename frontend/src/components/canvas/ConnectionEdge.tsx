"use client";

import React from "react";
import { getBezierPath, type EdgeProps } from "@xyflow/react";

export function ConnectionEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  style = {},
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const isAnimated = (data as Record<string, unknown>)?.messageCount
    ? ((data as Record<string, unknown>).messageCount as number) > 0
    : false;

  const strokeColor = isAnimated
    ? "rgba(220, 38, 38, 0.6)"
    : "rgba(220, 38, 38, 0.3)";

  return (
    <>
      <path
        id={id}
        d={edgePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1}
        strokeDasharray={isAnimated ? "6 4" : "none"}
        style={style}
      />

      {isAnimated && (
        <path
          d={edgePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1}
          strokeDasharray="6 4"
          style={style}
        >
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-20"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>
      )}
    </>
  );
}
