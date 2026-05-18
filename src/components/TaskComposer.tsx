import { useEffect, useMemo, useState } from "react";
import { Plus, Sparkles, Wand2 } from "lucide-react";
import { ATTR_LIST, DIFFICULTY_COLOR, DIFFICULTY_LABEL, calcGold, calcXp, type AttrId } from "@/data/attributes";
import { cn } from "@/lib/utils";
import { playClick } from "@/lib/audio";
import { classifyTask, CATEGORY_LABEL, CATEGORY_ICON } from "@/lib/task-classifier";

interface Props {
  onAdd: (title: string, difficulty: number, attrs: AttrId[]) => void;
}

export function TaskComposer({ onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState(2);
  const [attrs, setAttrs] = useState<AttrId[]>(["discipline"]);
  // dirty flags so user choices are not overwritten by suggestion
  const [diffDirty, setDiffDirty] = useState(false);
  const [attrsDirty, setAttrsDirty] = useState(false);

  const suggestion = useMemo(() => classifyTask(title), [title]);

  useEffect(() => {
    if (!title.trim()) {
      setDiffDirty(false);
      setAttrsDirty(false);
      return;
    }
    if (!diffDirty) setDifficulty(suggestion.difficulty);
    if (!attrsDirty) setAttrs(suggestion.attrs);
  }, [suggestion, title, diffDirty, attrsDirty]);

  const toggleAttr = (id: AttrId) => {
    playClick();
    setAttrsDirty(true);
    setAttrs((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const submit = () => {
    if (!title.trim() || attrs.length === 0) return;
    onAdd(title.trim(), difficulty, attrs);
    setTitle("");
    setDifficulty(2);
    setAttrs(["discipline"]);
    setDiffDirty(false);
    setAttrsDirty(false);
  };

  const xpPreview = calcXp(difficulty, attrs);
  const goldPreview = calcGold(difficulty);
  const diffColor = DIFFICULTY_COLOR[difficulty - 1];
  const showSuggestion = title.trim().length > 2 && suggestion.confidence > 0.2;

  const applySuggestion = () => {
    playClick();
    setDifficulty(suggestion.difficulty);
    setAttrs(suggestion.attrs);
    setDiffDirty(false);
    setAttrsDirty(false);
  };

  return (
    <div className="surface-card mb-4 space-y-3 rounded-2xl p-3">
      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Nova missão… (ex: treinar 30min, estudar inglês)"
          className="flex-1 rounded-xl bg-muted/40 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
        />
        <button
          onClick={submit}
          disabled={!title.trim() || attrs.length === 0}
          className="rounded-xl bg-primary p-2.5 text-primary-foreground hover:brightness-110 disabled:opacity-40"
          aria-label="Adicionar missão"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {showSuggestion && (
        <button
          onClick={applySuggestion}
          className="flex w-full items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-left text-xs transition hover:bg-primary/15"
        >
          <Wand2 className="h-3.5 w-3.5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-foreground">
              <span aria-hidden className="mr-1">{CATEGORY_ICON[suggestion.category]}</span>
              Sugestão: {CATEGORY_LABEL[suggestion.category]} · {DIFFICULTY_LABEL[suggestion.difficulty - 1]}
            </p>
            <p className="truncate text-[10px] text-muted-foreground">{suggestion.reason} — toque para aplicar</p>
          </div>
          <span className="shrink-0 rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
            {Math.round(suggestion.confidence * 100)}%
          </span>
        </button>
      )}

      <div>
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Atributos que evoluem
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ATTR_LIST.map((a) => {
            const on = attrs.includes(a.id);
            const suggested = !attrsDirty && suggestion.attrs.includes(a.id);
            return (
              <button
                key={a.id}
                onClick={() => toggleAttr(a.id)}
                className={cn(
                  "relative rounded-full border px-2.5 py-1 text-xs font-semibold transition",
                  on
                    ? "text-foreground"
                    : "border-border bg-card/40 text-muted-foreground hover:text-foreground"
                )}
                style={
                  on
                    ? {
                        borderColor: `var(--${a.colorVar})`,
                        background: `color-mix(in oklab, var(--${a.colorVar}) 18%, transparent)`,
                        boxShadow: `0 0 10px color-mix(in oklab, var(--${a.colorVar}) 35%, transparent)`,
                      }
                    : undefined
                }
              >
                <span aria-hidden className="mr-1">{a.icon}</span>
                {a.short}
                {suggested && on && (
                  <Sparkles className="absolute -right-1 -top-1 h-2.5 w-2.5 text-primary" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Dificuldade {!diffDirty && title.trim() && <span className="text-primary">(sugerida)</span>}
          </p>
          <span className="text-[11px] font-bold tabular-nums" style={{ color: diffColor }}>
            {DIFFICULTY_LABEL[difficulty - 1]}
          </span>
        </div>
        <input
          type="range" min={1} max={5} step={1}
          value={difficulty}
          onChange={(e) => { setDiffDirty(true); setDifficulty(Number(e.target.value)); }}
          className="w-full accent-primary"
          style={{ accentColor: diffColor }}
        />
        <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>+{xpPreview} XP</span>
          <span>+{goldPreview} 🪙</span>
        </div>
      </div>
    </div>
  );
}
