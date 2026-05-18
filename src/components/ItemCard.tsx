import type { Item } from "@/data/items";
import { RARITY_LABEL } from "@/data/items";
import { cn } from "@/lib/utils";

const RARITY_COLOR: Record<Item["rarity"], string> = {
  common: "rarity-common",
  uncommon: "rarity-uncommon",
  rare: "rarity-rare",
  epic: "rarity-epic",
  legendary: "rarity-legendary",
  mythic: "rarity-mythic",
};

interface Props {
  item: Item;
  owned?: boolean;
  equipped?: boolean;
  onAction?: () => void;
  actionLabel?: string;
  disabled?: boolean;
}

export function ItemCard({ item, owned, equipped, onAction, actionLabel, disabled }: Props) {
  const colorVar = RARITY_COLOR[item.rarity];
  return (
    <div
      className="surface-card relative overflow-hidden rounded-2xl p-4"
      style={{
        boxShadow: `0 0 0 1px color-mix(in oklab, var(--${colorVar}) 40%, transparent), 0 10px 30px -10px oklch(0 0 0 / 0.5)`,
      }}
    >
      <div
        aria-hidden
        className="absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl opacity-40"
        style={{ background: `var(--${colorVar})` }}
      />
      <div className="relative flex items-start gap-3">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-3xl"
          style={{
            background: `color-mix(in oklab, var(--${colorVar}) 18%, var(--card))`,
            boxShadow: `inset 0 0 0 1px color-mix(in oklab, var(--${colorVar}) 35%, transparent)`,
          }}
        >
          {item.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-base font-semibold">{item.name}</h3>
            {equipped && (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                Equipado
              </span>
            )}
          </div>
          <p
            className="mt-0.5 text-xs font-medium uppercase tracking-wider"
            style={{ color: `var(--${colorVar})` }}
          >
            {RARITY_LABEL[item.rarity]}
          </p>
          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{item.description}</p>
        </div>
      </div>
      <div className="relative mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm font-semibold text-gradient-gold">
          <span>◆</span>
          <span className="tabular-nums">{item.price}</span>
        </div>
        <button
          type="button"
          onClick={onAction}
          disabled={disabled}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
            owned
              ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              : "bg-primary text-primary-foreground hover:brightness-110",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {actionLabel ?? (owned ? "Equipar" : "Comprar")}
        </button>
      </div>
    </div>
  );
}
