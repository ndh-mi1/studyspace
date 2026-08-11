'use client'

import { backgrounds as defaultBackgrounds } from '../../data/backgrounds'
import { useStore } from '../../store/useStore'

export default function BackgroundPicker({ activeBackgroundId, onChange }) {
  const customBackgrounds = useStore(state => state.customBackgrounds) || []
  const backgrounds = [...defaultBackgrounds, ...customBackgrounds]

  return (
    <div className="flex overflow-x-auto gap-3 p-3 scrollbar-thin scrollbar-thumb-outline scrollbar-track-cream">
      {backgrounds.map((bg) => {
        const isActive = bg.id === activeBackgroundId
        return (
          <button
            key={bg.id}
            onClick={() => onChange(bg.id)}
            className="group w-28 shrink-0 flex flex-col gap-1 focus:outline-none transition-transform hover:-translate-y-0.5"
          >
            <div className={`aspect-video w-full overflow-hidden border-2 rounded-sm ${isActive ? 'border-mint shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'border-outline group-hover:border-outline/80'}`}>
              {bg.type === 'solid' ? (
                <div className="w-full h-full" style={{ backgroundColor: bg.url }} />
              ) : bg.type === 'video' ? (
                <video src={bg.thumbnail} muted autoPlay loop playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={bg.thumbnail} alt={bg.name} className="w-full h-full object-cover" />
              )}
            </div>
            <span className={`font-pixel text-[10px] text-center w-full block ${isActive ? 'text-mint' : 'text-[#1a1a1a]'}`}>
              {bg.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
