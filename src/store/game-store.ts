import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ClassId, Gender } from "@/data/classes";
import type { AttrId } from "@/data/attributes";
import { calcAttrGain, calcGold, calcXp } from "@/data/attributes";
import { STARTER_REWARDS, type Reward, type RewardCategory } from "@/data/rewards";

export interface Task {
  id: string;
  title: string;
  difficulty: number;
  attrs: AttrId[];
  completed: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface JournalEntry {
  id: string;
  content: string;
  mood?: string;
  createdAt: number;
  attrs: AttrId[];
  xpAwarded: number;
}

export interface ClaimedReward {
  id: string;
  rewardId: string;
  name: string;
  icon: string;
  category: RewardCategory;
  pricePaid: number;
  claimedAt: number;
}

export type Attributes = Record<AttrId, number>;

const ATTR_KEYS: AttrId[] = ["vitality", "intellect", "balance", "discipline", "expression"];

export interface GameState {
  version: number;

  // identity
  name: string;
  representation: string;
  gender: Gender | "";
  profession: string;
  goal: string;
  classId: ClassId | null;
  onboarded: boolean;
  recalibrated: boolean;
  tutorialDone: boolean;

  // progression
  xp: number;
  level: number;
  energy: number;
  streak: number;
  gold: number;

  attributes: Attributes;
  attrSources: Record<AttrId, { id: string; title: string; gained: number; at: number }[]>;

  // legacy avatar items (cosmetics) — still drawn on the portrait
  ownedItems: string[];
  equippedItems: string[];

  // tasks
  tasks: Task[];

  // journal
  journal: JournalEntry[];
  journalLastDay: string;
  journalDailyXp: number;

  // rewards (real life)
  rewards: Reward[];        // catalog (starter + custom)
  claimed: ClaimedReward[]; // history

  // settings
  particles: boolean;
  sound: boolean;
  reducedMotion: boolean;

  // cloud
  cloudUserId: string | null;
  lastSyncAt: number | null;

  // actions
  setProfile: (p: Partial<Pick<GameState, "name" | "representation" | "gender" | "profession" | "goal" | "classId">>) => void;
  finishOnboarding: () => void;
  finishRecalibration: () => void;
  finishTutorial: () => void;
  addTask: (title: string, difficulty: number, attrs: AttrId[]) => void;
  toggleTask: (id: string) => { leveledUp: boolean; gainedXp: number };
  removeTask: (id: string) => void;
  buyItem: (itemId: string, price: number) => boolean;
  toggleEquip: (itemId: string) => void;
  setSetting: <K extends "particles" | "sound" | "reducedMotion">(k: K, v: GameState[K]) => void;
  addJournalEntry: (content: string, attrs?: AttrId[]) => { gainedXp: number; capped: boolean };
  updateJournalEntry: (id: string, content: string) => void;
  removeJournalEntry: (id: string) => void;
  addReward: (r: Omit<Reward, "id" | "custom"> & { id?: string }) => Reward;
  updateReward: (id: string, patch: Partial<Reward>) => void;
  removeReward: (id: string) => void;
  claimReward: (rewardId: string) => { ok: boolean; reason?: string };
  setCloudUser: (id: string | null) => void;
  hydrateFromCloud: (state: Partial<GameState>) => void;
  resetAll: () => void;
}

const xpForLevel = (lvl: number) => 100 + (lvl - 1) * 80;
const todayKey = () => new Date().toISOString().slice(0, 10);

const emptyAttrs = (): Attributes => ({
  vitality: 0, intellect: 0, balance: 0, discipline: 0, expression: 0,
});
const emptySources = (): GameState["attrSources"] => ({
  vitality: [], intellect: [], balance: [], discipline: [], expression: [],
});

const initial = {
  version: 3,
  name: "",
  representation: "",
  gender: "" as Gender | "",
  profession: "",
  goal: "",
  classId: null as ClassId | null,
  onboarded: false,
  recalibrated: false,
  tutorialDone: false,
  xp: 0,
  level: 1,
  energy: 100,
  streak: 0,
  gold: 250,
  attributes: emptyAttrs(),
  attrSources: emptySources(),
  ownedItems: [] as string[],
  equippedItems: [] as string[],
  tasks: [] as Task[],
  journal: [] as JournalEntry[],
  journalLastDay: "",
  journalDailyXp: 0,
  rewards: STARTER_REWARDS as Reward[],
  claimed: [] as ClaimedReward[],
  particles: true,
  sound: true,
  reducedMotion: false,
  cloudUserId: null as string | null,
  lastSyncAt: null as number | null,
};

const JOURNAL_DAILY_CAP = 50;
const JOURNAL_BASE_XP = 8;

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...initial,
      setProfile: (p) => set((s) => ({ ...s, ...p })),
      finishOnboarding: () => set({ onboarded: true, recalibrated: true }),
      finishRecalibration: () => set({ recalibrated: true }),
      finishTutorial: () => set({ tutorialDone: true }),

