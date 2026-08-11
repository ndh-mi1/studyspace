'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import PixelSnow from '../components/PixelSnow/PixelSnow';
import { createClient } from '../lib/supabase/client';
import AvatarPicker from '../components/UI/AvatarPicker';

export default function Home() {
  const [session, setSession] = useState(null);
  
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <main className="min-h-screen bg-charcoal text-ivory font-pixel relative flex flex-col selection:bg-mint selection:text-charcoal overflow-x-hidden">
      
      {/* Global Avatar Picker check */}
      <AvatarPicker />
      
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

      {/* HEADER */}
      <header className="absolute top-0 left-0 right-0 p-6 md:p-8 flex justify-end z-20 pointer-events-auto">
        {session ? (
          <div className="flex items-center gap-4 animate-fade-down">
            {session.user?.user_metadata?.avatar_url && (
              <Link href="/profile" className="hidden sm:block cursor-pointer hover:opacity-80 transition-opacity">
                <img src={session.user.user_metadata.avatar_url} alt="Avatar" className="w-10 h-10 pixelated object-cover border-2 border-mint rounded-sm" />
              </Link>
            )}
            <Link href="/setup" className="pixel-btn pixel-btn-mint text-xs py-2 px-4 shadow-pixel-lg">
              VÀO KHÔNG GIAN HỌC →
            </Link>
            <button onClick={handleLogout} className="pixel-btn-dark text-xs py-2 px-4 shadow-pixel-lg hover:text-red-400">
              ĐĂNG XUẤT
            </button>
          </div>
        ) : (
          <Link href="/login" className="pixel-btn pixel-btn-mint text-xs py-2 px-4 shadow-pixel-lg">
            ĐĂNG NHẬP →
          </Link>
        )}
      </header>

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
            <span className="text-cream opacity-80">Phát triển.</span>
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
        <div className="bg-charcoal px-8 py-12 md:py-16">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
            
            {/* Left: Thank You & Copyright */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4">
              <h4 className="font-pixel text-mint text-xl tracking-wider">CẢM ƠN BẠN ĐÃ SỬ DỤNG!</h4>
              <p className="font-pixel text-ivory/80 text-sm leading-relaxed max-w-md">
                Dự án này được xây dựng với mục tiêu tạo ra một không gian học tập tập trung, không xao nhãng và đậm chất retro. 
                Hy vọng Study Space sẽ giúp bạn đạt được hiệu suất cao nhất trong công việc và học tập.
              </p>
              <p className="font-pixel text-ivory/50 text-xs mt-4">
                © {new Date().getFullYear()} Nguyễn Đình Huy MI1 HUST. Tất cả các quyền được bảo lưu.
              </p>
            </div>

            {/* Right: Donate / QR Code */}
            <div className="flex flex-col items-center gap-3">
              <div className="text-ivory/90 font-pixel text-sm uppercase tracking-widest text-center">
                ỦNG HỘ TÁC GIẢ <span className="text-red-500 animate-pulse">♥</span>
              </div>
              <div className="w-32 h-32 bg-ivory p-2 pixel-panel border-4 border-mint relative overflow-hidden flex-shrink-0">
                <img 
                  src="/qr-bank.png" 
                  alt="Donate QR Code" 
                  className="w-full h-full object-contain relative z-10"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                />
                <div className="absolute inset-0 bg-ivory flex flex-col items-center justify-center text-charcoal text-[8px] text-center p-2 hidden font-pixel leading-tight z-0">
                  <span className="text-2xl mb-1">🏦</span>
                  [Chèn file qr-bank.png vào thư mục public]
                </div>
              </div>
              <div className="text-mint/80 text-[10px] font-pixel tracking-wider text-center max-w-[12rem]">
                Quét mã QR bằng ứng dụng Ngân hàng
              </div>
            </div>

          </div>
        </div>
      </footer>

      {/* CRT OVERLAY */}
      <div className="crt-overlay pointer-events-none fixed inset-0 z-50 mix-blend-overlay opacity-30"></div>
    </main>
  );
}
