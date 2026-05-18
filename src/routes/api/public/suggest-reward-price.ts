import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  text: z.string().min(1).max(300),
});

const SystemPrompt = `Você é um economista de jogos que precifica recompensas da vida real em "moedas de ouro".
Considere: tempo (minutos/horas), esforço, raridade, custo financeiro real e prazer percebido.
- 30 min de TV/jogo leve: 12-25 moedas
- 1h de jogo: 40-70 moedas
- 1 café especial: 18-30 moedas
- Sair com amigos (algumas horas): 60-120 moedas
- Item "premium" R$50-R$100: 100-200 moedas
Responda APENAS com JSON puro: {"price": number, "category": one_of("media","game","social","food","rest","shopping","hobby","outdoor","selfcare","other"), "reason": short string in Portuguese}`;

export const Route = createFileRoute("/api/public/suggest-reward-price")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let parsed;
        try {
          parsed = Body.parse(await request.json());
        } catch {
          return new Response(JSON.stringify({ error: "invalid body" }), { status: 400 });
        }
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
          return new Response(JSON.stringify({ error: "no-key" }), { status: 503 });
        }
        try {
          const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash-lite",
              messages: [
                { role: "system", content: SystemPrompt },
                { role: "user", content: `Recompensa: "${parsed.text}"` },
              ],
              response_format: { type: "json_object" },
            }),
          });
          if (!res.ok) {
            return new Response(JSON.stringify({ error: "ai-failed", status: res.status }), { status: 502 });
          }
          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content ?? "{}";
          let suggestion;
          try {
            suggestion = JSON.parse(content);
          } catch {
            return new Response(JSON.stringify({ error: "ai-parse" }), { status: 502 });
          }
          // sanity clamp
          const price = Math.max(5, Math.min(500, Math.round(Number(suggestion.price) || 25)));
          return Response.json({
            price,
            category: suggestion.category || "other",
            reason: typeof suggestion.reason === "string" ? suggestion.reason.slice(0, 140) : "",
          });
        } catch (e) {
          return new Response(JSON.stringify({ error: "fetch-failed", message: (e as Error).message }), { status: 502 });
        }
      },
    },
  },
});
