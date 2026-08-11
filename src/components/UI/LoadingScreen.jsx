import { useState, useEffect } from 'react';

const MESSAGES = [
  "Trang bị đầy đủ đồ ăn nhẹ...",
  "Chuẩn bị sẵn một ly nước mát bên cạnh 💧...",
  "Tắt các thông báo làm phiền trên điện thoại...",
  "Hít một hơi thật sâu...",
  "Sẵn sàng tiến vào không gian tập trung!"
];

export default function LoadingScreen({ onFinish }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadeState, setFadeState] = useState('fade-in'); // 'fade-in' | 'fade-out'
  const [progress, setProgress] = useState(0);

  // Smooth progress bar calculation
  useEffect(() => {
    const totalDuration = MESSAGES.length * 1500; // 5 * 1500 = 7500ms
    const intervalTime = 50;
    const steps = totalDuration / intervalTime;
    const increment = 100 / steps;

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment;
        return next >= 100 ? 100 : next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (currentIndex >= MESSAGES.length) {
      onFinish();
      return;
    }

    // Sequence: fade-in (0ms) -> wait (1200ms) -> fade-out -> wait (300ms) -> next index
    const stayTimer = setTimeout(() => {
      setFadeState('fade-out');
    }, 1200);

    const nextTimer = setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setFadeState('fade-in');
    }, 1500);

    return () => {
      clearTimeout(stayTimer);
      clearTimeout(nextTimer);
    };
  }, [currentIndex, onFinish]);

  if (currentIndex >= MESSAGES.length) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center font-pixel text-white">
      <div 
        className={`transition-opacity duration-300 ease-in-out text-center px-4
          ${fadeState === 'fade-in' ? 'opacity-100' : 'opacity-0'}
        `}
      >
        {currentIndex === MESSAGES.length - 1 && (
          <div className="text-4xl mb-6 animate-bounce">🚀</div>
        )}
        <h2 className="text-xl md:text-2xl text-mint tracking-widest leading-relaxed">
          {MESSAGES[currentIndex]}
        </h2>
        
        {/* Simple retro loading bar */}
        <div className="flex flex-col items-center mt-12 gap-3">
          <div className="w-64 h-2 border-2 border-white/20 relative overflow-hidden">
            <div 
              className="absolute top-0 left-0 h-full bg-mint transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-mint font-pixel text-sm tracking-widest">
            {Math.min(100, Math.floor(progress))}%
          </div>
        </div>
        
        <button 
          onClick={onFinish}
          className="mt-16 text-[10px] text-white/40 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-2 mx-auto"
        >
          BỎ QUA <span className="text-mint">»</span>
        </button>
      </div>
    </div>
  );
}
