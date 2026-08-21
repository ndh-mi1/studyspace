'use client'

import { useState, useEffect, useRef } from 'react'
import { useStore } from '../../store/useStore'
import { methods as defaultMethods } from '../../data/methods'
import { useTimer } from '../../hooks/useTimer'
import { formatTime } from '../../lib/utils'
import BackgroundLayer from '../../components/Background/BackgroundLayer'
import TimerDisplay from '../../components/Timer/TimerDisplay'
import TimerControls from '../../components/Timer/TimerControls'
import Toolbar from '../../components/UI/Toolbar'
import NotePanel from '../../components/Notes/NotePanel'
import LoadingScreen from '../../components/UI/LoadingScreen'
import SpaceTips from '../../components/UI/SpaceTips'
import FriendsPresence from '../../components/Social/FriendsPresence'
import { useCloudSync } from '../../hooks/useCloudSync'
import { useFriendsPresence } from '../../hooks/useFriendsPresence'

export default function StudySpace() {
  useCloudSync() // Kích hoạt đồng bộ hóa dữ liệu với Supabase
  const activeBackgroundId = useStore(state => state.activeBackgroundId)
  const setActiveBackgroundId = useStore(state => state.setActiveBackgroundId)
  const activeMethodId = useStore(state => state.activeMethodId)
  const setActiveMethodId = useStore(state => state.setActiveMethodId)
  const bgVolume = useStore(state => state.bgVolume)
  const setBgVolume = useStore(state => state.setBgVolume)
  const isTimerVisible = useStore(state => state.isTimerVisible)
  const setIsTimerVisible = useStore(state => state.setIsTimerVisible)
  const customMethods = useStore(state => state.customMethods)

  const [isNotesOpen, setIsNotesOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [showLoading, setShowLoading] = useState(true)
  const [spaceToast, setSpaceToast] = useState(null)
  const [endingSession, setEndingSession] = useState(false)

  // Drag state
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartPos = useRef({ x: 0, y: 0 })

  // Resolve active method from both default and custom lists
  const allMethods = [...defaultMethods, ...(customMethods || [])]
  const activeMethod = allMethods.find(m => m.id === activeMethodId) || defaultMethods[0]

  const timer = useTimer(activeMethod)

  const presenceStatus =
    timer.isRunning && timer.mode === 'work' ? 'focus' : 'idle'
  const { peers } = useFriendsPresence({
    enabled: true,
    status: presenceStatus,
    methodName: activeMethod?.name || '',
  })

  const showSpaceToast = (message, type = 'success') => {
    setSpaceToast({ message, type })
    setTimeout(() => setSpaceToast(null), 3200)
  }

  const handleEndStopwatch = async () => {
    setEndingSession(true)
    const result = await timer.endStopwatchSession()
    setEndingSession(false)
    if (result.ok) {
      showSpaceToast(`ĐÃ GHI ${result.minutes} PHÚT DEEP WORK!`)
    } else if (result.reason === 'too_short') {
      showSpaceToast('PHIÊN QUÁ NGẮN — CẦN ≥5 PHÚT ĐỂ GHI ĐIỂM', 'error')
    } else if (result.reason === 'db_error') {
      showSpaceToast('LỖI LƯU FOCUS LOG', 'error')
    }
  }

  useEffect(() => {
    setMounted(true)
    // Mobile: đặt timer cao hơn để không bị toolbar che
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setPosition({ x: 0, y: -72 })
    }
  }, [])

  // Update document title with timer
  useEffect(() => {
    if (mounted) {
      document.title = `${formatTime(timer.time)} — Study Space`
    }
  }, [timer.time, mounted])

  // Pointer drag
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragStartPos.current.x,
          y: e.clientY - dragStartPos.current.y,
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
    if (e.target.closest('button')) return
    setIsDragging(true)
    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
  }

  if (!mounted) return null

  if (showLoading) {
    return <LoadingScreen onFinish={() => setShowLoading(false)} />
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-pixel">
      <BackgroundLayer activeBackgroundId={activeBackgroundId} playSound={true} volume={bgVolume} />

      {peers.length > 0 && (
        <div className="fixed top-4 right-4 z-20 max-w-xs">
          <FriendsPresence peers={peers} compact />
        </div>
      )}

      {/* Cảnh báo uống nước */}
      {timer.waterReminder && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 pixel-panel-dark p-6 border-4 border-blue-400 text-blue-200 animate-fade-down shadow-xl shadow-blue-500/40 bg-black/90 backdrop-blur-md flex flex-row items-center gap-6 w-[480px]">
          <div className="w-24 h-24 shrink-0 border-2 border-blue-500 rounded-sm overflow-hidden bg-black flex items-center justify-center shadow-inner">
            <img src="/water_cup.jpg" alt="Water Cup" className="w-full h-full object-cover pixelated" />
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <h3 className="text-xl text-blue-400 font-bold tracking-widest uppercase">UỐNG NƯỚC ĐI NÀO!</h3>
            <p className="text-sm tracking-wide leading-relaxed text-gray-300">
              Bạn đã học liên tục một khoảng thời gian dài rồi đó. Hãy nghỉ tay uống khoảng 200ml nước nhé! 💧
            </p>
          </div>
          <button onClick={timer.clearWaterReminder} className="absolute top-2 right-3 text-blue-500/50 hover:text-white transition-colors text-xl font-bold p-1">✕</button>
        </div>
      )}

      {/* Draggable Timer Widget */}
      {isTimerVisible && (
        <div
          className={`absolute z-10 flex flex-col items-center justify-center p-6 rounded-sm touch-none group transition-colors ${
            isDragging ? 'cursor-grabbing bg-black/20 backdrop-blur-sm' : 'cursor-grab hover:bg-black/10'
          }`}
          style={{
            top: '40%',
            left: '50%',
            transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`,
          }}
          onPointerDown={handlePointerDown}
        >
          {isMinimized ? (
            <div className="flex items-center gap-4">
              <div
                className="font-pixel text-4xl text-mint tracking-wider drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]"
              >
                {formatTime(timer.time)}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); timer.toggleTimer(); }}
                  className="pixel-btn pixel-btn-dark pixel-btn-sm w-8 h-8 flex items-center justify-center"
                >
                  {timer.isRunning ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                  )}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setIsMinimized(false); }}
                  className="pixel-btn pixel-btn-dark pixel-btn-sm w-8 h-8 flex items-center justify-center text-ivory/70 hover:text-ivory"
                  title="Phóng to"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Expand/Minimize button */}
              <button
                onClick={(e) => { e.stopPropagation(); setIsMinimized(true); }}
                className={`absolute top-2 right-2 pixel-btn pixel-btn-dark pixel-btn-sm w-10 h-10 touch-target flex items-center justify-center opacity-0 transition-opacity z-20 touch-always-visible ${
                  isDragging ? 'opacity-100' : 'group-hover:opacity-100'
                }`}
                title="Thu nhỏ"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>

              {/* Drag indicator dots */}
              <div
                className={`absolute top-2 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 transition-opacity pointer-events-none touch-always-visible ${
                  isDragging ? 'opacity-100' : 'group-hover:opacity-100'
                }`}
              >
                <div className="w-1.5 h-1.5 bg-white/40" />
                <div className="w-1.5 h-1.5 bg-white/40" />
                <div className="w-1.5 h-1.5 bg-white/40" />
              </div>

              <TimerDisplay
                time={timer.time}
                initialTime={
                  activeMethod.type === 'stopwatch'
                    ? 0
                    : timer.mode === 'work'
                    ? (activeMethod.workMinutes || 25) * 60
                    : timer.mode === 'break'
                    ? (activeMethod.breakMinutes || 5) * 60
                    : (activeMethod.longBreakMinutes || 15) * 60
                }
                mode={timer.mode}
                currentRound={timer.currentRound}
                totalRounds={activeMethod.rounds || 4}
                isStopwatch={activeMethod.type === 'stopwatch'}
              />
              <TimerControls
                isRunning={timer.isRunning}
                onToggle={timer.toggleTimer}
                onReset={timer.resetTimer}
                isStopwatch={activeMethod.type === 'stopwatch'}
                onEndSession={handleEndStopwatch}
                endingSession={endingSession}
              />
            </>
          )}
        </div>
      )}

      {spaceToast && (
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pixel-panel-dark px-5 py-3 border-2 text-xs tracking-wider font-pixel animate-fade-up ${
          spaceToast.type === 'error' ? 'border-red-500 text-red-400' : 'border-mint text-mint'
        }`}>
          {spaceToast.message}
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
        isTimerVisible={isTimerVisible}
        onToggleTimer={() => setIsTimerVisible(!isTimerVisible)}
      />

      <SpaceTips />

      <div className="crt-overlay pointer-events-none fixed inset-0 z-50" />
    </main>
  )
}
