import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — Human Ascension" },
      { name: "description", content: "Salve seu personagem na nuvem." },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/app" });
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate({ to: "/app" });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submit = async () => {
    setBusy(true); setErr(null);
    try {
      const fn = mode === "login" ? supabase.auth.signInWithPassword : supabase.auth.signUp;
      const { error } = await fn({ email, password });
      if (error) setErr(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
          <Sparkles className="h-3.5 w-3.5" /> Human Ascension
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold">Salve sua jornada</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Acesse seu personagem em qualquer dispositivo.<br/>O app continua funcionando offline.
        </p>
      </div>

      <div className="surface-card space-y-3 rounded-3xl p-5">
        <div className="grid grid-cols-2 gap-1 rounded-full border border-border p-1">
          {(["signup","login"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              {m === "signup" ? "Criar conta" : "Entrar"}
            </button>
          ))}
        </div>

        <input
          type="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl bg-muted/40 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
        />
        <input
          type="password"
          placeholder="senha (mín. 6)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl bg-muted/40 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
        />

        {err && <p className="text-xs text-destructive">{err}</p>}

        <button
          onClick={submit}
          disabled={busy || !email || password.length < 6}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-40 glow-primary"
        >
          {busy ? "..." : mode === "signup" ? "Criar conta" : "Entrar"} <ArrowRight className="h-4 w-4" />
        </button>

        <button
          onClick={() => navigate({ to: "/app" })}
          className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
        >
          Continuar offline (sem conta)
        </button>
      </div>
    </div>
  );
}
