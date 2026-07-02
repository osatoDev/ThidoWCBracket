import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[22px] border border-white/10 bg-[var(--card)] shadow-[0_24px_80px_rgba(0,0,0,.16)]",
        className,
      )}
      {...props}
    />
  );
}
