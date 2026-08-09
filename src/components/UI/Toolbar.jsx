'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import FullscreenToggle from './FullscreenToggle'
import BackgroundPicker from '../Background/BackgroundPicker'
import MethodSelector from '../Timer/MethodSelector'
import { sounds } from '../../data/sounds'

export default function Toolbar({ 
  activeBackgroundId, 
  onChangeBackground, 
  activeMethod, 
  onChangeMethod, 
  isNotesOpen, 
  onToggleNotes,
  bgVolume,
  onChangeVolume,
  musicVolume,
  onChangeMusicVolume,
  activeMusicId,
  onChangeMusic,
  isMusicPlaying,
  onToggleMusic,
  isTimerVisible,
  onToggleTimer
}) {
  const [isVisible, setIsVisible] = useState(true)
  const [isLockedHidden, setIsLockedHidden] = useState(false)
  const [showBgPicker, setShowBgPicker] = useState(false)
  const [showMethodSelector, setShowMethodSelector] = useState(false)
  const [showVolume, setShowVolume] = useState(false)
  const [showMusic, setShowMusic] = useState(false)
  
  useEffect(() => {
    let timeoutId
    const handleMouseMove = () => {
      if (isLockedHidden) return;
      setIsVisible(true)
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        setIsVisible(false)
        setShowBgPicker(false)
        setShowMethodSelector(false)
        setShowVolume(false)
        setShowMusic(false)
      }, 4000)
    }
    
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'h' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        setIsLockedHidden(prev => !prev)
      }
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('keydown', handleKeyDown)
    handleMouseMove()
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('keydown', handleKeyDown)
      clearTimeout(timeoutId)
    }
  }, [isLockedHidden])

  return (
    <>
      <div className={`fixed bottom-0 left-0 right-0 z-30 transition-transform duration-300 ${(isVisible && !isLockedHidden) ? 'translate-y-0' : 'translate-y-full'}`}>
      <div className="pixel-panel-dark border-t-2 border-outline !border-b-0 !border-l-0 !border-r-0 !shadow-none rounded-none">
        <div className="flex items-center justify-between px-4 py-2 max-w-5xl mx-auto relative">
          
          <div className="flex items-center gap-3">
            <Link href="/" className="pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center text-ivory no-underline">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </Link>
            
            <div className="w-[2px] h-6 bg-outline mx-1" />
            
            <div className="relative">
              <button 
                onClick={() => {
                  setShowMethodSelector(!showMethodSelector)
                  setShowBgPicker(false)
                }}
                className="pixel-btn-dark px-3 py-1.5 flex flex-col items-start"
              >
                <span className="font-pixel text-sm text-mint">{activeMethod.name}</span>
                <span className="text-[10px] text-ivory/70">
                  {activeMethod.type === 'stopwatch' ? 'Flow' : `${activeMethod.workMinutes}/${activeMethod.breakMinutes}`}
                </span>
              </button>
              
              {showMethodSelector && (
                <div className="absolute bottom-full left-0 mb-2 w-64 animate-slide-up">
                  <div className="pixel-window">
                    <div className="pixel-window-titlebar">
                      <span>method_selector.exe</span>
                      <div className="flex gap-1.5">
                        <div className="pixel-window-dot" onClick={() => setShowMethodSelector(false)} />
                      </div>
                    </div>
                    <div className="pixel-window-body bg-cream p-3">
                      <MethodSelector activeMethod={activeMethod} onChangeMethod={(id) => {
                        onChangeMethod(id)
                        setShowMethodSelector(false)
                      }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => {
                  setShowBgPicker(!showBgPicker)
                  setShowMethodSelector(false)
                  setShowVolume(false)
                  setShowMusic(false)
                }}
                className="pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center text-ivory"
                title="Backgrounds"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </button>
              
              {showBgPicker && (
                <div className="absolute bottom-full right-0 mb-2 w-80 sm:w-[400px] animate-slide-up">
                  <div className="pixel-window">
                    <div className="pixel-window-titlebar">
                      <span>display_settings.exe</span>
                      <div className="flex gap-1.5">
                        <div className="pixel-window-dot" onClick={() => setShowBgPicker(false)} />
                      </div>
                    </div>
                    <div className="pixel-window-body bg-cream p-0">
                      <BackgroundPicker activeBackgroundId={activeBackgroundId} onChange={(id) => {
                        onChangeBackground(id)
                      }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={onToggleTimer}
              className={`pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center ${isTimerVisible ? 'text-mint border-mint' : 'text-ivory'}`}
              title="Ẩn/Hiện Đồng hồ"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </button>

            <div className="relative">
              <button 
                onClick={() => {
                  setShowVolume(!showVolume)
                  setShowBgPicker(false)
                  setShowMethodSelector(false)
                  setShowMusic(false)
                }}
                className={`pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center ${showVolume ? 'text-mint border-mint' : 'text-ivory'}`}
                title="Âm lượng nền"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                  {bgVolume > 0 && <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>}
                  {bgVolume > 50 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>}
                  {bgVolume === 0 && <line x1="23" y1="1" x2="1" y2="23"></line>}
                </svg>
              </button>
              
              {showVolume && (
                <div className="absolute bottom-full right-0 mb-2 w-48 animate-slide-up">
                  <div className="pixel-window">
                    <div className="pixel-window-titlebar">
                      <span>volume.exe</span>
                      <div className="flex gap-1.5">
                        <div className="pixel-window-dot" onClick={() => setShowVolume(false)} />
                      </div>
                    </div>
                    <div className="pixel-window-body bg-cream p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-center text-xs text-charcoal font-pixel mb-1">
                        <span>Background</span>
                        <span>{bgVolume}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={bgVolume}
                        onChange={(e) => onChangeVolume(parseInt(e.target.value))}
                        className="w-full accent-mint"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button 
                onClick={() => {
                  setShowMusic(!showMusic)
                  setShowBgPicker(false)
                  setShowMethodSelector(false)
                  setShowVolume(false)
                }}
                className={`pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center ${isMusicPlaying ? 'text-mint border-mint animate-pulse' : 'text-ivory'}`}
                title="Nhạc Lofi"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18V5l12-2v13"></path>
                  <circle cx="6" cy="18" r="3"></circle>
                  <circle cx="18" cy="16" r="3"></circle>
                </svg>
              </button>
              
              {showMusic && (
                <div className="absolute bottom-full right-0 mb-2 w-56 animate-slide-up">
                  <div className="pixel-window">
                    <div className="pixel-window-titlebar">
                      <span>lofi_player.exe</span>
                      <div className="flex gap-1.5">
                        <div className="pixel-window-dot" onClick={() => setShowMusic(false)} />
                      </div>
                    </div>
                    <div className="pixel-window-body bg-cream p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={onToggleMusic}
                          className="pixel-btn bg-charcoal text-ivory px-3 py-1 text-xs"
                        >
                          {isMusicPlaying ? 'TẠM DỪNG' : 'PHÁT NHẠC'}
                        </button>
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 px-2 py-1 text-xs font-pixel bg-mint/20 text-charcoal rounded-sm">
                          <span>🎧</span> 
                          <span>Lofi Chill</span>
                          {isMusicPlaying && <span className="ml-auto flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-mint opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-mint"></span>
                          </span>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 mt-2 border-t border-charcoal/10 pt-2">
                        <div className="flex justify-between items-center text-[10px] text-charcoal/70">
                          <span>Âm lượng</span>
                          <span>{musicVolume}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={musicVolume}
                          onChange={(e) => onChangeMusicVolume(parseInt(e.target.value))}
                          className="w-full accent-mint"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={onToggleNotes}
              className={`pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center ${isNotesOpen ? 'text-mint border-mint' : 'text-ivory'}`}
              title="Notes (N)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </button>
            
            <FullscreenToggle />

            <button 
              onClick={() => setIsLockedHidden(true)}
              className="pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center text-ivory/70 hover:text-ivory ml-2"
              title="Ẩn thanh công cụ (Phím H)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            </button>
          </div>
          
        </div>
      </div>
    </div>

      {/* Small floating button to unhide when locked */}
      {isLockedHidden && (
        <button
          onClick={() => setIsLockedHidden(false)}
          className="fixed bottom-4 right-4 z-40 pixel-btn-dark pixel-btn-sm w-10 h-10 flex items-center justify-center text-ivory/50 hover:text-ivory animate-fade-in"
          title="Hiện thanh công cụ (Phím H)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        </button>
      )}
    </>
  )
}
