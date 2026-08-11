'use client'

import { useState } from 'react'
import { sounds, soundCategories } from '../../data/sounds'
import SoundSlider from './SoundSlider'

export default function SoundMixer({ mixer }) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState('nature')
  const { masterVolume, setMasterVolume, volumes, playing, changeVolume, toggleSound } = mixer

  const activeSoundCount = Object.values(playing).filter(Boolean).length
  const filteredSounds = sounds.filter(s => s.category === activeCategory)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center relative ${isOpen ? 'text-mint border-mint' : 'text-ivory'}`}
        title="Ambient Sounds"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
        </svg>
        {/* Active sounds badge */}
        {activeSoundCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-mint border border-outline text-outline font-pixel text-[8px] flex items-center justify-center rounded-sm">
            {activeSoundCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 w-72 animate-slide-up z-50">
          <div className="pixel-window">
            <div className="pixel-window-titlebar">
              <span>sound_mixer.exe</span>
              <div className="flex gap-1.5">
                <div className="pixel-window-dot" onClick={() => setIsOpen(false)} />
              </div>
            </div>

            <div className="pixel-window-body bg-cream p-0 flex flex-col">
              {/* Master volume */}
              <div className="flex flex-col gap-1 p-3 border-b-2 border-outline/30">
                <div className="flex justify-between items-center">
                  <span className="font-pixel text-[10px] text-[#1a1a1a]">🎚 Âm lượng tổng</span>
                  <span className="font-pixel text-[10px] text-[#1a1a1a]">{Math.round(masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0" max="1" step="0.01"
                  value={masterVolume}
                  onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Category tabs */}
              <div className="flex border-b-2 border-outline/30">
                {soundCategories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex-1 font-pixel text-[9px] uppercase py-1.5 tracking-wider transition-colors border-r last:border-r-0 border-outline/20 ${
                      activeCategory === cat.id
                        ? 'bg-mint/20 text-outline border-b-2 border-mint'
                        : 'text-outline/50 hover:text-outline/70 hover:bg-outline/5'
                    }`}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>

              {/* Sound sliders */}
              <div className="flex flex-col gap-2.5 p-3 max-h-52 overflow-y-auto">
                {filteredSounds.map(sound => (
                  <SoundSlider
                    key={sound.id}
                    sound={sound}
                    volume={volumes[sound.id] ?? sound.volume}
                    isPlaying={playing[sound.id] ?? false}
                    onVolumeChange={(val) => changeVolume(sound.id, val)}
                    onToggle={() => toggleSound(sound.id)}
                  />
                ))}
              </div>

              {/* Stop all button */}
              {activeSoundCount > 0 && (
                <div className="border-t-2 border-outline/30 p-2 flex justify-center">
                  <button
                    onClick={() => {
                      sounds.forEach(s => {
                        if (playing[s.id]) toggleSound(s.id)
                      })
                    }}
                    className="font-pixel text-[9px] text-red-500 hover:text-red-700 uppercase tracking-wider transition-colors"
                  >
                    ⏹ Dừng tất cả ({activeSoundCount})
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
