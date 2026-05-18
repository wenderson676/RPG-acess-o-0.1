import type { AttrId } from "@/data/attributes";

/**
 * Lightweight, fully-offline task classifier.
 * Looks at the title and infers:
 *  - which attributes the task feeds
 *  - a suggested difficulty (1..5)
 *  - a category label for UI
 *
 * The user always has the final word — this only pre-fills suggestions.
 */

export type TaskCategory =
  | "fitness" | "study" | "mind" | "routine" | "creative"
  | "work" | "social" | "chore" | "health" | "finance" | "generic";

interface Rule {
  cat: TaskCategory;
  attrs: AttrId[];
  base: number; // base difficulty 1..5
  // word list (lowercase, no accents)
  kw: string[];
}

const RULES: Rule[] = [
  { cat: "fitness", attrs: ["vitality", "discipline"], base: 3, kw: [
    "treino","academia","corrida","correr","caminhar","caminhada","pedalar","bike","bicicleta",
    "yoga","pilates","alongar","alongamento","musculacao","peso","flexao","abdominal","agachamento",
    "natacao","nadar","esporte","futebol","luta","crossfit","hiit","cardio","esteira","passos","10k","5k","21k","maratona",
  ]},
  { cat: "health", attrs: ["vitality", "balance"], base: 1, kw: [
    "agua","beber","hidratar","dormir","sono","soneca","remedio","medicamento","vitamina",
    "consulta","medico","dentista","exame","fruta","salada","comer bem","dieta","jejum",
  ]},
  { cat: "mind", attrs: ["balance", "intellect"], base: 2, kw: [
    "meditar","meditacao","respirar","respiracao","mindfulness","gratidao","terapia","journaling",
    "calma","relaxar","silencio","oracao","rezar",
  ]},
  { cat: "study", attrs: ["intellect", "discipline"], base: 3, kw: [
    "estudar","ler","leitura","livro","curso","aula","faculdade","escola","prova","redacao",
    "ingles","idioma","duolingo","matematica","programar","codar","leetcode","tutorial","video aula",
    "revisar","resumo","flashcard","anki","pesquisar","aprender",
  ]},
  { cat: "creative", attrs: ["expression", "intellect"], base: 2, kw: [
    "desenhar","pintar","escrever","poema","musica","tocar","violao","piano","guitarra","compor",
    "gravar","editar","video","foto","fotografar","criar","projeto pessoal","blog","post",
  ]},
  { cat: "work", attrs: ["discipline", "intellect"], base: 4, kw: [
    "trabalho","trabalhar","reuniao","email","relatorio","apresentacao","entregar","deadline",
    "cliente","proposta","planilha","tarefa do trabalho","escritorio","turno","plantao",
  ]},
  { cat: "social", attrs: ["expression", "balance"], base: 2, kw: [
    "ligar","ligacao","conversar","encontrar","visitar","familia","amigo","amiga","namorada","namorado",
    "parceiro","parceira","mensagem","whatsapp","mae","pai","filho","filha","irmao","irma","date",
  ]},
  { cat: "chore", attrs: ["discipline", "vitality"], base: 2, kw: [
    "limpar","arrumar","organizar","lavar","passar roupa","cozinhar","mercado","compras",
    "louca","banheiro","cama","quarto","casa","faxina","lixo","plantas","cachorro","gato","passear cachorro",
  ]},
  { cat: "finance", attrs: ["discipline", "intellect"], base: 3, kw: [
    "pagar","conta","boleto","fatura","investir","investimento","planilha financeira","orcamento",
    "economizar","poupar","banco","fatura cartao","imposto",
  ]},
  { cat: "routine", attrs: ["discipline"], base: 1, kw: [
    "rotina","despertar","acordar cedo","check-in","planejar dia","planejar semana","revisar dia",
    "agenda","tomar banho","escovar","skincare",
  ]},
];

const HARD_HINTS = ["intenso","longo","pesado","2h","3h","4h","horas","maratona","completa","completo","dificil"];
const EASY_HINTS = ["rapido","curto","5min","10min","15min","leve","simples"];

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export interface TaskSuggestion {
  category: TaskCategory;
  attrs: AttrId[];
  difficulty: number;
  confidence: number; // 0..1
  reason: string;
}

export function classifyTask(title: string): TaskSuggestion {
  const t = normalize(title.trim());
  if (!t) {
    return { category: "generic", attrs: ["discipline"], difficulty: 2, confidence: 0, reason: "" };
  }

  // score every rule by keyword hits (longer keywords weigh more)
  let best: { rule: Rule; score: number; hit: string } | null = null;
  for (const rule of RULES) {
    let score = 0;
    let hit = "";
    for (const k of rule.kw) {
      if (t.includes(k)) {
        const w = Math.max(1, k.split(" ").length) + k.length / 12;
        score += w;
        if (!hit || k.length > hit.length) hit = k;
      }
    }
    if (score > 0 && (!best || score > best.score)) best = { rule, score, hit };
  }

  let difficulty = best?.rule.base ?? 2;
  if (HARD_HINTS.some((h) => t.includes(h))) difficulty = Math.min(5, difficulty + 1);
  if (EASY_HINTS.some((h) => t.includes(h))) difficulty = Math.max(1, difficulty - 1);
  // long titles tend to mean bigger missions
  if (t.length > 50) difficulty = Math.min(5, difficulty + 1);

  if (!best) {
    return {
      category: "generic",
      attrs: ["discipline"],
      difficulty,
      confidence: 0.15,
      reason: "Missão genérica — escolha como quiser.",
    };
  }

  const confidence = Math.min(1, 0.4 + best.score / 6);
  return {
    category: best.rule.cat,
    attrs: best.rule.attrs,
    difficulty,
    confidence,
    reason: `Detectado “${best.hit}” → ${CATEGORY_LABEL[best.rule.cat]}`,
  };
}

export const CATEGORY_LABEL: Record<TaskCategory, string> = {
  fitness: "Treino",
  study: "Estudo",
  mind: "Mente",
  routine: "Rotina",
  creative: "Criação",
  work: "Trabalho",
  social: "Social",
  chore: "Casa",
  health: "Saúde",
  finance: "Finanças",
  generic: "Missão",
};

export const CATEGORY_ICON: Record<TaskCategory, string> = {
  fitness: "💪", study: "📚", mind: "🧘", routine: "⚙️", creative: "🎨",
  work: "💼", social: "🫂", chore: "🧹", health: "🩺", finance: "💰", generic: "✨",
};
