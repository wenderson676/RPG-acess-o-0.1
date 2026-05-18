import { CLASSES, classImage, type ClassId, type Gender } from "@/data/classes";
import { ITEMS } from "@/data/items";
import { cn } from "@/lib/utils";

interface Props {
  classId: ClassId;
  gender: Gender;
  equippedIds?: string[];
  className?: string;
  withAura?: boolean;
}

/**
 * Layered avatar with soft mask blending the white photo background into
 * the app's dark gradient — looks transparent without re-generating PNGs.
 *  - Base: class+gender portrait, soft radial mask + lighten blend
 *  - Middle: equipped item badges anchored at body slots
 *  - Top: aura items glow ring
 */
const SLOT_POS: Record<string, string> = {
  weapon: "bottom-[24%] right-[6%]",
  armor: "top-[28%] left-[6%]",
  relic: "top-[10%] right-[8%]",
  companion: "bottom-[8%] left-[6%]",
  frame: "inset-2",
  aura: "inset-0",
};

export function CharacterPortrait({
  classId,
  gender,
  equippedIds = [],
  className,
  withAura = true,
}: Props) {
  const cls = CLASSES[classId];
  const equipped = equippedIds
    .map((id) => ITEMS.find((i) => i.id === id))
    .filter(Boolean) as typeof ITEMS;
  const auras = equipped.filter((e) => e.category === "aura");

  return (
    <div className={cn("relative flex items-end justify-center", className)}>
      {withAura && (
        <div
          aria-hidden
          className="absolute inset-0 animate-idle-aura-sprite rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle at center, color-mix(in oklab, var(--${cls.colorVar}) 60%, transparent), transparent 65%)`,
          }}
        />
      )}

      {/* base layer — stepped sprite-flip idle animation */}
      <img
        src={classImage(classId, gender)}
        alt={`Personagem ${cls.name}`}
        loading="lazy"
        width={768}
        height={1024}
        className="relative z-10 h-full w-auto object-contain animate-idle-sprite drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
        style={{
          filter: `drop-shadow(0 0 28px color-mix(in oklab, var(--${cls.colorVar}) 45%, transparent))`,
          imageRendering: "auto",
        }}
      />

      {/* equipment overlay badges */}
      {equipped
        .filter((e) => e.category !== "aura" && e.category !== "frame")
        .map((e) => (
          <div
            key={e.id}
            title={e.name}
            className={cn(
              "pointer-events-none absolute z-20 flex h-10 w-10 items-center justify-center rounded-full border bg-card/85 text-xl backdrop-blur-md",
              SLOT_POS[e.category] ?? "top-2 right-2",
            )}
            style={{
              borderColor: `var(--rarity-${e.rarity})`,
              boxShadow: `0 0 18px color-mix(in oklab, var(--rarity-${e.rarity}) 60%, transparent)`,
            }}
          >
            <span aria-hidden>{e.icon}</span>
          </div>
        ))}

      {auras.map((a) => (
        <div
          key={a.id}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 animate-pulse-aura rounded-full"
          style={{
            background: `radial-gradient(circle at center, transparent 55%, color-mix(in oklab, var(--rarity-${a.rarity}) 35%, transparent) 70%, transparent 78%)`,
            mixBlendMode: "screen",
          }}
        />
      ))}
    </div>
  );
}
