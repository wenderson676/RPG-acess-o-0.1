import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Flame, Zap, Coins, Trash2 } from "lucide-react";
import { useGame, xpToNextLevel } from "@/store/game-store";
import { CLASSES, type Gender } from "@/data/classes";
import { ATTRS } from "@/data/attributes";
import { calcXp } from "@/data/attributes";
import { HeroHub } from "@/components/HeroHub";
import { TaskComposer } from "@/components/TaskComposer";
import { Tutorial } from "@/components/Tutorial";
import { playLevelUp, playShimmer, startBgm, stopBgm, setAudioEnabled } from "@/lib/audio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Sua jornada — Human Ascension" },
      { name: "description", content: "Acompanhe seu personagem, atributos e missões diárias." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { name, classId, gender, level, xp, gold, streak, energy, tasks, sound, addTask, toggleTask, removeTask } = useGame();
  const [showLevelUp, setShowLevelUp] = useState(false);
  const startedBgm = useRef(false);

  useEffect(() => {
    setAudioEnabled(sound);
    if (sound && classId && !startedBgm.current) {
      const onClick = () => {
        if (!startedBgm.current && classId) {
          startBgm(CLASSES[classId].toneRoot);
          startedBgm.current = true;
          window.removeEventListener("pointerdown", onClick);
        }
      };
      window.addEventListener("pointerdown", onClick, { once: true });
      return () => window.removeEventListener("pointerdown", onClick);
    }
    return () => {
      stopBgm();
      startedBgm.current = false;
    };
  }, [sound, classId]);

  if (!classId) return null;
  const cls = CLASSES[classId];
  const g: Gender = (gender || "m") as Gender;
  const max = xpToNextLevel(level);
  const completed = tasks.filter((t) => t.completed).length;

  const handleToggle = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    const result = toggleTask(id);
    if (result.gainedXp > 0 && task) playShimmer(task.difficulty);
    if (result.leveledUp) {
      playLevelUp();
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 1600);
    }
  };

  return (
    <div className="relative">
      <Tutorial />
      <section className="relative px-5 pt-6">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ background: `radial-gradient(ellipse 80% 60% at 50% 0%, color-mix(in oklab, var(--${cls.colorVar}) 25%, transparent), transparent 70%)` }}
        />
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Olá, {name}</p>
            <h1 className="mt-0.5 font-display text-2xl font-bold">{cls.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Stat icon={<Coins className="h-3.5 w-3.5" />} value={gold} colorVar="gold" />
            <Stat icon={<Flame className="h-3.5 w-3.5" />} value={streak} colorVar="titans" />
            <Stat icon={<Zap className="h-3.5 w-3.5" />} value={energy} colorVar="energy" />
          </div>
        </header>

        <div className="mt-2">
          <HeroHub classId={classId} gender={g} level={level} xp={xp} maxXp={max} showLevelUp={showLevelUp} />
        </div>
      </section>

      <section className="px-5 pt-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold">Missões de hoje</h2>
          <span className="text-xs text-muted-foreground">{completed}/{tasks.length} concluídas</span>
        </div>

        <TaskComposer onAdd={addTask} />

        {tasks.length === 0 && (
          <div className="surface-card rounded-2xl p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Sua jornada começa com a primeira missão. Adicione algo simples — beber água, abrir o livro, dar o primeiro passo.
            </p>
          </div>
        )}

        <ul className="space-y-2">
          {tasks.map((t) => {
            const xpReward = calcXp(t.difficulty, t.attrs);
            return (
              <li key={t.id} className={cn("surface-card flex items-center gap-3 rounded-2xl p-3 transition-all", t.completed && "opacity-60")}>
                <button
                  onClick={() => handleToggle(t.id)}
                  aria-label={t.completed ? "Desmarcar" : "Concluir"}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition",
                    t.completed ? "border-primary bg-primary/20 text-primary" : "border-border hover:border-primary/60"
                  )}
                >
                  {t.completed ? "✓" : "○"}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium", t.completed && "line-through")}>{t.title}</p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-primary">+{xpReward} XP</span>
                    <span className="text-muted-foreground">·</span>
                    <div className="flex gap-1">
                      {t.attrs.map((a) => (
                        <span key={a} title={ATTRS[a].name} className="text-[10px]">{ATTRS[a].icon}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => removeTask(t.id)}
                  aria-label="Remover"
                  className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Stat({ icon, value, colorVar }: { icon: React.ReactNode; value: number; colorVar: string }) {
  return (
    <div
      className="flex items-center gap-1 rounded-full border border-border bg-card/60 px-2.5 py-1 text-xs font-semibold tabular-nums backdrop-blur"
      style={{ color: `var(--${colorVar})` }}
    >
      {icon}
      <span>{value}</span>
    </div>
  );
}
