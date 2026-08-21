'use client'

import { useStore } from '../../store/useStore'
import { formatTime } from '../../lib/utils'

function formatFocusTime(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function TimerDisplay({ time, initialTime, mode, currentRound, totalRounds, isStopwatch }) {
  const getTodayFocusTime = useStore(state => state.getTodayFocusTime);
  const getTodayPomodoroCount = useStore(state => state.getTodayPomodoroCount);
  const dailyPomodoroGoal = useStore(state => state.dailyPomodoroGoal);
  const todaySeconds = getTodayFocusTime();
  const todayPomos = getTodayPomodoroCount();
  const goal = dailyPomodoroGoal || 4;
  const goalPercent = Math.min(100, (todayPomos / goal) * 100);

  const modeLabels = {
    work:      { label: 'Tập trung', color: 'text-mint' },
    break:     { label: 'Nghỉ ngắn', color: 'text-yellow-400' },
    longBreak: { label: 'Nghỉ dài',  color: 'text-blue-400' },
  };

  const currentMode = modeLabels[mode] || modeLabels.work;
  const progressPercent = initialTime > 0 ? ((initialTime - time) / initialTime) * 100 : 0;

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
                className="timer-progress-fill h-full bg-mint absolute left-0 top-0"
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

      {/* Daily pomodoro goal */}
      <div className="mt-4 w-48 flex flex-col gap-1.5">
        <div className="flex justify-between font-pixel text-[10px] text-ivory/70 uppercase tracking-widest">
          <span>Mục tiêu ngày</span>
          <span className="text-mint">{todayPomos}/{goal}</span>
        </div>
        <div className="w-full h-2 bg-surface border-2 border-outline overflow-hidden rounded-sm relative">
          <div
            className="timer-progress-fill h-full bg-mint/80 absolute left-0 top-0"
            style={{ width: `${goalPercent}%` }}
          />
        </div>
      </div>

      {todaySeconds > 0 && (
        <div className="mt-3 flex items-center gap-1.5 opacity-60">
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-mint">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span className="font-pixel text-[10px] text-ivory/60 uppercase tracking-widest">
            Hôm nay: {formatFocusTime(todaySeconds)}
          </span>
        </div>
      )}
    </div>
  )
}