      addTask: (title, difficulty, attrs) =>
        set((s) => ({
          tasks: [
            { id: crypto.randomUUID(), title, difficulty, attrs, completed: false, createdAt: Date.now() },
            ...s.tasks,
          ],
        })),

      toggleTask: (id) => {
        const s = get();
        const task = s.tasks.find((t) => t.id === id);
        if (!task) return { leveledUp: false, gainedXp: 0 };
        const willComplete = !task.completed;
        const tasks = s.tasks.map((t) =>
          t.id === id ? { ...t, completed: willComplete, completedAt: willComplete ? Date.now() : undefined } : t,
        );
        let { xp, level, gold, streak } = s;
        const attributes: Attributes = { ...s.attributes };
        const attrSources = { ...s.attrSources };
        const xpDelta = calcXp(task.difficulty, task.attrs);
        const goldDelta = calcGold(task.difficulty);
        const attrDelta = calcAttrGain(task.difficulty);
        let leveledUp = false;

        if (willComplete) {
          xp += xpDelta;
          gold += goldDelta;
          streak += 1;
          for (const a of task.attrs) {
            attributes[a] = Math.min(100, attributes[a] + attrDelta);
            attrSources[a] = [
              { id: task.id, title: task.title, gained: attrDelta, at: Date.now() },
              ...attrSources[a],
            ].slice(0, 30);
          }
          while (xp >= xpForLevel(level)) {
            xp -= xpForLevel(level);
            level += 1;
            gold += 100;
            leveledUp = true;
          }
        } else {
          xp = Math.max(0, xp - xpDelta);
          gold = Math.max(0, gold - goldDelta);
          streak = Math.max(0, streak - 1);
          for (const a of task.attrs) {
            attributes[a] = Math.max(0, attributes[a] - attrDelta);
            attrSources[a] = attrSources[a].filter((e) => e.id !== task.id);
          }
        }
        set({ tasks, xp, level, gold, streak, attributes, attrSources });
        return { leveledUp, gainedXp: willComplete ? xpDelta : -xpDelta };
      },

      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      buyItem: (itemId, price) => {
        const s = get();
        if (s.ownedItems.includes(itemId) || s.gold < price) return false;
        set({ gold: s.gold - price, ownedItems: [...s.ownedItems, itemId] });
        return true;
      },
      toggleEquip: (itemId) =>
        set((s) => ({
          equippedItems: s.equippedItems.includes(itemId)
            ? s.equippedItems.filter((i) => i !== itemId)
            : [...s.equippedItems, itemId],
        })),
      setSetting: (k, v) => set({ [k]: v } as Partial<GameState>),

      addJournalEntry: (content, attrs = ["discipline", "expression"]) => {
        const s = get();
        const today = todayKey();
        const dayXpUsed = s.journalLastDay === today ? s.journalDailyXp : 0;
        const remaining = Math.max(0, JOURNAL_DAILY_CAP - dayXpUsed);
        const gainedXp = Math.min(remaining, JOURNAL_BASE_XP);
        const capped = gainedXp === 0;
        const attrGain = capped ? 0 : 1;

        const entry: JournalEntry = {
          id: crypto.randomUUID(),
          content,
          createdAt: Date.now(),
          attrs,
          xpAwarded: gainedXp,
        };

        const attributes: Attributes = { ...s.attributes };
        const attrSources = { ...s.attrSources };
        for (const a of attrs) {
          attributes[a] = Math.min(100, attributes[a] + attrGain);
          attrSources[a] = [
            { id: entry.id, title: "Diário: " + content.slice(0, 28), gained: attrGain, at: entry.createdAt },
            ...attrSources[a],
          ].slice(0, 30);
        }

        let { xp, level, gold } = s;
        xp += gainedXp;
        gold += Math.round(gainedXp * 0.2);
        while (xp >= xpForLevel(level)) {
          xp -= xpForLevel(level);
          level += 1;
          gold += 100;
        }

        set({
          journal: [entry, ...s.journal],
          journalLastDay: today,
          journalDailyXp: dayXpUsed + gainedXp,
          attributes, attrSources,
          xp, level, gold,
        });
        return { gainedXp, capped };
      },

