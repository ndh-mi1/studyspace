'use client'

import { useEffect } from 'react'
import NoteEditor from './NoteEditor'

export default function NotePanel({ isOpen, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'n' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        if (isOpen) {
          onClose()
        }
      }
      
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <div className={`fixed right-0 top-4 bottom-20 w-80 sm:w-96 z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="h-full pr-4 flex">
        <div className="pixel-window w-full h-full shadow-pixel-lg flex flex-col">
          <div className="pixel-window-titlebar">
            <span>quick_notes.txt</span>
            <div className="flex gap-1.5 cursor-pointer" onClick={onClose}>
              <div className="pixel-window-dot bg-red-500 border-red-700" />
            </div>
          </div>
          <div className="pixel-window-body bg-cream flex-1 overflow-hidden p-0 relative">
            <NoteEditor />
          </div>
        </div>
      </div>
    </div>
  )
}
