/** UI SFX nhẹ — Web Audio, không phụ thuộc file mạng. */

let sharedCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AC()
  }
  return sharedCtx
}

function tone({ freq, duration, type = 'square', volume = 0.08, slideTo }) {
  try {
    const ctx = getCtx()
    if (!ctx) return
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    if (slideTo) {
      osc.frequency.linearRampToValueAtTime(slideTo, ctx.currentTime + duration)
    }
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration + 0.02)
  } catch (_) {
    /* ignore — không crash timer */
  }
}

export function playUiTick() {
  tone({ freq: 880, duration: 0.04, type: 'square', volume: 0.06 })
}

export function playUiRoundClear() {
  tone({ freq: 523, duration: 0.08, type: 'square', volume: 0.09, slideTo: 784 })
  setTimeout(() => {
    tone({ freq: 784, duration: 0.12, type: 'square', volume: 0.08, slideTo: 1046 })
  }, 90)
}

export function playUiPhaseEnd() {
  tone({ freq: 392, duration: 0.15, type: 'triangle', volume: 0.1, slideTo: 523 })
}
