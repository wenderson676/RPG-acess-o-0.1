import { cn } from "@/lib/utils";

interface Props {
  current: number;
  max: number;
  level: number;
  className?: string;
}

export function XpBar({ current, max, level, className }: Props) {
  const pct = Math.min(100, (current / max) * 100);
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-display text-sm font-semibold tracking-wide">
          Nível <span className="text-primary">{level}</span>
        </span>
        <span className="text-muted-foreground tabular-nums">
          {current} / {max} XP
        </span>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full border border-border bg-muted/60">
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{
            width: `${pct}%`,
            background:
              "linear-gradient(90deg, color-mix(in oklab, var(--xp) 80%, transparent), var(--xp))",
            boxShadow: "0 0 12px color-mix(in oklab, var(--xp) 60%, transparent)",
          }}
        />
      </div>
    </div>
  );
}
