'use client'

import { useState } from 'react'
import { useStore } from '../../store/useStore'

const TIPS = [
  {
    id: 'toolbar-h',
    title: 'TIP 01',
    body: 'Nhấn H để ẩn/hiện thanh công cụ khi đang tập trung.',
  },
  {
    id: 'no-skip',
    title: 'TIP 02',
    body: 'Hoàn thành Pomodoro để leo bảng xếp hạng — không có nút Skip.',
  },
]

export default function SpaceTips() {
  const hasSeenSpaceTips = useStore((s) => s.hasSeenSpaceTips)
  const setHasSeenSpaceTips = useStore((s) => s.setHasSeenSpaceTips)
  const [step, setStep] = useState(0)

  if (hasSeenSpaceTips) return null

  const tip = TIPS[step]
  const isLast = step >= TIPS.length - 1

  const dismiss = () => setHasSeenSpaceTips(true)

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 flex justify-center pointer-events-none sm:left-auto sm:right-6 sm:justify-end">
      <div className="pointer-events-auto pixel-panel-dark w-full max-w-sm p-4 animate-slide-up border-2 border-mint/40">
        <div className="flex items-start justify-between gap-3 mb-2">
          <span className="pixel-badge text-mint">{tip.title}</span>
          <button
            type="button"
            onClick={dismiss}
            className="text-ivory/40 hover:text-ivory text-xs font-pixel px-1"
            title="Đóng"
          >
            ✕
          </button>
        </div>
        <p className="font-pixel text-sm text-ivory leading-relaxed mb-4">{tip.body}</p>
        <div className="flex items-center justify-between gap-2">
          <span className="font-pixel text-[10px] text-ivory/40 tracking-widest">
            {step + 1}/{TIPS.length}
          </span>
          <div className="flex gap-2">
            {!isLast ? (
              <button type="button" onClick={() => setStep((s) => s + 1)} className="pixel-btn pixel-btn-mint pixel-btn-sm text-[10px]">
                TIẾP
              </button>
            ) : (
              <button type="button" onClick={dismiss} className="pixel-btn pixel-btn-mint pixel-btn-sm text-[10px]">
                ĐÃ HIỂU
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
