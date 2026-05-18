import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Coins, Plus, Sparkles, Trash2, Wand2, X } from "lucide-react";
import { useGame } from "@/store/game-store";
import { REWARD_CATEGORIES, suggestPrice, type RewardCategory } from "@/data/rewards";
import { playRewardClaim, playClick, playError } from "@/lib/audio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/shop")({
  head: () => ({
    meta: [
      { title: "Recompensas — Human Ascension" },
      { name: "description", content: "Troque ouro por recompensas reais da sua vida." },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { gold, rewards, claimReward, addReward, removeReward } = useGame();
  const [filter, setFilter] = useState<RewardCategory | "all">("all");
  const [open, setOpen] = useState(false);
  const [burst, setBurst] = useState<string | null>(null);

  const items = useMemo(
    () => (filter === "all" ? rewards : rewards.filter((r) => r.category === filter)),
    [rewards, filter],
  );

  const onClaim = (id: string, name: string) => {
    const r = claimReward(id);
    if (r.ok) {
      playRewardClaim();
      setBurst(name);
      setTimeout(() => setBurst(null), 1500);
    } else {
      playError();
    }
  };

  return (
    <div className="px-5 pt-8 pb-4">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Recompensas</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold">Gaste seu ouro na vida real</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm font-semibold text-gradient-gold backdrop-blur">
          <Coins className="h-3.5 w-3.5 text-[var(--gold)]" />
          <span className="tabular-nums">{gold}</span>
        </div>
      </header>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        <Pill active={filter === "all"} onClick={() => setFilter("all")}>Tudo</Pill>
        {Object.entries(REWARD_CATEGORIES).map(([k, v]) => (
          <Pill key={k} active={filter === k} onClick={() => setFilter(k as RewardCategory)}>
            {v.icon} {v.label}
          </Pill>
        ))}
      </div>

      <button
        onClick={() => { playClick(); setOpen(true); }}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/50 bg-primary/5 py-3 text-sm font-semibold text-primary"
      >
        <Plus className="h-4 w-4" /> Criar recompensa personalizada
      </button>

      <div className="mt-4 grid grid-cols-1 gap-3">
        {items.map((it) => {
          const cant = gold < it.price;
          return (
            <article key={it.id} className="surface-card relative overflow-hidden rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-3xl">
                  {it.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-base font-semibold">{it.name}</h3>
                    {it.custom && (
                      <button
                        onClick={() => removeReward(it.id)}
                        className="rounded-lg p-1 text-muted-foreground hover:text-destructive"
                        aria-label="Excluir recompensa"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {REWARD_CATEGORIES[it.category].label}
                  </p>
                  {it.description && <p className="mt-1.5 text-sm text-muted-foreground">{it.description}</p>}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm font-semibold text-gradient-gold">
                      <span>◆</span>
                      <span className="tabular-nums">{it.price}</span>
                    </div>
                    <button
                      onClick={() => onClaim(it.id, it.name)}
                      disabled={cant}
                      className={cn(
                        "rounded-full px-4 py-1.5 text-xs font-semibold",
                        cant ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground hover:brightness-110 glow-primary",
                      )}
                    >
                      {cant ? "Insuficiente" : "Resgatar"}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {burst && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
          <div className="animate-level-burst rounded-3xl border border-primary/60 bg-card/90 px-6 py-4 text-center backdrop-blur-md glow-primary">
            <p className="font-display text-xl font-bold">🎉 {burst}</p>
            <p className="mt-1 text-xs text-muted-foreground">Você merece. Aproveite!</p>
          </div>
        </div>
      )}

      {open && <CreateRewardModal onClose={() => setOpen(false)} onCreate={(r) => { addReward(r); setOpen(false); }} />}
    </div>
  );
}

function Pill({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition",
        active ? "bg-primary text-primary-foreground glow-primary" : "border border-border bg-card/60 text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

function CreateRewardModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (r: { name: string; description?: string; category: RewardCategory; price: number; icon: string }) => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [icon, setIcon] = useState("✨");
  const [suggestion, setSuggestion] = useState<{ price: number; category: RewardCategory; reason: string } | null>(null);
  const [price, setPrice] = useState<number>(25);
  const [category, setCategory] = useState<RewardCategory>("other");
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!name.trim()) return;
    setLoading(true);
    // local heuristic always
    const local = suggestPrice(name + " " + desc);
    let final = local;
    try {
      const r = await fetch("/api/public/suggest-reward-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `${name}. ${desc}` }),
      });
      if (r.ok) {
        const d = await r.json();
        final = { price: d.price, category: d.category, reason: d.reason || local.reason };
      }
    } catch { /* offline → use local */ }
    setSuggestion(final);
    setPrice(final.price);
    setCategory(final.category);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl border border-border bg-card p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Nova recompensa</h2>
          <button onClick={onClose} className="rounded-full p-2 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex gap-2">
            <input
              value={icon}
              onChange={(e) => setIcon(e.target.value.slice(0, 2))}
              className="w-14 rounded-xl bg-muted/40 px-3 py-3 text-center text-2xl outline-none"
              aria-label="Emoji"
            />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: 1 hora de PS5, café especial..."
              className="flex-1 rounded-xl bg-muted/40 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              autoFocus
            />
          </div>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Detalhes (opcional) — duração, custo, premium..."
            rows={2}
            className="w-full resize-none rounded-xl bg-muted/40 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
          />

          <button
            onClick={ask}
            disabled={!name.trim() || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 py-3 text-sm font-semibold text-primary disabled:opacity-40"
          >
            <Wand2 className="h-4 w-4" /> {loading ? "Pensando..." : "Sugerir preço com IA"}
          </button>

          {suggestion && (
            <div className="rounded-xl border border-border bg-card/70 p-3">
              <p className="flex items-center gap-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3 w-3" /> Sugestão: {suggestion.price} ◆
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">{suggestion.reason}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preço</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Math.max(1, parseInt(e.target.value) || 0))}
                className="mt-1 w-full rounded-xl bg-muted/40 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Categoria</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RewardCategory)}
                className="mt-1 w-full rounded-xl bg-muted/40 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              >
                {Object.entries(REWARD_CATEGORIES).map(([k, v]) => (
                  <option key={k} value={k}>{v.icon} {v.label}</option>
                ))}
              </select>
            </label>
          </div>

          <button
            onClick={() => onCreate({ name, description: desc || undefined, category, price, icon })}
            disabled={!name.trim() || price <= 0}
            className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-40"
          >
            Criar recompensa
          </button>
        </div>
      </div>
    </div>
  );
}
