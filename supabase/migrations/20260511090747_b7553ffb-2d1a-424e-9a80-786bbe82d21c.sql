CREATE TABLE public.game_saves (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.game_saves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_select" ON public.game_saves FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_insert" ON public.game_saves FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_update" ON public.game_saves FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own_delete" ON public.game_saves FOR DELETE USING (auth.uid() = user_id);