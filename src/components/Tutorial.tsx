import { useState } from "react";
import { ChevronRight, Sparkles, X } from "lucide-react";
import { useGame } from "@/store/game-store";

const STEPS = [
  { title: "Bem-vindo, herói!", body: "Cada coisa que você faz na vida real vira XP. Vamos te mostrar como em 4 telas." },
  { title: "Missões = XP", body: "Crie missões na tela inicial. Quanto mais difícil e quanto mais atributos ela alimentar, mais XP você ganha." },
  { title: "Ouro = Recompensas reais", body: "Ao concluir missões, você ganha ouro. Use na aba Recompensas para liberar coisas que VOCÊ ama (séries, jogo, café especial...)." },
  { title: "Diário do Herói", body: "Anote sua jornada. Cada página vira atributo + XP. Folheie como um livro de verdade." },
];

export function Tutorial() {
  const { tutorialDone, finishTutorial } = useGame();
  const [step, setStep] = useState(0);
  if (tutorialDone) return null;
  const last = step === STEPS.length - 1;
  const cur = STEPS[step];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-md sm:items-center">
      <div className="w-full max-w-md rounded-t-3xl border border-border bg-card p-6 sm:rounded-3xl glow-primary">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">
            <Sparkles className="h-3 w-3" /> Tutorial · {step + 1}/{STEPS.length}
          </div>
          <button onClick={finishTutorial} className="rounded-full p-1.5 text-muted-foreground hover:text-foreground" aria-label="Pular">
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-4 font-display text-2xl font-bold">{cur.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{cur.body}</p>

        <div className="mt-5 flex items-center justify-between">
          <button onClick={finishTutorial} className="text-xs font-semibold text-muted-foreground">Pular tutorial</button>
          <button
            onClick={() => (last ? finishTutorial() : setStep(step + 1))}
            className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            {last ? "Começar" : "Próximo"} <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
