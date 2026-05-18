import { supabase } from "@/integrations/supabase/client";
import { useGame, type GameState } from "@/store/game-store";

let debounce: number | null = null;

const SYNC_KEYS: (keyof GameState)[] = [
  "name","representation","gender","profession","goal","classId",
  "onboarded","recalibrated","tutorialDone",
  "xp","level","energy","streak","gold",
  "attributes","attrSources",
  "ownedItems","equippedItems",
  "tasks","journal","journalLastDay","journalDailyXp",
  "rewards","claimed",
  "particles","sound","reducedMotion",
];

export function pickSyncable(state: GameState) {
  const out: Partial<GameState> = {};
  for (const k of SYNC_KEYS) (out as Record<string, unknown>)[k] = state[k];
  return out;
}

export async function pullCloud(userId: string) {
  const { data } = await supabase
    .from("game_saves")
    .select("state")
    .eq("user_id", userId)
    .maybeSingle();
  if (data?.state) {
    useGame.getState().hydrateFromCloud(data.state as Partial<GameState>);
  }
}

export function pushCloudDebounced(userId: string) {
  if (debounce) window.clearTimeout(debounce);
  debounce = window.setTimeout(async () => {
    const state = pickSyncable(useGame.getState());
    await supabase
      .from("game_saves")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .upsert({ user_id: userId, state: state as any, updated_at: new Date().toISOString() });
  }, 1500);
}

let unsub: (() => void) | null = null;
export function startCloudSync(userId: string) {
  stopCloudSync();
  useGame.getState().setCloudUser(userId);
  unsub = useGame.subscribe(() => pushCloudDebounced(userId));
}

export function stopCloudSync() {
  if (unsub) { unsub(); unsub = null; }
  useGame.getState().setCloudUser(null);
}
