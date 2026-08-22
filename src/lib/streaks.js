/** Streak & badges — timezone Asia/Ho_Chi_Minh */

export const STREAK_TZ = 'Asia/Ho_Chi_Minh'

/**
 * category: debut | streak | volume | depth | rhythm | social
 * rarity: common | rare | epic | legend
 * glyph: ký tự pixel-style hiển thị trên ô huy hiệu
 */
export const BADGE_DEFS = [
  // ── Debut ──────────────────────────────────────────────
  {
    id: 'first_focus',
    label: 'Bước đầu',
    desc: 'Hoàn thành phiên tập trung đầu tiên',
    category: 'debut',
    rarity: 'common',
    glyph: '①',
    check: (c) => c.totalLogs >= 1,
  },
  {
    id: 'warmup_5',
    label: 'Khởi động',
    desc: 'Hoàn thành 5 phiên',
    category: 'debut',
    rarity: 'common',
    glyph: '▲',
    check: (c) => c.totalLogs >= 5,
  },
  {
    id: 'apprentice_25',
    label: 'Học việc',
    desc: 'Hoàn thành 25 phiên',
    category: 'debut',
    rarity: 'rare',
    glyph: '◆',
    check: (c) => c.totalLogs >= 25,
  },
  {
    id: 'veteran_100',
    label: 'Lão làng',
    desc: 'Hoàn thành 100 phiên',
    category: 'debut',
    rarity: 'epic',
    glyph: '▣',
    check: (c) => c.totalLogs >= 100,
  },

  // ── Streak ─────────────────────────────────────────────
  {
    id: 'streak_3',
    label: 'Nhịp 3 ngày',
    desc: 'Chuỗi hiện tại ≥ 3 ngày',
    category: 'streak',
    rarity: 'common',
    glyph: 'ⅲ',
    check: (c) => c.currentStreak >= 3 || c.bestStreak >= 3,
  },
  {
    id: 'streak_7',
    label: 'Tuần không gãy',
    desc: 'Chuỗi ≥ 7 ngày',
    category: 'streak',
    rarity: 'rare',
    glyph: 'Ⅶ',
    check: (c) => c.currentStreak >= 7 || c.bestStreak >= 7,
  },
  {
    id: 'streak_14',
    label: 'Hai tuần thép',
    desc: 'Chuỗi ≥ 14 ngày',
    category: 'streak',
    rarity: 'epic',
    glyph: '◈',
    check: (c) => c.currentStreak >= 14 || c.bestStreak >= 14,
  },
  {
    id: 'streak_30',
    label: 'Tháng kỷ luật',
    desc: 'Chuỗi ≥ 30 ngày',
    category: 'streak',
    rarity: 'legend',
    glyph: '♛',
    check: (c) => c.currentStreak >= 30 || c.bestStreak >= 30,
  },

  // ── Volume (tổng giờ) ──────────────────────────────────
  {
    id: 'hours_2',
    label: 'Uống cà phê',
    desc: 'Tổng ≥ 2 giờ (120 phút)',
    category: 'volume',
    rarity: 'common',
    glyph: '☕',
    check: (c) => c.totalMinutes >= 120,
  },
  {
    id: 'hours_10',
    label: 'Mười giờ sâu',
    desc: 'Tổng ≥ 10 giờ (600 phút)',
    category: 'volume',
    rarity: 'rare',
    glyph: '⌛',
    check: (c) => c.totalMinutes >= 600,
  },
  {
    id: 'hours_50',
    label: 'Marathon óc',
    desc: 'Tổng ≥ 50 giờ',
    category: 'volume',
    rarity: 'epic',
    glyph: 'Ω',
    check: (c) => c.totalMinutes >= 3000,
  },
  {
    id: 'hours_100',
    label: 'Trăm giờ sáng',
    desc: 'Tổng ≥ 100 giờ',
    category: 'volume',
    rarity: 'legend',
    glyph: '✦',
    check: (c) => c.totalMinutes >= 6000,
  },

  // ── Depth (phiên dài / ngày dày) ───────────────────────
  {
    id: 'deep_dive',
    label: 'Lặn sâu',
    desc: 'Một phiên ≥ 50 phút',
    category: 'depth',
    rarity: 'rare',
    glyph: '▼',
    check: (c) => c.maxSessionMinutes >= 50,
  },
  {
    id: 'flow_state',
    label: 'Dòng chảy',
    desc: 'Một phiên ≥ 90 phút',
    category: 'depth',
    rarity: 'epic',
    glyph: '∞',
    check: (c) => c.maxSessionMinutes >= 90,
  },
  {
    id: 'power_day',
    label: 'Ngày bùng nổ',
    desc: '≥ 4 phiên trong cùng một ngày',
    category: 'depth',
    rarity: 'rare',
    glyph: '⚡',
    check: (c) => c.maxSessionsInDay >= 4,
  },
  {
    id: 'iron_day',
    label: 'Ngày thép',
    desc: '≥ 3 giờ tập trung trong một ngày',
    category: 'depth',
    rarity: 'epic',
    glyph: '▣',
    check: (c) => c.maxMinutesInDay >= 180,
  },

  // ── Rhythm (thói quen theo giờ / cuối tuần) ────────────
  {
    id: 'early_bird',
    label: 'Chim sớm',
    desc: '≥ 3 phiên bắt đầu trước 8h sáng (VN)',
    category: 'rhythm',
    rarity: 'rare',
    // text-style sun (U+2600 + VS15) — nhận màu CSS, không bị emoji xám
    glyph: '☀︎',
    check: (c) => c.earlySessions >= 3,
  },
  {
    id: 'night_owl',
    label: 'Cú đêm',
    desc: '≥ 3 phiên từ 22h trở đi (VN)',
    category: 'rhythm',
    rarity: 'rare',
    glyph: '☾',
    check: (c) => c.lateSessions >= 3,
  },
  {
    id: 'weekend_scholar',
    label: 'Học cuối tuần',
    desc: '≥ 5 phiên vào T7 hoặc CN',
    category: 'rhythm',
    rarity: 'rare',
    glyph: '▤',
    check: (c) => c.weekendSessions >= 5,
  },
  {
    id: 'calendar_artist',
    label: 'Lịch đầy màu',
    desc: 'Có tập trung ≥ 14 ngày khác nhau',
    category: 'rhythm',
    rarity: 'epic',
    glyph: '▦',
    check: (c) => c.uniqueDays >= 14,
  },

  // ── Social ─────────────────────────────────────────────
  {
    id: 'social_1',
    label: 'Bạn học',
    desc: 'Kết bạn với ≥ 1 người',
    category: 'social',
    rarity: 'common',
    glyph: '☺',
    check: (c) => c.friendCount >= 1,
  },
  {
    id: 'social_3',
    label: 'Nhóm học',
    desc: 'Có ≥ 3 bạn',
    category: 'social',
    rarity: 'rare',
    glyph: '☰',
    check: (c) => c.friendCount >= 3,
  },
  {
    id: 'social_circle',
    label: 'Vòng tròn tập trung',
    desc: 'Có ≥ 5 bạn',
    category: 'social',
    rarity: 'epic',
    glyph: '◎',
    check: (c) => c.friendCount >= 5,
  },
]

