'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { formatFocusMinutes, fetchPublicProfiles } from '../../lib/profileSync'
import { periodRange } from '../../lib/streaks'
import EmptyPixel from '../UI/EmptyPixel'

const MEDAL = [
  { border: 'border-yellow-400', badge: 'bg-yellow-400 text-charcoal', label: '1' },
  { border: 'border-gray-300', badge: 'bg-gray-300 text-charcoal', label: '2' },
  { border: 'border-orange-400', badge: 'bg-orange-400 text-charcoal', label: '3' },
]

const PERIODS = [
  { id: 'week', label: 'TUẦN' },
  { id: 'month', label: 'THÁNG' },
  { id: 'all', label: 'TẤT CẢ' },
]

async function loadPeriodLeaderboard(supabase, period, userIds) {
  if (period === 'all') {
    const { data, error } = await fetchPublicProfiles(supabase, {
      columns: 'id, username, avatar_url, total_focus_minutes',
      ids: userIds || undefined,
      orderBy: 'total_focus_minutes',
      ascending: false,
      limit: userIds ? undefined : 50,
    })
    if (error) return { rows: [], error }
    const list = (data || []).map((r) => ({
      id: r.id,
      username: r.username,
      avatar_url: r.avatar_url,
      minutes: r.total_focus_minutes || 0,
    }))
    return { rows: list, error: null }
  }

  const { start, end } = periodRange(period)
  const { data, error } = await supabase.rpc('leaderboard_period', {
    p_start: start.toISOString(),
    p_end: end.toISOString(),
    p_limit: 50,
    p_user_ids: userIds || null,
  })

  if (!error && data) {
    return {
      rows: data.map((r) => ({
        id: r.user_id,
        username: r.username,
        avatar_url: r.avatar_url,
        minutes: Number(r.period_minutes) || 0,
      })),
      error: null,
    }
  }

  // Fallback: aggregate client-side from focus_logs
  console.warn('leaderboard_period RPC fallback:', error?.message)
  let q = supabase
    .from('focus_logs')
    .select('user_id, duration_minutes, completed_at')
    .gte('completed_at', start.toISOString())
    .lt('completed_at', end.toISOString())

  if (userIds?.length) q = q.in('user_id', userIds)

  const { data: logs, error: logErr } = await q
  if (logErr) return { rows: [], error: logErr }

  const sums = {}
  ;(logs || []).forEach((l) => {
    sums[l.user_id] = (sums[l.user_id] || 0) + (Number(l.duration_minutes) || 0)
  })
  const ids = Object.keys(sums)
  if (ids.length === 0) return { rows: [], error: null }

  const { data: profiles } = await fetchPublicProfiles(supabase, {
    columns: 'id, username, avatar_url',
    ids,
  })
  const map = {}
  ;(profiles || []).forEach((p) => { map[p.id] = p })

  const rows = ids
    .map((id) => ({
      id,
      username: map[id]?.username,
      avatar_url: map[id]?.avatar_url,
      minutes: sums[id],
    }))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 50)

  return { rows, error: null }
}

