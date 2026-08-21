'use client'

export default function FriendsPresence({ peers = [], compact = false }) {
  if (!peers.length) {
    if (compact) return null
    return (
      <div className="pixel-panel-dark border-2 border-outline/60 px-3 py-2 font-pixel text-[10px] text-ivory/40 tracking-wider">
        CHƯA CÓ BẠN NÀO ONLINE
      </div>
    )
  }

  return (
    <div
      className={`pixel-panel-dark border-2 border-mint/30 ${
        compact ? 'px-2 py-1.5' : 'px-3 py-2'
      }`}
    >
      <p className="font-pixel text-[9px] text-mint/80 tracking-widest mb-2">
        PHÒNG HỌC · {peers.length} BẠN ONLINE
      </p>
      <div className={`flex ${compact ? 'gap-2 overflow-x-auto' : 'flex-col gap-2'}`}>
        {peers.map((p) => (
          <div
            key={p.user_id}
            className={`flex items-center gap-2 ${compact ? 'shrink-0' : ''}`}
            title={p.method_name || ''}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.avatar_url || '/avatars/hust_boy.png'}
              alt=""
              className="w-7 h-7 object-cover border-2 border-outline pixelated"
            />
            <div className="min-w-0">
              <p className="font-pixel text-[10px] text-ivory truncate max-w-[120px]">
                {p.username || 'Ẩn danh'}
              </p>
              <p
                className={`font-pixel text-[8px] tracking-wider ${
                  p.status === 'focus' ? 'text-mint' : 'text-ivory/40'
                }`}
              >
                {p.status === 'focus'
                  ? `ĐANG HỌC${p.method_name ? ` · ${p.method_name}` : ''}`
                  : 'ONLINE'}
              </p>
            </div>
            <span
              className={`w-2 h-2 shrink-0 ${
                p.status === 'focus' ? 'bg-mint animate-pulse' : 'bg-ivory/30'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
