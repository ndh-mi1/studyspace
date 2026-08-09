'use client'

import { methods } from '../../data/methods'

export default function MethodSelector({ activeMethod, onChangeMethod }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {methods.map((method) => {
        const isActive = method.id === activeMethod.id
        return (
          <button
            key={method.id}
            onClick={() => onChangeMethod(method.id)}
            className={`pixel-btn py-1 px-2 text-xs font-pixel ${isActive ? 'pixel-btn-mint' : 'pixel-btn-dark !border-[#2a2a2a] !text-[#1a1a1a] !bg-[#D4CFC4] hover:!bg-[#E6DFD1]'}`}
          >
            {method.name}
          </button>
        )
      })}
    </div>
  )
}
