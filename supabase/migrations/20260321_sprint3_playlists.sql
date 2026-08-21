-- Sprint 3: playlists JSON on user_data
ALTER TABLE public.user_data
  ADD COLUMN IF NOT EXISTS playlists jsonb DEFAULT '[]'::jsonb;

NOTIFY pgrst, 'reload schema';
