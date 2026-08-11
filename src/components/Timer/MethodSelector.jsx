'use client'

import { useState } from 'react'
import { methods } from '../../data/methods'
import { useStore } from '../../store/useStore'

export default function MethodSelector({ activeMethod, onChangeMethod }) {
  const customMethods = useStore(state => state.customMethods)
  const addCustomMethod = useStore(state => state.addCustomMethod)
  const deleteCustomMethod = useStore(state => state.deleteCustomMethod)

  const [showCustomForm, setShowCustomForm] = useState(false)
  const [form, setForm] = useState({ name: '', workMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, rounds: 4 })
  const [errors, setErrors] = useState({})

  const allMethods = [...methods, ...customMethods]

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Nhập tên phương pháp'
    if (!form.workMinutes || form.workMinutes < 1) e.workMinutes = '≥ 1 phút'
    if (!form.breakMinutes || form.breakMinutes < 1) e.breakMinutes = '≥ 1 phút'
    if (!form.rounds || form.rounds < 1) e.rounds = '≥ 1 vòng'
    return e
  }

  const handleCreate = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    addCustomMethod({
      name: form.name.trim(),
      description: `${form.workMinutes} phút học / ${form.breakMinutes} phút nghỉ × ${form.rounds} vòng`,
      workMinutes: parseInt(form.workMinutes),
      breakMinutes: parseInt(form.breakMinutes),
      longBreakMinutes: parseInt(form.longBreakMinutes),
      rounds: parseInt(form.rounds),
    })
    setForm({ name: '', workMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, rounds: 4 })
    setErrors({})
    setShowCustomForm(false)
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Method list */}
      <div className="flex gap-2 flex-wrap">
        {allMethods.map((method) => {
          const isActive = method.id === activeMethod.id
          const isCustom = !!method.id.startsWith('custom-')
          return (
            <div key={method.id} className="relative group">
              <button
                onClick={() => onChangeMethod(method.id)}
                className={`pixel-btn py-1 px-2 text-xs font-pixel pr-${isCustom ? '6' : '2'} ${isActive ? 'pixel-btn-mint' : 'pixel-btn-dark !border-[#2a2a2a] !text-[#1a1a1a] !bg-[#D4CFC4] hover:!bg-[#E6DFD1]'}`}
              >
                {method.icon && <span className="mr-1">{method.icon}</span>}
                {method.name}
              </button>
              {isCustom && (
                <button
                  onClick={(e) => { e.stopPropagation(); deleteCustomMethod(method.id) }}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 border border-red-700 text-white text-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Xóa"
                >
                  ✕
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Toggle custom form */}
      {!showCustomForm ? (
        <button
          onClick={() => setShowCustomForm(true)}
          className="pixel-btn pixel-btn-dark text-xs py-1 px-2 font-pixel flex items-center gap-1 self-start mt-1 !border-[#2a2a2a] !text-[#1a1a1a] !bg-[#D4CFC4] hover:!bg-[#E6DFD1]"
        >
          <span className="text-base leading-none">＋</span> Tùy chỉnh
        </button>
      ) : (
        <div className="mt-2 p-3 bg-parchment border-2 border-outline flex flex-col gap-2">
          <div className="font-pixel text-xs text-outline mb-1 uppercase tracking-wider">⚙ Tạo phương pháp riêng</div>

          {/* Name */}
          <div>
            <label className="font-pixel text-[10px] text-outline/70 block mb-0.5">Tên</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="vd: Luyện thi 45/10"
              className="w-full px-2 py-1 bg-cream border-2 border-outline font-pixel text-xs text-outline placeholder-outline/30 focus:outline-none focus:border-mint"
            />
            {errors.name && <span className="font-pixel text-[9px] text-red-500">{errors.name}</span>}
          </div>

          {/* Grid: Work / Break / Long break / Rounds */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-pixel text-[10px] text-outline/70 block mb-0.5">Tập trung (phút)</label>
              <input
                type="number"
                min="1" max="180"
                value={form.workMinutes}
                onChange={e => setForm(f => ({ ...f, workMinutes: e.target.value }))}
                className="w-full px-2 py-1 bg-cream border-2 border-outline font-pixel text-xs text-outline focus:outline-none focus:border-mint"
              />
              {errors.workMinutes && <span className="font-pixel text-[9px] text-red-500">{errors.workMinutes}</span>}
            </div>
            <div>
              <label className="font-pixel text-[10px] text-outline/70 block mb-0.5">Nghỉ ngắn (phút)</label>
              <input
                type="number"
                min="1" max="60"
                value={form.breakMinutes}
                onChange={e => setForm(f => ({ ...f, breakMinutes: e.target.value }))}
                className="w-full px-2 py-1 bg-cream border-2 border-outline font-pixel text-xs text-outline focus:outline-none focus:border-mint"
              />
              {errors.breakMinutes && <span className="font-pixel text-[9px] text-red-500">{errors.breakMinutes}</span>}
            </div>
            <div>
              <label className="font-pixel text-[10px] text-outline/70 block mb-0.5">Nghỉ dài (phút)</label>
              <input
                type="number"
                min="1" max="120"
                value={form.longBreakMinutes}
                onChange={e => setForm(f => ({ ...f, longBreakMinutes: e.target.value }))}
                className="w-full px-2 py-1 bg-cream border-2 border-outline font-pixel text-xs text-outline focus:outline-none focus:border-mint"
              />
            </div>
            <div>
              <label className="font-pixel text-[10px] text-outline/70 block mb-0.5">Số vòng</label>
              <input
                type="number"
                min="1" max="20"
                value={form.rounds}
                onChange={e => setForm(f => ({ ...f, rounds: e.target.value }))}
                className="w-full px-2 py-1 bg-cream border-2 border-outline font-pixel text-xs text-outline focus:outline-none focus:border-mint"
              />
              {errors.rounds && <span className="font-pixel text-[9px] text-red-500">{errors.rounds}</span>}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-1">
            <button
              onClick={handleCreate}
              className="pixel-btn pixel-btn-mint text-xs py-1 px-3 font-pixel"
            >
              Tạo
            </button>
            <button
              onClick={() => { setShowCustomForm(false); setErrors({}) }}
              className="pixel-btn pixel-btn-dark text-xs py-1 px-3 font-pixel"
            >
              Hủy
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
