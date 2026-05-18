import type { ClassId } from "./classes";

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic";

export interface Item {
  id: string;
  name: string;
  classId: ClassId | "any";
  rarity: Rarity;
  description: string;
  price: number;
  icon: string; // emoji as lightweight visual
  category: "weapon" | "armor" | "relic" | "aura" | "companion" | "frame";
}

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "Comum",
  uncommon: "Incomum",
  rare: "Raro",
  epic: "Épico",
  legendary: "Lendário",
  mythic: "Mítico",
};

export const ITEMS: Item[] = [
  // Titãs
  { id: "t-hammer", name: "Martelo de Impacto", classId: "titans", rarity: "rare", description: "Cada batida soa como o início de algo grande.", price: 320, icon: "🔨", category: "weapon" },
  { id: "t-helm", name: "Capacete Fortificado", classId: "titans", rarity: "uncommon", description: "Protege a mente do peso do mundo.", price: 180, icon: "⛑️", category: "armor" },
  { id: "t-boots", name: "Botas de Resistência", classId: "titans", rarity: "epic", description: "Quem usa, não cai. Quem cai, levanta.", price: 540, icon: "🥾", category: "armor" },

  // Mentes
  { id: "m-grimoire", name: "Grimório de Insight", classId: "minds", rarity: "rare", description: "As páginas se reorganizam quando você precisa entender.", price: 350, icon: "📘", category: "weapon" },
  { id: "m-glasses", name: "Óculos de Insight", classId: "minds", rarity: "uncommon", description: "Vê padrões onde outros veem caos.", price: 200, icon: "🕶️", category: "armor" },
  { id: "m-core", name: "Núcleo Estratégico", classId: "minds", rarity: "legendary", description: "Calcula seu próximo movimento antes de você.", price: 980, icon: "🧠", category: "relic" },

  // Guardiões
  { id: "g-drone", name: "Drone de Cura", classId: "guardians", rarity: "rare", description: "Pequeno, silencioso, salvador.", price: 360, icon: "💚", category: "companion" },
  { id: "g-staff", name: "Bastão de Renovação", classId: "guardians", rarity: "epic", description: "Recarrega quem está ao seu lado.", price: 580, icon: "✨", category: "weapon" },
  { id: "g-cloak", name: "Manto de Misericórdia", classId: "guardians", rarity: "uncommon", description: "Abriga sem julgar.", price: 210, icon: "🧥", category: "armor" },

  // Executores
  { id: "e-case", name: "Briefcase Futurística", classId: "executors", rarity: "rare", description: "Tudo o que você precisa, em ordem.", price: 340, icon: "💼", category: "weapon" },
  { id: "e-watch", name: "Smartwatch de Comando", classId: "executors", rarity: "epic", description: "O tempo é seu mais leal subordinado.", price: 600, icon: "⌚", category: "relic" },
  { id: "e-tie", name: "Gravata da Autoridade", classId: "executors", rarity: "uncommon", description: "Ninguém duvida de quem a usa.", price: 190, icon: "👔", category: "armor" },

  // Criadores
  { id: "c-brush", name: "Pincel de Inspiração", classId: "creators", rarity: "rare", description: "A primeira pincelada nunca é difícil com ele.", price: 330, icon: "🎨", category: "weapon" },
  { id: "c-mic", name: "Microfone de Palco", classId: "creators", rarity: "epic", description: "Captura sua verdade e amplifica.", price: 590, icon: "🎤", category: "weapon" },
  { id: "c-cape", name: "Capa de Holofote", classId: "creators", rarity: "legendary", description: "Você brilha mesmo em silêncio.", price: 1020, icon: "🌟", category: "aura" },

  // Comerciantes
  { id: "mc-ring", name: "Anel da Prosperidade", classId: "merchants", rarity: "epic", description: "Atrai oportunidades como ímã.", price: 620, icon: "💍", category: "relic" },
  { id: "mc-tablet", name: "Tablet de Gráficos", classId: "merchants", rarity: "rare", description: "Você vê o mercado antes que ele se mova.", price: 360, icon: "📈", category: "weapon" },
  { id: "mc-suit", name: "Terno de Autoridade", classId: "merchants", rarity: "legendary", description: "Negociações nascem decididas.", price: 1100, icon: "🤵", category: "armor" },

  // Nômades
  { id: "n-gloves", name: "Luvas de Reflexo", classId: "nomads", rarity: "rare", description: "Reagem antes de você pensar.", price: 310, icon: "🧤", category: "armor" },
  { id: "n-helmet", name: "Capacete de Rota", classId: "nomads", rarity: "uncommon", description: "Mostra atalhos invisíveis.", price: 220, icon: "🪖", category: "armor" },
  { id: "n-core", name: "Núcleo de Velocidade", classId: "nomads", rarity: "epic", description: "O vento te empurra de volta para casa.", price: 580, icon: "💨", category: "relic" },

  // Universais
  { id: "u-aura-gold", name: "Aura Dourada", classId: "any", rarity: "mythic", description: "Os que te veem nunca esquecem.", price: 2400, icon: "👑", category: "aura" },
  { id: "u-frame-elite", name: "Moldura Elite", classId: "any", rarity: "legendary", description: "Para quem chegou onde poucos chegam.", price: 1500, icon: "🖼️", category: "frame" },
  { id: "u-pet-spark", name: "Companheiro Faísca", classId: "any", rarity: "epic", description: "Pequena chama que segue você sempre.", price: 700, icon: "🔥", category: "companion" },
];
