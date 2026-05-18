/**
 * Real-life rewards catalog and local price suggestion.
 * Prices are in "gold" — earned by completing missions/journal.
 */
export type RewardCategory =
  | "media"        // assistir, séries, filme, anime
  | "game"         // jogar, console
  | "social"       // amigos, encontros
  | "food"         // comida especial, doce, café
  | "rest"         // dormir mais, soneca, banho longo
  | "shopping"     // compras, item desejado
  | "hobby"        // música, leitura prazerosa, desenhar
  | "outdoor"      // passear, parque, viagem curta
  | "selfcare"     // skincare, massagem, spa
  | "other";

export interface Reward {
  id: string;
  name: string;
  description?: string;
  category: RewardCategory;
  price: number;
  icon: string;
  custom?: boolean;
}

export const REWARD_CATEGORIES: Record<RewardCategory, { label: string; icon: string; baseRate: number }> = {
  media:    { label: "Mídia & TV",     icon: "📺", baseRate: 0.5 },  // gold per minute
  game:     { label: "Jogos",          icon: "🎮", baseRate: 1.0 },
  social:   { label: "Social",         icon: "🫂", baseRate: 1.2 },
  food:     { label: "Comida",         icon: "🍔", baseRate: 8.0 }, // per item
  rest:     { label: "Descanso",       icon: "😴", baseRate: 0.6 },
  shopping: { label: "Compras",        icon: "🛍️", baseRate: 25.0 },
  hobby:    { label: "Hobby",          icon: "🎨", baseRate: 0.4 },
  outdoor:  { label: "Ar livre",       icon: "🌳", baseRate: 1.0 },
  selfcare: { label: "Autocuidado",    icon: "🧖", baseRate: 1.5 },
  other:    { label: "Outro",          icon: "✨", baseRate: 1.0 },
};

export const STARTER_REWARDS: Reward[] = [
  { id: "r-tv-30",   name: "30 min de série",     category: "media",  price: 15, icon: "📺", description: "Episódio leve antes de dormir." },
  { id: "r-tv-60",   name: "Filme completo",      category: "media",  price: 35, icon: "🎬", description: "Pipoca, manta e tela grande." },
  { id: "r-game-30", name: "30 min de game",      category: "game",   price: 30, icon: "🎮" },
  { id: "r-game-60", name: "1 hora de game",      category: "game",   price: 55, icon: "🕹️" },
  { id: "r-coffee",  name: "Café especial",       category: "food",   price: 25, icon: "☕" },
  { id: "r-doce",    name: "Sobremesa premium",   category: "food",   price: 40, icon: "🍰" },
  { id: "r-nap",     name: "Soneca de 20 min",    category: "rest",   price: 12, icon: "😴" },
  { id: "r-bath",    name: "Banho longo (20 min)", category: "rest",   price: 18, icon: "🛁" },
  { id: "r-friends", name: "Sair com amigos",     category: "social", price: 80, icon: "🫂" },
  { id: "r-walk",    name: "Caminhada no parque", category: "outdoor", price: 22, icon: "🌳" },
  { id: "r-music",   name: "30 min ouvindo música",category: "hobby", price: 12, icon: "🎧" },
  { id: "r-skin",    name: "Ritual de skincare",  category: "selfcare", price: 28, icon: "🧖" },
  { id: "r-shop-50", name: "Compra pequena (R$50)",category: "shopping", price: 100, icon: "🛒" },
];

const DURATION_RE =
  /(\d{1,3})\s*(min|minuto|minutos|mins|h|hr|hora|horas|hrs)/i;
const QUANTITY_RE = /(\d{1,3})\s*(x|vez|vezes|unid|copos?|porc[aã]o)/i;
const PRICE_RE = /r?\$?\s*(\d{1,4})(?:[.,](\d{2}))?/i;

