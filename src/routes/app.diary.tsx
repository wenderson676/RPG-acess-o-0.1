import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  BookOpen, ChevronLeft, ChevronRight, Pencil, Plus, Sparkles, Trash2, Check,
  Trophy, ScrollText, ShoppingBag, Flame, Star, Coins,
} from "lucide-react";
import { useGame } from "@/store/game-store";
import { ATTRS, type AttrId } from "@/data/attributes";
import { REWARD_CATEGORIES } from "@/data/rewards";
import { playJournalChime, playPageFlip, playClick } from "@/lib/audio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/diary")({
  head: () => ({
    meta: [
      { title: "Diário — Human Ascension" },
      { name: "description", content: "Anote sua jornada, veja conquistas e recompensas resgatadas." },
    ],
  }),
  component: DiaryPage,
});

const QUOTES = [
  "Quem escreve a própria história não a esquece.",
  "Pequenos passos diários movem montanhas inteiras.",
  "O herói não nasce pronto. Ele se anota.",
  "A página em branco é o primeiro inimigo. Vença-o hoje.",
  "Disciplina é amor pelo seu eu futuro.",
  "Toda jornada épica começa com uma linha.",
  "Anote o que sentiu — você vai querer lembrar.",
];

type Tab = "notes" | "achievements" | "purchases";

function DiaryPage() {
  const [tab, setTab] = useState<Tab>("notes");

  return (
    <div className="space-y-4 px-4 pt-8" style={{ perspective: "1500px" }}>
      <header className="flex items-center gap-3 px-1">
        <BookOpen className="h-5 w-5" style={{ color: "var(--amber)" }} />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Diário do Herói</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold">Crônicas da jornada</h1>
        </div>
      </header>

      {/* Tabs */}
      <nav className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border/60 bg-card/40 p-1 backdrop-blur">
        <TabBtn icon={<ScrollText className="h-3.5 w-3.5" />} label="Anotações" active={tab === "notes"} onClick={() => { playClick(); setTab("notes"); }} />
        <TabBtn icon={<Trophy className="h-3.5 w-3.5" />} label="Conquistas" active={tab === "achievements"} onClick={() => { playClick(); setTab("achievements"); }} />
        <TabBtn icon={<ShoppingBag className="h-3.5 w-3.5" />} label="Compras" active={tab === "purchases"} onClick={() => { playClick(); setTab("purchases"); }} />
      </nav>

      {tab === "notes" && <NotesBook />}
      {tab === "achievements" && <AchievementsScroll />}
      {tab === "purchases" && <PurchasesLedger />}
    </div>
  );
}

function TabBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-bold uppercase tracking-wider transition",
        active
          ? "text-white shadow-lg"
          : "text-muted-foreground hover:text-foreground",
      )}
      style={
        active
          ? { background: "linear-gradient(135deg, var(--amber-deep), var(--amber))", boxShadow: "0 6px 18px -8px var(--amber-deep)" }
          : undefined
      }
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/* ====== NOTES (book) ====== */

function NotesBook() {
  const { journal, addJournalEntry, updateJournalEntry, removeJournalEntry, journalDailyXp } = useGame();
  const pages = ["compose", ...journal.map((j) => `entry:${j.id}`)];
  const [page, setPage] = useState(0);
  const [flipping, setFlipping] = useState<"left" | "right" | null>(null);

  const goto = (delta: number) => {
    const next = Math.max(0, Math.min(pages.length - 1, page + delta));
    if (next === page) return;
    setFlipping(delta > 0 ? "right" : "left");
    playPageFlip();
    setTimeout(() => { setPage(next); setFlipping(null); }, 380);
  };

  const current = pages[page];
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  return (
    <div className="relative">
      <BookFrame>
        <div
          className={cn(
            "relative min-h-[60vh] origin-left rounded-[1.4rem] p-5 transition-transform duration-400",
            flipping === "right" && "animate-page-flip-right",
            flipping === "left" && "animate-page-flip-left",
          )}
          style={paperStyle()}
        >
          <PageNumber n={page + 1} total={pages.length} />
          {current === "compose" ? (
            <ComposePage
              quote={quote}
              dailyXp={journalDailyXp}
              onSave={(content, attrs) => {
                addJournalEntry(content, attrs);
                playJournalChime();
                setTimeout(() => setPage(1), 200);
              }}
            />
          ) : (
            <EntryPage
              entryId={current.split(":")[1]}
              onUpdate={updateJournalEntry}
              onRemove={(id) => { removeJournalEntry(id); setPage((p) => Math.min(p, pages.length - 2)); }}
            />
          )}
        </div>
      </BookFrame>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button onClick={() => goto(-1)} disabled={page === 0}
          className="flex items-center gap-1 rounded-full border border-border bg-card/60 px-4 py-2 text-xs font-semibold disabled:opacity-30">
          <ChevronLeft className="h-3.5 w-3.5" /> Anterior
        </button>
        <span className="text-[11px] text-muted-foreground tabular-nums">{page + 1} / {pages.length}</span>
        <button onClick={() => goto(1)} disabled={page === pages.length - 1}
          className="flex items-center gap-1 rounded-full border border-border bg-card/60 px-4 py-2 text-xs font-semibold disabled:opacity-30">
          Próxima <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function BookFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-3xl p-1.5 shadow-2xl"
      style={{
        background: "linear-gradient(135deg, var(--amber) 0%, var(--amber-deep) 100%)",
        boxShadow: "0 25px 50px -20px var(--amber-deep), 0 0 60px color-mix(in oklab, var(--amber) 25%, transparent)",
      }}
    >
      {children}
    </div>
  );
}

