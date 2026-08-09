'use client'

import { useState, useEffect } from 'react'
import { useStore } from '../../store/useStore'

export default function NoteEditor() {
  const noteContent = useStore(state => state.noteContent)
  const setNoteContent = useStore(state => state.setNoteContent)
  const [content, setContent] = useState(noteContent)
  const [saveStatus, setSaveStatus] = useState('')

  useEffect(() => {
    setContent(noteContent)
  }, [noteContent])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (content !== noteContent) {
        setNoteContent(content)
        setSaveStatus('Đã lưu')
        setTimeout(() => setSaveStatus(''), 2000)
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [content, noteContent, setNoteContent])

  const handleClear = () => {
    if (confirm('Bạn có chắc muốn xóa tất cả ghi chú?')) {
      setContent('')
      setNoteContent('')
    }
  }

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex justify-between items-center p-2 border-b-2 border-outline border-dotted bg-parchment">
        <span className="font-pixel text-[10px] text-[#1a1a1a]/60">
          {saveStatus || 'Đang chờ...'}
        </span>
        <button 
          onClick={handleClear}
          className="font-pixel text-[10px] text-red-600 hover:text-red-800 transition-colors"
        >
          [ XÓA ]
        </button>
      </div>
      
      <div className="flex-1 w-full h-full p-4 overflow-hidden relative bg-cream">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Nhập ghi chú tại đây..."
          className="w-full h-full bg-transparent text-[#1a1a1a] placeholder-[#999] font-pixel text-sm leading-6 border-none resize-none focus:outline-none focus:ring-0 z-10 relative"
          style={{
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 23px, #e5e5e5 23px, #e5e5e5 24px)',
            backgroundAttachment: 'local'
          }}
          spellCheck="false"
        />
      </div>
    </div>
  )
}
