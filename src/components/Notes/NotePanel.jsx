'use client'

import { useEffect, useState } from 'react'
import NoteEditor from './NoteEditor'
import ChecklistEditor from './ChecklistEditor'

export default function NotePanel({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('text') // 'text' | 'checklist'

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

  return (
    <div
      className={`fixed right-0 top-4 bottom-20 w-80 sm:w-96 z-40 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="h-full pr-4 flex">
        <div className="pixel-window w-full h-full shadow-pixel-lg flex flex-col">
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