export default function LeaderboardPanel({ userId, currentAvatar, onGoFriends }) {
  const supabase = createClient()
  const [scope, setScope] = useState('friends')
  const [period, setPeriod] = useState('week')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [myRank, setMyRank] = useState(null)
  const [friendCount, setFriendCount] = useState(0)

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)

    let userIds = null
    if (scope === 'friends') {
      const { data: friendships } = await supabase
        .from('friendships')
        .select('requester_id, addressee_id')
        .eq('status', 'accepted')
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)

      const friendIds = (friendships || []).map((f) =>
        f.requester_id === userId ? f.addressee_id : f.requester_id
      )
      setFriendCount(friendIds.length)
      userIds = [...new Set([userId, ...friendIds])]
    } else {
      setFriendCount(-1)
    }

    const { rows: list, error } = await loadPeriodLeaderboard(supabase, period, userIds)
    if (error) console.error(error)

    // Ensure self appears on friends board even with 0 minutes
    let finalList = list || []
    if (scope === 'friends' && userIds && !finalList.some((r) => r.id === userId)) {
      const { data: me } = await fetchPublicProfiles(supabase, {
        columns: 'id, username, avatar_url, total_focus_minutes',
        ids: [userId],
      })
      if (me?.[0]) {
        finalList = [
          ...finalList,
          {
            id: me[0].id,
            username: me[0].username,
            avatar_url: me[0].avatar_url,
            minutes: period === 'all' ? (me[0].total_focus_minutes || 0) : 0,
          },
        ].sort((a, b) => b.minutes - a.minutes)
      }
    }

    setRows(finalList)
    const idx = finalList.findIndex((r) => r.id === userId)
    setMyRank(idx >= 0 ? idx + 1 : null)
    setLoading(false)
  }, [userId, scope, period])

  useEffect(() => {
    load()
  }, [load])

  const friendsOnlyMe = scope === 'friends' && friendCount === 0 && rows.length <= 1

  return (
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h3 className="text-lg text-mint tracking-wider">XẾP HẠNG GIỜ HỌC</h3>
        <div className="flex border-2 border-outline">
          <button
            type="button"
            onClick={() => setScope('friends')}
            className={`px-3 py-1 text-[10px] font-pixel tracking-wider ${
              scope === 'friends' ? 'bg-mint text-charcoal' : 'bg-black/40 text-ivory/70'
            }`}
          >
            BẠN BÈ
          </button>
          <button
            type="button"
            onClick={() => setScope('global')}
            className={`px-3 py-1 text-[10px] font-pixel tracking-wider border-l-2 border-outline ${
              scope === 'global' ? 'bg-mint text-charcoal' : 'bg-black/40 text-ivory/70'
            }`}
          >
            THẾ GIỚI
          </button>
        </div>
      </div>

      <div className="flex border-2 border-outline mb-4 w-fit">
        {PERIODS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPeriod(p.id)}
            className={`px-3 py-1 text-[10px] font-pixel tracking-wider ${
              i > 0 ? 'border-l-2 border-outline' : ''
            } ${period === p.id ? 'bg-mint/30 text-mint' : 'bg-black/40 text-ivory/60'}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {myRank != null && !friendsOnlyMe && (
        <p className="text-[10px] text-gray-400 mb-3 tracking-wider">
          HẠNG CỦA BẠN: <span className="text-mint">#{myRank}</span>
          {' · '}
          {period === 'week' ? '7 ngày' : period === 'month' ? '30 ngày' : 'toàn thời gian'}
        </p>
      )}

      {loading ? (
        <div className="text-center text-gray-500 text-xs py-8 font-pixel">ĐANG TẢI...</div>
      ) : rows.length === 0 ? (
        <EmptyPixel
          imageSrc="/avatars/dog.png"
          title="CHƯA CÓ XẾP HẠNG"
          body="Hoàn thành Pomodoro trong kỳ này để xuất hiện bảng xếp hạng."
        />
      ) : friendsOnlyMe ? (
        <div className="space-y-4">
          {rows[0] && (
            <div className="flex items-center gap-3 px-2 py-2 bg-mint/10 border border-mint/30">
              <span className="w-7 h-7 flex items-center justify-center text-xs font-pixel border-2 border-outline shrink-0 bg-yellow-400 text-charcoal">
                1
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentAvatar || rows[0].avatar_url || '/avatars/hust_boy.png'}
                alt=""
                className="w-8 h-8 object-cover border-2 border-yellow-400 pixelated"
              />
              <span className="flex-1 text-sm truncate font-pixel text-mint">
                {rows[0].username || 'Bạn'} (bạn)
              </span>
              <span className="text-xs text-mint shrink-0 font-pixel">
                {formatFocusMinutes(rows[0].minutes)}
              </span>
            </div>
          )}
          <EmptyPixel
            imageSrc={currentAvatar || rows[0]?.avatar_url || '/avatars/cat.png'}
            title="MỚI CÓ MÌNH BẠN"
            body="Mời bạn bè bằng mã ở mục BẠN BÈ để đua hạng cùng nhau."
            actionLabel="SAO CHÉP MÃ / KẾT BẠN"
            onAction={onGoFriends}
          />
        </div>
      ) : (
        <div className="space-y-1 max-h-72 overflow-y-auto">
          {rows.map((row, i) => {
            const isMe = row.id === userId
            const medal = i < 3 ? MEDAL[i] : null
            const avatarSrc = isMe
              ? (currentAvatar || row.avatar_url || '/avatars/hust_boy.png')
              : (row.avatar_url || '/avatars/hust_boy.png')
            return (
              <div
                key={row.id}
                className={`flex items-center gap-3 px-2 py-2 border-b border-outline/20 ${
                  isMe ? 'bg-mint/10 border border-mint/30' : ''
                } ${medal ? `border-l-4 ${medal.border}` : ''}`}
              >
                <span
                  className={`w-7 h-7 flex items-center justify-center text-xs font-pixel border-2 border-outline shrink-0 ${
                    medal ? medal.badge : 'text-gray-500 bg-black/30'
                  }`}
                >
                  {medal ? medal.label : `#${i + 1}`}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarSrc}
                  alt=""
                  className={`w-8 h-8 object-cover border-2 pixelated ${medal ? medal.border : 'border-outline'}`}
                />
                <span className={`flex-1 text-sm truncate font-pixel ${isMe ? 'text-mint' : 'text-ivory'}`}>
                  {row.username || 'Ẩn danh'}
                  {isMe ? ' (bạn)' : ''}
                </span>
                <span className="text-xs text-mint shrink-0 font-pixel">
                  {formatFocusMinutes(row.minutes)}
                </span>
              </div>
            )
          })}
        </div>
      )}

      <p className="text-[9px] text-gray-500 mt-3 leading-relaxed font-pixel">
        Tuần/Tháng = tổng phút từ focus_logs trong kỳ. Tất cả = tổng lifetime. Không skip.
      </p>
    </div>
  )
}
