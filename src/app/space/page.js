'use client'

import { useState, useEffect, useRef } from 'react'
import { useStore } from '../../store/useStore'
import { backgrounds } from '../../data/backgrounds'
import { methods } from '../../data/methods'
import { sounds } from '../../data/sounds'
import { useTimer } from '../../hooks/useTimer'
import { formatTime } from '../../lib/utils'
import BackgroundLayer from '../../components/Background/BackgroundLayer'
import TimerDisplay from '../../components/Timer/TimerDisplay'
import TimerControls from '../../components/Timer/TimerControls'
import Toolbar from '../../components/UI/Toolbar'
import NotePanel from '../../components/Notes/NotePanel'

export default function StudySpace() {
  const activeBackgroundId = useStore(state => state.activeBackgroundId)
  const setActiveBackgroundId = useStore(state => state.setActiveBackgroundId)
  const activeMethodId = useStore(state => state.activeMethodId)
  const setActiveMethodId = useStore(state => state.setActiveMethodId)
  const bgVolume = useStore(state => state.bgVolume)
  const setBgVolume = useStore(state => state.setBgVolume)
  
  const musicVolume = useStore(state => state.musicVolume)
  const setMusicVolume = useStore(state => state.setMusicVolume)
  const activeMusicId = useStore(state => state.activeMusicId)
  const setActiveMusicId = useStore(state => state.setActiveMusicId)
  const isMusicPlaying = useStore(state => state.isMusicPlaying)
  const setIsMusicPlaying = useStore(state => state.setIsMusicPlaying)
  const isTimerVisible = useStore(state => state.isTimerVisible)
  const setIsTimerVisible = useStore(state => state.setIsTimerVisible)
  
  const [isNotesOpen, setIsNotesOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  
  // Drag state
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartPos = useRef({ x: 0, y: 0 })

  const activeMethod = methods.find(m => m.id === activeMethodId) || methods[0]
  const timer = useTimer(activeMethod)

  useEffect(() => {
    setMounted(true)
    document.title = `${formatTime(timer.time)} - Study Space`
  }, [timer.time])

  // Handle Dragging
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragStartPos.current.x,
          y: e.clientY - dragStartPos.current.y
        })
      }
    }
    const handlePointerUp = () => setIsDragging(false)

    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [isDragging])

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return // Don't drag if interacting with buttons
    setIsDragging(true)
    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    }
  }

  // Audio Ref
  const audioRef = useRef(null)
  
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(100, musicVolume)) / 100
    }
  }, [musicVolume])
  
  useEffect(() => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.play().catch(() => setIsMusicPlaying(false))
      } else {
        audioRef.current.pause()
      }
    }
  }, [isMusicPlaying, activeMusicId])

  if (!mounted) return null

  // Find active music track
  const activeMusicTrack = sounds.find(s => s.id === activeMusicId) || sounds[0]

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-pixel">
      <BackgroundLayer activeBackgroundId={activeBackgroundId} playSound={true} volume={bgVolume} />
      
      {/* Background Lofi Player */}
      <audio 
        ref={audioRef}
        src={activeMusicTrack.url}
        loop
        preload="auto"
      />
      
      {isTimerVisible && (
        <div 
          className={`absolute z-10 flex flex-col items-center justify-center p-6 rounded-sm touch-none group transition-colors ${isDragging ? 'cursor-grabbing bg-black/20 backdrop-blur-sm' : 'cursor-grab hover:bg-black/10'}`}
          style={{ 
            top: '40%', 
            left: '50%', 
            transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`
          }}
          onPointerDown={handlePointerDown}
        >
          {/* Drag handle indicator (3 pixels) */}
          <div className={`absolute top-2 flex gap-1 opacity-0 transition-opacity pointer-events-none ${isDragging ? 'opacity-100' : 'group-hover:opacity-100'}`}>
            <div className="w-1.5 h-1.5 bg-white/40"></div>
            <div className="w-1.5 h-1.5 bg-white/40"></div>
            <div className="w-1.5 h-1.5 bg-white/40"></div>
          </div>
          
          <TimerDisplay 
            time={timer.time} 
            initialTime={activeMethod.type === 'stopwatch' ? 0 : timer.mode === 'work' ? activeMethod.workMinutes * 60 : timer.mode === 'break' ? activeMethod.breakMinutes * 60 : activeMethod.longBreakMinutes * 60} 
            mode={timer.mode} 
            currentRound={timer.currentRound} 
            totalRounds={activeMethod.rounds} 
            isStopwatch={activeMethod.type === 'stopwatch'} 
          />
          <TimerControls 
            isRunning={timer.isRunning} 
            onToggle={timer.toggleTimer} 
            onReset={timer.resetTimer} 
            onSkip={timer.skipPhase} 
            isStopwatch={activeMethod.type === 'stopwatch'} 
          />
        </div>
      )}

      <NotePanel isOpen={isNotesOpen} onClose={() => setIsNotesOpen(false)} />
      
      <Toolbar 
        activeBackgroundId={activeBackgroundId} 
        onChangeBackground={setActiveBackgroundId} 
        activeMethod={activeMethod} 
        onChangeMethod={(id) => setActiveMethodId(id)} 
        isNotesOpen={isNotesOpen} 
        onToggleNotes={() => setIsNotesOpen(prev => !prev)} 
        bgVolume={bgVolume}
        onChangeVolume={setBgVolume}
        musicVolume={musicVolume}
        onChangeMusicVolume={setMusicVolume}
        activeMusicId={activeMusicId}
        onChangeMusic={setActiveMusicId}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={() => setIsMusicPlaying(!isMusicPlaying)}
        isTimerVisible={isTimerVisible}
        onToggleTimer={() => setIsTimerVisible(!isTimerVisible)}
      />
      
      <div className="crt-overlay pointer-events-none fixed inset-0 z-50" />
    </main>
  )
}