      updateJournalEntry: (id, content) =>
        set((s) => ({
          journal: s.journal.map((j) => (j.id === id ? { ...j, content } : j)),
        })),

      removeJournalEntry: (id) =>
        set((s) => ({ journal: s.journal.filter((j) => j.id !== id) })),

      addReward: (r) => {
        const reward: Reward = {
          id: r.id ?? "rw_" + crypto.randomUUID().slice(0, 8),
          name: r.name,
          description: r.description,
          category: r.category,
          price: r.price,
          icon: r.icon,
          custom: true,
        };
        set((s) => ({ rewards: [reward, ...s.rewards] }));
        return reward;
      },
      updateReward: (id, patch) =>
        set((s) => ({ rewards: s.rewards.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      removeReward: (id) =>
        set((s) => ({ rewards: s.rewards.filter((r) => r.id !== id) })),

      claimReward: (rewardId) => {
        const s = get();
        const reward = s.rewards.find((r) => r.id === rewardId);
        if (!reward) return { ok: false, reason: "not-found" };
        if (s.gold < reward.price) return { ok: false, reason: "insufficient" };
        const claimed: ClaimedReward = {
          id: crypto.randomUUID(),
          rewardId,
          name: reward.name,
          icon: reward.icon,
          category: reward.category,
          pricePaid: reward.price,
          claimedAt: Date.now(),
        };
        set({
          gold: s.gold - reward.price,
          claimed: [claimed, ...s.claimed].slice(0, 100),
        });
        return { ok: true };
      },

      setCloudUser: (id) => set({ cloudUserId: id }),
      hydrateFromCloud: (st) => set((s) => ({ ...s, ...st, cloudUserId: s.cloudUserId, lastSyncAt: Date.now() })),

      resetAll: () =>
        set({
          ...initial,
          attributes: emptyAttrs(),
          attrSources: emptySources(),
          rewards: STARTER_REWARDS as Reward[],
        }),
    }),
    {
      name: "human-ascension-v1",
      version: 3,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted: unknown, fromVersion: number) => {
        const s = (persisted ?? {}) as Partial<GameState> & {
          tasks?: Array<{ xp?: number; difficulty?: number; attrs?: AttrId[] } & Record<string, unknown>>;
        };
        if (fromVersion < 2) {
          const lvl = (s.level as number) ?? 1;
          const seed = Math.min(40, (lvl - 1) * 6);
          s.attributes = {
            vitality: seed, intellect: seed, balance: seed, discipline: seed, expression: seed,
          };
          s.attrSources = emptySources();
          s.tasks = (s.tasks ?? []).map((t) => ({
            id: (t.id as string) ?? crypto.randomUUID(),
            title: (t.title as string) ?? "Missão",
            difficulty: t.difficulty ?? 2,
            attrs: t.attrs ?? ["discipline"],
            completed: Boolean(t.completed),
            createdAt: (t.createdAt as number) ?? Date.now(),
          }));
          s.gender = "";
          s.recalibrated = false;
          s.journal = [];
          s.journalLastDay = "";
          s.journalDailyXp = 0;
        }
        if (fromVersion < 3) {
          s.rewards = STARTER_REWARDS as Reward[];
          s.claimed = [];
          s.tutorialDone = false;
          s.cloudUserId = null;
          s.lastSyncAt = null;
        }
        return { ...initial, ...s, version: 3 } as GameState;
      },
    },
  ),
);

export const xpToNextLevel = xpForLevel;
export { ATTR_KEYS };
