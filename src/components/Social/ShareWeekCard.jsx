'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { periodRange } from '../../lib/streaks'

function formatMinutes(minutes) {
  if (minutes < 60) return { big: `${minutes}`, unit: 'PHÚT' }
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return { big: m ? `${h}h ${m}p` : `${h}h`, unit: 'TẬP TRUNG' }
}

function drawPixelCard(canvas, {
  username,
  minutes,
  streak,
  weekLabel,
  avatarUrl,
}) {
  const ctx = canvas.getContext('2d')
  const w = 800
  const h = 480
  canvas.width = w
  canvas.height = h

  // charcoal base
  ctx.fillStyle = '#0d0d0d'
  ctx.fillRect(0, 0, w, h)

  // mint outer frame
  ctx.strokeStyle = '#34D399'
  ctx.lineWidth = 6
  ctx.strokeRect(18, 18, w - 36, h - 36)

  // cream inner frame
  ctx.strokeStyle = '#D4CFC4'
  ctx.lineWidth = 2
  ctx.strokeRect(32, 32, w - 64, h - 64)

  // title bar
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(44, 44, w - 88, 44)
  ctx.fillStyle = '#34D399'
  ctx.fillRect(44, 44, 12, 44)
  ctx.fillStyle = '#F3EFE7'
  ctx.font = '18px monospace'
  ctx.fillText('study_space.exe  ·  WEEKLY CARD', 68, 72)

  // soft mint glow panel
  ctx.fillStyle = '#111f18'
  ctx.fillRect(44, 104, w - 88, 300)

  // left accent stripe
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#34D399' : '#059669'
    ctx.fillRect(44, 104 + i * 12, 8, 12)
  }

  // brand
  ctx.fillStyle = '#34D399'
  ctx.font = 'bold 36px monospace'
  ctx.fillText('STUDY SPACE', 72, 156)

  ctx.fillStyle = '#888888'
  ctx.font = '14px monospace'
  ctx.fillText(weekLabel, 72, 182)

  // username
  ctx.fillStyle = '#E6DFD1'
  ctx.font = '22px monospace'
  ctx.fillText(`@${(username || 'learner').slice(0, 22)}`, 72, 220)

  const { big, unit } = formatMinutes(minutes)
  ctx.fillStyle = '#34D399'
  ctx.font = 'bold 72px monospace'
  ctx.fillText(big, 72, 310)

  ctx.fillStyle = '#F3EFE7'
  ctx.font = '20px monospace'
  ctx.fillText(unit, 72, 340)

  // streak chip
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(72, 360, 200, 28)
  ctx.strokeStyle = '#FBBF24'
  ctx.lineWidth = 2
  ctx.strokeRect(72, 360, 200, 28)
  ctx.fillStyle = '#FBBF24'
  ctx.font = '16px monospace'
  ctx.fillText(`STREAK  ${streak || 0} NGÀY`, 84, 380)

  // right side avatar frame
  const ax = 560
  const ay = 140
  const as = 160
  ctx.fillStyle = '#0a0a0a'
  ctx.fillRect(ax - 8, ay - 8, as + 16, as + 16)
  ctx.strokeStyle = '#34D399'
  ctx.lineWidth = 4
  ctx.strokeRect(ax - 8, ay - 8, as + 16, as + 16)

  if (avatarUrl && avatarUrl.__img) {
    try {
      ctx.drawImage(avatarUrl.__img, ax, ay, as, as)
    } catch {
      ctx.fillStyle = '#222'
      ctx.fillRect(ax, ay, as, as)
    }
  } else {
    ctx.fillStyle = '#222'
    ctx.fillRect(ax, ay, as, as)
    ctx.fillStyle = '#34D399'
    ctx.font = '48px monospace'
    ctx.fillText('SS', ax + 48, ay + 96)
  }

  // footer
  ctx.fillStyle = '#555555'
  ctx.font = '13px monospace'
  ctx.fillText('retro-studyspace.vercel.app', 72, 430)
  ctx.fillStyle = '#34D399'
  ctx.fillText('◆ FOCUS · PIXEL · FRIENDS', 480, 430)
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export default function ShareWeekCard({
  username,
  avatarUrl,
  streak = 0,
  focusLogs = [],
}) {
  const canvasRef = useRef(null)
  const previewRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')

  const weekMinutes = useMemo(() => {
    const { start, end } = periodRange('week')
    return (focusLogs || []).reduce((sum, log) => {
      const t = new Date(log.completed_at).getTime()
      if (t >= start.getTime() && t < end.getTime()) {
        return sum + (Number(log.duration_minutes) || 0)
      }
      return sum
    }, 0)
  }, [focusLogs])

  const weekLabel = useMemo(() => {
    const { start, end } = periodRange('week')
    const fmt = (d) => d.toLocaleDateString('vi-VN')
    return `${fmt(start)} → ${fmt(end)}`
  }, [])

  const { big, unit } = formatMinutes(weekMinutes)

  const paint = async () => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const img = await loadImage(avatarUrl || '/avatars/hust_boy.png')
    drawPixelCard(canvas, {
      username,
      minutes: weekMinutes,
      streak,
      weekLabel,
      avatarUrl: img ? { __img: img } : null,
    })
    return canvas
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const canvas = await paint()
      if (!canvas || cancelled) return
      setPreviewUrl(canvas.toDataURL('image/png'))
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, avatarUrl, streak, weekMinutes, weekLabel])

  const handleDownload = async () => {
    setBusy(true)
    setMsg('')
    try {
      const canvas = await paint()
      if (!canvas) return
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'))
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `studyspace-week-${Date.now()}.png`
      a.click()
      URL.revokeObjectURL(url)
      setMsg('ĐÃ TẢI ẢNH!')
    } catch {
      setMsg('LỖI TẠO ẢNH')
    }
    setBusy(false)
  }

  const handleShare = async () => {
    setBusy(true)
    setMsg('')
    try {
      const canvas = await paint()
      if (!canvas) return
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'))
      const file = new File([blob], 'studyspace-week.png', { type: 'image/png' })
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'Study Space — Tuần này',
          text: `${username} học ${weekMinutes} phút tuần này trên Study Space`,
          files: [file],
        })
        setMsg('ĐÃ CHIA SẺ!')
      } else {
        await handleDownload()
      }
    } catch (e) {
      if (e?.name !== 'AbortError') setMsg('KHÔNG CHIA SẺ ĐƯỢC — ĐÃ THỬ TẢI ẢNH')
    }
    setBusy(false)
  }

  return (
    <div className="pixel-panel p-0 overflow-hidden bg-black/50 backdrop-blur-md border-2 border-mint/40">
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-black/60 border-b-2 border-outline">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-mint" />
          <h3 className="text-sm text-mint tracking-widest font-pixel">CHIA SẺ TUẦN NÀY</h3>
        </div>
        <span className="font-pixel text-[9px] text-ivory/40 tracking-wider">
          PIXEL CARD
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Live preview */}
        <div
          ref={previewRef}
          className="relative border-2 border-mint/50 bg-[#0d0d0d] overflow-hidden shadow-[0_0_24px_rgba(52,211,153,0.15)]"
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Xem trước card tuần"
              className="w-full h-auto block pixelated"
            />
          ) : (
            <div className="aspect-[5/3] flex flex-col justify-between p-4 sm:p-5">
              <div>
                <p className="font-pixel text-mint text-xl tracking-wider">STUDY SPACE</p>
                <p className="font-pixel text-[10px] text-ivory/40 mt-1">{weekLabel}</p>
                <p className="font-pixel text-sm text-parchment mt-3">@{username}</p>
              </div>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="font-pixel text-4xl sm:text-5xl text-mint leading-none">{big}</p>
                  <p className="font-pixel text-[10px] text-ivory/70 mt-1">{unit}</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarUrl || '/avatars/hust_boy.png'}
                  alt=""
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover border-2 border-mint pixelated"
                />
              </div>
            </div>
          )}
          <div className="absolute top-2 right-2 pixel-badge !bg-mint !text-charcoal !border-charcoal text-[8px]">
            STREAK {streak || 0}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="border-2 border-outline bg-black/40 px-2 py-2 text-center">
            <p className="font-pixel text-[8px] text-ivory/40 tracking-wider">PHÚT TUẦN</p>
            <p className="font-pixel text-lg text-mint">{weekMinutes}</p>
          </div>
          <div className="border-2 border-outline bg-black/40 px-2 py-2 text-center">
            <p className="font-pixel text-[8px] text-ivory/40 tracking-wider">STREAK</p>
            <p className="font-pixel text-lg text-pixel-yellow">{streak || 0}</p>
          </div>
          <div className="border-2 border-outline bg-black/40 px-2 py-2 text-center">
            <p className="font-pixel text-[8px] text-ivory/40 tracking-wider">BRAND</p>
            <p className="font-pixel text-[10px] text-ivory/80 mt-1">SS</p>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleShare}
            className="pixel-btn pixel-btn-mint pixel-btn-sm text-[10px] min-h-[44px] px-4 disabled:opacity-50"
          >
            CHIA SẺ
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleDownload}
            className="pixel-btn pixel-btn-dark pixel-btn-sm text-[10px] min-h-[44px] px-4 disabled:opacity-50"
          >
            TẢI PNG
          </button>
        </div>
        {msg && (
          <p className="font-pixel text-[10px] text-mint tracking-wider">{msg}</p>
        )}
        <p className="font-pixel text-[9px] text-ivory/35 leading-relaxed">
          Card chỉ gồm username + phút + streak — không lộ email.
        </p>
      </div>
    </div>
  )
}