export const BADGE_CATEGORIES = [
  { id: 'debut', label: 'KHỞI ĐẦU' },
  { id: 'streak', label: 'CHUỖI NGÀY' },
  { id: 'volume', label: 'TÍCH LUỸ' },
  { id: 'depth', label: 'ĐỘ SÂU' },
  { id: 'rhythm', label: 'NHỊP SỐNG' },
  { id: 'social', label: 'XÃ HỘI' },
]

export const RARITY_STYLE = {
  common: {
    border: 'border-mint',
    glow: 'text-mint',
    tag: 'THƯỜNG',
    cardBg: 'bg-mint/10 shadow-[0_0_18px_rgba(52,211,153,0.25)]',
    iconBox: 'border-mint bg-mint/25 text-mint shadow-[0_0_12px_rgba(52,211,153,0.55)]',
    iconFilter: 'brightness-125',
  },
  rare: {
    border: 'border-pixel-blue',
    glow: 'text-sky-300',
    tag: 'HIẾM',
    cardBg: 'bg-sky-500/10 shadow-[0_0_18px_rgba(96,165,250,0.3)]',
    iconBox: 'border-pixel-blue bg-sky-500/30 text-sky-100 shadow-[0_0_14px_rgba(96,165,250,0.65)]',
    iconFilter: 'brightness-125 saturate-150 contrast-110',
  },
  epic: {
    border: 'border-pixel-orange',
    glow: 'text-orange-300',
    tag: 'SỬ THI',
    cardBg: 'bg-orange-500/10 shadow-[0_0_18px_rgba(249,115,22,0.3)]',
    iconBox: 'border-pixel-orange bg-orange-500/30 text-orange-100 shadow-[0_0_14px_rgba(249,115,22,0.6)]',
    iconFilter: 'brightness-125 saturate-150',
  },
  legend: {
    border: 'border-yellow-400',
    glow: 'text-yellow-300',
    tag: 'HUYỀN THOẠI',
    cardBg: 'bg-yellow-400/10 shadow-[0_0_20px_rgba(251,191,36,0.35)]',
    iconBox: 'border-yellow-400 bg-yellow-400/25 text-yellow-100 shadow-[0_0_16px_rgba(251,191,36,0.65)]',
    iconFilter: 'brightness-125 saturate-150',
  },
}

