import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-[var(--utoss-border)] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "text-[var(--utoss-muted)]",
        accent:
          "border-[var(--utoss-border-strong)] bg-[var(--utoss-surface-2)] text-[var(--utoss-text)]",
        success:
          "border-[var(--utoss-border-strong)] text-[var(--utoss-text)]",
        warning: "text-[var(--utoss-muted)]",
        danger:
          "border-dashed border-[var(--utoss-border-strong)] text-[var(--utoss-muted)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };



