import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useGame } from "@/store/game-store";
import { CLASS_LIST, CLASSES, classImage, type Gender } from "@/data/classes";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [
      { title: "Ajustes — Human Ascension" },
      { name: "description", content: "Personalize seu personagem, classe e preferências." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const game = useGame();
  const navigate = Route.useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6 px-5 pt-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Ajustes</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold">Personalize seu universo</h1>
      </header>

      <Section title="Identidade">
        <Row label="Nome">
          <input
            value={game.name}
            onChange={(e) => game.setProfile({ name: e.target.value })}
            className="w-44 rounded-xl bg-muted/40 px-3 py-2 text-right text-sm outline-none focus:ring-2 focus:ring-primary/40"
          />
        </Row>
        <Row label="Profissão">
          <input
            value={game.profession}
            onChange={(e) => game.setProfile({ profession: e.target.value })}
            className="w-44 rounded-xl bg-muted/40 px-3 py-2 text-right text-sm outline-none focus:ring-2 focus:ring-primary/40"
          />
        </Row>
      </Section>

      <Section title="Avatar">
        <Row label="Gênero do personagem">
          <div className="flex gap-2">
            {(["m", "f"] as Gender[]).map((g) => (
              <button
                key={g}
                onClick={() => game.setProfile({ gender: g })}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-semibold",
                  game.gender === g ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground"
                )}
              >
                {g === "m" ? "Masc" : "Fem"}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section title="Trocar de classe">
        <div className="grid grid-cols-4 gap-2">
          {CLASS_LIST.map((c) => (
            <button
              key={c.id}
              onClick={() => game.setProfile({ classId: c.id })}
              className={cn(
                "aspect-square overflow-hidden rounded-xl border bg-card/60 transition-all",
                game.classId === c.id
                  ? "border-primary scale-105 glow-primary"
                  : "border-border hover:border-primary/40"
              )}
              title={c.name}
            >
              <img src={classImage(c.id, (game.gender || "m") as Gender)} alt={c.name} loading="lazy" className="h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
        {game.classId && (
          <p className="mt-3 text-xs text-muted-foreground">
            Classe atual: <span className="font-semibold text-foreground">{CLASSES[game.classId].name}</span> — {CLASSES[game.classId].tagline}
          </p>
        )}
      </Section>

      <Section title="Experiência">
        <Toggle label="Partículas e brilhos" checked={game.particles} onChange={(v) => game.setSetting("particles", v)} />
        <Toggle label="Som" checked={game.sound} onChange={(v) => {
          game.setSetting("sound", v);
          import("@/lib/audio").then((m) => m.setAudioEnabled(v));
        }} />
        <Toggle label="Reduzir movimento" checked={game.reducedMotion} onChange={(v) => game.setSetting("reducedMotion", v)} />
      </Section>

      <Section title="Conta">
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="w-full rounded-xl border border-destructive/40 bg-destructive/10 py-3 text-sm font-semibold text-destructive transition hover:bg-destructive/20"
          >
            Resetar jornada
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Isso apagará todo o progresso, ouro e itens. Tem certeza?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-xl border border-border py-3 text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  game.resetAll();
                  navigate({ to: "/onboarding" });
                }}
                className="flex-1 rounded-xl bg-destructive py-3 text-sm font-semibold text-destructive-foreground"
              >
                Resetar
              </button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="surface-card rounded-2xl p-4">
      <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3"
    >
      <span className="text-sm font-medium">{label}</span>
      <span
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-background transition-transform",
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}
