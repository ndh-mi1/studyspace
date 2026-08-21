'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import PixelSnow from '../components/PixelSnow/PixelSnow'
import { createClient } from '../lib/supabase/client'
import AvatarPicker from '../components/UI/AvatarPicker'

const FEATURES = [
  {
    id: 'timer',
    kicker: '01 · TIMER',
    title: 'Pomodoro & Deep Work',
    body: 'Chu kỳ tập trung rõ ràng. Hoàn thành phiên mới ghi điểm — không có Skip.',
    glyph: '⏱',
    align: 'left',
  },
  {
    id: 'space',
    kicker: '02 · KHÔNG GIAN',
    title: 'Phòng học pixel sống động',
    body: 'Nền video lo-fi, tuyết pixel, nhạc nền — một góc riêng để ngồi vào và bắt đầu.',
    glyph: '▣',
    align: 'right',
  },
  {
    id: 'social',
    kicker: '03 · BẠN BÈ',
    title: 'Leo bảng & học cùng nhau',
    body: 'Kết bạn bằng mã, xem ai đang focus, chia sẻ card tuần pixel của bạn.',
    glyph: '◎',
    align: 'left',
  },
]

export default function Home() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const primaryHref = session ? '/setup' : '/login'
  const primaryLabel = session ? 'VÀO KHÔNG GIAN HỌC →' : 'BẮT ĐẦU →'

  return (
    <main className="min-h-[100dvh] bg-charcoal text-ivory font-pixel relative flex flex-col selection:bg-mint selection:text-charcoal overflow-x-hidden">
      <AvatarPicker />

      {/* Ambient snow */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
        <PixelSnow
          color="#ffffff"
          flakeSize={0.006}
          minFlakeSize={1.0}
          pixelResolution={250}
          speed={0.45}
          density={0.12}
          direction={135}
          brightness={1}
          variant="square"
        />
      </div>

      {/* Soft mint wash */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 70% 20%, rgba(52,211,153,0.12), transparent 55%), radial-gradient(ellipse 60% 40% at 10% 80%, rgba(52,211,153,0.06), transparent 50%)',
        }}
      />

      {/* HEADER */}
      <header className="absolute top-0 left-0 right-0 z-20 pt-safe">
        <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4 max-w-6xl mx-auto">
          <Link href="/" className="flex items-center gap-2 group no-underline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt=""
              className="w-9 h-9 object-cover border-2 border-mint pixelated group-hover:border-mint-dark transition-colors"
            />
            <span className="font-pixel text-sm sm:text-base text-mint tracking-[0.2em]">
              STUDY SPACE
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {session ? (
              <>
                {session.user?.user_metadata?.avatar_url && (
                  <Link href="/profile" className="hidden sm:block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={session.user.user_metadata.avatar_url}
                      alt="Avatar"
                      className="w-10 h-10 pixelated object-cover border-2 border-mint"
                    />
                  </Link>
                )}
                <Link
                  href="/setup"
                  className="pixel-btn pixel-btn-mint text-[10px] sm:text-xs py-2 px-3 sm:px-4 min-h-[44px]"
                >
                  VÀO SPACE →
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="pixel-btn-dark text-[10px] sm:text-xs py-2 px-3 min-h-[44px] hover:text-red-400"
                >
                  ĐĂNG XUẤT
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="pixel-btn pixel-btn-mint text-[10px] sm:text-xs py-2 px-4 min-h-[44px]"
              >
                ĐĂNG NHẬP →
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* HERO — one composition: brand + line + CTA + dominant visual */}
      <section className="relative z-10 min-h-[100dvh] flex flex-col justify-end lg:justify-center pt-24 pb-16 px-4 sm:px-8">
        {/* Full-bleed desk atmosphere (mobile + desktop) */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/desk_pixel.jpg"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-35 lg:opacity-45 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-charcoal/70" />
        </div>

        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-14 items-end lg:items-center">
          <div className="flex flex-col gap-5 animate-fade-up max-w-xl">
            <p className="font-pixel text-[10px] sm:text-xs text-mint/80 tracking-[0.35em]">
              RETRO FOCUS OS · v1.0
            </p>

            <h1 className="font-pixel text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-mint tracking-wide leading-[0.95] text-balance drop-shadow-[0_0_28px_rgba(52,211,153,0.25)]">
              STUDY
              <br />
              SPACE
            </h1>

            <p className="font-pixel text-base sm:text-xl text-ivory/75 leading-relaxed max-w-md text-pretty">
              Một góc pixel để ngồi vào, bấm giờ, và thật sự tập trung.
            </p>

            <div className="flex flex-wrap gap-3 mt-2">
              <Link
                href={primaryHref}
                className="pixel-btn pixel-btn-mint text-sm px-6 py-3 min-h-[48px]"
              >
                {primaryLabel}
              </Link>
              <a
                href="#features"
                className="pixel-btn pixel-btn-dark text-sm px-5 py-3 min-h-[48px]"
              >
                XEM TÍNH NĂNG ↓
              </a>
            </div>

            <div className="flex flex-wrap gap-2 mt-1">
              <span className="pixel-badge">POMODORO</span>
              <span className="pixel-badge">LO-FI</span>
              <span className="pixel-badge">FRIENDS</span>
            </div>
          </div>

          {/* Floating window — secondary plane, not a marketing card grid */}
          <div className="hidden lg:block animate-fade-in relative">
            <div className="absolute -inset-3 border-2 border-mint/20 pointer-events-none" />
            <div className="pixel-window shadow-[6px_6px_0_#059669] rotate-[-1.5deg] hover:rotate-0 transition-transform duration-500">
              <div className="pixel-window-titlebar flex justify-between items-center px-3 py-2">
                <div className="flex gap-1.5">
                  <div className="pixel-window-dot bg-pixel-red" />
                  <div className="pixel-window-dot bg-pixel-yellow" />
                  <div className="pixel-window-dot bg-mint" />
                </div>
                <span className="font-pixel text-ivory/80 text-xs tracking-wider">
                  study_space.exe
                </span>
                <span className="font-pixel text-[9px] text-mint/60">FOCUS</span>
              </div>
              <div className="pixel-window-body p-0 overflow-hidden relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/desk_pixel.jpg"
                  alt="Góc học Study Space"
                  className="w-full h-auto block"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="pixel-badge !bg-charcoal/90 !border-mint !text-mint">
                    25:00 · WORK
                  </span>
                  <span className="font-pixel text-[9px] text-ivory/80 bg-charcoal/80 px-2 py-1 border border-outline">
                    ♪ LOFI
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-4 font-pixel text-[10px] text-ivory/40 tracking-widest text-right">
              PREVIEW · PIXEL ROOM
            </p>
          </div>
        </div>
      </section>

      {/* FEATURES — zig-zag, not 3 equal cards */}
      <section
        id="features"
        className="relative z-10 border-t-4 border-outline bg-[#141414]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <div className="mb-14 sm:mb-20 max-w-lg">
            <p className="font-pixel text-[10px] text-mint tracking-[0.3em] mb-3">
              TÍNH NĂNG
            </p>
            <h2 className="font-pixel text-3xl sm:text-5xl text-ivory leading-tight text-balance">
              Mọi thứ cần để ngồi vào và học
            </h2>
          </div>

          <div className="flex flex-col gap-16 sm:gap-24">
            {FEATURES.map((f, i) => (
              <article
                key={f.id}
                className={`grid md:grid-cols-12 gap-6 md:gap-10 items-center ${
                  f.align === 'right' ? '' : ''
                }`}
              >
                <div
                  className={`md:col-span-5 ${
                    f.align === 'right' ? 'md:col-start-8 md:order-2' : 'md:col-start-1'
                  }`}
                >
                  <div className="pixel-panel-dark p-6 sm:p-8 border-mint/30 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-mint" />
                    <p className="font-pixel text-[10px] text-mint/70 tracking-widest mb-3 pl-2">
                      {f.kicker}
                    </p>
                    <div className="flex items-start gap-4 pl-2">
                      <span
                        className="w-12 h-12 shrink-0 flex items-center justify-center border-2 border-mint bg-mint/10 text-2xl text-mint"
                        aria-hidden
                      >
                        {f.glyph}
                      </span>
                      <div>
                        <h3 className="font-pixel text-2xl sm:text-3xl text-ivory mb-2 leading-tight">
                          {f.title}
                        </h3>
                        <p className="font-pixel text-sm text-ivory/55 leading-relaxed">
                          {f.body}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className={`md:col-span-6 hidden md:flex ${
                    f.align === 'right'
                      ? 'md:col-start-1 md:row-start-1 md:justify-end'
                      : 'md:col-start-7 md:justify-start'
                  } items-center`}
                >
                  <div className="font-pixel text-[10px] sm:text-xs text-ivory/25 tracking-[0.4em] select-none">
                    {String(i + 1).padStart(2, '0')} / 03
                    <div className="mt-3 h-px w-32 bg-gradient-to-r from-mint/40 to-transparent" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative z-10 border-t-2 border-outline">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-20 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-md">
            <p className="font-pixel text-[10px] text-mint tracking-[0.3em] mb-3">
              SẴN SÀNG
            </p>
            <h2 className="font-pixel text-3xl sm:text-4xl text-ivory leading-tight text-balance">
              Mở room. Bấm bắt đầu. Giữ nhịp.
            </h2>
          </div>
          <Link
            href={primaryHref}
            className="pixel-btn pixel-btn-mint text-sm px-8 py-4 min-h-[52px] self-start md:self-auto"
          >
            {session ? 'TIẾP TỤC HỌC →' : 'TẠO KHÔNG GIAN →'}
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 mt-auto border-t-4 border-outline pb-safe">
        <div className="pixel-divider w-full h-2 opacity-40" />
        <div className="bg-charcoal px-4 sm:px-8 py-12 md:py-16">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-start justify-between gap-12">
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-3 max-w-md">
              <div className="flex items-center gap-2 mb-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.jpg"
                  alt=""
                  className="w-8 h-8 object-cover border-2 border-mint/60 pixelated"
                />
                <span className="font-pixel text-mint tracking-[0.2em] text-sm">
                  STUDY SPACE
                </span>
              </div>
              <p className="font-pixel text-ivory/60 text-sm leading-relaxed">
                Không gian học tập tập trung, không xao nhãng, đậm chất retro pixel.
              </p>
              <p className="font-pixel text-ivory/35 text-[10px] mt-2 tracking-wide">
                © {new Date().getFullYear()} Nguyễn Đình Huy · MI1 HUST
              </p>
            </div>

            <div className="flex flex-col items-center gap-3">
              <p className="text-ivory/70 font-pixel text-[10px] uppercase tracking-widest text-center">
                ỦNG HỘ TÁC GIẢ <span className="text-pixel-red">♥</span>
              </p>
              <div className="w-36 h-36 bg-ivory p-2 border-4 border-mint relative overflow-hidden shrink-0 shadow-[4px_4px_0_#059669]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/qr-bank.png"
                  alt="Donate QR Code"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.nextElementSibling.style.display = 'flex'
                  }}
                />
                <div className="absolute inset-0 bg-ivory flex flex-col items-center justify-center text-charcoal text-[8px] text-center p-2 hidden font-pixel leading-tight">
                  [qr-bank.png]
                </div>
              </div>
              <p className="text-mint/70 text-[9px] font-pixel tracking-wider text-center max-w-[12rem]">
                Quét QR bằng app ngân hàng
              </p>
            </div>
          </div>
        </div>
      </footer>

      <div className="crt-overlay pointer-events-none fixed inset-0 z-50 mix-blend-overlay opacity-25" />
    </main>
  )
}
