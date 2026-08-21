/** Streak & badges — timezone Asia/Ho_Chi_Minh */

export const STREAK_TZ = 'Asia/Ho_Chi_Minh'

export const BADGE_DEFS = [
  { id: 'first_focus', label: 'Bước đầu', desc: 'Hoàn thành 1 phiên', check: (c) => c.totalLogs >= 1 },
  { id: 'streak_3', label: 'Chuỗi 3', desc: 'Streak ≥ 3 ngày', check: (c) => c.currentStreak >= 3 },
  { id: 'streak_7', label: 'Chuỗi 7', desc: 'Streak ≥ 7 ngày', check: (c) => c.currentStreak >= 7 },
  { id: 'hours_10', label: '10 giờ', desc: 'Tổng ≥ 600 phút', check: (c) => c.totalMinutes >= 600 },
  { id: 'social_1', label: 'Bạn học', desc: 'Có ≥ 1 bạn', check: (c) => c.friendCount >= 1 },
]

/** YYYY-MM-DD theo TZ VN */
export function dateKeyInTz(date = new Date(), timeZone = STREAK_TZ) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function addDaysKey(key, delta) {
  const [y, m, d] = key.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + delta)
  return dt.toISOString().slice(0, 10)
}

/**
 * @param {Array<{ completed_at: string, duration_minutes?: number }>} logs
 */
export function computeStreakFromLogs(logs, now = new Date()) {
  const daysWithFocus = new Set()
  let totalMinutes = 0
  ;(logs || []).forEach((log) => {
    if (!log.completed_at) return
    const mins = Number(log.duration_minutes) || 0
    if (mins <= 0) return
    totalMinutes += mins
    daysWithFocus.add(dateKeyInTz(new Date(log.completed_at)))
  })

  const today = dateKeyInTz(now)
  let currentStreak = 0
  let cursor = daysWithFocus.has(today) ? today : addDaysKey(today, -1)

  while (daysWithFocus.has(cursor)) {
    currentStreak += 1
    cursor = addDaysKey(cursor, -1)
  }

  // best streak: scan sorted days
  const sorted = [...daysWithFocus].sort()
  let bestStreak = 0
  let run = 0
  let prev = null
  for (const key of sorted) {
    if (prev && addDaysKey(prev, 1) === key) run += 1
    else run = 1
    bestStreak = Math.max(bestStreak, run)
    prev = key
  }

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    totalMinutes,
    totalLogs: (logs || []).filter((l) => (Number(l.duration_minutes) || 0) > 0).length,
    daysWithFocus,
  }
}

export function evaluateBadges(ctx, existingBadges = []) {
  const have = new Set((existingBadges || []).map((b) => (typeof b === 'string' ? b : b.id)))
  const next = [...have]
  BADGE_DEFS.forEach((def) => {
    if (!have.has(def.id) && def.check(ctx)) next.push(def.id)
  })
  return next
}

/**
 * Tải logs gần đây, tính streak/badges, ghi lên profiles.
 */
export async function refreshStreakAndBadges(supabase, userId, { friendCount = 0 } = {}) {
  if (!userId) return null

  const since = new Date()
  since.setDate(since.getDate() - 120)

  const { data: logs, error } = await supabase
    .from('focus_logs')
    .select('duration_minutes, completed_at')
    .eq('user_id', userId)
    .gte('completed_at', since.toISOString())
    .order('completed_at', { ascending: true })

  if (error) {
    console.error('refreshStreakAndBadges logs:', error)
    return null
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('badges, best_streak, total_focus_minutes')
    .eq('id', userId)
    .maybeSingle()

  const computed = computeStreakFromLogs(logs || [])
  const totalMinutes = Math.max(
    computed.totalMinutes,
    Number(profile?.total_focus_minutes) || 0
  )
  const bestStreak = Math.max(computed.bestStreak, Number(profile?.best_streak) || 0)
  const badges = evaluateBadges(
    {
      currentStreak: computed.currentStreak,
      totalMinutes,
      totalLogs: computed.totalLogs,
      friendCount,
    },
    profile?.badges || []
  )

  const payload = {
    id: userId,
    current_streak: computed.currentStreak,
    best_streak: bestStreak,
    badges,
    updated_at: new Date().toISOString(),
  }

  const { error: upErr } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' })
  if (upErr) {
    console.error('refreshStreakAndBadges upsert:', upErr)
    return { ...computed, bestStreak, badges, totalMinutes, error: upErr }
  }

  return { ...computed, bestStreak, badges, totalMinutes }
}

export function periodRange(period, now = new Date()) {
  const end = now
  const start = new Date(now)
  if (period === 'week') {
    // 7 ngày gần nhất
    start.setDate(start.getDate() - 7)
  } else if (period === 'month') {
    start.setDate(start.getDate() - 30)
  } else {
    return { start: new Date(0), end }
  }
  return { start, end }
}
