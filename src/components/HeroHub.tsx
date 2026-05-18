import { useState } from "react";
import { ATTRS, type AttrId } from "@/data/attributes";
import { useGame } from "@/store/game-store";
import { CharacterPortrait } from "@/components/CharacterPortrait";
import { RadarChart } from "@/components/RadarChart";
import { XpBar } from "@/components/XpBar";
import type { Gender, ClassId } from "@/data/classes";

interface Props {
  classId: ClassId;
  gender: Gender;
  level: number;
  xp: number;
  maxXp: number;
  showLevelUp: boolean;
}

export function HeroHub({ classId, gender, level, xp, maxXp, showLevelUp }: Props) {
  const { attributes, attrSources, equippedItems } = useGame();
  const [picked, setPicked] = useState<AttrId | null>(null);
  const sources = picked ? attrSources[picked].slice(0, 5) : [];

  return (
    <div className="space-y-4">
      <div className="relative mx-auto h-72 w-full">
        <CharacterPortrait classId={classId} gender={gender} equippedIds={equippedItems} className="h-full" />
        {showLevelUp && (
          <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
            <div className="animate-level-burst rounded-full border-2 border-primary bg-primary/20 px-6 py-3 font-display text-2xl font-bold text-primary backdrop-blur-md glow-primary">
              LEVEL UP!
            </div>
          </div>
        )}
      </div>

      <XpBar current={xp} max={maxXp} level={level} />

      <div className="surface-card relative overflow-hidden rounded-3xl p-3">
        <RadarChart values={attributes} onSelect={(id) => setPicked((p) => (p === id ? null : id))} selected={picked} />
        {picked && (
          <div className="mt-2 rounded-xl border border-border bg-card/60 p-3">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: `var(--${ATTRS[picked].colorVar})` }}>
              {ATTRS[picked].icon} {ATTRS[picked].name} · {Math.round(attributes[picked])}/100
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{ATTRS[picked].description}</p>
            {sources.length > 0 ? (
              <ul className="mt-2 space-y-1 text-xs">
                {sources.map((s, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span className="truncate text-foreground">{s.title}</span>
                    <span className="font-semibold tabular-nums" style={{ color: `var(--${ATTRS[picked].colorVar})` }}>
                      +{s.gained}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground/70">Conclua missões com este atributo para vê-las aqui.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
