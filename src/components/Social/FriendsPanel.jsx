'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { formatFocusMinutes, fetchPublicProfiles, PUBLIC_PROFILE_COLUMNS } from '../../lib/profileSync'
import EmptyPixel from '../UI/EmptyPixel'

function describeSupabaseError(error) {
  if (!error) return 'Lỗi không xác định'
  const code = error.code ? `[${error.code}] ` : ''
  return `${code}${error.message || 'unknown'}`
}

export default function FriendsPanel({ userId, friendCode, currentAvatar, onToast }) {
  const supabase = createClient()
  const [codeInput, setCodeInput] = useState('')
  const [friends, setFriends] = useState([])
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const toastOnceRef = useRef(false)

  const load = useCallback(async () => {
    if (!userId) return

    const { data: rows, error } = await supabase
      .from('friendships')
      .select('id, requester_id, addressee_id, status, created_at')
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)

    if (error) {
      console.error('friendships load:', error)
      const detail = describeSupabaseError(error)
      setLoadError(detail)
      // PGRST205 = schema cache chưa thấy bảng mới
      const hint =
        error.code === 'PGRST205' || /schema cache|does not exist|not find the table/i.test(error.message || '')
          ? 'Chạy SQL fix grants + NOTIFY pgrst reload schema trong Supabase.'
          : 'Kiểm tra RLS/GRANT bảng friendships.'
      if (!toastOnceRef.current) {
        toastOnceRef.current = true
        onToast?.(`${detail} — ${hint}`, 'error')
      }
      return
    }

    setLoadError(null)
    toastOnceRef.current = false

    const accepted = (rows || []).filter((r) => r.status === 'accepted')
    const pendingIn = (rows || []).filter(
      (r) => r.status === 'pending' && r.addressee_id === userId
    )
    const pendingOut = (rows || []).filter(
      (r) => r.status === 'pending' && r.requester_id === userId
    )

    const otherIds = [
      ...accepted.map((r) => (r.requester_id === userId ? r.addressee_id : r.requester_id)),
      ...pendingIn.map((r) => r.requester_id),
      ...pendingOut.map((r) => r.addressee_id),
    ]

    let profileMap = {}
    if (otherIds.length > 0) {
      const { data: profiles } = await fetchPublicProfiles(supabase, {
        ids: [...new Set(otherIds)],
        columns: PUBLIC_PROFILE_COLUMNS,
      })

      ;(profiles || []).forEach((p) => {
        profileMap[p.id] = p
      })
    }

    setFriends(
      accepted.map((r) => {
        const oid = r.requester_id === userId ? r.addressee_id : r.requester_id
        return { friendshipId: r.id, ...profileMap[oid], id: oid }
      })
    )
    setIncoming(
      pendingIn.map((r) => ({
        friendshipId: r.id,
        ...profileMap[r.requester_id],
        id: r.requester_id,
      }))
    )
    setOutgoing(
      pendingOut.map((r) => ({
        friendshipId: r.id,
        ...profileMap[r.addressee_id],
        id: r.addressee_id,
      }))
    )
  }, [userId])

  useEffect(() => {
    load()
  }, [load])

  const handleAddFriend = async () => {
    const code = codeInput.trim().toUpperCase()
    if (!code || !userId) return
    if (code === (friendCode || '').toUpperCase()) {
      onToast?.('KHÔNG THỂ KẾT BẠN VỚI CHÍNH MÌNH', 'error')
      return
    }

    setBusy(true)
    const { data: target, error: findErr } = await fetchPublicProfiles(supabase, {
      columns: 'id, username',
      eq: { column: 'friend_code', value: code },
    })
    const targetRow = Array.isArray(target) ? target[0] : target

    if (findErr || !targetRow) {
      onToast?.('KHÔNG TÌM THẤY MÃ BẠN BÈ', 'error')
      setBusy(false)
      return
    }

    const { data: existing } = await supabase
      .from('friendships')
      .select('id, status, requester_id, addressee_id')
      .or(
        `and(requester_id.eq.${userId},addressee_id.eq.${targetRow.id}),and(requester_id.eq.${targetRow.id},addressee_id.eq.${userId})`
      )
      .maybeSingle()

    if (existing) {
      if (existing.status === 'accepted') onToast?.('ĐÃ LÀ BẠN BÈ RỒI', 'error')
      else if (existing.status === 'pending') onToast?.('ĐÃ CÓ LỜI MỜI ĐANG CHỜ', 'error')
      else onToast?.('ĐÃ TỪNG CÓ YÊU CẦU — THỬ LẠI SAU', 'error')
      setBusy(false)
      return
    }

    const { error } = await supabase.from('friendships').insert({
      requester_id: userId,
      addressee_id: targetRow.id,
      status: 'pending',
    })

    setBusy(false)
    if (error) {
      onToast?.('LỖI GỬI LỜI MỜI: ' + error.message, 'error')
      return
    }

    setCodeInput('')
    onToast?.(`ĐÃ GỬI LỜI MỜI TỚI ${targetRow.username || 'bạn'}`)
    load()
  }

  const respond = async (friendshipId, status) => {
    setBusy(true)
    const { error } = await supabase
      .from('friendships')
      .update({ status })
      .eq('id', friendshipId)
      .eq('addressee_id', userId)

    setBusy(false)
    if (error) {
      onToast?.('LỖI CẬP NHẬT', 'error')
      return
    }
    onToast?.(status === 'accepted' ? 'ĐÃ KẾT BẠN!' : 'ĐÃ TỪ CHỐI')
    load()
  }

  const removeFriend = async (friendshipId) => {
    setBusy(true)
    await supabase.from('friendships').delete().eq('id', friendshipId)
    setBusy(false)
    onToast?.('ĐÃ XÓA BẠN')
    load()
  }

  const copyCode = async () => {
    if (!friendCode) return
    try {
      await navigator.clipboard.writeText(friendCode)
      onToast?.('ĐÃ SAO CHÉP MÃ BẠN BÈ')
    } catch {
      onToast?.(friendCode)
    }
  }

  return (
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <h3 className="text-lg text-mint tracking-wider mb-4">BẠN BÈ</h3>

      {loadError && (
        <div className="mb-4 border-2 border-red-500/70 bg-red-950/40 p-3 text-[10px] text-red-300 font-pixel leading-relaxed break-words">
          LỖI SUPABASE: {loadError}
          <br />
          Chạy file <span className="text-mint">20260321_fix_friendships_grants.sql</span> (có NOTIFY reload schema).
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1 min-w-[140px]">
          <p className="text-[10px] text-gray-400 mb-1">MÃ CỦA BẠN</p>
          <button
            type="button"
            onClick={copyCode}
            className="pixel-btn-dark px-3 py-2 text-mint tracking-widest text-sm w-full sm:w-auto"
            title="Sao chép"
          >
            {friendCode || '......'}
          </button>
        </div>
        <div className="flex-1 min-w-[180px]">
          <p className="text-[10px] text-gray-400 mb-1">THÊM BẠN BẰNG MÃ</p>
          <div className="flex gap-2">
            <input
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              maxLength={8}
              placeholder="ABC123"
              className="pixel-input text-sm !font-pixel flex-1 uppercase tracking-widest"
            />
            <button
              type="button"
              disabled={busy || !codeInput.trim()}
              onClick={handleAddFriend}
              className="pixel-btn pixel-btn-mint px-3 py-2 text-[10px] disabled:opacity-50"
            >
              GỬI
            </button>
          </div>
        </div>
      </div>

      {incoming.length > 0 && (
        <div className="mb-6">
          <p className="text-xs text-yellow-400 mb-2 tracking-wider">LỜI MỜI ĐẾN ({incoming.length})</p>
          <div className="space-y-2">
            {incoming.map((p) => (
              <div key={p.friendshipId} className="flex items-center gap-3 border border-outline/40 p-2">
                <img
                  src={p.avatar_url || '/avatars/hust_boy.png'}
                  alt=""
                  className="w-8 h-8 object-cover border border-outline pixelated"
                />
                <span className="flex-1 text-sm truncate">{p.username || 'Ẩn danh'}</span>
                <button
                  disabled={busy}
                  onClick={() => respond(p.friendshipId, 'accepted')}
                  className="pixel-btn-dark px-2 py-1 text-[10px] text-mint"
                >
                  OK
                </button>
                <button
                  disabled={busy}
                  onClick={() => respond(p.friendshipId, 'rejected')}
                  className="pixel-btn-dark px-2 py-1 text-[10px] text-red-400"
                >
                  X
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {outgoing.length > 0 && (
        <div className="mb-6">
          <p className="text-xs text-gray-400 mb-2 tracking-wider">ĐANG CHỜ ({outgoing.length})</p>
          <div className="space-y-2">
            {outgoing.map((p) => (
              <div key={p.friendshipId} className="flex items-center gap-3 border border-dashed border-outline/40 p-2 opacity-80">
                <img
                  src={p.avatar_url || '/avatars/hust_boy.png'}
                  alt=""
                  className="w-8 h-8 object-cover border border-outline pixelated"
                />
                <span className="flex-1 text-sm truncate">{p.username || 'Ẩn danh'}</span>
                <button
                  disabled={busy}
                  onClick={() => removeFriend(p.friendshipId)}
                  className="pixel-btn-dark px-2 py-1 text-[10px] text-red-400"
                >
                  HỦY
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 mb-2 tracking-wider">DANH SÁCH ({friends.length})</p>
      {friends.length === 0 ? (
        <EmptyPixel
          imageSrc={currentAvatar || '/avatars/cat.png'}
          title="CHƯA CÓ BẠN BÈ"
          body="Sao chép mã của bạn rồi gửi cho bạn học — hoặc nhập mã của họ phía trên."
          actionLabel="SAO CHÉP MÃ CỦA TÔI"
          onAction={copyCode}
        />
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {friends.map((p) => (
            <div key={p.friendshipId} className="flex items-center gap-3 border-b border-outline/30 pb-2">
              <img
                src={p.avatar_url || '/avatars/hust_boy.png'}
                alt=""
                className="w-8 h-8 object-cover border border-mint/40 pixelated"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-mint truncate">{p.username || 'Ẩn danh'}</p>
                <p className="text-[10px] text-gray-400">
                  {formatFocusMinutes(p.total_focus_minutes)} tập trung
                </p>
              </div>
              <button
                disabled={busy}
                onClick={() => removeFriend(p.friendshipId)}
                className="text-red-400/80 hover:text-red-300 text-xs"
                title="Hủy kết bạn"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
