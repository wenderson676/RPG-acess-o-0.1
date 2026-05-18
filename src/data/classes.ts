import titansM from "@/assets/char-titans-m.png";
import titansF from "@/assets/char-titans-f.png";
import mindsM from "@/assets/char-minds-m.png";
import mindsF from "@/assets/char-minds-f.png";
import guardiansM from "@/assets/char-guardians-m.png";
import guardiansF from "@/assets/char-guardians-f.png";
import executorsM from "@/assets/char-executors-m.png";
import executorsF from "@/assets/char-executors-f.png";
import creatorsM from "@/assets/char-creators-m.png";
import creatorsF from "@/assets/char-creators-f.png";
import merchantsM from "@/assets/char-merchants-m.png";
import merchantsF from "@/assets/char-merchants-f.png";
import nomadsM from "@/assets/char-nomads-m.png";
import nomadsF from "@/assets/char-nomads-f.png";

export type ClassId =
  | "titans" | "minds" | "guardians" | "executors"
  | "creators" | "merchants" | "nomads";

export type Gender = "m" | "f";

export interface ClassDef {
  id: ClassId;
  name: string;
  tagline: string;
  description: string;
  emotion: string;
  images: Record<Gender, string>;
  colorVar: string;
  /** Root frequency (Hz) for synthesized BGM theme */
  toneRoot: number;
  keywords: string[];
}

export const CLASSES: Record<ClassId, ClassDef> = {
  titans: {
    id: "titans", name: "Titãs",
    tagline: "Força bruta com honra",
    description: "Representa força, impacto, resistência e disciplina física. Para quem move o mundo com as próprias mãos.",
    emotion: "Poder e sobrevivência",
    images: { m: titansM, f: titansF },
    colorVar: "titans", toneRoot: 110.0,
    keywords: ["construção", "obra", "mecânic", "segurança", "bombeiro", "atleta", "fazenda", "entrega física", "pedreiro", "soldador", "academia", "treino", "musculação"],
  },
  minds: {
    id: "minds", name: "Mentes",
    tagline: "Clareza e estratégia",
    description: "Representa inteligência, estudo, lógica e evolução mental. Para quem constrói o mundo com ideias.",
    emotion: "Foco e concentração",
    images: { m: mindsM, f: mindsF },
    colorVar: "minds", toneRoot: 220.0,
    keywords: ["estudante", "programador", "dev", "engenheiro", "professor", "pesquisador", "cientista", "estud", "concurso", "faculdade", "ti", "tecnologia", "analista"],
  },
  guardians: {
    id: "guardians", name: "Guardiões",
    tagline: "Acolhimento e proteção",
    description: "Representa cura, cuidado, empatia e apoio. Para quem protege e renova outras vidas.",
    emotion: "Segurança e empatia",
    images: { m: guardiansM, f: guardiansF },
    colorVar: "guardians", toneRoot: 174.6,
    keywords: ["médic", "enferm", "veterinár", "terapeut", "psicólog", "cuidador", "saúde", "social", "pais", "mãe", "pai", "filho"],
  },
  executors: {
    id: "executors", name: "Executores",
    tagline: "Disciplina contra o caos",
    description: "Representa rotina, organização e produtividade corporativa. Para quem mantém o sistema funcionando.",
    emotion: "Resistência e foco",
    images: { m: executorsM, f: executorsF },
    colorVar: "executors", toneRoot: 130.8,
    keywords: ["clt", "administrativo", "operações", "logística", "supervisão", "gestão", "escritório", "rh", "financeir", "contabil", "secretár"],
  },
  creators: {
    id: "creators", name: "Criadores",
    tagline: "Brilho e expressão",
    description: "Representa arte, expressão, carisma e imaginação. Para quem traz cor ao mundo.",
    emotion: "Inspiração e luz",
    images: { m: creatorsM, f: creatorsF },
    colorVar: "creators", toneRoot: 246.9,
    keywords: ["artista", "designer", "músic", "escritor", "ator", "influenc", "criador", "youtuber", "tiktok", "fotograf", "edição", "vídeo", "arte"],
  },
  merchants: {
    id: "merchants", name: "Comerciantes",
    tagline: "Prosperidade e estratégia",
    description: "Representa negócio, recursos, liderança e crescimento. Para quem constrói impérios.",
    emotion: "Ambição e domínio",
    images: { m: merchantsM, f: merchantsF },
    colorVar: "merchants", toneRoot: 196.0,
    keywords: ["empreendedor", "vendedor", "vendas", "empresári", "marketing", "investidor", "comércio", "loja", "negócio", "ceo", "founder"],
  },
  nomads: {
    id: "nomads", name: "Nômades",
    tagline: "Movimento e adaptação",
    description: "Representa velocidade, navegação e fluidez. Para quem nunca para de andar.",
    emotion: "Velocidade e liberdade",
    images: { m: nomadsM, f: nomadsF },
    colorVar: "nomads", toneRoot: 164.8,
    keywords: ["motoboy", "motorista", "uber", "entregador", "viajante", "delivery", "ifood", "taxista", "caminhoneiro"],
  },
};

export const CLASS_LIST = Object.values(CLASSES);

export function classImage(classId: ClassId, gender: Gender): string {
  return CLASSES[classId].images[gender];
}

export function suggestClass(profession: string, goal: string): { classId: ClassId; reason: string } {
  const text = `${profession} ${goal}`.toLowerCase();
  let best: { classId: ClassId; score: number } = { classId: "executors", score: 0 };

  for (const c of CLASS_LIST) {
    let score = 0;
    for (const kw of c.keywords) if (text.includes(kw)) score += 2;
    if (score > best.score) best = { classId: c.id, score };
  }

  if (best.score === 0) {
    if (/saúde|cuidar|treino|corpo/.test(text)) best = { classId: "titans", score: 1 };
    else if (/estud|aprend|conhecer/.test(text)) best = { classId: "minds", score: 1 };
    else if (/criar|art|conteúdo/.test(text)) best = { classId: "creators", score: 1 };
    else if (/empreend|negócio|dinheiro/.test(text)) best = { classId: "merchants", score: 1 };
  }

  const cls = CLASSES[best.classId];
  const reason = `Seu perfil combina com ${cls.name} porque essa classe representa ${cls.description.toLowerCase()}`;
  return { classId: best.classId, reason };
}
