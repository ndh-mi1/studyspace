'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { formatFocusMinutes } from '../../lib/profileSync'

export default function LeaderboardPanel({ userId }) {
  const supabase = createClient()
  const [tab, setTab] = useState('friends') // 'friends' | 'global'
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [myRank, setMyRank] = useState(null)

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)

    if (tab === 'global') {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, total_focus_minutes')
        .order('total_focus_minutes', { ascending: false })
        .limit(50)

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
        const { data: me } = await supabase
          .from('profiles')
          .select('id, username, avatar_url, total_focus_minutes')
          .eq('id', userId)
          .maybeSingle()
        if (me) {
          const { count } = await supabase
            .from('profiles')
            .select('id', { count: 'exact', head: true })
            .gt('total_focus_minutes', me.total_focus_minutes || 0)
          setMyRank((count || 0) + 1)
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
      const ids = [...new Set([userId, ...friendIds])]

      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, total_focus_minutes')
        .in('id', ids)
        .order('total_focus_minutes', { ascending: false })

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

      {myRank != null && (
        <p className="text-[10px] text-gray-400 mb-3 tracking-wider">
          HẠNG CỦA BẠN: <span className="text-mint">#{myRank}</span>
          {tab === 'friends' ? ' (trong nhóm bạn)' : ' (toàn cầu · top 50 hiển thị)'}
        </p>
      )}

      {loading ? (
        <div className="text-center text-gray-500 text-xs py-8">ĐANG TẢI...</div>
      ) : rows.length === 0 ? (
        <div className="border border-dashed border-outline/50 p-6 text-center text-gray-500 text-xs">
          {tab === 'friends'
            ? 'CHƯA CÓ DỮ LIỆU. KẾT BẠN VÀ HOÀN THÀNH POMODORO!'
            : 'CHƯA CÓ DỮ LIỆU XẾP HẠNG.'}
        </div>
      ) : (
        <div className="space-y-1 max-h-72 overflow-y-auto">
          {rows.map((row, i) => {
            const isMe = row.id === userId
            return (
              <div
                key={row.id}
                className={`flex items-center gap-3 px-2 py-2 border-b border-outline/20 ${
                  isMe ? 'bg-mint/10 border border-mint/30' : ''
                }`}
              >
                <span
                  className={`w-7 text-center text-xs font-pixel ${
                    i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500'
                  }`}
                >
                  #{i + 1}
                </span>
                <img
                  src={row.avatar_url || '/avatars/hust_boy.png'}
                  alt=""
                  className="w-8 h-8 object-cover border border-outline pixelated"
                />
                <span className={`flex-1 text-sm truncate ${isMe ? 'text-mint' : 'text-ivory'}`}>
                  {row.username || 'Ẩn danh'}
                  {isMe ? ' (bạn)' : ''}
                </span>
                <span className="text-xs text-mint shrink-0">
                  {formatFocusMinutes(row.total_focus_minutes)}
                </span>
              </div>
            )
          })}
        </div>
      )}

      <p className="text-[9px] text-gray-500 mt-3 leading-relaxed">
        Điểm = tổng phút tập trung đã hoàn thành (không skip). Hoàn thành phiên Pomodoro để leo hạng.
      </p>
    </div>
  )
}
