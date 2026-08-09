'use client';
import Link from 'next/link';
import PixelSnow from '../components/PixelSnow/PixelSnow';

export default function Home() {
  return (
    <main className="min-h-screen bg-charcoal text-ivory font-pixel relative flex flex-col selection:bg-mint selection:text-charcoal overflow-x-hidden">
      
      {/* SNOW BACKGROUND */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
        <PixelSnow 
          color="#ffffff"
          flakeSize={0.006}
          minFlakeSize={1.0}
          pixelResolution={250}
          speed={0.5}
          density={0.15}
          direction={135}
          brightness={1}
          variant="square"
        />
      </div>

      {/* HERO SECTION */}
      <section className="relative flex flex-col lg:flex-row items-center justify-between min-h-[90vh] pt-24 p-6 md:p-12 lg:p-16 max-w-7xl mx-auto w-full z-10 gap-16">
        
        {/* Left Side: Content (~50%) */}
        <div className="w-full lg:w-1/2 flex flex-col gap-6 animate-fade-up mt-12 lg:mt-0">
          <div className="flex items-start">
             <span className="pixel-badge">✦ STUDY SPACE v1.0</span>
          </div>
          
          <h1 className="font-pixel text-5xl md:text-6xl lg:text-7xl leading-tight flex flex-col gap-3">
            <span className="text-ivory">Tập trung.</span>
            <span className="text-mint">Sáng tạo.</span>
            <span className="text-cream opacity-80">Hoài cổ.</span>
          </h1>
          
          <p className="font-pixel text-lg md:text-xl text-ivory/60 max-w-lg mt-2 leading-relaxed">
            Không gian học tập cá nhân hóa với phong cách retro pixel-art. Timer thông minh và ghi chú — tất cả trong một.
          </p>
          
          <div className="flex flex-wrap gap-4 mt-6">
            <Link href="/setup" className="pixel-btn pixel-btn-mint">
              Bắt đầu ngay →
            </Link>
            <Link href="#features" className="pixel-btn pixel-btn-dark">
              Tìm hiểu thêm ↓
            </Link>
          </div>
          
          <div className="flex flex-wrap gap-3 mt-4">
            <span className="pixel-badge">⏱ Smart Timer</span>
            <span className="pixel-badge">📝 Quick Notes</span>
          </div>
        </div>
        
        {/* Right Side: Pixel Art Room Preview (~50%) hidden on mobile */}
        <div className="hidden lg:flex lg:w-1/2 flex-col items-end justify-center animate-fade-in">
          <div className="pixel-window w-full max-w-lg shadow-pixel-lg">
            
            <div className="pixel-window-titlebar flex justify-between items-center px-3 py-2 bg-surface border-b-2 border-charcoal">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-none bg-red-500 border-2 border-charcoal pixel-window-dot"></div>
                <div className="w-3 h-3 rounded-none bg-yellow-400 border-2 border-charcoal pixel-window-dot"></div>
                <div className="w-3 h-3 rounded-none bg-mint border-2 border-charcoal pixel-window-dot"></div>
              </div>
              <div className="flex items-center gap-2">
                <img src="/logo.jpg" alt="Logo" className="w-5 h-5 rounded-sm border border-charcoal" />
                <span className="font-pixel text-ivory text-sm tracking-wider">Study_Space.exe</span>
              </div>
              <div className="w-12"></div> {/* Spacer for centering */}
            </div>
            
            <div className="pixel-window-body p-0 overflow-hidden flex items-center justify-center">
              <img src="/desk_pixel.jpg" alt="Study Space Setup" className="w-full h-auto block" />
            </div>
          </div>
        </div>
      </section>
      
      {/* FEATURES SECTION */}
      <section id="features" className="relative z-10 bg-surface border-t-4 border-outline p-8 md:p-16 lg:p-24 flex flex-col items-center">
        <h2 className="font-pixel text-3xl md:text-5xl text-ivory mb-12 text-center drop-shadow-md">
          Tính năng chính
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto w-full">
          
          {/* Card 1 */}
          <div className="pixel-panel p-8 flex flex-col gap-4 animate-fade-up" style={{animationDelay: '0.1s'}}>
            <div className="text-4xl">⏱</div>
            <h3 className="font-pixel text-2xl text-charcoal">Smart Timer</h3>
            <p className="font-pixel text-charcoal/80 text-sm leading-relaxed">
              Tùy chỉnh Pomodoro hoặc sử dụng đồng hồ bấm giờ thông thường. Hiệu ứng âm thanh retro mỗi khi hoàn thành phiên học.
            </p>
          </div>
          
          {/* Card 2 */}
          <div className="pixel-panel p-8 flex flex-col gap-4 animate-fade-up" style={{animationDelay: '0.2s'}}>
            <div className="text-4xl">📝</div>
            <h3 className="font-pixel text-2xl text-charcoal">Quick Notes</h3>
            <p className="font-pixel text-charcoal/80 text-sm leading-relaxed">
              Ghi chú nhanh với hỗ trợ Markdown. Giao diện đơn giản, không gây phân tâm, lưu trữ cục bộ an toàn trên thiết bị của bạn.
            </p>
          </div>

          {/* Card 3 */}
          <div className="pixel-panel p-8 flex flex-col gap-4 animate-fade-up" style={{animationDelay: '0.3s'}}>
            <div className="text-4xl">🎧</div>
            <h3 className="font-pixel text-2xl text-charcoal">Lofi Music</h3>
            <p className="font-pixel text-charcoal/80 text-sm leading-relaxed">
              Trình phát nhạc Lofi tích hợp sẵn chạy ngầm liên tục, giúp bạn duy trì sự tập trung tối đa và thư giãn cùng không gian pixel.
            </p>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 mt-auto flex flex-col">
        <div className="pixel-divider w-full h-2"></div>
        <div className="p-8 text-center bg-charcoal">
          <p className="font-pixel text-ivory/60 text-sm tracking-wider">
            © 2026 Study Space — Được tạo với <span className="text-red-500 animate-pulse inline-block">♥</span>
          </p>
        </div>
      </footer>

      {/* CRT OVERLAY */}
      <div className="crt-overlay pointer-events-none fixed inset-0 z-50 mix-blend-overlay opacity-30"></div>
    </main>
  );
}