function paperStyle(): React.CSSProperties {
  return {
    background: "var(--paper)",
    color: "var(--paper-ink)",
    backgroundImage:
      "repeating-linear-gradient(0deg, transparent, transparent 23px, color-mix(in oklab, var(--paper-ink) 12%, transparent) 24px)",
    transformStyle: "preserve-3d",
  };
}

function PageNumber({ n, total }: { n: number; total: number }) {
  return (
    <span
      className="absolute right-4 top-3 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-widest"
      style={{ background: "color-mix(in oklab, var(--amber-deep) 14%, transparent)", color: "var(--amber-deep)" }}
    >
      {n}/{total}
    </span>
  );
}

function ComposePage({ quote, dailyXp, onSave }: { quote: string; dailyXp: number; onSave: (content: string, attrs: AttrId[]) => void }) {
  const [content, setContent] = useState("");
  const [attrs, setAttrs] = useState<AttrId[]>(["discipline", "expression"]);
  const toggle = (id: AttrId) => setAttrs((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>
        <Sparkles className="h-3.5 w-3.5" /> Inspiração de hoje
      </div>
      <p className="font-display text-lg italic leading-snug">"{quote}"</p>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Hoje eu..."
        rows={8}
        className="w-full resize-none rounded-xl border-0 bg-transparent px-1 py-1 font-display text-base leading-relaxed outline-none placeholder:opacity-50"
        style={{ color: "var(--paper-ink)" }}
      />

      <div>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>Atributos alimentados</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.values(ATTRS).map((a) => {
            const on = attrs.includes(a.id);
            return (
              <button key={a.id} onClick={() => toggle(a.id)}
                className="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition"
                style={on
                  ? { background: `var(--${a.colorVar})`, borderColor: `var(--${a.colorVar})`, color: "white" }
                  : { borderColor: "color-mix(in oklab, var(--paper-ink) 25%, transparent)" }}>
                {a.icon} {a.short}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px]" style={{ color: "var(--amber-deep)" }}>XP de diário hoje: {dailyXp}/50</span>
        <button
          onClick={() => { if (content.trim() && attrs.length) onSave(content.trim(), attrs); }}
          disabled={!content.trim() || attrs.length === 0}
          className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-40"
          style={{ background: "linear-gradient(135deg, var(--amber-deep), var(--amber))", boxShadow: "0 6px 16px -6px var(--amber-deep)" }}>
          <Plus className="h-3.5 w-3.5" /> Selar página
        </button>
      </div>
    </div>
  );
}

function EntryPage({ entryId, onUpdate, onRemove }: { entryId: string; onUpdate: (id: string, content: string) => void; onRemove: (id: string) => void }) {
  const entry = useGame((s) => s.journal.find((j) => j.id === entryId));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry?.content ?? "");
  if (!entry) return <p className="text-sm">Página em branco.</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>
        <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
        <span>+{entry.xpAwarded} XP</span>
      </div>

      {editing ? (
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={10}
          className="w-full resize-none rounded-xl border-0 bg-transparent font-display text-base leading-relaxed outline-none"
          style={{ color: "var(--paper-ink)" }} autoFocus />
      ) : (
        <p className="whitespace-pre-wrap font-display text-base leading-relaxed">{entry.content}</p>
      )}

      <div className="flex items-center gap-2 pt-2">
        <div className="flex flex-1 gap-1">
          {entry.attrs.map((a) => <span key={a} className="text-base">{ATTRS[a].icon}</span>)}
        </div>
        {editing ? (
          <button onClick={() => { onUpdate(entry.id, draft); setEditing(false); }}
            className="flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white"
            style={{ background: "var(--amber-deep)" }}>
            <Check className="h-3 w-3" /> Salvar
          </button>
        ) : (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ borderColor: "var(--amber-deep)", color: "var(--amber-deep)" }}>
            <Pencil className="h-3 w-3" /> Editar
          </button>
        )}
        <button onClick={() => { if (confirm("Excluir esta página?")) onRemove(entry.id); }}
          className="rounded-full border border-destructive/40 p-1.5 text-destructive" aria-label="Excluir">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ====== ACHIEVEMENTS ====== */

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: { value: number; goal: number };
}

