'use client'

import { useMemo } from 'react'

function dayKey(d) {
  return d.toISOString().slice(0, 10)
}

function buildLast7Days(focusLogs) {
  const byDay = {}
  ;(focusLogs || []).forEach((log) => {
    if (!log.completed_at) return
    const key = dayKey(new Date(log.completed_at))
    byDay[key] = (byDay[key] || 0) + (Number(log.duration_minutes) || 0)
  })

  const days = []
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = dayKey(d)
    days.push({
      key,
      label: d.toLocaleDateString('vi-VN', { weekday: 'short' }),
      dateLabel: d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
      minutes: byDay[key] || 0,
    })
  }
  return days
}

function intensityClass(minutes, max) {
  if (minutes <= 0) return 'bg-black/40 border-outline/40'
  if (!max || minutes <= max * 0.25) return 'bg-mint/20 border-mint/40'
  if (minutes <= max * 0.5) return 'bg-mint/40 border-mint/50'
  if (minutes <= max * 0.75) return 'bg-mint/70 border-mint/70'
  return 'bg-mint border-mint'
}

export default function FocusHeatmap({ focusLogs = [] }) {
  const days = useMemo(() => buildLast7Days(focusLogs), [focusLogs])
  const max = Math.max(...days.map((d) => d.minutes), 0)
  const hasAny = days.some((d) => d.minutes > 0)

  return (
    <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
      <h3 className="text-lg text-mint tracking-wider mb-4">LỊCH TẬP TRUNG 7 NGÀY</h3>
      {!hasAny ? (
        <div className="border-2 border-dashed border-outline/50 p-6 text-center text-gray-500 text-xs font-pixel">
          CHƯA CÓ PHIÊN NÀO. HOÀN THÀNH POMODORO ĐỂ SÁNG Ô!
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => (
            <div key={d.key} className="flex flex-col items-center gap-1" title={`${d.dateLabel}: ${d.minutes} phút`}>
              <div
                className={`w-full aspect-square border-2 ${intensityClass(d.minutes, max)} transition-colors`}
              />
              <span className="font-pixel text-[8px] text-gray-400 uppercase truncate w-full text-center">
                {d.label}
              </span>
              <span className="font-pixel text-[8px] text-mint/80">
                {d.minutes > 0 ? `${d.minutes}p` : '—'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
