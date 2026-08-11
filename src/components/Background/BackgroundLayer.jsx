'use client'

import { useState, useEffect, useRef } from 'react'
import { backgrounds as defaultBackgrounds } from '../../data/backgrounds'
import { useStore } from '../../store/useStore'

/**
 * SeamlessVideo — hides the loop point via crossfade.
 *
 * Two <video> elements share the same src (A and B).
 * While A plays, B sits paused at currentTime=0, fully preloaded.
 * When A has FADE_DURATION seconds left, we:
 *   1. Start playing B (from 0)
 *   2. CSS transition fades B opacity 0→1 and A opacity 1→0
 *   3. After transition, pause A and reset it to 0 for the next cycle
 *
 * Result: viewer never sees the hard cut from frame-last → frame-0.
 *
 * All state is in useRef — zero React re-renders during playback.
 * CSS handles the opacity animation — zero JS interpolation jank.
 */
const FADE_DURATION = 1.0 // 1 second crossfade
const SKIP_END = 0.5      // Hide the last 0.5s of the video (avoids black frames at the end)

const SeamlessVideo = ({ src, muted, volume = 100, baseStyle }) => {
  const refA = useRef(null)
  const refB = useRef(null)
  const s = useRef({ active: 0, swapping: false })

  useEffect(() => {
    const vol = Math.max(0, Math.min(1, volume / 100))
    if (refA.current) refA.current.volume = vol
    if (refB.current) refB.current.volume = vol
  }, [volume, muted])

  useEffect(() => {
    const a = refA.current
    const b = refB.current
    if (!a || !b) return

    const getActive  = () => s.current.active === 0 ? a : b
    const getStandby = () => s.current.active === 0 ? b : a

    s.current.active   = 0
    s.current.swapping = false

    const vol = Math.max(0, Math.min(1, volume / 100))
    a.volume = vol
    b.volume = vol

    // Setup: A is visible, B is hidden
    a.style.transition = 'none'
    b.style.transition = 'none'
    a.style.opacity    = '1'
    a.style.zIndex     = '1'
    b.style.opacity    = '0'
    b.style.zIndex     = '2'
    
    a.currentTime      = 0
    b.currentTime      = 0
    b.pause()
    a.play().catch(() => {})

    const swap = () => {
      if (s.current.swapping) return
      s.current.swapping = true

      const outgoing = getActive()
      const incoming = getStandby()

      // Flip active pointer immediately so timeupdate watches the new video
      s.current.active = s.current.active === 0 ? 1 : 0

      incoming.currentTime = 0
      incoming.style.zIndex = '2'
      outgoing.style.zIndex = '1'

      const doFade = () => {
        incoming.style.transition = `opacity ${FADE_DURATION}s ease-in-out`
        incoming.style.opacity = '1'
        outgoing.style.transition = 'none'
        outgoing.style.opacity = '1'

        setTimeout(() => {
          outgoing.pause()
          outgoing.currentTime = 0
          outgoing.style.transition = 'none'
          outgoing.style.opacity = '0' 
          s.current.swapping = false
        }, FADE_DURATION * 1000 + 50)
      }

      const playPromise = incoming.play()
      if (playPromise !== undefined) {
        playPromise.then(() => doFade()).catch(() => {
          // If play fails, still attempt to recover
          doFade()
          s.current.swapping = false
        })
      } else {
        doFade()
      }
    }

    const onTimeUpdate = (e) => {
      if (s.current.swapping) return
      if (e.target !== getActive()) return
      
      const v = e.target
      if (!v.duration || v.duration === Infinity) return
      
      const remaining = v.duration - v.currentTime
      // Trigger swap early enough so the outgoing video is hidden BEFORE it reaches the end
      if (remaining > 0 && remaining <= (FADE_DURATION + SKIP_END)) {
        swap()
      }
    }

    const onEnded = (e) => {
      if (e.target !== getActive()) return
      if (!s.current.swapping) {
        const standby = getStandby()
        standby.currentTime = 0
        standby.play().catch(() => {})
        standby.style.transition = 'none'
        standby.style.opacity = '1'
        standby.style.zIndex = '2'
        
        e.target.style.transition = 'none'
        e.target.style.opacity = '0'
        e.target.style.zIndex = '1'
        
        s.current.active = s.current.active === 0 ? 1 : 0
        s.current.swapping = false
      }
    }

    a.addEventListener('timeupdate', onTimeUpdate)
    b.addEventListener('timeupdate', onTimeUpdate)
    a.addEventListener('ended', onEnded)
    b.addEventListener('ended', onEnded)

    return () => {
      a.removeEventListener('timeupdate', onTimeUpdate)
      b.removeEventListener('timeupdate', onTimeUpdate)
      a.removeEventListener('ended', onEnded)
      b.removeEventListener('ended', onEnded)
      a.pause()
      b.pause()
    }
  }, [src]) // eslint-disable-line react-hooks/exhaustive-deps

  const baseVStyle = {
    position: 'absolute',
    top: 0, left: 0,
    width: '100%', height: '100%',
    objectFit: 'contain',
    pointerEvents: 'none',
  }

  return (
    <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...baseStyle }}>
      <video
        ref={refA}
        src={src}
        muted={muted}
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload noplaybackrate"
        style={{ ...baseVStyle, opacity: 1 }}
      />
      <video
        ref={refB}
        src={src}
        muted={muted}
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload noplaybackrate"
        style={{ ...baseVStyle, opacity: 0 }}
      />
    </div>
  )
}

