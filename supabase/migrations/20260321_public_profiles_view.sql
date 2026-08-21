-- T3: Public profile surface + tighter RLS guidance
-- Chạy trong Supabase SQL Editor. Không chứa email trên profiles.

-- 1) Đảm bảo profiles không có cột email công khai (nếu từng thêm nhầm)
-- ALTER TABLE public.profiles DROP COLUMN IF EXISTS email;

-- 2) View chỉ field công khai (leaderboard / friends)
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true)
AS
SELECT
  id,
  username,
  avatar_url,
  friend_code,
  COALESCE(total_focus_minutes, 0) AS total_focus_minutes
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO authenticated;

-- 3) Siết SELECT profiles: authenticated vẫn đọc được (cần cho upsert own row),
--    app nên ưu tiên query public_profiles cho dữ liệu người khác.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

NOTIFY pgrst, 'reload schema';
