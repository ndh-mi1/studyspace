'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import {
  formatFocusMinutes,
  fetchPublicProfiles,
} from '../../lib/profileSync'
import EmptyPixel from '../UI/EmptyPixel'

const MEDAL = [
  { border: 'border-yellow-400', badge: 'bg-yellow-400 text-charcoal', label: '1' },
  { border: 'border-gray-300', badge: 'bg-gray-300 text-charcoal', label: '2' },
  { border: 'border-orange-400', badge: 'bg-orange-400 text-charcoal', label: '3' },
]

export default function LeaderboardPanel({ userId, onGoFriends }) {
  const supabase = createClient()
  const [tab, setTab] = useState('friends')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [myRank, setMyRank] = useState(null)
  const [friendCount, setFriendCount] = useState(0)

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)

    if (tab === 'global') {
      const { data, error } = await fetchPublicProfiles(supabase, {
        columns: 'id, username, avatar_url, total_focus_minutes',
        orderBy: 'total_focus_minutes',
        ascending: false,
        limit: 50,
      })

      if (error) {
        console.error(error)
        setRows([])
        setLoading(false)
        return
      }

      const list = data || []
      setRows(list)
      const idx = list.findIndex((r) => r.id === userId)
      setMyRank(idx >= 0 ? idx + 1 : null)

      if (idx < 0) {
        const { data: meRows } = await fetchPublicProfiles(supabase, {
          columns: 'id, username, avatar_url, total_focus_minutes',
          ids: [userId],
        })
        const me = meRows?.[0]
        if (me) {
          const { count } = await supabase
            .from('public_profiles')
            .select('id', { count: 'exact', head: true })
            .gt('total_focus_minutes', me.total_focus_minutes || 0)

          if (count == null) {
            const fallback = await supabase
              .from('profiles')
              .select('id', { count: 'exact', head: true })
              .gt('total_focus_minutes', me.total_focus_minutes || 0)
            setMyRank((fallback.count || 0) + 1)
          } else {
            setMyRank(count + 1)
          }
        }
      }
    } else {
      const { data: friendships } = await supabase
        .from('friendships')
        .select('requester_id, addressee_id')
        .eq('status', 'accepted')
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)

      const friendIds = (friendships || []).map((f) =>
        f.requester_id === userId ? f.addressee_id : f.requester_id
      )
      setFriendCount(friendIds.length)
      const ids = [...new Set([userId, ...friendIds])]

      const { data, error } = await fetchPublicProfiles(supabase, {
        columns: 'id, username, avatar_url, total_focus_minutes',
        ids,
        orderBy: 'total_focus_minutes',
        ascending: false,
      })

      if (error) {
        console.error(error)
        setRows([])
        setLoading(false)
        return
      }

      const list = data || []
      setRows(list)
      const idx = list.findIndex((r) => r.id === userId)
      setMyRank(idx >= 0 ? idx + 1 : null)
    }

    setLoading(false)
  }, [userId, tab])

  useEffect(() => {
    load()
  }, [load])

  const friendsOnlyMe = tab === 'friends' && friendCount === 0 && rows.length <= 1

  return (
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-lg text-mint tracking-wider">XẾP HẠNG GIỜ HỌC</h3>
        <div className="flex border-2 border-outline">
          <button
            type="button"
            onClick={() => setTab('friends')}
            className={`px-3 py-1 text-[10px] font-pixel tracking-wider ${
              tab === 'friends' ? 'bg-mint text-charcoal' : 'bg-black/40 text-ivory/70'
            }`}
          >
            BẠN BÈ
          </button>
          <button
            type="button"
            onClick={() => setTab('global')}
            className={`px-3 py-1 text-[10px] font-pixel tracking-wider border-l-2 border-outline ${
              tab === 'global' ? 'bg-mint text-charcoal' : 'bg-black/40 text-ivory/70'
            }`}
          >
            THẾ GIỚI
          </button>
        </div>
      </div>

      {myRank != null && !friendsOnlyMe && (
        <p className="text-[10px] text-gray-400 mb-3 tracking-wider">
          HẠNG CỦA BẠN: <span className="text-mint">#{myRank}</span>
          {tab === 'friends' ? ' (trong nhóm bạn)' : ' (toàn cầu · top 50 hiển thị)'}
        </p>
      )}

      {loading ? (
        <div className="text-center text-gray-500 text-xs py-8 font-pixel">ĐANG TẢI...</div>
      ) : rows.length === 0 ? (
        <EmptyPixel
          imageSrc="/avatars/dog.png"
          title="CHƯA CÓ XẾP HẠNG"
          body={
            tab === 'friends'
              ? 'Kết bạn và hoàn thành Pomodoro để xuất hiện bảng xếp hạng.'
              : 'Hoàn thành phiên tập trung để lên bảng thế giới.'
          }
        />
      ) : friendsOnlyMe ? (
        <EmptyPixel
          imageSrc="/avatars/cat.png"
          title="MỚI CÓ MÌNH BẠN"
          body="Mời bạn bè bằng mã ở mục BẠN BÈ để đua hạng cùng nhau."
          actionLabel="SAO CHÉP MÃ / KẾT BẠN"
          onAction={onGoFriends}
        />
      ) : (
        <div className="space-y-1 max-h-72 overflow-y-auto">
          {rows.map((row, i) => {
            const isMe = row.id === userId
            const medal = i < 3 ? MEDAL[i] : null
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
                  src={row.avatar_url || '/avatars/hust_boy.png'}
                  alt=""
                  className={`w-8 h-8 object-cover border-2 pixelated ${medal ? medal.border : 'border-outline'}`}
                />
                <span className={`flex-1 text-sm truncate font-pixel ${isMe ? 'text-mint' : 'text-ivory'}`}>
                  {row.username || 'Ẩn danh'}
                  {isMe ? ' (bạn)' : ''}
                </span>
                <span className="text-xs text-mint shrink-0 font-pixel">
                  {formatFocusMinutes(row.total_focus_minutes)}
                </span>
              </div>
            )
          })}
        </div>
      )}

      <p className="text-[9px] text-gray-500 mt-3 leading-relaxed font-pixel">
        Điểm = tổng phút tập trung đã hoàn thành (không skip). Deep Work: bấm Kết thúc phiên (≥5p).
      </p>
    </div>
  )
}
