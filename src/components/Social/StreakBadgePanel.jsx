'use client'

import { BADGE_DEFS, BADGE_CATEGORIES, RARITY_STYLE } from '../../lib/streaks'

export default function StreakBadgePanel({
  currentStreak = 0,
  bestStreak = 0,
  badges = [],
}) {
  const owned = new Set((badges || []).map((b) => (typeof b === 'string' ? b : b.id)))
  const unlockedCount = BADGE_DEFS.filter((b) => owned.has(b.id)).length

  return (
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
        <h3 className="text-lg text-mint tracking-wider">STREAK & HUY HIỆU</h3>
        <span className="font-pixel text-[10px] text-ivory/50 tracking-wider">
          {unlockedCount}/{BADGE_DEFS.length} MỞ KHÓA
        </span>
      </div>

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

      <div className="space-y-5">
        {BADGE_CATEGORIES.map((cat) => {
          const items = BADGE_DEFS.filter((b) => b.category === cat.id)
          if (items.length === 0) return null
          const catUnlocked = items.filter((b) => owned.has(b.id)).length
          return (
            <div key={cat.id}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] text-gray-400 font-pixel tracking-widest">{cat.label}</p>
                <span className="text-[9px] font-pixel text-ivory/40">
                  {catUnlocked}/{items.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {items.map((b) => {
                  const unlocked = owned.has(b.id)
                  const rarity = RARITY_STYLE[b.rarity] || RARITY_STYLE.common
                  return (
                    <div
                      key={b.id}
                      className={`border-2 p-2 flex flex-col gap-1.5 min-h-[92px] transition-all ${
                        unlocked
                          ? `${rarity.border} ${rarity.cardBg}`
                          : 'border-outline/25 bg-black/25 opacity-35 grayscale'
                      }`}
                      title={`${b.desc} · ${rarity.tag}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span
                          className={`w-9 h-9 flex items-center justify-center border-2 font-pixel text-lg leading-none ${
                            unlocked
                              ? `${rarity.iconBox} ${rarity.iconFilter || ''}`
                              : 'border-outline/50 text-gray-600 bg-black/40'
                          }`}
                          aria-hidden
                        >
                          {b.glyph}
                        </span>
                        <span
                          className={`text-[7px] font-pixel tracking-wider ${
                            unlocked ? rarity.glow : 'text-gray-600'
                          }`}
                        >
                          {rarity.tag}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] font-pixel tracking-wide leading-tight ${
                          unlocked ? `${rarity.glow} font-bold` : 'text-gray-500'
                        }`}
                      >
                        {unlocked ? '★ ' : ''}
                        {b.label}
                      </p>
                      <p
                        className={`text-[8px] font-pixel leading-snug flex-1 ${
                          unlocked ? 'text-ivory/70' : 'text-gray-600'
                        }`}
                      >
                        {b.desc}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-[9px] text-gray-500 mt-4 font-pixel leading-relaxed">
        Streak theo ngày có ≥1 phiên (timezone VN). Deep Work ≥5p cũng tính. Huy hiệu tự mở khi đủ điều kiện.
      </p>
    </div>
  )
}