const KEYWORDS: Array<{ words: string[]; cat: RewardCategory }> = [
  { cat: "game",     words: ["game","jogo","jogar","console","ps4","ps5","xbox","steam","pc","gameplay","online","valorant","fortnite","minecraft"] },
  { cat: "media",    words: ["assistir","série","serie","filme","tv","netflix","youtube","anime","ep","episódio","stream","prime","disney","hbo"] },
  { cat: "food",     words: ["comer","comida","lanche","hambur","pizza","sorvete","doce","chocolate","café","cafe","bolo","sobremesa","açaí","sushi","sushi","cerveja","drink"] },
  { cat: "rest",     words: ["dormir","soneca","cochilar","descansar","banho","spa quente","cama","relaxar"] },
  { cat: "social",   words: ["amigos","encontro","date","sair","balada","festa","família","jantar","bar","reunião"] },
  { cat: "shopping", words: ["comprar","compra","loja","tênis","tenis","roupa","gadget","celular","fone","brinquedo","presente"] },
  { cat: "hobby",    words: ["música","ouvir","tocar","desenhar","pintar","ler","livro","fotografar","escrever","jardim","plantar"] },
  { cat: "outdoor",  words: ["passear","caminhar","parque","praia","viagem","trilha","correr fora","piquenique","rolê","role"] },
  { cat: "selfcare", words: ["skincare","massagem","manicure","spa","cuidado","meditar","yoga","barba","cabelo"] },
];

export function classifyReward(text: string): RewardCategory {
  const t = text.toLowerCase();
  let best: { cat: RewardCategory; score: number } = { cat: "other", score: 0 };
  for (const k of KEYWORDS) {
    let s = 0;
    for (const w of k.words) if (t.includes(w)) s += 1;
    if (s > best.score) best = { cat: k.cat, score: s };
  }
  return best.cat;
}

/**
 * Heuristic price suggestion. Reads the text for duration / quantity / price
 * hints, mixes with the category base rate, and clamps to a sane range.
 * The result is a *suggestion* — the user always confirms or overrides.
 */
export function suggestPrice(text: string): { price: number; category: RewardCategory; reason: string } {
  const cat = classifyReward(text);
  const base = REWARD_CATEGORIES[cat].baseRate;
  let minutes = 0;
  let quantity = 0;
  let realPrice = 0;
  const reasons: string[] = [];

  const dm = text.match(DURATION_RE);
  if (dm) {
    const n = parseInt(dm[1], 10);
    const unit = dm[2].toLowerCase();
    minutes = unit.startsWith("h") ? n * 60 : n;
    reasons.push(`${minutes} min detectado`);
  }
  const qm = text.match(QUANTITY_RE);
  if (qm) {
    quantity = parseInt(qm[1], 10);
    reasons.push(`${quantity}x detectado`);
  }
  const pm = text.match(PRICE_RE);
  if (pm && /r\$|reais|reai|\$/.test(text.toLowerCase())) {
    realPrice = parseInt(pm[1], 10);
    reasons.push(`R$${realPrice} detectado`);
  }

  let price: number;
  if (cat === "media" || cat === "game" || cat === "rest" || cat === "hobby" || cat === "outdoor" || cat === "social" || cat === "selfcare") {
    const m = minutes || 30;
    price = Math.round(m * base);
  } else if (cat === "food") {
    price = Math.round((quantity || 1) * base * 3);
  } else if (cat === "shopping") {
    price = Math.round((realPrice || 25) * 2);
  } else {
    price = Math.round((minutes || 20) * base);
  }

  // category multiplier from words like "premium", "rápido"
  const t = text.toLowerCase();
  if (/premium|especial|caro|raro|grande/.test(t)) price = Math.round(price * 1.4);
  if (/rápido|rapido|simples|pequeno|leve/.test(t)) price = Math.round(price * 0.7);

  price = Math.max(5, Math.min(500, price));
  reasons.push(`categoria: ${REWARD_CATEGORIES[cat].label}`);
  return { price, category: cat, reason: reasons.join(" · ") };
}
