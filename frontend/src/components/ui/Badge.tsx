"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded px-1.5 py-0.5 text-[0.65rem] leading-none font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-red-600/10 text-red-400 border border-red-600/20",
        secondary:
          "bg-white/5 text-neutral-400 border border-white/[0.08]",
        outline:
          "border border-white/10 text-neutral-500 bg-transparent",
        success:
          "bg-emerald-600/10 text-emerald-400 border border-emerald-600/20",
        warning:
          "bg-amber-600/10 text-amber-400 border border-amber-600/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
