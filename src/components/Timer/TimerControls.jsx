'use client'

export default function TimerControls({ isRunning, onToggle, onReset, onSkip, isStopwatch }) {
  return (
    <div className="flex items-center gap-4 mt-8 animate-fade-up stagger-2">
      <button 
        onClick={onReset}
        className="pixel-btn pixel-btn-dark pixel-btn-sm w-12 h-12 flex items-center justify-center"
        title="Reset"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
          <path d="M3 3v5h5"/>
        </svg>
      </button>

      <button 
        onClick={onToggle}
        className="pixel-btn pixel-btn-mint px-8 py-3 w-40 flex items-center justify-center gap-2"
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

      <button 
        onClick={onSkip}
        disabled={isStopwatch}
        className={`pixel-btn pixel-btn-dark pixel-btn-sm w-12 h-12 flex items-center justify-center ${isStopwatch ? 'opacity-30 cursor-not-allowed pointer-events-none' : ''}`}
        title="Skip"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 4 15 12 5 20 5 4"></polygon>
          <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"></line>
        </svg>
      </button>
    </div>
  )
}
