'use client'

import { formatTime } from '../../lib/utils'

export default function TimerDisplay({ time, initialTime, mode, currentRound, totalRounds, isStopwatch }) {
  const modeLabels = {
    work: { label: 'Tập trung', color: 'text-mint' },
    break: { label: 'Nghỉ ngắn', color: 'text-yellow-400' },
    longBreak: { label: 'Nghỉ dài', color: 'text-blue-400' }
  }

  const currentMode = modeLabels[mode] || modeLabels.work
  const progressPercent = initialTime > 0 ? ((initialTime - time) / initialTime) * 100 : 0

  return (
    <div className="flex flex-col items-center animate-fade-up stagger-1">
      {!isStopwatch && (
        <div className={`pixel-badge mb-4 font-pixel ${currentMode.color}`}>
          {currentMode.label}
        </div>
      )}
      
      <div className="pixel-inset rounded-pixel-md p-6 sm:p-10 mb-4 bg-surface border-2 border-outline shadow-pixel-inset flex flex-col items-center">
        <div 
          className="font-pixel text-7xl md:text-8xl text-mint tracking-wider mb-2"
          style={{ textShadow: '0 0 20px rgba(52,211,153,0.4)' }}
        >
          {formatTime(time)}
        </div>
        
        {!isStopwatch && (
          <div className="w-full mt-4">
            <div className="w-full h-2 bg-surface border-2 border-outline overflow-hidden rounded-sm relative">
              <div 
                className="h-full bg-mint transition-all duration-1000 ease-linear absolute left-0 top-0"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {!isStopwatch && (
        <div className="flex flex-col items-center gap-2 mt-2">
          <div className="flex gap-1.5">
            {Array.from({ length: totalRounds }).map((_, i) => (
              <div 
                key={i}
                className={`w-2 h-2 ${i < currentRound ? 'bg-mint' : 'bg-transparent border border-mint/50'}`}
              />
            ))}
          </div>
          <div className="font-pixel text-xs text-ivory/50 uppercase tracking-widest mt-1">
            Vòng {currentRound}/{totalRounds}
          </div>
        </div>
      )}
    </div>
  )
}