/** YYYY-MM-DD theo TZ VN */
export function dateKeyInTz(date = new Date(), timeZone = STREAK_TZ) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function hourInTz(date, timeZone = STREAK_TZ) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  }).formatToParts(date)
  return parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10)
}

function weekdayInTz(date, timeZone = STREAK_TZ) {
  // 0=Sun .. 6=Sat (en-US)
  const w = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date)
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  return map[w] ?? 0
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
  const minutesByDay = {}
  const sessionsByDay = {}
  let totalMinutes = 0
  let maxSessionMinutes = 0
  let earlySessions = 0
  let lateSessions = 0
  let weekendSessions = 0
  let totalLogs = 0

  ;(logs || []).forEach((log) => {
    if (!log.completed_at) return
    const mins = Number(log.duration_minutes) || 0
    if (mins <= 0) return

    totalLogs += 1
    totalMinutes += mins
    maxSessionMinutes = Math.max(maxSessionMinutes, mins)

    const when = new Date(log.completed_at)
    const key = dateKeyInTz(when)
    daysWithFocus.add(key)
    minutesByDay[key] = (minutesByDay[key] || 0) + mins
    sessionsByDay[key] = (sessionsByDay[key] || 0) + 1

    const hour = hourInTz(when)
    if (hour < 8) earlySessions += 1
    if (hour >= 22) lateSessions += 1

    const wd = weekdayInTz(when)
    if (wd === 0 || wd === 6) weekendSessions += 1
  })

  const today = dateKeyInTz(now)
  let currentStreak = 0
  let cursor = daysWithFocus.has(today) ? today : addDaysKey(today, -1)

  while (daysWithFocus.has(cursor)) {
    currentStreak += 1
    cursor = addDaysKey(cursor, -1)
  }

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

  const maxMinutesInDay = Math.max(0, ...Object.values(minutesByDay), 0)
  const maxSessionsInDay = Math.max(0, ...Object.values(sessionsByDay), 0)

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    totalMinutes,
    totalLogs,
    daysWithFocus,
    uniqueDays: daysWithFocus.size,
    maxSessionMinutes,
    maxMinutesInDay,
    maxSessionsInDay,
    earlySessions,
    lateSessions,
    weekendSessions,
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
  since.setDate(since.getDate() - 180)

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
      ...computed,
      bestStreak,
      totalMinutes,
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
    start.setDate(start.getDate() - 7)
  } else if (period === 'month') {
    start.setDate(start.getDate() - 30)
  } else {
    return { start: new Date(0), end }
  }
  return { start, end }
}
