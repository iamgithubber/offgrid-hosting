import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionLabel({
  index,
  children,
  className,
}: {
  index: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("label section-label", className)}>
      <span className="flex items-center gap-2">
        <span>{index}</span>
        <span className="section-label__slash" aria-hidden="true">
          /
        </span>
        <span>{children}</span>
      </span>
    </p>
  );
}
