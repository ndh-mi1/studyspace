'use client'

import { useState, useEffect } from 'react'
import { useStore } from '../../store/useStore'
import { createClient } from '../../lib/supabase/client'

// Minimal markdown renderer — không cần thư viện ngoài
function renderMarkdown(text) {
  if (!text) return ''
  return text
    // Escape HTML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="font-pixel text-base text-outline font-bold mt-3 mb-1">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="font-pixel text-lg text-outline font-bold mt-4 mb-2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="font-pixel text-xl text-outline font-bold mt-4 mb-2">$1</h1>')
    // Bold & italic
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    // Images (must be before links if you add links later)
    .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto rounded-sm border-2 border-outline/30 my-2" />')
    // Inline code
    .replace(/`(.+?)`/g, '<code class="bg-outline/20 px-1 rounded-sm text-[11px] font-mono">$1</code>')
    // Strikethrough
    .replace(/~~(.+?)~~/g, '<s class="opacity-50">$1</s>')
    // Unordered list
    .replace(/^[-*] (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    // Ordered list
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="border-outline/30 my-3"/>')
    // Blockquote
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-2 border-mint pl-3 opacity-70 italic">$1</blockquote>')
    // Line breaks
    .replace(/\n/g, '<br/>')
}

export default function NoteEditor() {
  const supabase = createClient()
  const noteContent = useStore(state => state.noteContent)
  const setNoteContent = useStore(state => state.setNoteContent)

  const [content, setContent] = useState(noteContent)
  const [saveStatus, setSaveStatus] = useState('')
  const [isPreview, setIsPreview] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  // Sync on mount if store changes externally
  useEffect(() => {
    setContent(noteContent)
  }, [noteContent])

  // Auto-save with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (content !== noteContent) {
        setNoteContent(content)
        setSaveStatus('Đã lưu ✓')
        setTimeout(() => setSaveStatus(''), 2000)
      }
    }, 800)
    return () => clearTimeout(timer)
  }, [content, noteContent, setNoteContent])

  const handleClear = () => {
    if (confirm('Bạn có chắc muốn xóa tất cả ghi chú?')) {
      setContent('')
      setNoteContent('')
    }
  }

  const insertMarkdown = (prefix, suffix = '') => {
    const ta = document.getElementById('note-textarea')
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const selected = content.slice(start, end)
    const newContent = content.slice(0, start) + prefix + selected + suffix + content.slice(end)
    setContent(newContent)
    // Re-focus and move cursor
    setTimeout(() => {
      ta.focus()
      const pos = start + prefix.length + selected.length + suffix.length
      ta.setSelectionRange(pos, pos)
    }, 0)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 15 * 1024 * 1024) {
      alert("File quá lớn! Hỗ trợ dưới 15MB.")
      return
    }
    setIsUploading(true)
    setSaveStatus('Tải ảnh...')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert("Vui lòng đăng nhập để tải ảnh.")
      setIsUploading(false)
      setSaveStatus('')
      return
    }
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `${user.id}/notes/${fileName}`
    const { error: uploadError } = await supabase.storage
      .from('backgrounds')
      .upload(filePath, file)
    if (uploadError) {
      alert("Lỗi tải ảnh: " + uploadError.message)
      setIsUploading(false)
      setSaveStatus('')
      return
    }
    const { data: { publicUrl } } = supabase.storage
      .from('backgrounds')
      .getPublicUrl(filePath)
    
    insertMarkdown(`\n![Ảnh](${publicUrl})\n`)
    setIsUploading(false)
    setSaveStatus('Đã thêm ảnh')
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b-2 border-outline border-dotted bg-parchment gap-1">
        <div className="flex items-center gap-0.5">
          {/* Formatting shortcuts */}
          {!isPreview && (
            <>
              <button
                onClick={() => insertMarkdown('**', '**')}
                className="w-6 h-6 flex items-center justify-center text-outline/60 hover:text-outline hover:bg-outline/10 font-bold text-xs border border-transparent hover:border-outline/20 rounded-sm transition-colors"
                title="Bold"
              >B</button>
              <button
                onClick={() => insertMarkdown('*', '*')}
                className="w-6 h-6 flex items-center justify-center text-outline/60 hover:text-outline hover:bg-outline/10 italic text-xs border border-transparent hover:border-outline/20 rounded-sm transition-colors"
                title="Italic"
              >I</button>
              <button
                onClick={() => insertMarkdown('`', '`')}
                className="w-6 h-6 flex items-center justify-center text-outline/60 hover:text-outline hover:bg-outline/10 font-mono text-xs border border-transparent hover:border-outline/20 rounded-sm transition-colors"
                title="Code"
              >{`<>`}</button>
              <button
                onClick={() => insertMarkdown('- ')}
                className="w-6 h-6 flex items-center justify-center text-outline/60 hover:text-outline hover:bg-outline/10 text-xs border border-transparent hover:border-outline/20 rounded-sm transition-colors"
                title="List"
              >≡</button>
              
              <label 
                className={`w-6 h-6 flex items-center justify-center text-outline/60 hover:text-outline hover:bg-outline/10 text-xs border border-transparent hover:border-outline/20 rounded-sm transition-colors cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                title="Thêm Ảnh"
              >
                IMG
                <input 
                  type="file" 
                  accept="image/jpeg,image/png,image/gif" 
                  className="hidden" 
                  onChange={handleImageUpload} 
                  disabled={isUploading}
                />
              </label>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-pixel text-[9px] text-[#1a1a1a]/40">{saveStatus}</span>

          {/* Preview toggle */}
          <button
            onClick={() => setIsPreview(p => !p)}
            className={`font-pixel text-[9px] px-1.5 py-0.5 border rounded-sm transition-colors ${
              isPreview
                ? 'bg-mint text-outline border-mint'
                : 'text-outline/50 border-outline/30 hover:border-outline/60 hover:text-outline/70'
            }`}
          >
            {isPreview ? 'EDIT' : 'VIEW'}
          </button>

          <button
            onClick={handleClear}
            className="font-pixel text-[9px] text-red-600 hover:text-red-800 transition-colors"
          >
            [ XÓA ]
          </button>
        </div>
      </div>

      {/* Editor / Preview */}
      <div className="flex-1 w-full overflow-auto relative bg-cream">
        {isPreview ? (
          <div
            className="p-4 text-[#1a1a1a] text-sm leading-6 min-h-full"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(content) || '<span class="opacity-30">Chưa có nội dung…</span>' }}
          />
        ) : (
          <textarea
            id="note-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={"Nhập ghi chú tại đây…\n\n# Tiêu đề\n**đậm** *nghiêng* `code`\n- danh sách"}
            className="w-full h-full bg-transparent text-[#1a1a1a] placeholder-[#999] font-pixel text-sm leading-6 border-none resize-none focus:outline-none focus:ring-0 p-4"
            style={{
              backgroundImage: 'repeating-linear-gradient(transparent, transparent 23px, #e5e5e5 23px, #e5e5e5 24px)',
              backgroundAttachment: 'local',
              minHeight: '100%',
            }}
            spellCheck="false"
          />
        )}
      </div>
    </div>
  )
}
