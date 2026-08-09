'use client'

import { useState } from 'react'
import { sounds } from '../../data/sounds'
import SoundSlider from './SoundSlider'

export default function SoundMixer({ mixer }) {
  const [isOpen, setIsOpen] = useState(false)
  const { masterVolume, setMasterVolume, volumes, playing, changeVolume, toggleSound } = mixer

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center ${isOpen ? 'text-mint border-mint' : 'text-ivory'}`}
        title="Sounds"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 w-64 animate-slide-up z-50">
          <div className="pixel-window">
            <div className="pixel-window-titlebar">
              <span>sound_mixer.exe</span>
              <div className="flex gap-1.5">
                <div className="pixel-window-dot" onClick={() => setIsOpen(false)} />
              </div>
            </div>
            <div className="pixel-window-body bg-cream p-3 flex flex-col gap-3">
              
              <div className="flex flex-col gap-1 pb-3 border-b-2 border-outline border-dotted">
                <div className="flex justify-between items-center">
                  <span className="font-pixel text-xs text-[#1a1a1a]">Âm lượng tổng</span>
                  <span className="font-pixel text-[10px] text-[#1a1a1a]">{Math.round(masterVolume * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  value={masterVolume} 
                  onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-outline rounded-sm appearance-none outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-mint [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-outline [&::-webkit-slider-thumb]:cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-outline scrollbar-track-transparent pr-1">
                {sounds.map(sound => (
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
              
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