// ── BackgroundLayer ───────────────────────────────────────────────────────────

export default function BackgroundLayer({ activeBackgroundId, playSound = false, volume = 100 }) {
  const customBackgrounds = useStore(state => state.customBackgrounds) || []
  const allBackgrounds = [...defaultBackgrounds, ...customBackgrounds]
  
  const [currentBg, setCurrentBg] = useState(allBackgrounds[0])
  const [prevBg, setPrevBg] = useState(null)

  useEffect(() => {
    const newBg = allBackgrounds.find(b => b.id === activeBackgroundId) || allBackgrounds[0]
    if (newBg.id !== currentBg.id) {
      setPrevBg(currentBg)
      setCurrentBg(newBg)
      const t = setTimeout(() => setPrevBg(null), 1200)
      return () => clearTimeout(t)
    }
  }, [activeBackgroundId, currentBg])

  const renderBg = (bg, fadingOut) => {
    if (!bg) return null

    const wrapStyle = {
      position: 'absolute', inset: 0,
      opacity: fadingOut ? 0 : 1,
      zIndex: fadingOut ? 0 : 1,
      transition: 'opacity 1.2s ease-in-out',
    }

    if (bg.type === 'solid') {
      return (
        <div
          key={`solid-${bg.id}-${fadingOut}`}
          style={{ ...wrapStyle, backgroundColor: bg.url }}
        />
      )
    }

    if (bg.type === 'video') {
      return (
        <SeamlessVideo
          key={`video-${bg.id}`}
          src={bg.url}
          muted={!playSound || fadingOut}
          volume={fadingOut ? 0 : volume}
          baseStyle={wrapStyle}
        />
      )
    }

    // image fallback
    return (
      <img
        key={`img-${bg.id}-${fadingOut}`}
        src={bg.url}
        alt={bg.name}
        style={{ ...wrapStyle, width: '100%', height: '100%', objectFit: 'contain' }}
      />
    )
  }

  return (
    <div className="fixed inset-0 z-[-1] bg-black overflow-hidden pointer-events-none flex items-center justify-center">
      {prevBg && renderBg(prevBg, true)}
      {renderBg(currentBg, false)}
      {/* subtle vignette overlay */}
      <div className="absolute inset-0 z-[2] bg-black/30" />
    </div>
  )
}
