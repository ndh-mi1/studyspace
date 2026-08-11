'use client'

import { useState, useRef } from 'react'
import { useStore } from '../../store/useStore'

export default function ChecklistEditor() {
  const items = useStore(state => state.checklistItems)
  const addItem = useStore(state => state.addChecklistItem)
  const toggleItem = useStore(state => state.toggleChecklistItem)
  const deleteItem = useStore(state => state.deleteChecklistItem)
  const updateItem = useStore(state => state.updateChecklistItem)
  const clearChecklist = useStore(state => state.clearChecklist)

  const [inputText, setInputText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const inputRef = useRef(null)

  const doneCount = items.filter(i => i.done).length
  const totalCount = items.length

  const handleAdd = () => {
    const trimmed = inputText.trim()
    if (!trimmed) return
    addItem(trimmed)
    setInputText('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAdd()
  }

  const startEdit = (item) => {
    setEditingId(item.id)
    setEditText(item.text)
  }

  const commitEdit = (id) => {
    const trimmed = editText.trim()
    if (trimmed) updateItem(id, trimmed)
    setEditingId(null)
    setEditText('')
  }

  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') commitEdit(id)
    if (e.key === 'Escape') { setEditingId(null); setEditText('') }
  }

  const handleClearDone = () => {
    items.filter(i => i.done).forEach(i => deleteItem(i.id))
  }

  return (
    <div className="flex flex-col h-full">
      {/* Progress bar */}
      {totalCount > 0 && (
        <div className="px-3 pt-3 pb-2">
          <div className="flex justify-between items-center mb-1">
            <span className="font-pixel text-[9px] text-outline/60 uppercase tracking-wider">
              {doneCount}/{totalCount} hoàn thành
            </span>
            {doneCount > 0 && (
              <button
                onClick={handleClearDone}
                className="font-pixel text-[9px] text-red-500 hover:text-red-700 transition-colors"
              >
                Xóa xong
              </button>
            )}
          </div>
          <div className="w-full h-1.5 bg-outline/20 rounded-sm overflow-hidden">
            <div
              className="h-full bg-mint transition-all duration-500"
              style={{ width: `${totalCount > 0 ? (doneCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-1.5">
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-30 gap-2 py-10">
            <span className="text-3xl">✅</span>
            <span className="font-pixel text-xs text-outline">Chưa có việc nào</span>
          </div>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className={`group flex items-start gap-2 p-2 border-2 border-outline/30 rounded-sm transition-colors ${
              item.done ? 'bg-mint/10' : 'bg-cream hover:bg-parchment'
            }`}
          >
            {/* Checkbox */}
            <button
              onClick={() => toggleItem(item.id)}
              className={`flex-shrink-0 w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-colors mt-0.5 ${
                item.done
                  ? 'bg-mint border-mint text-outline'
                  : 'bg-transparent border-outline/50 hover:border-mint'
              }`}
            >
              {item.done && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>

            {/* Text / Edit */}
            {editingId === item.id ? (
              <input
                autoFocus
                value={editText}
                onChange={e => setEditText(e.target.value)}
                onKeyDown={e => handleEditKeyDown(e, item.id)}
                onBlur={() => commitEdit(item.id)}
                className="flex-1 bg-transparent border-b-2 border-mint font-pixel text-xs text-outline focus:outline-none py-0.5"
              />
            ) : (
              <span
                onDoubleClick={() => startEdit(item)}
                className={`flex-1 font-pixel text-xs leading-relaxed cursor-default select-none ${
                  item.done ? 'line-through opacity-40 text-outline' : 'text-outline'
                }`}
                title="Double-click để sửa"
              >
                {item.text}
              </span>
            )}

            {/* Delete */}
            <button
              onClick={() => deleteItem(item.id)}
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 w-5 h-5 flex items-center justify-center mt-0.5"
              title="Xóa"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="border-t-2 border-outline/30 p-3 flex gap-2 bg-parchment">
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Thêm việc cần làm…"
          className="flex-1 bg-cream border-2 border-outline/40 px-2 py-1 font-pixel text-xs text-outline placeholder-outline/30 focus:outline-none focus:border-mint"
        />
        <button
          onClick={handleAdd}
          disabled={!inputText.trim()}
          className={`pixel-btn pixel-btn-mint px-3 py-1 text-xs font-pixel transition-opacity ${!inputText.trim() ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          ＋
        </button>
      </div>
    </div>
  )
}
