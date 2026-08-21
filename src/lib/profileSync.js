import { createClient } from './supabase/client'

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateFriendCode(length = 6) {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return code
}

/** Đồng bộ username/avatar/friend_code lên bảng profiles (cần cho xếp hạng & kết bạn). */
export async function ensureProfileRow(user) {
  if (!user?.id) return null

  const supabase = createClient()
  const username =
    user.user_metadata?.username ||
    user.email?.split('@')[0] ||
    'learner'
  const avatar_url = user.user_metadata?.avatar_url || '/avatars/hust_boy.png'

  const { data: existing } = await supabase
    .from('profiles')
    .select('id, friend_code, username, avatar_url, total_focus_minutes')
    .eq('id', user.id)
    .maybeSingle()

  let friend_code = existing?.friend_code
  if (!friend_code) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateFriendCode()
      const { data: clash } = await supabase
        .from('profiles')
        .select('id')
        .eq('friend_code', candidate)
        .maybeSingle()
      if (!clash) {
        friend_code = candidate
        break
      }
    }
    if (!friend_code) friend_code = generateFriendCode(8)
  }

  const payload = {
    id: user.id,
    username,
    avatar_url,
    friend_code,
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select('id, username, avatar_url, friend_code, total_focus_minutes')
    .single()

  if (error) {
    console.error('ensureProfileRow:', error)
    return existing
      ? { ...existing, username, avatar_url, friend_code }
      : null
  }

  return data
}

export function formatFocusMinutes(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0))
  if (m < 60) return `${m} phút`
  const h = Math.floor(m / 60)
  const rem = m % 60
  return rem > 0 ? `${h}h ${rem}p` : `${h}h`
}
