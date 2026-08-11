'use client'

import { useEffect, useState, useRef } from 'react'
import NoteEditor from './NoteEditor'
import ChecklistEditor from './ChecklistEditor'

export default function NotePanel({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('text') // 'text' | 'checklist'
  const [panelWidth, setPanelWidth] = useState(384)
  const [isResizing, setIsResizing] = useState(false)
  const isResizingRef = useRef(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'n' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        if (isOpen) onClose()
      }
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isResizingRef.current) return
      // Calculate new width based on pointer position from right edge
      const newWidth = window.innerWidth - e.clientX
      setPanelWidth(Math.max(300, Math.min(newWidth, 800)))
    }
    const handlePointerUp = () => {
      if (isResizingRef.current) {
        isResizingRef.current = false
        setIsResizing(false)
        document.body.style.cursor = 'default'
      }
    }
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  const handleResizeStart = (e) => {
    isResizingRef.current = true
    setIsResizing(true)
    document.body.style.cursor = 'ew-resize'
    e.preventDefault()
  }

  return (
    <div
      style={{ width: `${panelWidth}px` }}
      className={`fixed right-0 top-4 bottom-20 z-40 transition-transform duration-300 ease-in-out max-w-full ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="h-full pr-4 pl-3 flex relative">
        {/* Resize Handle */}
        <div
          onPointerDown={handleResizeStart}
          className={`absolute left-0 top-1/2 -translate-y-1/2 w-4 h-24 cursor-ew-resize flex items-center justify-center group z-50`}
          title="Kéo để thay đổi kích thước"
        >
          <div className={`w-1 h-full rounded-full transition-colors ${isResizing ? 'bg-mint' : 'bg-outline/30 group-hover:bg-mint/50'}`} />
        </div>

        <div className={`pixel-window w-full h-full shadow-pixel-lg flex flex-col ${isResizing ? 'select-none pointer-events-none' : ''}`}>
          {/* Title bar */}
          <div className="pixel-window-titlebar flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px]">
                {activeTab === 'text' ? '📝 quick_notes.txt' : '✅ checklist.txt'}
              </span>
            </div>
            <div className="flex gap-1.5 cursor-pointer" onClick={onClose}>
              <div className="pixel-window-dot bg-red-500 border-red-700" />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b-2 border-outline bg-surface">
            <button
              onClick={() => setActiveTab('text')}
              className={`flex-1 font-pixel text-[10px] uppercase py-2 tracking-wider transition-colors ${
                activeTab === 'text'
                  ? 'bg-cream text-outline border-b-2 border-mint'
                  : 'text-ivory/50 hover:text-ivory/80'
              }`}
            >
              📝 Ghi chú
            </button>
            <button
              onClick={() => setActiveTab('checklist')}
              className={`flex-1 font-pixel text-[10px] uppercase py-2 tracking-wider transition-colors ${
                activeTab === 'checklist'
                  ? 'bg-cream text-outline border-b-2 border-mint'
                  : 'text-ivory/50 hover:text-ivory/80'
              }`}
            >
              ✅ Checklist
            </button>
          </div>

          {/* Content */}
          <div className="pixel-window-body bg-cream flex-1 overflow-hidden p-0 relative">
            {activeTab === 'text' ? <NoteEditor /> : <ChecklistEditor />}
          </div>
        </div>
      </div>
    </div>
  )
}
