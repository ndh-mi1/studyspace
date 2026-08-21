'use client'

export default function TimerControls({
  isRunning,
  onToggle,
  onReset,
  isStopwatch,
  onEndSession,
  endingSession,
}) {
  return (
    <div className="flex flex-col items-center gap-3 mt-8 animate-fade-up stagger-2">
      <div className="flex items-center gap-4">
        <button
          onClick={onReset}
          className="pixel-btn pixel-btn-dark pixel-btn-sm w-12 h-12 touch-target flex items-center justify-center"
          title="Reset"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
        </button>

        <button
          onClick={onToggle}
          className="pixel-btn pixel-btn-mint px-8 py-3 min-h-[48px] w-44 touch-target flex items-center justify-center gap-2"
        >
          {isRunning ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
              </svg>
              <span className="font-pixel text-lg">Tạm dừng</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span className="font-pixel text-lg">Bắt đầu</span>
            </>
          )}
        </button>
      </div>

      {isStopwatch && (
        <button
          type="button"
          onClick={onEndSession}
          disabled={endingSession}
          className="pixel-btn pixel-btn-dark pixel-btn-sm px-4 py-2 text-[10px] text-mint tracking-wider disabled:opacity-50"
          title="Ghi nhận phiên Deep Work (≥5 phút)"
        >
          {endingSession ? 'ĐANG LƯU...' : 'KẾT THÚC PHIÊN (≥5P)'}
        </button>
      )}
    </div>
  )
}
