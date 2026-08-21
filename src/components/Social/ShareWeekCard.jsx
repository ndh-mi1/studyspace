'use client'

import { useMemo, useRef, useState } from 'react'
import { periodRange } from '../../lib/streaks'

function drawPixelCard(canvas, {
  username,
  minutes,
  streak,
  weekLabel,
}) {
  const ctx = canvas.getContext('2d')
  const w = 720
  const h = 420
  canvas.width = w
  canvas.height = h

  // background
  ctx.fillStyle = '#111111'
  ctx.fillRect(0, 0, w, h)

  // border
  ctx.strokeStyle = '#34D399'
  ctx.lineWidth = 8
  ctx.strokeRect(16, 16, w - 32, h - 32)

  ctx.strokeStyle = '#2a2a2a'
  ctx.lineWidth = 4
  ctx.strokeRect(28, 28, w - 56, h - 56)

  // title bar
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(40, 40, w - 80, 48)
  ctx.fillStyle = '#F3EFE7'
  ctx.font = '20px monospace'
  ctx.fillText('study_space.exe  —  WEEKLY REPORT', 56, 70)

  ctx.fillStyle = '#34D399'
  ctx.font = 'bold 42px monospace'
  ctx.fillText('STUDY SPACE', 56, 150)

  ctx.fillStyle = '#E6DFD1'
  ctx.font = '22px monospace'
  ctx.fillText(username || 'learner', 56, 190)

  ctx.fillStyle = '#888888'
  ctx.font = '16px monospace'
  ctx.fillText(weekLabel, 56, 220)

  ctx.fillStyle = '#34D399'
  ctx.font = 'bold 64px monospace'
  const minsLabel = minutes < 60 ? `${minutes} PHÚT` : `${Math.floor(minutes / 60)}h ${minutes % 60}p`
  ctx.fillText(minsLabel, 56, 300)

  ctx.fillStyle = '#FBBF24'
  ctx.font = '20px monospace'
  ctx.fillText(`STREAK: ${streak || 0} NGÀY`, 56, 340)

  ctx.fillStyle = '#555555'
  ctx.font = '14px monospace'
  ctx.fillText('retro-studyspace.vercel.app', 56, 380)
}

export default function ShareWeekCard({
  username,
  avatarUrl,
  streak = 0,
  focusLogs = [],
}) {
  const canvasRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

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

  const render = () => {
    const canvas = canvasRef.current
    if (!canvas) return null
    drawPixelCard(canvas, {
      username,
      minutes: weekMinutes,
      streak,
      weekLabel,
    })
    return canvas
  }

  const handleDownload = async () => {
    setBusy(true)
    setMsg('')
    try {
      const canvas = render()
      if (!canvas) return
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'))
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `studyspace-week-${Date.now()}.png`
      a.click()
      URL.revokeObjectURL(url)
      setMsg('ĐÃ TẢI ẢNH!')
    } catch (e) {
      setMsg('LỖI TẠO ẢNH')
    }
    setBusy(false)
  }

  const handleShare = async () => {
    setBusy(true)
    setMsg('')
    try {
      const canvas = render()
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
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <h3 className="text-lg text-mint tracking-wider mb-2">CHIA SẺ TUẦN NÀY</h3>
      <p className="text-[10px] text-gray-400 font-pixel mb-4 leading-relaxed">
        Card pixel: {weekMinutes} phút · streak {streak} · không lộ email.
      </p>

      <div className="flex items-center gap-3 mb-4 border-2 border-outline p-3 bg-black/30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl || '/avatars/hust_boy.png'}
          alt=""
          className="w-12 h-12 object-cover border-2 border-mint pixelated"
        />
        <div>
          <p className="font-pixel text-sm text-mint">{username}</p>
          <p className="font-pixel text-[10px] text-ivory/60">
            {weekMinutes} phút tuần này
          </p>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={handleShare}
          className="pixel-btn pixel-btn-mint pixel-btn-sm text-[10px] disabled:opacity-50"
        >
          CHIA SẺ
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={handleDownload}
          className="pixel-btn pixel-btn-dark pixel-btn-sm text-[10px] disabled:opacity-50"
        >
          TẢI PNG
        </button>
      </div>
      {msg && (
        <p className="mt-3 font-pixel text-[10px] text-mint tracking-wider">{msg}</p>
      )}
    </div>
  )
}
