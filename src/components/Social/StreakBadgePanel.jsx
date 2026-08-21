'use client'

import { BADGE_DEFS } from '../../lib/streaks'

export default function StreakBadgePanel({
  currentStreak = 0,
  bestStreak = 0,
  badges = [],
}) {
  const owned = new Set((badges || []).map((b) => (typeof b === 'string' ? b : b.id)))

  return (
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <h3 className="text-lg text-mint tracking-wider mb-4">STREAK & BADGE</h3>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="border-2 border-outline p-3 bg-black/30">
          <p className="text-[9px] text-gray-400 font-pixel tracking-wider mb-1">CHUỖI HIỆN TẠI</p>
          <p className="text-2xl text-mint font-pixel">{currentStreak} ngày</p>
        </div>
        <div className="border-2 border-outline p-3 bg-black/30">
          <p className="text-[9px] text-gray-400 font-pixel tracking-wider mb-1">KỶ LỤC</p>
          <p className="text-2xl text-yellow-400 font-pixel">{bestStreak} ngày</p>
        </div>
      </div>

      <p className="text-[10px] text-gray-400 font-pixel tracking-wider mb-3">HUY HIỆU</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {BADGE_DEFS.map((b) => {
          const unlocked = owned.has(b.id)
          return (
            <div
              key={b.id}
              className={`border-2 p-2 ${
                unlocked
                  ? 'border-mint/60 bg-mint/10'
                  : 'border-outline/40 bg-black/20 opacity-45'
              }`}
              title={b.desc}
            >
              <p className={`text-[10px] font-pixel tracking-wider ${unlocked ? 'text-mint' : 'text-gray-500'}`}>
                {unlocked ? '★' : '·'} {b.label}
              </p>
              <p className="text-[8px] text-gray-500 font-pixel mt-1 leading-snug">{b.desc}</p>
            </div>
          )
        })}
      </div>
      <p className="text-[9px] text-gray-500 mt-3 font-pixel leading-relaxed">
        Streak theo ngày có ≥1 phiên (timezone VN). Deep Work ≥5p cũng tính.
      </p>
    </div>
  )
}
