-- Sprint 2: leaderboard by period + streak/badges columns + focus_logs index
-- Chạy trong Supabase SQL Editor, rồi NOTIFY reload schema.

-- 1) Index cho aggregate theo kỳ
CREATE INDEX IF NOT EXISTS focus_logs_completed_user_idx
  ON public.focus_logs (completed_at DESC, user_id);

CREATE INDEX IF NOT EXISTS focus_logs_user_completed_idx
  ON public.focus_logs (user_id, completed_at DESC);

-- 2) Streak / badges trên profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS current_streak int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS best_streak int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS badges jsonb NOT NULL DEFAULT '[]'::jsonb;

-- 3) Mục tiêu ngày (optional sync)
ALTER TABLE public.user_data
  ADD COLUMN IF NOT EXISTS daily_goal int DEFAULT 4;

-- 4) View public_profiles kèm streak (không email)
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true)
AS
SELECT
  id,
  username,
  avatar_url,
  friend_code,
  COALESCE(total_focus_minutes, 0) AS total_focus_minutes,
  COALESCE(current_streak, 0) AS current_streak,
  COALESCE(best_streak, 0) AS best_streak,
  COALESCE(badges, '[]'::jsonb) AS badges
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO authenticated;

-- 5) RPC xếp hạng theo kỳ (tuần / tháng)
CREATE OR REPLACE FUNCTION public.leaderboard_period(
  p_start timestamptz,
  p_end timestamptz,
  p_limit int DEFAULT 50,
  p_user_ids uuid[] DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  username text,
  avatar_url text,
  period_minutes bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    fl.user_id,
    COALESCE(p.username, 'Ẩn danh') AS username,
    p.avatar_url,
    COALESCE(SUM(fl.duration_minutes), 0)::bigint AS period_minutes
  FROM public.focus_logs fl
  JOIN public.profiles p ON p.id = fl.user_id
  WHERE fl.completed_at >= p_start
    AND fl.completed_at < p_end
    AND (p_user_ids IS NULL OR fl.user_id = ANY (p_user_ids))
  GROUP BY fl.user_id, p.username, p.avatar_url
  ORDER BY period_minutes DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
$$;

GRANT EXECUTE ON FUNCTION public.leaderboard_period(timestamptz, timestamptz, int, uuid[]) TO authenticated;

NOTIFY pgrst, 'reload schema';
