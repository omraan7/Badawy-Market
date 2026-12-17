import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  gray: "bg-surface text-muted",
  blue: "bg-primary/10 text-primary",
  green: "bg-success/10 text-success",
  red: "bg-danger/10 text-danger",
  yellow: "bg-accent/30 text-foreground",
};

export function Badge({ tone = "gray", children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", tones[tone], className)}>{children}</span>;
}