function deriveAchievements(s: ReturnType<typeof useGame.getState>): Achievement[] {
  const completed = s.tasks.filter((t) => t.completed).length;
  const journals = s.journal.length;
  const totalAttr = Object.values(s.attributes).reduce((a, b) => a + b, 0);
  const purchases = s.claimed.length;

  const milestones: Achievement[] = [
    { id: "lvl5", title: "Aprendiz Forjado", description: "Alcance nível 5", icon: "⚔️", unlocked: s.level >= 5, progress: { value: s.level, goal: 5 } },
    { id: "lvl10", title: "Veterano da Jornada", description: "Alcance nível 10", icon: "🛡️", unlocked: s.level >= 10, progress: { value: s.level, goal: 10 } },
    { id: "lvl25", title: "Lenda Viva", description: "Alcance nível 25", icon: "👑", unlocked: s.level >= 25, progress: { value: s.level, goal: 25 } },
    { id: "tasks10", title: "Cumpridor de Promessas", description: "Conclua 10 missões", icon: "✅", unlocked: completed >= 10, progress: { value: completed, goal: 10 } },
    { id: "tasks50", title: "Mestre das Missões", description: "Conclua 50 missões", icon: "🏅", unlocked: completed >= 50, progress: { value: completed, goal: 50 } },
    { id: "streak7", title: "Chama da Disciplina", description: "Mantenha streak de 7", icon: "🔥", unlocked: s.streak >= 7, progress: { value: s.streak, goal: 7 } },
    { id: "streak30", title: "Coração de Aço", description: "Mantenha streak de 30", icon: "💎", unlocked: s.streak >= 30, progress: { value: s.streak, goal: 30 } },
    { id: "journal1", title: "Primeira Página", description: "Faça sua 1ª anotação", icon: "📜", unlocked: journals >= 1, progress: { value: journals, goal: 1 } },
    { id: "journal10", title: "Cronista", description: "Escreva 10 páginas no diário", icon: "📖", unlocked: journals >= 10, progress: { value: journals, goal: 10 } },
    { id: "journal30", title: "Historiador da Alma", description: "30 páginas no diário", icon: "🕯️", unlocked: journals >= 30, progress: { value: journals, goal: 30 } },
    { id: "purchase1", title: "Primeiro Tesouro", description: "Resgate sua 1ª recompensa", icon: "🎁", unlocked: purchases >= 1, progress: { value: purchases, goal: 1 } },
    { id: "balanced", title: "Equilíbrio Heroico", description: "Acumule 200 pontos de atributos", icon: "⚖️", unlocked: totalAttr >= 200, progress: { value: totalAttr, goal: 200 } },
  ];
  return milestones;
}

