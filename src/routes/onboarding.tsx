import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, Check } from "lucide-react";
import heroImg from "@/assets/hero-ascension.jpg";
import { useGame } from "@/store/game-store";
import { CLASS_LIST, CLASSES, classImage, suggestClass, type ClassId, type Gender } from "@/data/classes";
import { CharacterPortrait } from "@/components/CharacterPortrait";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Human Ascension — Comece sua jornada" },
      { name: "description", content: "Escolha seu nome, profissão e classe e comece a subir de nível na vida real." },
    ],
  }),
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("human-ascension-v1");
      if (raw && JSON.parse(raw)?.state?.onboarded) throw redirect({ to: "/app" });
    } catch (e) {
      if ((e as { isRedirect?: boolean })?.isRedirect) throw e;
    }
  },
  component: OnboardingPage,
});

const GOALS = [
  { id: "study", label: "Estudar e aprender" },
  { id: "work", label: "Trabalhar com foco" },
  { id: "care", label: "Cuidar de pessoas" },
  { id: "build", label: "Empreender" },
  { id: "create", label: "Criar conteúdo" },
  { id: "discipline", label: "Manter disciplina" },
  { id: "health", label: "Melhorar a saúde" },
];

function OnboardingPage() {
  const navigate = Route.useNavigate();
  const { setProfile, finishOnboarding } = useGame();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [representation, setRepresentation] = useState("");
  const [gender, setGender] = useState<Gender>("m");
  const [profession, setProfession] = useState("");
  const [goal, setGoal] = useState("");
  const [chosen, setChosen] = useState<ClassId | null>(null);

  const suggestion = profession || goal ? suggestClass(profession, goal) : null;

  useEffect(() => {
    if (step === 4 && suggestion && !chosen) setChosen(suggestion.classId);
  }, [step, suggestion, chosen]);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  const submit = () => {
    if (!chosen) return;
    setProfile({ name: name.trim() || "Viajante", representation, gender, profession, goal, classId: chosen });
    finishOnboarding();
    navigate({ to: "/app" });
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {step === 0 && (
        <img
          src={heroImg}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
        />
      )}
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col px-6 pb-10 pt-12">
        <ProgressDots step={step} total={5} />

        <div className="mt-8 flex-1">
          {step === 0 && (
            <div className="space-y-6 text-center">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Human Ascension
              </div>
              <h1 className="text-4xl font-bold leading-tight">
                Sua vida virou um <span className="text-gradient-gold">RPG</span>.
              </h1>
              <p className="text-base text-muted-foreground">
                Evolua, desbloqueie e suba de nível na sua própria jornada. Cada hábito vira XP. Cada vitória vira história.
              </p>
            </div>
          )}

          {step === 1 && (
            <Field
              title="Como devemos te chamar?"
              subtitle="Esse vai ser o nome do seu personagem."
            >
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-2xl border border-border bg-card/60 px-5 py-4 text-lg outline-none ring-primary/40 backdrop-blur transition focus:ring-2"
              />
              <select
                value={representation}
                onChange={(e) => {
                  const v = e.target.value;
                  setRepresentation(v);
                  if (v === "feminine") setGender("f");
                  else if (v === "masculine") setGender("m");
                }}
                className="w-full rounded-2xl border border-border bg-card/60 px-5 py-4 text-base outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="">Como você quer ser representado?</option>
                <option value="masculine">Masculino</option>
                <option value="feminine">Feminino</option>
                <option value="neutral">Neutro</option>
                <option value="other">Outro</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setGender("m")} className={cn("rounded-2xl border px-3 py-3 text-sm font-semibold", gender === "m" ? "border-primary bg-primary/15 glow-primary" : "border-border bg-card/60 text-muted-foreground")}>Avatar masculino</button>
                <button type="button" onClick={() => setGender("f")} className={cn("rounded-2xl border px-3 py-3 text-sm font-semibold", gender === "f" ? "border-primary bg-primary/15 glow-primary" : "border-border bg-card/60 text-muted-foreground")}>Avatar feminino</button>
              </div>
            </Field>
          )}

          {step === 2 && (
            <Field
              title="Qual sua profissão?"
              subtitle="Vamos transformá-la em poder dentro do jogo."
            >
              <input
                autoFocus
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="Ex: programador, motoboy, médico, estudante…"
                className="w-full rounded-2xl border border-border bg-card/60 px-5 py-4 text-base outline-none focus:ring-2 focus:ring-primary/40"
              />
            </Field>
          )}

          {step === 3 && (
            <Field
              title="Qual seu foco principal agora?"
              subtitle="Escolha o que mais importa nessa fase da sua vida."
            >
              <div className="grid grid-cols-2 gap-3">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.label)}
                    className={cn(
                      "rounded-2xl border px-3 py-4 text-sm font-medium transition-all",
                      goal === g.label
                        ? "border-primary bg-primary/15 text-foreground glow-primary"
                        : "border-border bg-card/60 text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </Field>
          )}

          {step === 4 && suggestion && (
            <div className="space-y-5">
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">Sua classe sugerida</p>
                <h2 className="mt-2 font-display text-3xl font-bold">{CLASSES[suggestion.classId].name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{suggestion.reason}</p>
              </div>
              <div className="surface-card relative h-72 overflow-hidden rounded-3xl">
                {chosen && <CharacterPortrait classId={chosen} gender={gender} className="h-full" />}
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Quer mudar?
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {CLASS_LIST.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setChosen(c.id)}
                      className={cn(
                        "aspect-square overflow-hidden rounded-xl border bg-card/60 transition-all",
                        chosen === c.id
                          ? "border-primary scale-105 glow-primary"
                          : "border-border hover:border-primary/40"
                      )}
                      title={c.name}
                    >
                      <img src={classImage(c.id, gender)} alt={c.name} loading="lazy" className="h-full w-full object-cover object-top" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center gap-3">
          {step > 0 && step < 5 && (
            <button
              onClick={back}
              className="rounded-full border border-border px-5 py-3 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Voltar
            </button>
          )}
          {step < 4 && (
            <button
              onClick={next}
              disabled={
                (step === 1 && !name.trim()) ||
                (step === 2 && !profession.trim()) ||
                (step === 3 && !goal)
              }
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {step === 0 ? "Começar" : "Continuar"} <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {step === 4 && (
            <button
              onClick={submit}
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground glow-primary transition hover:brightness-110"
            >
              <Check className="h-4 w-4" /> Iniciar jornada
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ProgressDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-all",
            i <= step ? "w-8 bg-primary" : "w-4 bg-border"
          )}
        />
      ))}
    </div>
  );
}

function Field({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold leading-tight">{title}</h2>
        {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
