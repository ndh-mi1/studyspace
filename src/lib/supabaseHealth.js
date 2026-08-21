import { createClient } from './supabase/client'

const PUBLIC_PROFILE_COLUMNS =
  'id, username, avatar_url, friend_code, total_focus_minutes'

/**
 * Probe schema/API readiness for social features.
 * Distinguishes PGRST schema-cache, RLS, and network errors.
 */
export async function checkSupabaseSchemaHealth() {
  const supabase = createClient()
  const checks = []

  const run = async (name, fn) => {
    try {
      const { error } = await fn()
      if (!error) {
        checks.push({ name, ok: true })
        return
      }
      checks.push({
        name,
        ok: false,
        code: error.code || null,
        message: error.message || String(error),
        kind: classifyError(error),
      })
    } catch (e) {
      checks.push({
        name,
        ok: false,
        code: null,
        message: e?.message || 'Network / fetch failed',
        kind: 'network',
      })
    }
  }

  await run('friendships', () =>
    supabase.from('friendships').select('id').limit(1)
  )
  await run('profiles.friend_code', () =>
    supabase.from('profiles').select('friend_code').limit(1)
  )
  await run('user_data.custom_music', () =>
    supabase.from('user_data').select('custom_music').limit(1)
  )
  // Optional view from T3 — soft fail if missing
  await run('public_profiles', () =>
    supabase.from('public_profiles').select('id').limit(1)
  )

  const failed = checks.filter((c) => !c.ok)
  // public_profiles missing is OK until migration T3; don't fail whole banner for that alone if others ok
  const criticalFailed = failed.filter((c) => c.name !== 'public_profiles')

  return {
    ok: criticalFailed.length === 0,
    checks,
    failed: criticalFailed,
    hint: criticalFailed.length ? hintForFailures(criticalFailed) : null,
  }
}

function classifyError(error) {
  const msg = (error.message || '').toLowerCase()
  const code = error.code || ''
  if (code === 'PGRST205' || /schema cache|could not find the table|does not exist/.test(msg)) {
    return 'schema'
  }
  if (code === '42501' || /permission denied|rls|policy/.test(msg)) {
    return 'rls'
  }
  if (/failed to fetch|network|timeout/.test(msg)) {
    return 'network'
  }
  return 'other'
}

function hintForFailures(failed) {
  if (failed.some((f) => f.kind === 'schema')) {
    return 'Chạy SQL: 20260321_friends_leaderboard_music.sql, 20260321_fix_friendships_grants.sql, và 20260321_public_profiles_view.sql (NOTIFY reload schema).'
  }
  if (failed.some((f) => f.kind === 'rls')) {
    return 'Kiểm tra RLS policies trên friendships/profiles (user phải authenticated).'
  }
  if (failed.some((f) => f.kind === 'network')) {
    return 'Lỗi mạng hoặc sai NEXT_PUBLIC_SUPABASE_URL — thử lại sau.'
  }
  return 'Xem chi tiết lỗi bên dưới; đối chiếu Supabase Table Editor.'
}

export { PUBLIC_PROFILE_COLUMNS }