function AchievementsScroll() {
  const state = useGame();
  const list = useMemo(() => deriveAchievements(state), [state]);
  const unlocked = list.filter((a) => a.unlocked).length;

  return (
    <BookFrame>
      <div className="rounded-[1.4rem] p-5" style={paperStyle()}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>
            <Trophy className="h-3.5 w-3.5" /> Hall das Conquistas
          </div>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "color-mix(in oklab, var(--amber-deep) 14%, transparent)", color: "var(--amber-deep)" }}>
            {unlocked}/{list.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {list.map((a) => (
            <div
              key={a.id}
              className={cn(
                "rounded-xl border p-3 transition",
                a.unlocked ? "shadow-sm" : "opacity-55",
              )}
              style={{
                borderColor: a.unlocked ? "var(--amber-deep)" : "color-mix(in oklab, var(--paper-ink) 20%, transparent)",
                background: a.unlocked
                  ? "linear-gradient(135deg, color-mix(in oklab, var(--amber) 18%, transparent), transparent)"
                  : "transparent",
              }}
            >
              <div className="flex items-start gap-2">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg"
                  style={{
                    background: a.unlocked ? "var(--amber-deep)" : "color-mix(in oklab, var(--paper-ink) 12%, transparent)",
                    color: a.unlocked ? "white" : "var(--paper-ink)",
                  }}
                >
                  {a.unlocked ? a.icon : "🔒"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold leading-tight" style={{ color: "var(--paper-ink)" }}>
                    {a.title}
                  </p>
                  <p className="text-[11px] leading-snug" style={{ color: "color-mix(in oklab, var(--paper-ink) 70%, transparent)" }}>
                    {a.description}
                  </p>
                  {a.progress && !a.unlocked && (
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full" style={{ background: "color-mix(in oklab, var(--paper-ink) 14%, transparent)" }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, (a.progress.value / a.progress.goal) * 100)}%`, background: "var(--amber-deep)" }} />
                    </div>
                  )}
                  {a.unlocked && (
                    <div className="mt-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--amber-deep)" }}>
                      <Star className="h-2.5 w-2.5" /> Desbloqueado
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-around rounded-xl border border-dashed p-3 text-center text-[11px]"
          style={{ borderColor: "color-mix(in oklab, var(--paper-ink) 25%, transparent)", color: "var(--amber-deep)" }}>
          <Stat icon={<Flame className="h-3 w-3" />} label="Streak" value={state.streak} />
          <Stat icon={<Star className="h-3 w-3" />} label="Nível" value={state.level} />
          <Stat icon={<Coins className="h-3 w-3" />} label="Ouro" value={state.gold} />
        </div>
      </div>
    </BookFrame>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="flex items-center gap-1 font-bold tabular-nums">{icon}{value}</div>
      <span className="text-[9px] uppercase tracking-widest opacity-75">{label}</span>
    </div>
  );
}

/* ====== PURCHASES ====== */

function PurchasesLedger() {
  const claimed = useGame((s) => s.claimed);
  const totalSpent = claimed.reduce((s, c) => s + c.pricePaid, 0);

  return (
    <BookFrame>
      <div className="rounded-[1.4rem] p-5" style={paperStyle()}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>
            <ShoppingBag className="h-3.5 w-3.5" /> Tesouros Resgatados
          </div>
          <span className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
            style={{ background: "color-mix(in oklab, var(--amber-deep) 14%, transparent)", color: "var(--amber-deep)" }}>
            <Coins className="h-2.5 w-2.5" /> {totalSpent} gastos
          </span>
        </div>

        {claimed.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center text-sm"
            style={{ borderColor: "color-mix(in oklab, var(--paper-ink) 25%, transparent)", color: "color-mix(in oklab, var(--paper-ink) 65%, transparent)" }}>
            Nenhuma recompensa resgatada ainda. Vá à Loja e troque seu ouro por algo real!
          </div>
        ) : (
          <ul className="space-y-2">
            {claimed.map((c) => {
              const cat = REWARD_CATEGORIES[c.category];
              return (
                <li key={c.id} className="flex items-center gap-3 rounded-xl border p-3"
                  style={{ borderColor: "color-mix(in oklab, var(--paper-ink) 18%, transparent)", background: "color-mix(in oklab, var(--amber) 8%, transparent)" }}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
                    style={{ background: "var(--amber-deep)", color: "white" }}>
                    {c.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold" style={{ color: "var(--paper-ink)" }}>{c.name}</p>
                    <p className="text-[11px]" style={{ color: "color-mix(in oklab, var(--paper-ink) 65%, transparent)" }}>
                      {cat?.label ?? c.category} · {new Date(c.claimedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold"
                    style={{ background: "var(--amber-deep)", color: "white" }}>
                    <Coins className="h-3 w-3" /> {c.pricePaid}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </BookFrame>
  );
}
